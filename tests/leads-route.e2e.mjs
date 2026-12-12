// node tests/leads-route.e2e.mjs — inicia o Next e um CRM simulado no loopback.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { after, before, test } from "node:test";

const token = "token-local-de-teste";
const cards = new Map();
const attempts = [];
const unexpected = [];
let mode = "accepted";
let site;
let next;
let serverOutput = "";

function respond(response, status, body) {
  response.writeHead(status, { "Content-Type": "application/json" });
  response.end(JSON.stringify(body));
}

const mock = createServer(async (request, response) => {
  if (request.method !== "POST" || request.url !== "/webhooks/in/teste" ||
      request.headers.authorization !== "Bearer " + token ||
      request.headers["content-type"] !== "application/json") {
    unexpected.push(request.url);
    respond(response, 401, {});
    return;
  }

  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const payload = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  attempts.push(payload);

  if (mode === "unavailable") {
    respond(response, 503, { recebido: true });
    return;
  }
  if (mode === "wrong-status") {
    respond(response, 202, { recebido: true });
    return;
  }
  if (mode === "unconfirmed") {
    respond(response, 200, { recebido: "true" });
    return;
  }
  if (mode === "invalid-json") {
    response.writeHead(200, { "Content-Type": "text/plain" });
    response.end("Accepted");
    return;
  }

  if (!cards.has(payload.leadId)) cards.set(payload.leadId, payload);
  if (mode === "delayed") await delay(11000);
  respond(response, 200, { recebido: true });
});

async function startSite(env) {
  const port = process.env.LEADS_TEST_PORT ?? "3057";
  serverOutput = "";
  next = spawn(process.execPath, [fileURLToPath(new URL("../node_modules/next/dist/bin/next", import.meta.url)),
    "dev", "--hostname", "127.0.0.1", "--port", port], {
    cwd: fileURLToPath(new URL("..", import.meta.url)),
    env: { ...process.env, NODE_ENV: "development", ...env },
    stdio: ["ignore", "pipe", "pipe"],
  });
  for (const stream of [next.stdout, next.stderr]) {
    stream.setEncoding("utf8").on("data", (chunk) => { serverOutput += chunk; });
  }
  const deadline = Date.now() + 90000;
  while (!serverOutput.includes("Ready in")) {
    if (next.exitCode !== null || Date.now() > deadline) {
      assert.fail("O Next não iniciou.\n" + serverOutput);
    }
    await delay(100);
  }
  return "http://127.0.0.1:" + port;
}

async function stopSite() {
  if (!next || next.exitCode !== null || next.signalCode !== null) return;
  const exit = once(next, "exit");
  next.kill();
  await exit;
}

const lead = (overrides = {}) => ({
  leadId: randomUUID(),
  submittedAt: "2026-12-01T18:30:00.000Z",
  role: "Proprietário",
  revenue: "40k-60k",
  name: " Cliente E2E ",
  email: "e2e@example.invalid",
  phone: "(11) 90000-0000",
  company: " Oficina E2E ",
  consent: true,
  attribution: {
    utm_source: "google", utm_medium: "cpc", utm_campaign: "teste", utm_content: "modal", utm_term: "oficina",
  },
  landingPage: "https://giraffeassessoria.com.br/?utm_source=google",
  website: "",
  elapsedMs: 9000,
  ...overrides,
});

async function post(payload) {
  const response = await fetch(site + "/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(90000),
  });
  return { status: response.status, body: await response.json() };
}

let env;

before(async () => {
  mock.listen(0, "127.0.0.1");
  await once(mock, "listening");
  const base = "http://127.0.0.1:" + mock.address().port;
  env = {
    GIRAFFE_CRM_WEBHOOK_URL: base + "/webhooks/in/teste",
    GIRAFFE_CRM_WEBHOOK_TOKEN: token,
    PIPEFY_CLIENT_ID: "legado-configurado",
    PIPEFY_CLIENT_SECRET: "segredo-legado",
    PIPEFY_PIPE_ID: "303033937",
    PIPEFY_TOKEN_URL: base + "/legacy/oauth/token",
    PIPEFY_API_URL: base + "/legacy/graphql",
    LEAD_WEBHOOK_URL: base + "/legacy/make",
  };
  site = await startSite(env);
});

after(async () => {
  try {
    await stopSite();
  } finally {
    mock.closeAllConnections();
    mock.close();
  }
});

test("validação e antispam recusam dados antes de chamar o CRM", async () => {
  for (const overrides of [
    { leadId: "invalido" }, { submittedAt: "2026-02-31T18:30:00.000Z" }, { name: "" }, { company: "" }, { email: "sem-arroba" },
    { phone: "(11) 9000" }, { role: "Diretor" }, { revenue: "1-milhao" },
    { consent: false }, { website: "spam" }, { elapsedMs: 500 },
  ]) {
    const result = await post(lead(overrides));
    assert.equal(result.status, 400);
    assert.equal(result.body.notSent, true);
  }
  assert.equal(attempts.length, 0);
});

test("envia as 16 chaves com Bearer, rótulos, telefone +55 e data em UTC", async () => {
  const payload = lead();
  assert.deepEqual(await post(payload), { status: 200, body: { ok: true } });
  const record = cards.get(payload.leadId);
  assert.ok(record);
  const { submittedAt, ...fields } = record;
  assert.equal(submittedAt, payload.submittedAt);
  assert.deepEqual(fields, {
    name: "Cliente E2E",
    email: "e2e@example.invalid",
    phone: "+5511900000000",
    company: "Oficina E2E",
    roleLabel: "Sou proprietário(a)",
    revenueLabel: "R$ 40 mil a R$ 60 mil/mês",
    landingPage: payload.landingPage,
    utmSource: "google",
    utmMedium: "cpc",
    utmCampaign: "teste",
    utmContent: "modal",
    utmTerm: "oficina",
    leadId: payload.leadId,
    consent: true,
    source: "Site Giraffe Assessoria — Diagnóstico",
  });
});

test("preserva as demais opções do formulário e permite UTMs vazias", async () => {
  const examples = [
    ["Sócio", "ate-20k", "Sou sócio(a)", "Até R$ 20 mil/mês"],
    ["Gerente", "20k-40k", "Sou gerente", "R$ 20 mil a R$ 40 mil/mês"],
    ["Responsável comercial", "60k-100k", "Sou responsável pelo comercial", "R$ 60 mil a R$ 100 mil/mês"],
    ["Outro", "100k-150k", "Outro", "R$ 100 mil a R$ 150 mil/mês"],
    ["Outro", "150k-200k", "Outro", "R$ 150 mil a R$ 200 mil/mês"],
    ["Outro", "acima-200k", "Outro", "Acima de R$ 200 mil/mês"],
    ["Outro", "nao-informado", "Outro", "Prefiro não informar"],
  ];
  for (const [role, revenue, roleLabel, revenueLabel] of examples) {
    const payload = lead({ role, revenue, attribution: {} });
    assert.equal((await post(payload)).status, 200);
    const record = cards.get(payload.leadId);
    assert.equal(record.roleLabel, roleLabel);
    assert.equal(record.revenueLabel, revenueLabel);
    assert.ok(["utmSource", "utmMedium", "utmCampaign", "utmContent", "utmTerm"].every((key) => record[key] === ""));
  }
});

test("amplia o contrato com quatro campos e valida as respostas antes do webhook", async () => {
  const qualification = {
    role: "Responsável pelo marketing", revenue: "20k-50k",
    challenge: "Atrair mais clientes para a loja", investment: "Menos de R$ 1.500",
    city: " São Paulo ", uf: "SP",
  };
  const before = attempts.length;
  for (const invalid of [{ uf: "XX" }, { city: " " }, { investment: "" }, { challenge: false }, { revenue: "40k-60k" }]) {
    assert.equal((await post(lead({ ...qualification, ...invalid }))).status, 400);
  }
  assert.equal(attempts.length, before);
  const payload = lead(qualification);
  assert.equal((await post(payload)).status, 200);
  const record = cards.get(payload.leadId);
  assert.equal(Object.keys(record).length, 20);
  assert.equal(record.roleLabel, "Sou responsável pelo marketing");
  assert.equal(record.revenueLabel, "Acima de R$ 20 mil até R$ 50 mil");
  assert.equal(record.challenge, qualification.challenge);
  assert.equal(record.investment, qualification.investment);
  assert.equal(record.city, "São Paulo");
  assert.equal(record.uf, "SP");
  assert.equal(record.leadId, payload.leadId);
  assert.equal(record.submittedAt, payload.submittedAt);
  assert.equal(record.utmCampaign, "teste");
});

test("recusa resposta sem confirmação estrita e permite a nova tentativa com o mesmo ID", async () => {
  const payload = lead();
  try {
    for (const simulation of ["unavailable", "wrong-status", "unconfirmed", "invalid-json"]) {
      mode = simulation;
      const result = await post(payload);
      assert.equal(result.status, 502);
      assert.equal(result.body.ok, undefined);
      assert.equal(result.body.notSent, undefined);
    }
  } finally {
    mode = "accepted";
  }
  assert.equal(cards.has(payload.leadId), false);
  assert.equal((await post(payload)).status, 200);
  assert.equal(attempts.filter((attempt) => attempt.leadId === payload.leadId).length, 5);
});

test("timeout após gravação não confirma o site e a reentrega chega ao CRM com o mesmo leadId", async () => {
  const payload = lead();
  const before = cards.size;
  try {
    mode = "delayed";
    const first = await post(payload);
    assert.equal(first.status, 502);
    assert.equal(first.body.ok, undefined);
  } finally {
    mode = "accepted";
  }
  assert.equal(cards.size, before + 1);
  assert.equal((await post(payload)).status, 200);
  assert.equal(cards.size, before + 1);
  const replays = attempts.filter((attempt) => attempt.leadId === payload.leadId);
  assert.equal(replays.length, 2);
  assert.deepEqual(replays[0], replays[1]);
});

test("sem credenciais do CRM, a rota devolve 503 e ignora configurações legadas", async () => {
  await stopSite();
  site = await startSite({ ...env, GIRAFFE_CRM_WEBHOOK_TOKEN: "" });
  const before = attempts.length;
  const result = await post(lead());
  assert.equal(result.status, 503);
  assert.equal(result.body.ok, undefined);
  assert.equal(result.body.notSent, true);
  assert.equal(attempts.length, before);
  assert.deepEqual(unexpected, []);
});

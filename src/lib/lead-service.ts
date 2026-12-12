import "server-only";

import { legacyRevenueOptions, challengeOptions, investmentOptions, states, revenueOptions, roleOptions } from "@/content/diagnosis";

export type LeadPayload = {
  leadId: string;
  submittedAt?: string;
  challenge?: string; investment?: string; city?: string; uf?: string;
  role: string; revenue: string;
  name: string; email: string; phone: string; company: string;
  consent: boolean; attribution: Record<string, string>; landingPage: string;
  website: string; elapsedMs: number;
};

type SendResult =
  | { ok: true }
  | { ok: false; unavailable: boolean; reason: string };

const roles = new Map<string, string>(roleOptions.map(({ value, label }) => [value, label]));
const revenues = new Map<string, string>(revenueOptions.map(({ value, label }) => [value, label]));
const legacyRevenues = new Map<string, string>(legacyRevenueOptions.map(({ value, label }) => [value, label]));
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const WEBHOOK_TIMEOUT_MS = 10000;
const SOURCE = "Site Giraffe Assessoria — Diagnóstico";

export function validateLead(value: unknown): value is LeadPayload {
  if (!value || typeof value !== "object") return false;
  const lead = value as Record<string, unknown>;
  if (typeof lead.leadId !== "string" || !UUID.test(lead.leadId)) return false;
  if (lead.submittedAt !== undefined) {
    if (typeof lead.submittedAt !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(lead.submittedAt)) return false;
    const timestamp = Date.parse(lead.submittedAt);
    if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString() !== lead.submittedAt) return false;
  }
  const fields: Record<string, number> = { role: 40, revenue: 20, name: 100, email: 160, phone: 20, company: 120 };
  if (!Object.entries(fields).every(([key, max]) => typeof lead[key] === "string" && (lead[key] as string).trim().length > 0 && (lead[key] as string).length <= max)) return false;
  const qualified = ["challenge", "investment", "city", "uf"].some(key => key in lead);
  if (!roles.has(lead.role as string) || !(qualified ? revenues : legacyRevenues).has(lead.revenue as string)) return false;
  if (qualified && (!challengeOptions.some(option => option.value === lead.challenge)
    || !investmentOptions.some(option => option.value === lead.investment)
    || typeof lead.city !== "string" || !lead.city.trim() || lead.city.length > 100
    || typeof lead.uf !== "string" || !states.includes(lead.uf))) return false;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email as string)) return false;
  const digits = (lead.phone as string).replace(/\D/g, "").length;
  if (digits < 10 || digits > 11) return false;
  return lead.consent === true && typeof lead.website === "string" && typeof lead.elapsedMs === "number" && lead.attribution !== null && typeof lead.attribution === "object" && typeof lead.landingPage === "string" && lead.landingPage.length <= 2000;
}

function utm(attribution: Record<string, string>, key: `utm_${"source" | "medium" | "campaign" | "content" | "term"}`) {
  const value = attribution[key];
  return typeof value === "string" ? value.slice(0, 200) : "";
}

export async function sendLead(lead: LeadPayload): Promise<SendResult> {
  const endpoint = URL.parse(process.env.GIRAFFE_CRM_WEBHOOK_URL?.trim() ?? "");
  const token = process.env.GIRAFFE_CRM_WEBHOOK_TOKEN?.trim();
  if (!endpoint || !token || endpoint.username || endpoint.password) {
    return { ok: false, unavailable: true, reason: "crm-configuracao-incompleta" };
  }
  const localMock = process.env.NODE_ENV === "development" && endpoint.protocol === "http:" && endpoint.hostname === "127.0.0.1";
  if (endpoint.protocol !== "https:" && !localMock) {
    return { ok: false, unavailable: true, reason: "crm-sem-https" };
  }

  const roleLabel = roles.get(lead.role);
  const revenueLabel = (lead.challenge ? revenues : legacyRevenues).get(lead.revenue);
  if (!roleLabel || !revenueLabel) {
    return { ok: false, unavailable: false, reason: "opcao-sem-rotulo" };
  }

  const body = {
    name: lead.name.trim(),
    email: lead.email.trim(),
    phone: `+55${lead.phone.replace(/\D/g, "")}`,
    company: lead.company.trim(),
    ...(lead.challenge ? { challenge: lead.challenge, investment: lead.investment, city: lead.city?.trim(), uf: lead.uf } : {}),
    roleLabel,
    revenueLabel,
    landingPage: lead.landingPage,
    utmSource: utm(lead.attribution, "utm_source"),
    utmMedium: utm(lead.attribution, "utm_medium"),
    utmCampaign: utm(lead.attribution, "utm_campaign"),
    utmContent: utm(lead.attribution, "utm_content"),
    utmTerm: utm(lead.attribution, "utm_term"),
    leadId: lead.leadId,
    consent: lead.consent,
    submittedAt: lead.submittedAt ?? new Date().toISOString(),
    source: SOURCE,
  };

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
    });
    if (response.status !== 200) {
      return { ok: false, unavailable: false, reason: `crm-http-${response.status}` };
    }

    const confirmation: unknown = await response.json();
    if (!confirmation || typeof confirmation !== "object" || !("recebido" in confirmation) || confirmation.recebido !== true) {
      return { ok: false, unavailable: false, reason: "crm-sem-confirmacao" };
    }
    return { ok: true };
  } catch (error) {
    const reason = error instanceof SyntaxError
      ? "crm-resposta-invalida"
      : error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")
        ? "crm-tempo-esgotado"
        : "crm-falha-de-rede";
    return { ok: false, unavailable: false, reason };
  }
}

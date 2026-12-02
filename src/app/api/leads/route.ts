import { privacyPolicyComplete } from "@/content/privacy";
import { sendLead, validateLead } from "@/lib/lead-service";

const privacyBlocked = process.env.NODE_ENV === "production" && !privacyPolicyComplete;

// A conexão do CRM deduplica reentregas por leadId, inclusive entre instâncias e após reinícios.
const inFlight = new Set<string>();

export async function POST(request: Request) {
  if (privacyBlocked) return Response.json({ message: "O canal de diagnóstico aguarda a política de privacidade e a configuração de recebimento." }, { status: 503 });
  if (Number(request.headers.get("content-length") ?? 0) > 10000) return Response.json({ message: "Dados inválidos." }, { status: 413 });
  let payload: unknown;
  try { payload = await request.json(); } catch { return Response.json({ message: "Dados inválidos." }, { status: 400 }); }
  if (!validateLead(payload)) return Response.json({ message: "Revise os campos e tente novamente." }, { status: 400 });
  if (payload.website || payload.elapsedMs < 2000) return Response.json({ message: "Solicitação não aceita." }, { status: 400 });

  const { leadId } = payload;
  if (inFlight.has(leadId)) return Response.json({ message: "Seu envio já está sendo processado. Aguarde um instante." }, { status: 409 });

  inFlight.add(leadId);
  const startedAt = Date.now();
  try {
    const result = await sendLead(payload);
    const durationMs = Date.now() - startedAt;
    if (result.ok) {
      console.info("[leads] CRM confirmou o recebimento", { leadId, durationMs });
      return Response.json({ ok: true });
    }
    console.error("[leads] CRM não confirmou o recebimento", { leadId, durationMs, reason: result.reason });
    if (result.unavailable) return Response.json({ message: "O envio ainda não está configurado. Tente novamente quando o canal de atendimento estiver disponível." }, { status: 503 });
    return Response.json({ message: "Não foi possível enviar agora. Tente novamente em instantes." }, { status: 502 });
  } finally {
    inFlight.delete(leadId);
  }
}

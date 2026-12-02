import { privacyPolicyComplete } from "@/content/privacy";
import { sendLead, validateLead } from "@/lib/lead-service";

const privacyBlocked = process.env.NODE_ENV === "production" && !privacyPolicyComplete;

// A conexão do CRM deduplica reentregas por leadId, inclusive entre instâncias e após reinícios.
const inFlight = new Set<string>();

function rejectBeforeSending(message: string, status: number) {
  return Response.json({ message, notSent: true }, { status });
}

export async function POST(request: Request) {
  if (privacyBlocked) return rejectBeforeSending("O canal de diagnóstico aguarda a política de privacidade e a configuração de recebimento.", 503);
  if (Number(request.headers.get("content-length") ?? 0) > 10000) return rejectBeforeSending("Dados inválidos.", 413);
  let payload: unknown;
  try { payload = await request.json(); } catch { return rejectBeforeSending("Dados inválidos.", 400); }
  if (!validateLead(payload)) return rejectBeforeSending("Revise os campos e tente novamente.", 400);
  if (payload.website || payload.elapsedMs < 2000) return rejectBeforeSending("Solicitação não aceita.", 400);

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
    if (result.unavailable) return rejectBeforeSending("O envio ainda não está configurado. Tente novamente quando o canal de atendimento estiver disponível.", 503);
    return Response.json({ message: "Não foi possível enviar agora. Tente novamente em instantes." }, { status: 502 });
  } finally {
    inFlight.delete(leadId);
  }
}

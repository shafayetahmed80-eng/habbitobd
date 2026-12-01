import { prisma } from "@/lib/prisma";

interface NotificationPayload {
  type: "ORDER_CONFIRMATION" | "PASSWORD_RESET";
  recipientEmail: string;
  subject: string;
  summary: string;
  entityId?: string;
}

/**
 * Dispatches transactional notification via configured Resend/Webhook or logs into AuditLog.
 * Non-blocking and fault-tolerant so checkout/auth never fail due to mailer latency.
 */
export async function dispatchTransactionalNotification(
  payload: NotificationPayload
): Promise<{ delivered: "resend" | "logged" }> {
  let delivered: "resend" | "logged" = "logged";

  const resendKey = process.env.RESEND_API_KEY?.trim();
  const fromAddress =
    process.env.MAIL_FROM?.trim() || "Habbito BD <orders@habbitobd.com>";

  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [payload.recipientEmail],
          subject: payload.subject,
          text: payload.summary,
        }),
      });
      if (res.ok) {
        delivered = "resend";
      }
    } catch {
      // Fallback safely to AuditLog recording below
    }
  }

  await prisma.auditLog
    .create({
      data: {
        actorEmail: payload.recipientEmail,
        action: `EMAIL_${payload.type}`,
        entity: "Notification",
        entityId: payload.entityId || null,
        details: `[${delivered.toUpperCase()}] ${payload.subject} — ${payload.summary.slice(0, 240)}`,
      },
    })
    .catch(() => {});

  return { delivered };
}

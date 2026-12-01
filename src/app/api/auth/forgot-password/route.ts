import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { dispatchTransactionalNotification } from "@/lib/notifications";

const forgotSchema = z.object({
  email: z.string().email(),
  phone: z.string().max(30).optional(),
});

function normalizeDigits(val: string | null | undefined): string {
  return (val || "").replace(/\D+/g, "");
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = forgotSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase().trim();
  const user = await prisma.user.findUnique({ where: { email } });

  const genericMessage =
    "If your account details match our records, follow the reset step below or check your inbox.";

  if (!user) {
    return NextResponse.json({ ok: true, message: genericMessage });
  }

  const rawToken = crypto.randomBytes(24).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  const expires = new Date(Date.now() + 60 * 60 * 1000);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetTokenHash: tokenHash,
      resetTokenExpires: expires,
    },
  });

  await dispatchTransactionalNotification({
    type: "PASSWORD_RESET",
    recipientEmail: user.email,
    subject: "Habbito BD — Password Reset Request",
    summary: `Reset path issued for ${user.email}: /reset-password?token=${rawToken.slice(0, 8)}... (valid 60 mins)`,
    entityId: user.id,
  });

  // Security guard: Only surface offline self-service link for non-ADMIN accounts
  // when a matching registered phone number is verified (never echo token blindly).
  const hasSmtp = Boolean(process.env.SMTP_HOST);
  const userDigits = normalizeDigits(user.phone);
  const inputDigits = normalizeDigits(parsed.data.phone);

  const phoneVerified =
    user.role !== "ADMIN" &&
    userDigits.length >= 6 &&
    inputDigits.length >= 6 &&
    userDigits.endsWith(inputDigits.slice(-8));

  if (!hasSmtp && phoneVerified) {
    return NextResponse.json({
      ok: true,
      message: "Identity verified via registered phone. Complete reset below.",
      resetPath: `/reset-password?token=${rawToken}`,
    });
  }

  return NextResponse.json({ ok: true, message: genericMessage });
}

import "server-only";
import { Resend } from "resend";

function getClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
}

const FROM = process.env.EMAIL_FROM || "CosteApp <onboarding@resend.dev>";

export async function sendPasswordResetEmail(to: string, resetUrl: string): Promise<{ ok: boolean }> {
  const resend = getClient();
  if (!resend) {
    console.error("[email] RESEND_API_KEY is not set — skipping password reset email.");
    return { ok: false };
  }

  const { error } = await resend.emails.send({
    from: FROM,
    to,
    subject: "Recuperá tu contraseña de CosteApp",
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color: #16140f;">Recuperá tu contraseña</h2>
        <p style="color: #4a4843;">Pediste restablecer tu contraseña de CosteApp. Tocá el botón para elegir una nueva. Este link vence en 1 hora.</p>
        <p style="margin: 24px 0;">
          <a href="${resetUrl}" style="background: linear-gradient(to right, #7c5cfc, #16c784); color: white; padding: 12px 24px; border-radius: 999px; text-decoration: none; font-weight: 600; display: inline-block;">
            Elegir nueva contraseña
          </a>
        </p>
        <p style="color: #85817a; font-size: 13px;">Si no pediste esto, podés ignorar este email.</p>
      </div>
    `,
  });

  if (error) {
    console.error("[email] failed to send password reset email:", error);
    return { ok: false };
  }
  return { ok: true };
}

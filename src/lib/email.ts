import "server-only";

import { Resend } from "resend";

export async function sendPasswordReset({
  to,
  url,
}: {
  to: string;
  url: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.info(`[rondepot] password reset for ${to}: ${url}`);
    return;
  }

  const resend = new Resend(apiKey);
  await resend.emails.send({
    from: process.env.RESEND_FROM || "Ron Depot <onboarding@resend.dev>",
    to,
    subject: "Restablece tu contraseña de Ron Depot",
    text: `Usa este enlace para elegir una contraseña nueva:\n${url}\n`,
  });
}

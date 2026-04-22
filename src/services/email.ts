import "server-only";
import { Resend } from "resend";
import { getServerEnv } from "@/lib/env/server";

const serverEnv = getServerEnv();

const resendClient = serverEnv.RESEND_API_KEY
  ? new Resend(serverEnv.RESEND_API_KEY)
  : null;

export async function sendEmail(options: {
  to: string;
  subject: string;
  html: string;
}) {
  if (!resendClient || !serverEnv.EMAIL_FROM) {
    return { ok: false, error: "Email not configured" };
  }

  const result = await resendClient.emails.send({
    from: serverEnv.EMAIL_FROM,
    to: options.to,
    subject: options.subject,
    html: options.html,
  });

  return { ok: !result.error, error: result.error };
}

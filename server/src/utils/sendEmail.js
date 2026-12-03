// Stub: swap with Nodemailer/Resend later. In dev it just logs the message.
export async function sendEmail({ to, subject, text }) {
  console.info(`[email:stub] to=${to} subject="${subject}"\n${text}`);
}

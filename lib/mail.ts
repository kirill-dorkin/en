// Letters go through Resend's HTTP API. Both variables are set in Vercel.
export const mailConfigured = () =>
  Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

// The site's own address. Never taken from the request's Host header: a
// forged one would put an attacker's address into the reset link.
export const siteUrl = () =>
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000";

export const sendMail = async (mail: {
  to: string;
  subject: string;
  text: string;
}) => {
  if (!mailConfigured()) {
    // Local development without a mail key: the letter goes to the console.
    if (process.env.NODE_ENV !== "production")
      console.log(`[mail to ${mail.to}] ${mail.subject}\n${mail.text}`);
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, ...mail }),
  });

  if (!response.ok)
    throw new Error(
      `Mail was not sent: ${response.status} ${await response.text()}`
    );
};

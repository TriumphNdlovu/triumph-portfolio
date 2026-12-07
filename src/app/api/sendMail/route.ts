import nodemailer from "nodemailer";

const OWNER_EMAIL = "realtriumphndlovu@gmail.com";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function clean(v: unknown, max: number) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function json(body: object, status: number) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ success: false, message: "Invalid request body" }, 400);
  }

  const name = clean(body.name, 100);
  const email = clean(body.email, 200);
  const subject = clean(body.subject, 150);
  const message = clean(body.message, 5000);

  if (!name || !message || !EMAIL_RE.test(email)) {
    return json({ success: false, message: "Please provide a name, a valid email address and a message." }, 400);
  }

  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.error("sendMail: missing EMAIL_USER / EMAIL_PASS environment variables");
    return json({ success: false, message: "Email is not configured" }, 500);
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });

    // Only ever sent to the site owner; the visitor's address goes in Reply-To,
    // so the form can't be used to send mail to arbitrary people.
    const safe = { name: escapeHtml(name), email: escapeHtml(email), subject: escapeHtml(subject), message: escapeHtml(message).replace(/\n/g, "<br>") };
    const subjectLine = `Portfolio: ${subject || `message from ${name}`}`.replace(/[\r\n]+/g, " ");

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: OWNER_EMAIL,
      replyTo: email,
      subject: subjectLine,
      text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject || "(none)"}\n\n${message}`,
      html: `
        <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:14px;line-height:1.5;color:#1d1d1f;max-width:560px">
          <h2 style="font-size:18px;margin:0 0 12px">New message from your portfolio</h2>
          <table style="border-collapse:collapse;width:100%;margin-bottom:16px">
            <tr><td style="padding:6px 0;color:#6e6e73;width:80px">From</td><td style="padding:6px 0">${safe.name}</td></tr>
            <tr><td style="padding:6px 0;color:#6e6e73">Email</td><td style="padding:6px 0">${safe.email}</td></tr>
            <tr><td style="padding:6px 0;color:#6e6e73">Subject</td><td style="padding:6px 0">${safe.subject || "(none)"}</td></tr>
          </table>
          <div style="padding:14px 16px;background:#f5f5f7;border-radius:10px">${safe.message}</div>
          <p style="color:#6e6e73;font-size:12px;margin-top:16px">Reply to this email to answer ${safe.name} directly.</p>
        </div>`,
    });

    return json({ success: true, message: "Email sent successfully!" }, 200);
  } catch (error) {
    console.error("sendMail error:", error);
    return json({ success: false, message: "Failed to send email" }, 500);
  }
}

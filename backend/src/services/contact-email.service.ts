import { z } from "zod";

type SavedContact = {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  createdAt: Date;
};

const topics: Record<string, string> = {
  fulltime: "Full-time opportunity",
  contract: "Contract / freelance project",
  consulting: "Technical consulting",
  collab: "Open-source collaboration",
  other: "Other",
};

export async function notifyContactMessage(message: SavedContact) {
  const config = z.object({
    key: z.string().trim().min(1),
    from: z.string().trim().email(),
    to: z.string().trim().email(),
  }).safeParse({
    key: process.env.RESEND_API_KEY,
    from: process.env.CONTACT_EMAIL_FROM,
    to: process.env.CONTACT_EMAIL_TO,
  });

  if (!config.success) {
    console.warn("Contact email not configured; message remains saved.", { messageId: message.id });
    return;
  }

  const topic = topics[message.subject ?? ""] ?? "Portfolio enquiry";
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: `Bearer ${config.data.key}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `contact-${message.id}`,
      },
      body: JSON.stringify({
        from: config.data.from,
        to: [config.data.to],
        reply_to: message.email,
        subject: `Portfolio message: ${topic}`,
        // Plain text prevents visitor-supplied content from becoming HTML.
        text: [
          "New portfolio contact message",
          `Name: ${message.name}`,
          `Email: ${message.email}`,
          `Topic: ${topic}`,
          `Received: ${message.createdAt.toISOString()}`,
          `Message ID: ${message.id}`,
          "",
          message.message,
          "",
          "Reply to this email to respond directly to the sender.",
        ].join("\n"),
      }),
    });

    // Never log provider response bodies: they can contain addresses or input.
    if (!response.ok) {
      console.error("Contact email rejected; message remains saved.", { messageId: message.id, status: response.status });
    } else {
      console.info("Contact email accepted by provider.", { messageId: message.id });
    }
    await response.body?.cancel();
  } catch {
    console.error("Contact email unavailable; message remains saved.", { messageId: message.id });
  }
}

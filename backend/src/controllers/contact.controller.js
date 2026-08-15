import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";
import { sendEmail } from "../utils/mailer.js";
import ContactMessage from "../models/ContactMessage.js";

// POST /api/contact — public, the storefront contact form
export const submitMessage = asyncHandler(async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    res.status(400);
    throw new Error("Name, email, and message are required");
  }

  const contactMessage = await ContactMessage.create({ name, email, message });

  const inbox = process.env.CONTACT_INBOX_EMAIL;
  if (inbox) {
    await sendEmail({
      to: inbox,
      replyTo: email,
      subject: `New contact message from ${name}`,
      text: `${name} <${email}> wrote:\n\n${message}`,
      html: `<p><strong>${name}</strong> &lt;${email}&gt; wrote:</p><p>${message.replace(/\n/g, "<br>")}</p>`,
    });
  }

  sendSuccess(res, contactMessage, "Message sent", 201);
});

// GET /api/contact?status= — admin only
export const listMessages = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status && status !== "All") filter.status = status;

  const messages = await ContactMessage.find(filter).sort({ createdAt: -1 });
  sendSuccess(res, messages, "OK");
});

// POST /api/contact/:id/reply — admin only, emails the customer directly
export const replyToMessage = asyncHandler(async (req, res) => {
  const { reply } = req.body;
  if (!reply || !reply.trim()) {
    res.status(400);
    throw new Error("Reply text is required");
  }

  const message = await ContactMessage.findById(req.params.id);
  if (!message) {
    res.status(404);
    throw new Error("Message not found");
  }

  const sent = await sendEmail({
    to: message.email,
    subject: `Re: Your message to Rare Pair`,
    text: reply,
    html: `<p>${reply.replace(/\n/g, "<br>")}</p><hr><p style="color:#888;font-size:12px">In reply to your message: "${message.message}"</p>`,
  });

  if (!sent) {
    res.status(502);
    throw new Error("Failed to send the reply email — try again");
  }

  message.reply = reply;
  message.status = "Replied";
  message.repliedAt = new Date();
  await message.save();

  sendSuccess(res, message, "Reply sent");
});

"use client";

import { useEffect, useMemo, useState } from "react";
import AdminModal from "@/components/AdminModal";
import Loader from "@/components/Loader";
import { formatDate } from "@/lib/orders";
import { contactService, type ContactMessage, type ContactStatus } from "@/services/contact.service";
import { ApiError } from "@/services/http";

const statusStyles: Record<ContactStatus, string> = {
  New: "bg-secondary text-cream",
  Replied: "bg-forest text-cream",
};

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const [viewingMessage, setViewingMessage] = useState<ContactMessage | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    contactService
      .list()
      .then((data) => {
        if (!cancelled) setMessages(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Failed to load messages");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return messages.filter((m) => {
      if (statusFilter !== "All" && m.status !== statusFilter) return false;
      if (
        query &&
        !m.name.toLowerCase().includes(query) &&
        !m.email.toLowerCase().includes(query) &&
        !m.message.toLowerCase().includes(query)
      )
        return false;
      return true;
    });
  }, [messages, statusFilter, search]);

  const newCount = messages.filter((m) => m.status === "New").length;

  function openMessage(message: ContactMessage) {
    setViewingMessage(message);
    setReplyText(message.reply ?? "");
    setReplyError(null);
  }

  function closeMessage() {
    setViewingMessage(null);
    setReplyText("");
    setReplyError(null);
  }

  async function sendReply() {
    if (!viewingMessage || !replyText.trim()) return;
    setSending(true);
    setReplyError(null);
    try {
      const updated = await contactService.reply(viewingMessage.id, replyText.trim());
      setMessages((list) => list.map((m) => (m.id === updated.id ? updated : m)));
      setViewingMessage(updated);
    } catch (err) {
      setReplyError(err instanceof ApiError ? err.message : "Failed to send reply");
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl uppercase tracking-tight text-forest">
            Messages
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-brown">
            {filtered.length} of {messages.length} messages
            {newCount > 0 ? (
              <span className="rounded-full bg-secondary/15 px-2 py-0.5 text-[10px] uppercase tracking-wide text-secondary">
                {newCount} new
              </span>
            ) : null}
          </p>
        </div>
      </div>

      {error ? (
        <p className="mt-4 rounded-lg bg-secondary/10 px-3 py-2 text-sm text-secondary">{error}</p>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-paper bg-beige p-4 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative min-w-[200px] flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-brown/40">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.6" />
              <path d="M20 20l-4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, or message..."
            className="w-full rounded-full border border-paper bg-cream py-2 pl-9 pr-4 text-sm text-charcoal shadow-sm outline-none transition-colors placeholder:text-brown/40 focus:border-secondary focus:ring-2 focus:ring-secondary/20"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-full border border-paper bg-cream px-4 py-2 text-sm font-medium text-charcoal shadow-sm outline-none transition-colors focus:border-secondary focus:ring-2 focus:ring-secondary/20"
        >
          <option value="All">All Statuses</option>
          <option value="New">New</option>
          <option value="Replied">Replied</option>
        </select>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-paper bg-beige">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-paper text-left text-xs uppercase tracking-wide text-brown/70">
              <th className="px-5 py-3 font-medium">From</th>
              <th className="px-3 py-3 font-medium">Message</th>
              <th className="px-3 py-3 font-medium">Date</th>
              <th className="px-3 py-3 font-medium">Status</th>
              <th className="px-5 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((message) => (
              <tr key={message.id} className="border-b border-paper/60 last:border-0">
                <td className="px-5 py-3">
                  <p className="font-medium text-charcoal">{message.name}</p>
                  <p className="text-xs text-brown/60">{message.email}</p>
                </td>
                <td className="px-3 py-3 text-brown">
                  <p className="max-w-[320px] truncate">{message.message}</p>
                </td>
                <td className="px-3 py-3 text-brown">{formatDate(message.createdAt)}</td>
                <td className="px-3 py-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium shadow-sm ${statusStyles[message.status]}`}
                  >
                    {message.status}
                  </span>
                </td>
                <td className="px-5 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => openMessage(message)}
                    className="rounded-full border border-paper bg-cream px-3 py-1.5 text-xs font-medium text-charcoal shadow-sm transition-colors hover:border-forest hover:text-forest"
                  >
                    {message.status === "New" ? "Reply" : "View"}
                  </button>
                </td>
              </tr>
            ))}

            {!loading && filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-sm text-brown/60">
                  No messages match these filters.
                </td>
              </tr>
            ) : null}

            {loading ? (
              <tr>
                <td colSpan={5} className="px-5 py-8">
                  <Loader label="Loading messages" size="sm" className="py-2" />
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {viewingMessage ? (
        <AdminModal title={viewingMessage.name} onClose={closeMessage}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <a
              href={`mailto:${viewingMessage.email}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-paper bg-cream px-3 py-1.5 text-xs font-medium text-charcoal shadow-sm transition-colors hover:border-secondary hover:text-secondary"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.6" />
                <path
                  d="M4 6.5l8 6.2 8-6.2"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {viewingMessage.email}
            </a>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-medium shadow-sm ${statusStyles[viewingMessage.status]}`}
            >
              {viewingMessage.status}
            </span>
          </div>

          <div className="mt-4 rounded-xl bg-beige p-4 text-sm text-charcoal">
            <p className="text-xs uppercase tracking-wide text-brown/60">
              Message &middot; {formatDate(viewingMessage.createdAt)}
            </p>
            <p className="mt-1.5 whitespace-pre-wrap leading-relaxed">{viewingMessage.message}</p>
          </div>

          {viewingMessage.status === "Replied" ? (
            <div className="mt-4 rounded-xl border border-forest/20 bg-forest/5 p-4 text-sm text-charcoal">
              <p className="text-xs uppercase tracking-wide text-forest/70">
                Your Reply {viewingMessage.repliedAt ? `· ${formatDate(viewingMessage.repliedAt)}` : ""}
              </p>
              <p className="mt-1.5 whitespace-pre-wrap leading-relaxed">{viewingMessage.reply}</p>
            </div>
          ) : (
            <div className="mt-4">
              <label className="text-xs uppercase tracking-wide text-brown">
                Reply (sent to {viewingMessage.email})
              </label>
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                rows={5}
                placeholder="Type your reply — it'll be emailed straight to them."
                className="mt-1.5 w-full resize-none rounded-lg border border-paper bg-cream px-3 py-2.5 text-sm text-charcoal shadow-sm outline-none transition-colors placeholder:text-brown/40 focus:border-secondary focus:ring-2 focus:ring-secondary/20"
              />
              {replyError ? (
                <p className="mt-2 text-xs text-secondary">{replyError}</p>
              ) : null}
            </div>
          )}

          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={closeMessage}
              className="rounded-full border border-paper px-4 py-2 text-xs font-medium uppercase tracking-wide text-brown transition-colors hover:border-charcoal/30"
            >
              Close
            </button>
            {viewingMessage.status !== "Replied" ? (
              <button
                type="button"
                onClick={sendReply}
                disabled={!replyText.trim() || sending}
                className="rounded-full bg-secondary px-4 py-2 text-xs font-medium uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
              >
                {sending ? "Sending…" : "Send Reply"}
              </button>
            ) : null}
          </div>
        </AdminModal>
      ) : null}
    </div>
  );
}

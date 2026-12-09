"use client";

import { type FormEvent, useState } from "react";
import type { AvailabilityDecision, EnquiryReply } from "@/lib/customer";

const decisionLabels: Record<AvailabilityDecision, string> = {
  confirmed: "Date confirmed by vendor. Booking pending.",
  unavailable: "Vendor unavailable on the requested date",
  alternative: "Vendor suggested another date",
};

type EnquiryConversationProps = {
  date: string;
  decision: AvailabilityDecision | null;
  booked: boolean;
  replies: EnquiryReply[];
  onReply?: (message: string) => Promise<void>;
};

export default function EnquiryConversation({ date, decision, booked, replies, onReply }: EnquiryConversationProps) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!message.trim() || !onReply || sending) return;

    setSending(true);
    setError("");
    try {
      await onReply(message.trim());
      setMessage("");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to send your reply.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="mt-4 space-y-3 rounded-xl border border-brand-line bg-white p-4">
      <h3 className="font-semibold text-ink">Date enquiry for {date}</h3>
      <p className="text-sm text-muted">{booked ? "Booked" : decision ? decisionLabels[decision] : "Awaiting vendor confirmation"}</p>
      <ol className="max-h-60 space-y-3 overflow-y-auto">
        {replies.map((reply) => (
          <li key={reply.id} className="rounded-lg bg-[#F9F8F4] p-3 text-sm text-ink">
            <div className="flex flex-wrap justify-between gap-2">
              <strong>{reply.author === "VENDOR" ? "Vendor" : "Customer"}</strong>
              <time dateTime={reply.createdAt} className="text-muted">{new Date(reply.createdAt).toLocaleString("en-GB")}</time>
            </div>
            <p className="mt-1 whitespace-pre-wrap break-words">{reply.message}</p>
          </li>
        ))}
      </ol>
      {onReply && (
        <form onSubmit={submit} className="space-y-2">
          <label className="block text-sm font-medium">
            Follow-up message
            <textarea value={message} onChange={(event) => setMessage(event.target.value)} disabled={sending} required maxLength={2000} rows={3} className="mt-1 block w-full rounded-md border border-brand-line p-2" />
          </label>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button type="submit" disabled={sending || !message.trim()} className="rounded-md bg-[#01241D] px-4 py-2 text-sm text-white disabled:opacity-60">
            {sending ? "Sending..." : "Send reply"}
          </button>
        </form>
      )}
    </section>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { ApiClientError, apiRequest } from "@/lib/api";
import type { BookingItem } from "@/types/hfa";

export default function BookingsPage() {
  const { user } = useAuth();
  const [incoming, setIncoming] = useState<BookingItem[]>([]);
  const [outgoing, setOutgoing] = useState<BookingItem[]>([]);
  const [reviewBookingId, setReviewBookingId] = useState<string | null>(null);
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    try {
      const data = await apiRequest<{ incoming: BookingItem[]; outgoing: BookingItem[] }>("/bookings");
      setIncoming(data.incoming);
      setOutgoing(data.outgoing);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load bookings");
    }
  }, []);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  async function runAction(bookingId: string, action: "accept" | "reject" | "cancel" | "complete") {
    setError(null);
    setMessage(null);
    try {
      await apiRequest(`/bookings/${bookingId}/${action}`, { method: "POST" });
      setMessage(`Booking ${action}ed successfully.`);
      await loadBookings();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : `Unable to ${action} booking`);
    }
  }

  async function submitReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!reviewBookingId) return;
    setError(null);
    try {
      await apiRequest("/reviews", {
        method: "POST",
        body: JSON.stringify({
          bookingId: reviewBookingId,
          rating: Number(rating),
          comment: comment || undefined,
        }),
      });
      setMessage("Review submitted.");
      setReviewBookingId(null);
      setComment("");
      await loadBookings();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to submit review");
    }
  }

  function renderBookingCard(booking: BookingItem, role: "provider" | "requester") {
    const hasReviewed = booking.reviews.some((r) => r.reviewerId === user?.id);

    return (
      <li key={booking.id} className="rounded-xl border border-slate-200 bg-[#FDFBF7] p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="font-semibold text-slate-900">{booking.service.title}</p>
            <p className="text-xs text-slate-500">
              {role === "provider"
                ? `Requested by ${booking.requester.profile?.displayName ?? "Member"}`
                : `Provider: ${booking.provider.profile?.displayName ?? "Member"}`}{" "}
              · <strong>{booking.agreedCredits} credits</strong>
            </p>
            {booking.message ? <p className="mt-2 text-xs text-slate-600">&ldquo;{booking.message}&rdquo;</p> : null}
          </div>
          <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
            {booking.status}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {role === "provider" && booking.status === "PENDING" ? (
            <>
              <Button onClick={() => void runAction(booking.id, "accept")}>Accept &amp; Lock Credits</Button>
              <Button variant="outline" onClick={() => void runAction(booking.id, "reject")}>
                Reject
              </Button>
            </>
          ) : null}

          {booking.status === "ACCEPTED" ? (
            <>
              <Button onClick={() => void runAction(booking.id, "complete")}>Confirm Completion</Button>
              <Button variant="danger" onClick={() => void runAction(booking.id, "cancel")}>
                Cancel &amp; Refund
              </Button>
            </>
          ) : null}

          {role === "requester" && booking.status === "PENDING" ? (
            <Button variant="outline" onClick={() => void runAction(booking.id, "cancel")}>
              Cancel Request
            </Button>
          ) : null}

          {booking.status === "COMPLETED" && !hasReviewed ? (
            <Button variant="secondary" onClick={() => setReviewBookingId(booking.id)}>
              Leave Review
            </Button>
          ) : null}
        </div>
      </li>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-slate-900 sm:text-3xl">Bookings &amp; Exchanges</h1>
        <p className="mt-1 text-sm text-slate-600">
          Credits lock on acceptance and settle automatically when completion is confirmed.
        </p>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
      ) : null}
      {message ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      ) : null}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Incoming Requests (You Provide)</h2>
        {incoming.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No incoming booking requests yet.</p>
        ) : (
          <ul className="mt-4 space-y-3">{incoming.map((b) => renderBookingCard(b, "provider"))}</ul>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Outgoing Requests (You Requested)</h2>
        {outgoing.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">You have not requested any services yet.</p>
        ) : (
          <ul className="mt-4 space-y-3">{outgoing.map((b) => renderBookingCard(b, "requester"))}</ul>
        )}
      </section>

      {reviewBookingId ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-slate-900">Rate &amp; Review</h2>
            <form onSubmit={submitReview} className="mt-4 space-y-4">
              <div className="space-y-1">
                <label className="block text-sm font-medium text-slate-700">Rating (1–5)</label>
                <select
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="5">5 — Excellent</option>
                  <option value="4">4 — Good</option>
                  <option value="3">3 — Fair</option>
                  <option value="2">2 — Poor</option>
                  <option value="1">1 — Very Poor</option>
                </select>
              </div>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
                placeholder="Share your experience..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setReviewBookingId(null)}>
                  Cancel
                </Button>
                <Button type="submit">Submit Review</Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { ApiClientError, apiRequest } from "@/lib/api";
import type { ServiceCategory, ServiceItem } from "@/types/hfa";

export default function MarketplacePage() {
  const { user } = useAuth();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [q, setQ] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [maxCredits, setMaxCredits] = useState("");
  const [bookingMessage, setBookingMessage] = useState("");
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadMarketplace = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (categoryId) params.set("categoryId", categoryId);
      if (maxCredits) params.set("maxCredits", maxCredits);

      const [catsRes, servicesRes] = await Promise.all([
        apiRequest<{ categories: ServiceCategory[] }>("/services/categories"),
        apiRequest<{ items: ServiceItem[] }>(`/services?${params.toString()}`),
      ]);
      setCategories(catsRes.categories);
      setServices(servicesRes.items);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load marketplace");
    } finally {
      setLoading(false);
    }
  }, [q, categoryId, maxCredits]);

  useEffect(() => {
    void loadMarketplace();
  }, [loadMarketplace]);

  async function handleBook(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedService) return;
    setError(null);
    setFeedback(null);

    try {
      await apiRequest("/bookings", {
        method: "POST",
        body: JSON.stringify({
          serviceId: selectedService.id,
          message: bookingMessage || undefined,
        }),
      });
      setFeedback(`Booking request sent for "${selectedService.title}".`);
      setSelectedService(null);
      setBookingMessage("");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to request service");
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="font-serif text-2xl font-bold text-slate-900 sm:text-3xl">Service Marketplace</h1>
        <p className="mt-1 text-sm text-slate-600">
          Discover skills and services offered by community members using time credits.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by keyword..."
            className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={1}
            max={100}
            value={maxCredits}
            onChange={(e) => setMaxCredits(e.target.value)}
            placeholder="Max credits (e.g. 5)"
            className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}
      {feedback ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {feedback}
        </div>
      ) : null}

      {loading ? (
        <p className="text-sm text-slate-500">Loading services...</p>
      ) : services.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          No published services found matching your filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <article
              key={service.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {service.category.name}
                  </span>
                  <span className="text-sm font-bold text-[#4B42C2]">
                    {service.creditValue} {service.creditValue === 1 ? "credit" : "credits"}
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-semibold text-slate-900">{service.title}</h2>
                <p className="mt-2 text-sm text-slate-600">{service.description}</p>
                {service.requirements ? (
                  <p className="mt-2 text-xs text-slate-500">
                    <strong>Requirements:</strong> {service.requirements}
                  </p>
                ) : null}
                <p className="mt-3 text-xs text-slate-500">
                  Provider: {service.provider?.profile?.displayName ?? "Community Member"} · {service.durationMinutes} mins
                </p>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                {service.providerId === user?.id ? (
                  <span className="text-xs font-medium text-slate-400">Your listing</span>
                ) : (
                  <Button onClick={() => setSelectedService(service)} className="w-full">
                    Request Service
                  </Button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {selectedService ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-slate-900">Request: {selectedService.title}</h2>
            <p className="mt-1 text-sm text-slate-600">
              Credit cost: <strong>{selectedService.creditValue} credits</strong> (locked only after provider accepts).
            </p>
            <form onSubmit={handleBook} className="mt-4 space-y-4">
              <textarea
                value={bookingMessage}
                onChange={(e) => setBookingMessage(e.target.value)}
                rows={3}
                placeholder="Share your goals or preferred schedule..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setSelectedService(null)}>
                  Cancel
                </Button>
                <Button type="submit">Send Request</Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}

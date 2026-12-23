"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ApiClientError, apiRequest } from "@/lib/api";
import type { ServiceCategory, ServiceItem } from "@/types/hfa";

export default function MyServicesPage() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [creditValue, setCreditValue] = useState("2");
  const [durationMinutes, setDurationMinutes] = useState("60");
  const [availability, setAvailability] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [catsRes, mineRes] = await Promise.all([
        apiRequest<{ categories: ServiceCategory[] }>("/services/categories"),
        apiRequest<{ services: ServiceItem[] }>("/services/mine"),
      ]);
      setCategories(catsRes.categories);
      if (catsRes.categories[0] && !categoryId) {
        setCategoryId(catsRes.categories[0].id);
      }
      setServices(mineRes.services);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load your services");
    }
  }, [categoryId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setCreating(true);

    try {
      await apiRequest("/services", {
        method: "POST",
        body: JSON.stringify({
          categoryId,
          title,
          description,
          requirements: requirements || undefined,
          creditValue: Number(creditValue),
          durationMinutes: Number(durationMinutes),
          availability: availability || undefined,
          status: "PUBLISHED",
        }),
      });
      setTitle("");
      setDescription("");
      setRequirements("");
      setAvailability("");
      setMessage("Service published to the marketplace.");
      await loadData();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to create service");
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await apiRequest(`/services/${id}`, { method: "DELETE" });
      await loadData();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to delete service");
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="font-serif text-2xl font-bold text-slate-900">Publish a Service</h1>
        <p className="mt-1 text-sm text-slate-600">
          Set a credit value reflecting the effort and complexity of your service.
        </p>

        {error ? (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        ) : null}
        {message ? (
          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
            {message}
          </div>
        ) : null}

        <form onSubmit={handleCreate} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Service title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. React & Next.js Code Review"
            required
          />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">Category</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
              required
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Credit value"
            type="number"
            min={1}
            max={100}
            value={creditValue}
            onChange={(e) => setCreditValue(e.target.value)}
            required
          />
          <Input
            label="Duration (minutes)"
            type="number"
            min={15}
            max={480}
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(e.target.value)}
            required
          />
          <div className="space-y-1.5 sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              required
              minLength={15}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
              placeholder="Describe what you will deliver during the session..."
            />
          </div>
          <Input
            label="Requirements (optional)"
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            placeholder="What should the requester prepare?"
          />
          <Input
            label="Availability (optional)"
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            placeholder="e.g. Weekends 10am - 2pm"
          />
          <div className="sm:col-span-2">
            <Button type="submit" loading={creating}>
              Publish Service
            </Button>
          </div>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-semibold text-slate-900">Your Listings</h2>
        {services.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">You have not created any services yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-200">
            {services.map((service) => (
              <li key={service.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div>
                  <p className="font-semibold text-slate-900">{service.title}</p>
                  <p className="text-xs text-slate-500">
                    {service.category.name} · {service.creditValue} credits · {service.durationMinutes} mins · {service.status}
                  </p>
                </div>
                <Button variant="danger" onClick={() => void handleDelete(service.id)}>
                  Delete
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

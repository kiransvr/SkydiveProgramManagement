
"use client";

import { useState } from "react";
import Link from "next/link";

export default function NewProgramPage() {
  const [name, setName] = useState("");
  const [client, setClient] = useState("");
  const [country, setCountry] = useState("Ethiopia");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [participants, setParticipants] = useState("");

  async function saveProgram(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (endDate < startDate) {
      alert("End date cannot be earlier than start date.");
      return;
    }

    try {
      const response = await fetch("http://localhost:3001/api/programs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          client,
          country,
          location,
          startDate,
          endDate,
          participants: Number(participants),
          status: "Draft",
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to save program.");
      }

      alert("Program created successfully!");
      window.location.href = "/";
    } catch (error) {
      console.error("Program creation error:", error);
      alert("Could not save the program. Please check the backend.");
    }
  }
  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-10">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="text-blue-600 hover:underline">
          â† Back to Dashboard
        </Link>

        <h1 className="mb-2 mt-6 text-3xl font-bold text-slate-900">
          Create New Program
        </h1>

        <p className="mb-8 text-slate-500">
          Register a new Skydive program.
        </p>

        <form
          onSubmit={saveProgram}
          className="space-y-6 rounded-xl bg-white p-6 shadow-sm md:p-8"
        >
          <div>
            <label className="mb-2 block font-medium">Program Name *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border p-3"
              placeholder="Enter program name"
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block font-medium">Client *</label>
              <input
                required
                value={client}
                onChange={(e) => setClient(e.target.value)}
                className="w-full rounded-lg border p-3"
                placeholder="Institution / Organisation"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">Country *</label>
              <input
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">City / Location *</label>
              <input
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Expected Participants *
              </label>
              <input
                required
                type="number"
                min="1"
                value={participants}
                onChange={(e) => setParticipants(e.target.value)}
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">Start Date *</label>
              <input
                required
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">End Date *</label>
              <input
                required
                type="date"
                min={startDate || undefined}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-lg border p-3"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t pt-5">
            <Link
              href="/"
              className="rounded-lg border px-5 py-3"
            >
              Cancel
            </Link>

            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Create Program
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
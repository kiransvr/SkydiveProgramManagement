
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

type Program = {
  id: string;
  name: string;
  client: string;
  country: string;
  location: string;
  startDate: string;
  endDate: string;
  participants: number;
  status: string;
  createdAt: string;
  updatedAt: string;
};

type ProgramFormData = {
  name: string;
  client: string;
  country: string;
  location: string;
  startDate: string;
  endDate: string;
  participants: number;
  status: string;
};

export default function ProgramDetailsPage() {
  const params = useParams();
  const id = params.id as string;

  const [program, setProgram] = useState<Program | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [formData, setFormData] = useState<ProgramFormData>({
    name: "",
    client: "",
    country: "",
    location: "",
    startDate: "",
    endDate: "",
    participants: 0,
    status: "Draft",
  });

  useEffect(() => {
    const controller = new AbortController();

    async function loadProgram() {
      try {
        const response = await fetch(
          `http://localhost:3001/api/programs/${encodeURIComponent(id)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? "Program not found."
              : "Unable to load program details."
          );
        }

        const data: Program = await response.json();
        setProgram(data);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    if (id) loadProgram();

    return () => controller.abort();
  }, [id]);

  function startEditing() {
    if (!program) return;

    setFormData({
      name: program.name,
      client: program.client || "",
      country: program.country || "",
      location: program.location || "",
      startDate: program.startDate?.slice(0, 10) || "",
      endDate: program.endDate?.slice(0, 10) || "",
      participants: program.participants || 0,
      status: program.status || "Draft",
    });

    setSaveError("");
    setEditing(true);
  }

  function cancelEditing() {
    setEditing(false);
    setSaveError("");
  }

  async function saveChanges(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (formData.endDate < formData.startDate) {
      setSaveError("End date cannot be earlier than start date.");
      return;
    }

    if (formData.participants < 0) {
      setSaveError("Participants cannot be negative.");
      return;
    }

    setSaving(true);
    setSaveError("");

    try {
      const response = await fetch(
        `http://localhost:3001/api/programs/${encodeURIComponent(id)}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      if (!response.ok) {
        throw new Error("Unable to update program.");
      }

      const updatedProgram: Program = await response.json();

      setProgram(updatedProgram);
      setEditing(false);
      alert("Program updated successfully!");
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-100 p-8">
        Loading program details...
      </main>
    );
  }

  if (error || !program) {
    return (
      <main className="min-h-screen bg-slate-100 p-8">
        <div className="mx-auto max-w-4xl rounded-xl bg-white p-8 shadow-sm">
          <p className="font-semibold text-red-600">
            {error || "Program not found."}
          </p>
          <Link href="/" className="mt-5 inline-block text-blue-600 hover:underline">
            Back to Dashboard
          </Link>
        </div>
      </main>
    );
  }

  const details = [
    { label: "Client / Organisation", value: program.client },
    { label: "Country", value: program.country },
    { label: "City / Location", value: program.location },
    { label: "Expected Participants", value: program.participants },
    { label: "Start Date", value: program.startDate },
    { label: "End Date", value: program.endDate },
  ];

  const inputClass =
    "mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-10">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="text-sm text-blue-600 hover:underline">
          ← Back to Dashboard
        </Link>

        <div className="mt-6 rounded-xl border bg-white p-6 shadow-sm md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-6">
            <div>
              <p className="text-sm font-medium text-slate-500">
                PROGRAM DETAILS
              </p>
              <h1 className="mt-2 text-2xl font-bold text-slate-900">
                {program.name}
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                Program ID: {program.id}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
                {program.status}
              </span>

              {!editing && (
                <button
                  type="button"
                  onClick={startEditing}
                  className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Edit Program
                </button>
              )}
            </div>
          </div>

          <section className="mt-7">
            {editing ? (
              <>
                <h2 className="text-lg font-bold">Edit Program Information</h2>

                <form onSubmit={saveChanges} className="mt-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="font-medium text-slate-700">
                        Program Name
                      </label>
                      <input
                        required
                        className={inputClass}
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                      />
                    </div>

                    <div>
                      <label className="font-medium text-slate-700">
                        Client / Organisation
                      </label>
                      <input
                        className={inputClass}
                        value={formData.client}
                        onChange={(e) =>
                          setFormData({ ...formData, client: e.target.value })
                        }
                      />
                    </div>

                    <div>
                      <label className="font-medium text-slate-700">
                        Country
                      </label>
                      <input
                        className={inputClass}
                        value={formData.country}
                        onChange={(e) =>
                          setFormData({ ...formData, country: e.target.value })
                        }
                      />
                    </div>

                    <div>
                      <label className="font-medium text-slate-700">
                        City / Location
                      </label>
                      <input
                        className={inputClass}
                        value={formData.location}
                        onChange={(e) =>
                          setFormData({ ...formData, location: e.target.value })
                        }
                      />
                    </div>

                    <div>
                      <label className="font-medium text-slate-700">
                        Expected Participants
                      </label>
                      <input
                        type="number"
                        min="0"
                        className={inputClass}
                        value={formData.participants}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            participants: Number(e.target.value),
                          })
                        }
                      />
                    </div>

                    <div>
                      <label className="font-medium text-slate-700">
                        Start Date
                      </label>
                      <input
                        type="date"
                        className={inputClass}
                        value={formData.startDate}
                        onChange={(e) =>
                          setFormData({ ...formData, startDate: e.target.value })
                        }
                      />
                    </div>

                    <div>
                      <label className="font-medium text-slate-700">
                        End Date
                      </label>
                      <input
                        type="date"
                        className={inputClass}
                        value={formData.endDate}
                        onChange={(e) =>
                          setFormData({ ...formData, endDate: e.target.value })
                        }
                      />
                    </div>

                    <div>
                      <label className="font-medium text-slate-700">
                        Program Status
                      </label>
                      <select
                        className={inputClass}
                        value={formData.status}
                        onChange={(e) =>
                          setFormData({ ...formData, status: e.target.value })
                        }
                      >
                        <option value="Draft">Draft</option>
                        <option value="Planned">Planned</option>
                        <option value="Ongoing">Ongoing</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>

                  {saveError && (
                    <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                      {saveError}
                    </p>
                  )}

                  <div className="mt-7 flex flex-wrap justify-end gap-3 border-t pt-5">
                    <button
                      type="button"
                      onClick={cancelEditing}
                      disabled={saving}
                      className="rounded-lg border px-5 py-3 font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={saving}
                      className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <>
                <h2 className="text-lg font-bold">Program Overview</h2>
                <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {details.map((item) => (
                    <div key={item.label}>
                      <p className="text-sm text-slate-500">{item.label}</p>
                      <p className="mt-1 font-semibold text-slate-800">
                        {item.value || "Not provided"}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>
        </div>

        <section className="mt-6 rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold">Program Workspace</h2>
          <p className="mt-2 text-sm text-slate-500">
            The following modules will be developed as part of this program.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              "Participants and Registration",
              "Sessions and Agenda",
              "Speakers and Resource Persons",
              "Documents and Materials",
              "Photographs and Videos",
              "Feedback and Evaluation",
              "Certificates",
              "Final Program Report",
            ].map((item) => (
              <div
                key={item}
                className="rounded-lg border bg-slate-50 p-4"
              >
                <p className="font-medium text-slate-700">{item}</p>
                <p className="mt-1 text-xs text-slate-400">
                  Module to be developed
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

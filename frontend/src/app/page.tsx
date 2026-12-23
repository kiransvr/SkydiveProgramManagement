
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Program = {
  id: string;
  name: string;
  client: string;
  country: string;
  location: string;
  startDate: string;
  endDate: string;
  participants: string;
  status: string;
};

export default function Home() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");


useEffect(() => {
  const controller = new AbortController();

  async function loadPrograms() {
    try {
      const response = await fetch(
        "http://localhost:3001/api/programs",
        { signal: controller.signal }
      );

      if (!response.ok) {
        throw new Error("Unable to load programs from the database.");
      }

      const data: Program[] = await response.json();
      setPrograms(data);
      setLoadError("");
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }

      console.error("Dashboard loading error:", error);
      setLoadError("Could not load programs. Please check the backend.");
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }

  loadPrograms();

  return () => controller.abort();
}, []);


  const filteredPrograms = programs.filter((program) =>
    `${program.name} ${program.client} ${program.location}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const stats = [
    { label: "Total Programs", value: programs.length },
    {
      label: "Ongoing Programs",
      value: programs.filter((p) => p.status === "Ongoing").length,
    },
    {
      label: "Upcoming Programs",
      value: programs.filter((p) => p.status === "Planning").length,
    },
    {
      label: "Completed Programs",
      value: programs.filter((p) => p.status === "Completed").length,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 flex-col bg-slate-950 text-white md:flex">
          <div className="border-b border-slate-800 px-6 py-7">
            <h1 className="text-2xl font-bold">SKYDIVE</h1>
            <p className="mt-1 text-xs text-slate-400">
              PROGRAM MANAGEMENT SYSTEM
            </p>
          </div>

          <nav className="flex-1 space-y-2 p-4">
            {["Dashboard", "All Programs", "New Program", "Program Calendar",
              "Participants", "Speakers", "Reports", "User Management"].map(
              (item) => (
                <Link
                  key={item}
                  href={
                    item === "New Program" ? "/programs/new" :
                    item === "All Programs" ? "/#programs" : "/"
                  }
                  className={`block rounded-lg px-4 py-3 text-sm ${
                    item === "Dashboard"
                      ? "bg-blue-600 font-semibold text-white"
                      : "text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {item}
                </Link>
              )
            )}
          </nav>

          <div className="border-t border-slate-800 p-5 text-xs text-slate-400">
            Skydive Technologies and Consulting Pvt Ltd
            <br />
            Internal Management Portal
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="flex items-center justify-between border-b bg-white px-6 py-5">
            <div>
              <h2 className="text-xl font-bold">Dashboard</h2>
              <p className="mt-1 text-sm text-slate-500">
                Welcome to Skydive Program Management
              </p>
            </div>
      <div className="flex items-center gap-4">
  <span className="text-sm text-slate-600">Administrator</span>
  <button
    type="button"
    onClick={() => {
      sessionStorage.removeItem("spms_access_token");
      sessionStorage.removeItem("spms_user");
      window.location.href = "/login";
    }}
    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
  >
    Sign Out
  </button>
</div>
          </header>

          <div className="p-6 lg:p-8">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-2xl font-bold">Program Overview</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Monitor and manage all Skydive programs.
                </p>
              </div>
              <Link
                href="/programs/new"
                className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow hover:bg-blue-700"
              >
                + Create New Program
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border bg-white p-6 shadow-sm"
                >
                  <p className="text-sm font-medium text-slate-500">
                    {stat.label}
                  </p>
                  <p className="mt-4 text-4xl font-bold">{stat.value}</p>
                </div>
              ))}
            </div>

            <section
              id="programs"
              className="mt-8 rounded-xl border bg-white shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b p-6">
                <div>
                  <h3 className="text-lg font-bold">All Programs</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {programs.length} program(s) registered
                  </p>
                </div>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search programs..."
                  className="rounded-lg border px-4 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Program ID</th>
                      <th className="px-5 py-4">Program Name</th>
                      <th className="px-5 py-4">Client</th>
                      <th className="px-5 py-4">Location</th>
                      <th className="px-5 py-4">Dates</th>
                      <th className="px-5 py-4">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPrograms.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center">
                          <p className="font-medium text-slate-600">
                            {programs.length === 0
                              ? "No programs created yet"
                              : "No matching programs found"}
                          </p>
                          <p className="mt-2 text-slate-400">
                            Create a program to get started.
                          </p>
                        </td>
                      </tr>
                    ) : (
                      filteredPrograms.map((program) => (
                        <tr key={program.id} className="border-t hover:bg-slate-50">
                          <td className="px-5 py-4 font-medium text-blue-600">
                            {program.id}
                          </td>
                        <td className="px-5 py-4 font-semibold">
  <Link
    href={`/programs/${program.id}`}
    className="text-blue-600 hover:underline"
  >
    {program.name}
  </Link>
</td>


                          <td className="px-5 py-4">{program.client}</td>
                          <td className="px-5 py-4">
                            {program.location}, {program.country}
                          </td>
                          <td className="px-5 py-4">
                            {program.startDate} â€“ {program.endDate}
                          </td>
                          <td className="px-5 py-4">
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs">
                              {program.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <p className="mt-8 text-center text-xs text-slate-400">
              Â© 2026 Skydive Technologies and Consulting Pvt Ltd
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}


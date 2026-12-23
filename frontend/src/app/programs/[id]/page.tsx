
"use client";

import {
  Fragment,
  Suspense,
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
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

type Participant = {
  id: string;
  title?: string;
  fullName: string;
  email?: string;
  phone?: string;
  organisation?: string;
  designation?: string;
};

type ProgrammeLogistics = {
  id?: string;
  venueName: string;
  venueAddress: string;
  venueContactName: string;
  venueContactPhone: string;
  hotelName: string;
  hotelAddress: string;
  checkInDate: string;
  checkOutDate: string;
  roomsRequired: number | "";
  arrivalDetails: string;
  departureDetails: string;
  airportTransferDetails: string;
  clientCoordinatorName: string;
  clientCoordinatorPhone: string;
  clientCoordinatorEmail: string;
  specialRequirements: string;
  notes: string;
  status: string;
};

const emptyLogistics: ProgrammeLogistics = {
  venueName: "",
  venueAddress: "",
  venueContactName: "",
  venueContactPhone: "",
  hotelName: "",
  hotelAddress: "",
  checkInDate: "",
  checkOutDate: "",
  roomsRequired: "",
  arrivalDetails: "",
  departureDetails: "",
  airportTransferDetails: "",
  clientCoordinatorName: "",
  clientCoordinatorPhone: "",
  clientCoordinatorEmail: "",
  specialRequirements: "",
  notes: "",
  status: "Pending",
};

type ProgramRegistration = {
  id: string;
  status?: string;
  programId?: string;
  program?: {
    id: string;
  };
  participant?: Participant;
};

function ProgramDetailsContent() {
  const params = useParams();
  const id = params.id as string;

  const [program, setProgram] = useState<Program | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [registrations, setRegistrations] = useState<ProgramRegistration[]>([]);
  const [participantsLoading, setParticipantsLoading] = useState(true);
  const [participantsError, setParticipantsError] = useState("");

  const [showAddParticipant, setShowAddParticipant] = useState(false);
  const [participantMode, setParticipantMode] = useState<"existing" | "new">(
    "existing"
  );

  const [participantSearch, setParticipantSearch] = useState("");
  const [directoryParticipants, setDirectoryParticipants] = useState<
    Participant[]
  >([]);
  const [directoryLoading, setDirectoryLoading] = useState(false);
  const [selectedParticipantId, setSelectedParticipantId] = useState("");

  const [registrationSaving, setRegistrationSaving] = useState(false);

const [logistics, setLogistics] =
  useState<ProgrammeLogistics>(emptyLogistics);

const [logisticsLoading, setLogisticsLoading] = useState(true);
const [logisticsSaving, setLogisticsSaving] = useState(false);
const [logisticsError, setLogisticsError] = useState("");
const [logisticsSuccess, setLogisticsSuccess] = useState("");
const [showLogisticsForm, setShowLogisticsForm] = useState(true);
const [showMoreLogistics, setShowMoreLogistics] = useState(false);


  const [registrationError, setRegistrationError] = useState("");

  const [newParticipant, setNewParticipant] = useState({
    fullName: "",
    email: "",
    phone: "",
    organisation: "",
    designation: "",
  });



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

  // Load registrations belonging to the current programme.
  const loadRegistrations = useCallback(async () => {
    try {
      const response = await fetch(
        "http://localhost:3001/api/program-registrations"
      );

      if (!response.ok) {
        throw new Error("Unable to load programme registrations.");
      }

      const responseText = await response.text();
const data = responseText.trim()
  ? JSON.parse(responseText)
  : null;

      const allRegistrations: ProgramRegistration[] = Array.isArray(data)
        ? data
        : Array.isArray(data?.value)
          ? data.value
          : [];

      const programRegistrations = allRegistrations.filter(
        (registration) =>
          registration.programId === id ||
          registration.program?.id === id
      );

      setRegistrations(programRegistrations);
      setParticipantsError("");
    } catch (err) {
      setParticipantsError(
        err instanceof Error
          ? err.message
          : "Unable to load participants."
      );
    } finally {
      setParticipantsLoading(false);
    }
  }, [id]);




  // Load logistics for the current programme.
  const loadLogistics = useCallback(async () => {
    try {
      setLogisticsLoading(true);

      const response = await fetch(
        `http://localhost:3001/api/programme-logistics/${encodeURIComponent(id)}`
      );

      if (!response.ok) {
        throw new Error("Unable to load programme logistics.");
      }

      const data = await response.json();

      setLogistics({
        
        ...emptyLogistics,
        ...(data || {}),
        checkInDate: data?.checkInDate?.slice(0, 10) || "",
        checkOutDate: data?.checkOutDate?.slice(0, 10) || "",
        roomsRequired: data?.roomsRequired ?? "",
      });
setShowLogisticsForm(!data?.id);
      setLogisticsError("");
    } catch (err) {
      setLogisticsError(
        err instanceof Error
          ? err.message
          : "Unable to load programme logistics."
      );
    } finally {
      setLogisticsLoading(false);
    }
  }, [id]);

  // Save logistics for the current programme.
  async function saveLogistics(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setLogisticsSaving(true);
      setLogisticsError("");
      setLogisticsSuccess("");

      const response = await fetch(
        `http://localhost:3001/api/programme-logistics/${encodeURIComponent(id)}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...logistics,
            roomsRequired:
              logistics.roomsRequired === ""
                ? null
                : Number(logistics.roomsRequired),
          }),
        }
      );

      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(
          result?.message || "Unable to save programme logistics."
        );
      }

      const savedData = await response.json();

      setLogistics({
        ...emptyLogistics,
        ...savedData,
        checkInDate: savedData?.checkInDate?.slice(0, 10) || "",
        checkOutDate: savedData?.checkOutDate?.slice(0, 10) || "",
        roomsRequired: savedData?.roomsRequired ?? "",
      });

      setLogisticsSuccess("Programme logistics saved successfully.");
 setShowLogisticsForm(false);
    } catch (err) {
      setLogisticsError(
        err instanceof Error
          ? err.message
          : "Unable to save programme logistics."
      );
    } finally {
      setLogisticsSaving(false);
    }
  }


  // Load programme details.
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

    if (id) {
      loadProgram();
    }

    return () => controller.abort();
  }, [id]);


// Load programme logistics separately.
useEffect(() => {
  if (!id) return;

  void loadLogistics();
}, [id, loadLogistics]);

  // Load programme registrations separately.
  useEffect(() => {
    if (!id) return;

    void loadRegistrations();
  }, [id, loadRegistrations]);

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

  // Search the central participant directory.
  async function searchParticipants(search = "") {
    setDirectoryLoading(true);
    setRegistrationError("");

    try {
      const response = await fetch(
        `http://localhost:3001/api/participants?search=${encodeURIComponent(search)}`
      );

      if (!response.ok) {
        throw new Error("Unable to search participants.");
      }

      const data = await response.json();

      const participants: Participant[] = Array.isArray(data)
        ? data
        : Array.isArray(data?.value)
          ? data.value
          : [];

      setDirectoryParticipants(participants);
    } catch (err) {
      setRegistrationError(
        err instanceof Error ? err.message : "Unable to search participants."
      );
    } finally {
      setDirectoryLoading(false);
    }
  }

  // Register an existing participant for this programme.
  async function registerParticipant(participantId: string) {
    if (!participantId) {
      setRegistrationError("Please select a participant.");
      return;
    }

    setRegistrationSaving(true);
    setRegistrationError("");

    try {
      const response = await fetch(
        "http://localhost:3001/api/program-registrations",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            programId: id,
            participantId,
            status: "Registered",
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);

        throw new Error(
          response.status === 409
            ? "This participant is already registered for this programme."
            : errorData?.message || "Unable to register participant."
        );
      }

      setShowAddParticipant(false);
      setSelectedParticipantId("");
      setParticipantSearch("");
      setDirectoryParticipants([]);

      await loadRegistrations();
    } catch (err) {
      setRegistrationError(
        err instanceof Error ? err.message : "Registration failed."
      );
    } finally {
      setRegistrationSaving(false);
    }
  }

  // Create a new central profile and register it for this programme.
  async function createAndRegisterParticipant(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!newParticipant.fullName.trim()) {
      setRegistrationError("Participant name is required.");
      return;
    }

    setRegistrationSaving(true);
    setRegistrationError("");

    try {
      const createResponse = await fetch(
        "http://localhost:3001/api/participants",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName: newParticipant.fullName.trim(),
            email: newParticipant.email.trim() || undefined,
            phone: newParticipant.phone.trim() || undefined,
            organisation: newParticipant.organisation.trim() || undefined,
            designation: newParticipant.designation.trim() || undefined,
          }),
        }
      );

      if (!createResponse.ok) {
        const errorData = await createResponse.json().catch(() => null);

        throw new Error(
          errorData?.message || "Unable to create participant profile."
        );
      }

      const createdParticipant: Participant = await createResponse.json();

      try {
        const registrationResponse = await fetch(
          "http://localhost:3001/api/program-registrations",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              programId: id,
              participantId: createdParticipant.id,
              status: "Registered",
            }),
          }
        );

        if (!registrationResponse.ok) {
          const errorData = await registrationResponse.json().catch(() => null);

          throw new Error(
            errorData?.message || "Unable to register the new participant."
          );
        }
      } catch (registrationErr) {
        throw new Error(
          `Participant profile was created, but programme registration failed. You can find the person in the Participant Directory and register them from there. ${
            registrationErr instanceof Error
              ? registrationErr.message
              : ""
          }`
        );
      }

      setNewParticipant({
        fullName: "",
        email: "",
        phone: "",
        organisation: "",
        designation: "",
      });

      setShowAddParticipant(false);
      await loadRegistrations();
    } catch (err) {
      setRegistrationError(
        err instanceof Error ? err.message : "Unable to create participant."
      );
    } finally {
      setRegistrationSaving(false);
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
          <Link
            href="/"
            className="mt-5 inline-block text-blue-600 hover:underline"
          >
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
          â† Back to Dashboard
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
                <h2 className="text-lg font-bold">
                  Edit Program Information
                </h2>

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
                          setFormData({
                            ...formData,
                            startDate: e.target.value,
                          })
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
                          setFormData({
                            ...formData,
                            endDate: e.target.value,
                          })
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

        {/* Programme Workspace */}
        <section className="mt-6 rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold">Program Workspace</h2>
          <p className="mt-2 text-sm text-slate-500">
            Manage all activities and resources related to this programme.
          </p>

          {/* Participants */}
          <div className="mt-6 rounded-lg border border-blue-200 bg-blue-50/40 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-slate-800">
                  Participants and Registration
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Participants registered for this programme.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
             <button
               type="button"
             onClick={() => {
            setRegistrationError("");
                setParticipantMode("existing");
           setShowAddParticipant(true);
             searchParticipants("");
              }}
    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
  >
    + Add Participant
  </button>

  <Link
    href="/participants"
    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
  >
    Participant Directory
  </Link>
</div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg border bg-white p-4">
                <p className="text-sm text-slate-500">
                  Registered Participants
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {registrations.length}
                </p>
              </div>

              <div className="rounded-lg border bg-white p-4">
                <p className="text-sm text-slate-500">
                  Expected Participants
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {program.participants}
                </p>
              </div>

              <div className="rounded-lg border bg-white p-4">
                <p className="text-sm text-slate-500">
                  Remaining Places
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {Math.max(program.participants - registrations.length, 0)}
                </p>
              </div>
            </div>

            {participantsLoading ? (
              <p className="mt-5 text-sm text-slate-500">
                Loading registered participants...
              </p>
            ) : participantsError ? (
              <div className="mt-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
                {participantsError}
                <button
                  type="button"
                  onClick={() => {
                    void loadRegistrations();
                  }}
                  className="ml-3 font-semibold underline"
                >
                  Retry
                </button>
              </div>
            ) : registrations.length === 0 ? (
              <div className="mt-5 rounded-lg border border-dashed bg-white p-6 text-center">
                <p className="font-medium text-slate-700">
                  No participants registered yet.
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Add participants from the central Participant Directory.
                </p>
              </div>
            ) : (
              <div className="mt-5 overflow-x-auto rounded-lg border bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-100 text-slate-600">
                    <tr>
                      <th className="p-3 font-semibold">Participant Name</th>
                      <th className="p-3 font-semibold">Organisation</th>
                      <th className="p-3 font-semibold">Email</th>
                      <th className="p-3 font-semibold">Phone</th>
                      <th className="p-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registrations.map((registration) => (
                      <tr key={registration.id} className="border-t">
                        <td className="p-3 font-medium text-slate-800">
                          {registration.participant?.fullName ||
                            "Participant details unavailable"}
                        </td>
                        <td className="p-3 text-slate-600">
                          {registration.participant?.organisation || "â€”"}
                        </td>
                        <td className="p-3 text-slate-600">
                          {registration.participant?.email || "â€”"}
                        </td>
                        <td className="p-3 text-slate-600">
                          {registration.participant?.phone || "â€”"}
                        </td>
                        <td className="p-3">
                          {registration.status || "Registered"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Add Participant Interface */}
          {showAddParticipant && (
            <div className="mt-6 rounded-xl border border-blue-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Add Participant
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Register a participant for {program.name}.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowAddParticipant(false);
                    setRegistrationError("");
                  }}
                  className="rounded-lg border px-3 py-2 text-sm hover:bg-slate-50"
                >
                  Close
                </button>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setParticipantMode("existing");
                    setRegistrationError("");
                  }}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                    participantMode === "existing"
                      ? "bg-blue-600 text-white"
                      : "border text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  Existing Participant
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setParticipantMode("new");
                    setRegistrationError("");
                  }}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                    participantMode === "new"
                      ? "bg-blue-600 text-white"
                      : "border text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  Create New Participant
                </button>
              </div>

              {registrationError && (
                <div className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {registrationError}
                </div>
              )}

              {participantMode === "existing" ? (
                <div className="mt-6">
                  <label className="font-medium text-slate-700">
                    Search Participant
                  </label>

                  <input
                    type="text"
                    value={participantSearch}
                    onChange={(e) => {
                      setParticipantSearch(e.target.value);
                      searchParticipants(e.target.value);
                    }}
                    placeholder="Search by name, email, phone or organisation..."
                    className={inputClass}
                  />

                  {directoryLoading ? (
                    <p className="mt-4 text-sm text-slate-500">
                      Searching participants...
                    </p>
                  ) : directoryParticipants.length === 0 ? (
                    <p className="mt-4 text-sm text-slate-500">
                      No participants found. Try another search or create a new profile.
                    </p>
                  ) : (
                    <div className="mt-4 max-h-72 overflow-y-auto rounded-lg border">
                      {directoryParticipants.map((person) => (
                        <label
                          key={person.id}
                          className={`flex cursor-pointer items-start gap-3 border-b p-4 last:border-b-0 hover:bg-slate-50 ${
                            selectedParticipantId === person.id
                              ? "bg-blue-50"
                              : ""
                          }`}
                        >
                          <input
                            type="radio"
                            name="selectedParticipant"
                            value={person.id}
                            checked={selectedParticipantId === person.id}
                            onChange={() =>
                              setSelectedParticipantId(person.id)
                            }
                            className="mt-1"
                          />

                          <div>
                            <p className="font-semibold text-slate-800">
                              {person.title ? `${person.title} ` : ""}
                              {person.fullName}
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                              {person.organisation || "Organisation not provided"}
                            </p>
                            <p className="text-sm text-slate-500">
                              {person.email || "No email"}
                              {person.phone ? ` | ${person.phone}` : ""}
                            </p>
                          </div>
                        </label>
                      ))}
                    </div>
                  )}

                  <div className="mt-5 flex justify-end">
                    <button
                      type="button"
                      disabled={!selectedParticipantId || registrationSaving}
                      onClick={() =>
                        registerParticipant(selectedParticipantId)
                      }
                      className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {registrationSaving
                        ? "Registering..."
                        : "Register Selected Participant"}
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={createAndRegisterParticipant}
                  className="mt-6"
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="font-medium text-slate-700">
                        Full Name *
                      </label>
                      <input
                        required
                        value={newParticipant.fullName}
                        onChange={(e) =>
                          setNewParticipant({
                            ...newParticipant,
                            fullName: e.target.value,
                          })
                        }
                        className={inputClass}
                        placeholder="Enter participant's full name"
                      />
                    </div>

                    <div>
                      <label className="font-medium text-slate-700">
                        Email
                      </label>
                      <input
                        type="email"
                        value={newParticipant.email}
                        onChange={(e) =>
                          setNewParticipant({
                            ...newParticipant,
                            email: e.target.value,
                          })
                        }
                        className={inputClass}
                        placeholder="Email address"
                      />
                    </div>

                    <div>
                      <label className="font-medium text-slate-700">
                        Phone
                      </label>
                      <input
                        value={newParticipant.phone}
                        onChange={(e) =>
                          setNewParticipant({
                            ...newParticipant,
                            phone: e.target.value,
                          })
                        }
                        className={inputClass}
                        placeholder="Phone number"
                      />
                    </div>

                    <div>
                      <label className="font-medium text-slate-700">
                        Organisation
                      </label>
                      <input
                        value={newParticipant.organisation}
                        onChange={(e) =>
                          setNewParticipant({
                            ...newParticipant,
                            organisation: e.target.value,
                          })
                        }
                        className={inputClass}
                        placeholder="Organisation"
                      />
                    </div>

                    <div>
                      <label className="font-medium text-slate-700">
                        Designation
                      </label>
                      <input
                        value={newParticipant.designation}
                        onChange={(e) =>
                          setNewParticipant({
                            ...newParticipant,
                            designation: e.target.value,
                          })
                        }
                        className={inputClass}
                        placeholder="Job title / Designation"
                      />
                    </div>
                  </div>

                  <div className="mt-6 flex justify-end">
                    <button
                      type="submit"
                      disabled={registrationSaving}
                      className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      {registrationSaving
                        ? "Creating and Registering..."
                        : "Create and Register Participant"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Programme Logistics */}
          <section className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/30 p-6">
            <div className="mb-5">
              <h3 className="text-lg font-bold text-slate-900">
                Programme Logistics
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Manage venue, accommodation, travel and client coordination.
              </p>
            </div>

            {!logisticsLoading && !showLogisticsForm && (
  <div className="space-y-3">
    <button
      type="button"
      onClick={() => {
        setShowLogisticsForm(true);
        setLogisticsSuccess("");
      }}
      className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
    >
      Edit Logistics
    </button>
  </div>
)}

{logisticsLoading ? (
              <p className="text-sm text-slate-500">
                Loading programme logistics...
              </p>
  ) : showLogisticsForm ? (
  <form onSubmit={saveLogistics} className="space-y-6">
                {[
                  {
                    title: "Venue Details",
                    fields: [
                      ["venueName", "Venue Name"],
                      ["venueAddress", "Venue Address"],
                      ["venueContactName", "Venue Contact Person"],
                      ["venueContactPhone", "Venue Contact Phone"],
                    ],
                  },
                  {
                    title: "Accommodation Details",
                    fields: [
                      ["hotelName", "Hotel Name"],
                      ["hotelAddress", "Hotel Address"],
                      ["checkInDate", "Check-in Date"],
                      ["checkOutDate", "Check-out Date"],
                      ["roomsRequired", "Rooms Required"],
                    ],
                  },
                  {
                    title: "Client Coordination",
                    fields: [
                      ["clientCoordinatorName", "Coordinator Name"],
                      ["clientCoordinatorPhone", "Coordinator Phone"],
                      ["clientCoordinatorEmail", "Coordinator Email"],
                    ],
                  },
                ].map((group) => (
                  <div key={group.title}>
                    <h4 className="mb-3 font-semibold text-slate-800">
                      {group.title}
                    </h4>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {group.fields.map(([field, label]) => {
                        const isDate =
                          field === "checkInDate" ||
                          field === "checkOutDate";
                        const isNumber = field === "roomsRequired";
                        const isEmail = field === "clientCoordinatorEmail";

                        return (
                          <div key={field}>
                            <label className="mb-1 block text-sm font-medium text-slate-700">
                              {label}
                            </label>
                            <input
                              type={
                                isDate
                                  ? "date"
                                  : isNumber
                                    ? "number"
                                    : isEmail
                                      ? "email"
                                      : "text"
                              }
                              min={isNumber ? 0 : undefined}
                              value={String(
                                logistics[field as keyof ProgrammeLogistics] ?? ""
                              )}
                              onChange={(e) =>
                                setLogistics((prev) => ({
                                  ...prev,
                                  [field]: isNumber
                                    ? e.target.value === ""
                                      ? ""
                                      : Number(e.target.value)
                                    : e.target.value,
                                }))
                              }
                              className={inputClass}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}

                <div>
                  <h4 className="mb-3 font-semibold text-slate-800">
                    Travel and Transfers
                  </h4>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {[
                      ["arrivalDetails", "Arrival Details"],
                      ["departureDetails", "Departure Details"],
                      ["airportTransferDetails", "Airport Transfers"],
                    ].map(([field, label]) => (
                      <div key={field}>
                        <label className="mb-1 block text-sm font-medium text-slate-700">
                          {label}
                        </label>
                        <textarea
                          rows={3}
                          value={String(
                            logistics[field as keyof ProgrammeLogistics] ?? ""
                          )}
                          onChange={(e) =>
                            setLogistics((prev) => ({
                              ...prev,
                              [field]: e.target.value,
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="mb-3 font-semibold text-slate-800">
                    Additional Information
                  </h4>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {[
                      ["specialRequirements", "Special Requirements"],
                      ["notes", "Internal Notes"],
                    ].map(([field, label]) => (
                      <div key={field}>
                        <label className="mb-1 block text-sm font-medium text-slate-700">
                          {label}
                        </label>
                        <textarea
                          rows={3}
                          value={String(
                            logistics[field as keyof ProgrammeLogistics] ?? ""
                          )}
                          onChange={(e) =>
                            setLogistics((prev) => ({
                              ...prev,
                              [field]: e.target.value,
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="max-w-sm">
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Logistics Status
                  </label>
                  <select
                    value={logistics.status}
                    onChange={(e) =>
                      setLogistics((prev) => ({
                        ...prev,
                        status: e.target.value,
                      }))
                    }
                    className={inputClass}
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                {logisticsError && (
                  <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {logisticsError}
                  </p>
                )}

                {logisticsSuccess && (
                  <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                    {logisticsSuccess}
                  </p>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={logisticsSaving}
                    className="rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {logisticsSaving
                      ? "Saving Logistics..."
                      : "Save Programme Logistics"}
                  </button>
                </div>
                     </form>
) : (
  <div className="mt-5 space-y-5">
    {logisticsSuccess && (
      <p className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
        {logisticsSuccess}
      </p>
    )}

    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
          Logistics Overview
        </p>
        <p className="mt-1 text-sm text-slate-600">
          Venue, accommodation and travel arrangements for this programme.
        </p>
      </div>

      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
        logistics.status === "Confirmed"
          ? "bg-green-100 text-green-700"
          : logistics.status === "Completed"
            ? "bg-blue-100 text-blue-700"
            : logistics.status === "In Progress"
              ? "bg-amber-100 text-amber-700"
              : "bg-slate-100 text-slate-600"
      }`}>
        {logistics.status}
      </span>
    </div>

    {[
      {
        title: "Venue",
        description: "Programme location and venue contact",
        fields: [
          ["Venue Name", logistics.venueName],
          ["Address", logistics.venueAddress],
          ["Contact Person", logistics.venueContactName],
          ["Contact Phone", logistics.venueContactPhone],
        ],
      },
      {
        title: "Accommodation",
        description: "Hotel and room arrangements",
        fields: [
          ["Hotel", logistics.hotelName],
          ["Hotel Address", logistics.hotelAddress],
          ["Check-in", logistics.checkInDate],
          ["Check-out", logistics.checkOutDate],
          ["Rooms Required", logistics.roomsRequired],
        ],
      },
      {
        title: "Travel and Transfers",
        description: "Participant arrival and departure arrangements",
        fields: [
          ["Arrival", logistics.arrivalDetails],
          ["Departure", logistics.departureDetails],
          ["Airport Transfers", logistics.airportTransferDetails],
        ],
      },
      {
        title: "Client Coordination",
        description: "Primary client contact and additional requirements",
        fields: [
          ["Coordinator", logistics.clientCoordinatorName],
          ["Phone", logistics.clientCoordinatorPhone],
          ["Email", logistics.clientCoordinatorEmail],
          ["Special Requirements", logistics.specialRequirements],
          ["Internal Notes", logistics.notes],
        ],
      },
    ].map((group, index) => {
      if (index > 0 && !showMoreLogistics) return null;

      const populatedFields = group.fields.filter(
        ([, value]) => value !== "" && value !== null && value !== undefined
      );

      return (
        <Fragment key={group.title}>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-4">
              <h4 className="font-semibold text-slate-800">{group.title}</h4>
              <p className="mt-1 text-xs text-slate-500">{group.description}</p>
            </div>

            {populatedFields.length > 0 ? (
              <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {populatedFields.map(([label, value]) => (
                  <div key={label}>
                    <p className="text-xs font-medium text-slate-500">{label}</p>
                    <p className="mt-1 whitespace-pre-wrap break-words text-sm font-medium text-slate-800">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400">
                No information added yet.
              </p>
            )}
          </div>
          {index === 0 && (
            <button
              type="button"
              aria-expanded={showMoreLogistics}
              onClick={() => setShowMoreLogistics((visible) => !visible)}
              className="text-sm font-semibold text-emerald-700 hover:underline"
            >
              {showMoreLogistics ? "Show less" : "Show more"}
            </button>
          )}
        </Fragment>
      );
    })}
  </div>
)}
</section>

          {/* Programme Workspace Roadmap */}
          <div className="mt-8">
            <div className="mb-5">
              <h3 className="text-lg font-bold text-slate-900">
                Programme Workspace
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Manage the complete programme lifecycle from planning to reporting.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  title: "Participants",
                  description: "Participant profiles, registrations and programme records.",
                  status: "Available",
                  style: "bg-green-50 text-green-700",
                },
                {
                  title: "Programme Logistics",
                  description: "Venue, accommodation, travel and coordination.",
                  status: "Available",
                  style: "bg-green-50 text-green-700",
                },
                {
                  title: "Sessions and Agenda",
                  description: "Build schedules, sessions and programme timelines.",
                  status: "Next to develop",
                  style: "bg-blue-50 text-blue-700",
                },
                {
                  title: "Attendance",
                  description: "Daily attendance and participant tracking.",
                  status: "Planned",
                  style: "bg-slate-100 text-slate-600",
                },
                {
                  title: "Certificates",
                  description: "Certificate generation and issue records.",
                  status: "Planned",
                  style: "bg-slate-100 text-slate-600",
                },
                {
                  title: "Feedback and Evaluation",
                  description: "Collect feedback and evaluate programme outcomes.",
                  status: "Planned",
                  style: "bg-slate-100 text-slate-600",
                },
                {
                  title: "Programme Reports",
                  description: "Programme statistics, final reports and outputs.",
                  status: "Planned",
                  style: "bg-slate-100 text-slate-600",
                },
                {
                  title: "User Management",
                  description: "Users, roles, permissions and activity tracking.",
                  status: "Planned",
                  style: "bg-slate-100 text-slate-600",
                },
              ].map((module) => (
                <div
                  key={module.title}
                  className="rounded-xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-semibold text-slate-800">
                      {module.title}
                    </h4>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${module.style}`}>
                      {module.status}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-500">
                    {module.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function ProgramDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-100 p-8">
          Loading program details...
        </main>
      }
    >
      <ProgramDetailsContent />
    </Suspense>
  );
}


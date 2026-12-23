
'use client';

import { useEffect, useState } from 'react';

const API = 'http://localhost:3001/api/participants';

type Participant = {
  id: string;
  title?: string;
  fullName: string;
  gender?: string;
  dateOfBirth?: string;
  nationality?: string;
  email?: string;
  phone?: string;
  alternatePhone?: string;
  organisation?: string;
  department?: string;
  designation?: string;
  organisationAddress?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  passportNumber?: string;
  passportIssuingCountry?: string;
  passportIssueDate?: string;
  passportExpiryDate?: string;
};

const fields = [
  { name: 'title', label: 'Title', type: 'select', options: ['Mr', 'Ms', 'Mrs', 'Dr', 'Prof'] },
  { name: 'fullName', label: 'Full Name', type: 'text', required: true },
  { name: 'gender', label: 'Gender', type: 'select', options: ['Male', 'Female', 'Other', 'Prefer not to say'] },
  { name: 'dateOfBirth', label: 'Date of Birth', type: 'date' },
  { name: 'nationality', label: 'Nationality', type: 'text' },
  { name: 'email', label: 'Email Address', type: 'email' },
  { name: 'phone', label: 'Phone Number', type: 'tel' },
  { name: 'alternatePhone', label: 'Alternate Phone', type: 'tel' },
  { name: 'organisation', label: 'Organisation', type: 'text' },
  { name: 'department', label: 'Department', type: 'text' },
  { name: 'designation', label: 'Designation / Job Title', type: 'text' },
  { name: 'organisationAddress', label: 'Organisation Address', type: 'text' },
  { name: 'emergencyContactName', label: 'Emergency Contact Name', type: 'text' },
  { name: 'emergencyContactPhone', label: 'Emergency Contact Phone', type: 'tel' },
  { name: 'passportNumber', label: 'Passport Number', type: 'text' },
  { name: 'passportIssuingCountry', label: 'Passport Issuing Country', type: 'text' },
  { name: 'passportIssueDate', label: 'Passport Issue Date', type: 'date' },
  { name: 'passportExpiryDate', label: 'Passport Expiry Date', type: 'date' },
];

export default function ParticipantsPage() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [organisationFilter, setOrganisationFilter] = useState('');
  const [nationalityFilter, setNationalityFilter] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadParticipants() {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(API);

      if (!response.ok) {
        throw new Error('Unable to load participants');
      }

      const data = await response.json();
      setParticipants(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadParticipants();
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setSaving(true);
    setError('');
    setSuccess('');

    const formData = new FormData(form);  
    const payload = Object.fromEntries(formData.entries());


    try {
      const response = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || 'Unable to create participant',
        );
      }

      setSuccess('Participant profile created successfully.');
      setShowForm(false);
      form.reset();
      await loadParticipants();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save participant');
    } finally {
      setSaving(false);
    }
  }

  const filteredParticipants = participants.filter((participant) => {
    const term = search.toLowerCase();

    const matchesSearch = [
      participant.fullName,
      participant.email,
      participant.phone,
      participant.organisation,
      participant.designation,
    ].some((value) => value?.toLowerCase().includes(term));

    const matchesOrganisation =
      !organisationFilter ||
      participant.organisation === organisationFilter;

    const matchesNationality =
      !nationalityFilter ||
      participant.nationality === nationalityFilter;

    return matchesSearch && matchesOrganisation && matchesNationality;
  });

  const organisations = [...new Set(
    participants.map((p) => p.organisation).filter((value): value is string => Boolean(value))
  )].sort();

  const nationalities = [...new Set(
    participants.map((p) => p.nationality).filter((value): value is string => Boolean(value))
  )].sort();

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <a href="/" className="text-sm text-blue-600 hover:underline">
              ← Back to Dashboard
            </a>
            <h1 className="mt-3 text-3xl font-bold text-slate-900">
              Participant Management
            </h1>
            <p className="mt-2 text-slate-500">
              Central database of participants across all Skydive programmes.
            </p>
          </div>

          <button
            onClick={() => {
              setShowForm(!showForm);
              setError('');
              setSuccess('');
            }}
            className="rounded-lg bg-blue-700 px-5 py-3 font-medium text-white hover:bg-blue-800"
          >
            {showForm ? 'Close Form' : '+ Add Participant'}
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-green-700">
            {success}
          </div>
        )}

        <div className="mb-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Participants</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {participants.length}
            </p>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Organisations</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {new Set(participants.map(p => p.organisation).filter(Boolean)).size}
            </p>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Countries</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {new Set(participants.map(p => p.nationality).filter(Boolean)).size}
            </p>
          </div>
        </div>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mb-8 rounded-xl border bg-white p-6 shadow-sm"
          >
            <h2 className="mb-6 text-xl font-semibold text-slate-900">
              New Participant Profile
            </h2>

            <h3 className="mb-4 border-b pb-2 font-semibold text-slate-700">
              Personal and Contact Information
            </h3>

            <div className="grid gap-5 md:grid-cols-3">
              {fields.slice(0, 8).map((field) => (
                <div key={field.name}>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    {field.label}
                    {'required' in field && field.required && ' *'}
                  </label>

                  {field.type === 'select' ? (
                    <select
                      name={field.name}
                      className="w-full rounded-lg border border-slate-300 p-3"
                    >
                      <option value="">Select</option>
                      {field.options?.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      name={field.name}
                      type={field.type}
                      required={'required' in field && field.required}
                      className="w-full rounded-lg border border-slate-300 p-3"
                    />
                  )}
                </div>
              ))}
            </div>

            <h3 className="mb-4 mt-8 border-b pb-2 font-semibold text-slate-700">
              Professional Information
            </h3>

            <div className="grid gap-5 md:grid-cols-3">
              {fields.slice(8, 14).map((field) => (
                <div key={field.name}>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    {field.label}
                  </label>
                  <input
                    name={field.name}
                    type={field.type}
                    className="w-full rounded-lg border border-slate-300 p-3"
                  />
                </div>
              ))}
            </div>

            <h3 className="mb-4 mt-8 border-b pb-2 font-semibold text-slate-700">
              Passport Information
            </h3>

            <div className="grid gap-5 md:grid-cols-3">
              {fields.slice(14).map((field) => (
                <div key={field.name}>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    {field.label}
                  </label>
                  <input
                    name={field.name}
                    type={field.type}
                    className="w-full rounded-lg border border-slate-300 p-3"
                  />
                </div>
              ))}
            </div>

            <div className="mt-8 flex justify-end gap-3 border-t pt-5">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border px-5 py-3 text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-700 px-6 py-3 font-medium text-white hover:bg-blue-800 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Participant'}
              </button>
            </div>
          </form>
        )}

        <div className="rounded-xl border bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b p-5">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Participant Directory
              </h2>
              <p className="text-sm text-slate-500">
                Search and manage participant profiles.
              </p>
            </div>

            <input
              type="search"
              placeholder="Search name, email, organisation..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full rounded-lg border p-3 md:w-80"
            />

            <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
              <select
                aria-label="Filter by organisation"
                value={organisationFilter}
                onChange={(e) => setOrganisationFilter(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">All Organisations</option>
                {organisations.map((organisation) => (
                  <option key={organisation} value={organisation}>
                    {organisation}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by nationality"
                value={nationalityFilter}
                onChange={(e) => setNationalityFilter(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">All Nationalities</option>
                {nationalities.map((nationality) => (
                  <option key={nationality} value={nationality}>
                    {nationality}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setOrganisationFilter('');
                  setNationalityFilter('');
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Clear Filters
              </button>
            </div>

            <div className="w-full text-sm text-slate-600">
              Showing <strong>{filteredParticipants.length}</strong> of{' '}
              <strong>{participants.length}</strong> participants
            </div>
          </div>

          {loading ? (
            <p className="p-8 text-center text-slate-500">
              Loading participants...
            </p>
          ) : filteredParticipants.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-lg font-medium text-slate-700">
                {search || organisationFilter || nationalityFilter
                  ? 'No matching participants found'
                  : 'No participants added yet'}
              </p>
              <p className="mt-2 text-sm text-slate-500">
                {search || organisationFilter || nationalityFilter
                  ? 'Try adjusting or clearing your filters.'
                  : 'Add a participant to start building your central database.'}
              </p>
              {!search && !organisationFilter && !nationalityFilter && (
                <button
                  onClick={() => setShowForm(true)}
                  className="mt-5 rounded-lg bg-blue-700 px-5 py-3 text-white"
                >
                  + Add First Participant
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="p-4">Participant</th>
                    <th className="p-4">Organisation</th>
                    <th className="p-4">Designation</th>
                    <th className="p-4">Contact</th>
                    <th className="p-4">Nationality</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredParticipants.map((participant) => (
                    <tr key={participant.id} className="border-t hover:bg-slate-50">
                      <td className="p-4 font-medium text-slate-900">
                        {participant.title} {participant.fullName}
                      </td>
                      <td className="p-4 text-slate-600">
                        {participant.organisation || '—'}
                      </td>
                      <td className="p-4 text-slate-600">
                        {participant.designation || '—'}
                      </td>
                      <td className="p-4 text-slate-600">
                        <div>{participant.email || '—'}</div>
                        <div className="text-xs">{participant.phone}</div>
                      </td>
 <td className="p-4 text-slate-600">
  {participant.nationality || '—'}
</td>

<td className="p-4">
  <div className="flex gap-3">
    <a
      href={`/participants/${participant.id}`}
      className="font-medium text-blue-600 hover:underline"
    >
      View
    </a>

    <a
      href={`/participants/${participant.id}?edit=true`}
      className="font-medium text-emerald-600 hover:underline"
    >
      Edit
    </a>
  </div>
</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </main>
  );
}


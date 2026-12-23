'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';

import { useParams, useSearchParams } from 'next/navigation';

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

const sections = [
  {
    title: 'Personal Information',
    fields: [
      ['title', 'Title', 'text'],
      ['fullName', 'Full Name', 'text'],
      ['gender', 'Gender', 'select'],
      ['dateOfBirth', 'Date of Birth', 'date'],
      ['nationality', 'Nationality', 'text'],
    ],
  },
  {
    title: 'Contact Information',
    fields: [
      ['email', 'Email Address', 'email'],
      ['phone', 'Phone Number', 'tel'],
      ['alternatePhone', 'Alternate Phone', 'tel'],
      ['emergencyContactName', 'Emergency Contact Name', 'text'],
      ['emergencyContactPhone', 'Emergency Contact Phone', 'tel'],
    ],
  },
  {
    title: 'Professional Information',
    fields: [
      ['organisation', 'Organisation', 'text'],
      ['department', 'Department', 'text'],
      ['designation', 'Designation / Job Title', 'text'],
      ['organisationAddress', 'Organisation Address', 'text'],
    ],
  },
  {
    title: 'Passport Information',
    fields: [
      ['passportNumber', 'Passport Number', 'text'],
      ['passportIssuingCountry', 'Passport Issuing Country', 'text'],
      ['passportIssueDate', 'Passport Issue Date', 'date'],
      ['passportExpiryDate', 'Passport Expiry Date', 'date'],
    ],
  },
] as const;

function ParticipantProfileContent() {
  const params = useParams();
  const id = params.id as string;

  const [participant, setParticipant] = useState<Participant | null>(null);
  const [formData, setFormData] = useState<Partial<Participant>>({});
  const [loading, setLoading] = useState(true);
const [registrations, setRegistrations] = useState<any[]>([]);
const [registrationsLoading, setRegistrationsLoading] = useState(true);


  const searchParams = useSearchParams();
const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

async function loadRegistrations() {
  try {
    setRegistrationsLoading(true);

    const response = await fetch(
      `http://localhost:3001/api/program-registrations?participantId=${encodeURIComponent(id)}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error('Unable to load programme registrations');
    }

    setRegistrations(data);
  } catch (err) {
    console.error('Registration history error:', err);
    setRegistrations([]);
  } finally {
    setRegistrationsLoading(false);
  }
}



  async function loadParticipant() {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(`${API}/${id}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load participant');
      }

      setParticipant(data);
      setFormData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load profile');
    } finally {
      setLoading(false);
    }
  }

 useEffect(() => {
  if (id) {
    loadParticipant();
    loadRegistrations();
    setEditing(searchParams.get('edit') === 'true');
  }
}, [id]);


  function handleChange(name: string, value: string) {
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSave() {
    if (!formData.fullName?.trim()) {
      setError('Full Name is required');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const payload = {
        ...formData,
        fullName: formData.fullName.trim(),
        designation: formData.designation?.trim() ?? '',
      };

      const dateFields = [
        'dateOfBirth',
        'passportIssueDate',
        'passportExpiryDate',
      ] as const;

      dateFields.forEach((field) => {
        if (payload[field] === '') {
          delete payload[field];
        }
      });

      const response = await fetch(`${API}/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Unable to update participant');
      }

      setParticipant(result);
      setFormData(result);
      setEditing(false);
      await loadParticipant();
      setSuccess('Participant profile updated successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update profile');
    } finally {
      setSaving(false);
    }
  }

  function cancelEditing() {
    if (participant) {
      setFormData(participant);
    }
    setEditing(false);
    setError('');
  }

  if (loading) {
    return <main className="p-10 text-center">Loading participant profile...</main>;
  }

  if (!participant) {
    return (
      <main className="p-10">
        <p className="text-red-600">{error || 'Participant not found'}</p>
        <Link href="/participants" className="mt-4 inline-block text-blue-600">
          Back to Participants
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-6xl">

        <Link href="/participants" className="text-sm text-blue-600 hover:underline">
          ← Back to Participant Directory
        </Link>

        <div className="mt-5 mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              {participant.title} {participant.fullName}
            </h1>
            <p className="mt-2 text-slate-500">
              Participant Profile
            </p>
          </div>

          {!editing ? (
            <button
              onClick={() => {
                setEditing(true);
                setError('');
                setSuccess('');
              }}
              className="rounded-lg bg-blue-700 px-5 py-3 font-medium text-white hover:bg-blue-800"
            >
              Edit Profile
            </button>
          ) : (
            <div className="flex gap-3">
              <button
                onClick={cancelEditing}
                className="rounded-lg border bg-white px-5 py-3 text-slate-700"
              >
                Cancel
              </button>

              <button
                onClick={handleSave}
                disabled={saving}
                className="rounded-lg bg-blue-700 px-5 py-3 font-medium text-white disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          )}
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

        {sections.map((section) => (
          <section key={section.title} className="mb-6 rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="mb-6 border-b pb-3 text-lg font-semibold text-slate-800">
              {section.title}
            </h2>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {section.fields.map(([name, label, type]) => (
                <div key={name}>
                  <label className="mb-2 block text-sm font-medium text-slate-600">
                    {label}
                  </label>

                  {editing ? (
                    type === 'select' ? (
                      <select
                        value={String(formData[name] ?? '')}
                        onChange={(event) => handleChange(name, event.target.value)}
                        className="w-full rounded-lg border border-slate-300 p-3"
                      >
                        <option value="">Select</option>
                        {['Male', 'Female', 'Other', 'Prefer not to say'].map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={type}
                     value={
                       type === 'date'
    ?                    String(formData[name] ?? '').slice(0, 10)
                        : String(formData[name] ?? '')
}



                        onChange={(event) => handleChange(name, event.target.value)}
                        className="w-full rounded-lg border border-slate-300 p-3"
                        required={name === 'fullName'}
                      />
                    )
                  ) : (
                    <p className="rounded-lg bg-slate-50 p-3 text-slate-800">
                      {participant[name] || '—'}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}
<section className="rounded-xl border bg-white p-6 shadow-sm">
  <h2 className="mb-5 text-lg font-semibold text-slate-800">
    Programme Registration History
  </h2>

  {registrationsLoading ? (
    <p className="text-sm text-slate-500">
      Loading registration history...
    </p>
  ) : registrations.length === 0 ? (
    <p className="text-sm text-slate-500">
      This participant is not registered for any programmes yet.
    </p>
  ) : (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b bg-slate-50 text-slate-600">
          <tr>
            <th className="p-3">Programme</th>
            <th className="p-3">Registration Date</th>
            <th className="p-3">Registration Status</th>
            <th className="p-3">Visa Status</th>
            <th className="p-3">Attendance</th>
          </tr>
        </thead>

        <tbody>
          {registrations.map((registration) => (
            <tr key={registration.id} className="border-b last:border-0">
              <td className="p-3 font-medium text-slate-800">
                {registration.program?.title ||
                  registration.program?.name ||
                  'Programme'}
              </td>

<td className="p-3 text-slate-600">
  {registration.registrationDate
    ? String(registration.registrationDate).slice(0, 10)
    : registration.createdAt
      ? String(registration.createdAt).slice(0, 10)
      : '—'}
</td>
              <td className="p-3">
                {registration.registrationStatus || 'Registered'}
              </td>

              <td className="p-3">
                {registration.visaStatus || 'Not Started'}
              </td>

              <td className="p-3">
                {registration.attendanceStatus || 'Not Marked'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</section>

      </div>
    </main>
  );
}

export default function ParticipantProfilePage() {
  return (
    <Suspense fallback={<main className="p-10 text-center">Loading participant profile...</main>}>
      <ParticipantProfileContent />
    </Suspense>
  );
}
"use client";

import { useState } from "react";

export default function TrackComplaint() {
  const [complaintId, setComplaintId] = useState("");
  const [searched, setSearched] = useState(false);
  const [complaint, setComplaint] = useState<{
    id: string;
    description: string;
    location: string;
    status: string;
    photo_url?: string; // <-- Added this
  } | null>(null);
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();

  const id = complaintId.trim();

  if (!id) {
    setComplaint(null); 
    setSearched(true);
    return;
  }

  try {
    const response = await fetch(
      `/api/complaints?id=${encodeURIComponent(id)}`
    );

    if (!response.ok) {
      setComplaint(null);
      setSearched(true);
      return;
    }

    const result = await response.json();

    setComplaint(result.complaint);
  } catch (error) {
    console.error("Failed to track complaint:", error);
    setComplaint(null);
  }

  setSearched(true);
}

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-3xl bg-white p-8 shadow-sm sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
            Food Sentinel
          </p>

          <h1 className="mt-3 text-3xl font-bold text-slate-900">
            Track My Complaint
          </h1>

          <p className="mt-3 text-slate-600">
            Enter your complaint ID to check the current status of your
            report.
          </p>

          <form onSubmit={handleSubmit} className="mt-8">
            <label
              htmlFor="complaintId"
              className="block text-sm font-semibold text-slate-900"
            >
              Complaint ID
            </label>

            <input
              id="complaintId"
              type="text"
              value={complaintId}
              onChange={(event) => setComplaintId(event.target.value)}
              placeholder="Example: FS-2026-001"
              required
              className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-black placeholder:text-slate-400 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />

            <button
              type="submit"
              className="mt-5 w-full rounded-xl bg-green-700 px-5 py-3 font-semibold text-white transition hover:bg-green-800"
            >
              Track Complaint
            </button>
          </form>

          {searched && (
            <div className="mt-8">
              {complaint ? (
                <div className="rounded-2xl bg-green-50 p-6">
                  <h2 className="text-lg font-bold text-green-900">
                    Complaint found
                  </h2>

                  <p className="mt-2 text-green-800">
                    Complaint ID:{" "}
                    <span className="font-semibold">{complaint.id}</span>
                  </p>
                  <p className="mt-2 text-green-800">
                     Location:{" "}
                    <span className="font-semibold">{complaint.location}</span>
                  </p>
                  <div className="mt-5 border-l-2 border-green-600 pl-4">
                    <p className="font-semibold text-slate-900">
                      Status: {complaint.status}
                    </p>
                  
                    <p className="mt-3 text-slate-700">
                     Description:{" "}
                    <span className="font-medium">{complaint.description}</span>
                  </p>

                  
                  {complaint.photo_url && (
                    <div className="mt-4">
                      <p className="mb-2 text-sm font-semibold text-slate-700">
                        Attached Evidence:
                      </p>
                      <img 
                        src={complaint.photo_url} 
                        alt="Complaint evidence" 
                        className="max-h-64 rounded-xl border border-slate-200 object-cover shadow-sm"
                      />
                    </div>
                  )}
                
                    <p className="mt-1 text-sm text-slate-600"> 
                      Your complaint has been received and is waiting for review
                      by the food safety team.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-red-50 p-6">
                  <h2 className="text-lg font-bold text-red-900">
                    Complaint not found
                  </h2>

                  <p className="mt-2 text-red-800">
                    Please check your complaint ID and try again.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
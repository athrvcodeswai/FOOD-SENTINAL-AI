"use client";

import { useState } from "react";

export default function Report() {
  const [description, setDescription] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [complaintId, setComplaintId] = useState("");
  const [location, setLocation] = useState("");
  
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();

  try {
    const response = await fetch("/api/complaints", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        description,
        location,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.error || "Something went wrong.");
      return;
    }

    setComplaintId(data.complaint.id);
    setSubmitted(true);
  } catch {
    alert("Unable to submit the complaint.");
  }
}

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-3xl bg-white p-8 shadow-sm sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
            Food Sentinel
          </p>

          <h1 className="mt-3 text-3xl font-bold text-slate-900">
            Report a Food Safety Complaint
          </h1>

          <p className="mt-3 text-slate-600">
            Tell us what happened. Your report can help protect people in your
            community.
          </p>

          {submitted ? (
            <div className="mt-8 rounded-2xl bg-green-50 p-6">
              <h2 className="text-lg font-bold text-green-900">
                Complaint submitted
              </h2>
              <p className="mt-2 text-green-800">
                Thank you. Your complaint has been received.
              </p>
              <p className="mt-4 font-semibold text-green-900">
                  Your Complaint ID: {complaintId}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 space-y-6">
              <div>
                <label
                  htmlFor="description"
                  className="block text-sm font-semibold text-slate-900"
                >
                  What happened?
                </label>

                <textarea
                  id="description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Describe the food safety issue..."
                  required
                  rows={6}
                  className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-black placeholder:text-slate-400 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <div>
                <label
                  htmlFor="photo"
                  className="block text-sm font-semibold text-slate-900"
                >
                  Upload a photo
                </label>

                <input
                  id="photo"
                  type="file"
                  accept="image/*"
                  className="mt-2 block w-full rounded-xl border border-slate-300 p-3 text-sm text-black file:text-black"
                />
              </div>

              <div>
                <label
                  htmlFor="location"
                  className="block text-sm font-semibold text-slate-900"
                >
                  Location
                </label>

                <input
                  id="location"
                  type="text"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)} 
                  placeholder="Enter the location"
                  required
                  className="mt-2 block w-full rounded-xl border border-slate-300 p-3 text-sm text-black file:text-black"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-green-700 px-5 py-3 font-semibold text-white transition hover:bg-green-800"
              >
                Submit Complaint
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
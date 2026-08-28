"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";

export default function ReportComplaint() {
  const router = useRouter();
  
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [contact, setContact] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [isFetchingLoc, setIsFetchingLoc] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successId, setSuccessId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    setIsFetchingLoc(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;
        setLat(latitude);
        setLng(longitude);

        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await res.json();
          if (data && data.display_name) {
            setLocation(data.display_name); 
          } else {
            setLocation(`${latitude}, ${longitude}`);
          }
        } catch (error) {
          console.error("Failed to fetch address", error);
          setLocation(`${latitude}, ${longitude}`);
        } finally {
          setIsFetchingLoc(false);
        }
      },
      (error) => {
        alert("Unable to retrieve location. Please type it manually.");
        setIsFetchingLoc(false);
      }
    );
  };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      formData.append("contact", contact);
      formData.append("description", description);
      formData.append("location", location);
      
      if (lat !== null && lng !== null) {
        formData.append("lat", lat.toString());
        formData.append("lng", lng.toString());
      }

      if (photo) {
        formData.append("photo", photo);
      }

      const response = await fetch("/api/complaints", {
        method: "POST",
        body: formData, 
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to submit complaint");
      }

      const data = await response.json();
      setSuccessId(data.complaint.id);
      
      setName("");
      setEmail("");
      setContact("");
      setDescription("");
      setLocation("");
      setPhoto(null);
      setLat(null);
      setLng(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

    } catch (error: any) {
      console.error("Submission error:", error);
      alert(error.message || "An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const handleCopy = () => {
    if (successId) {
      navigator.clipboard.writeText(successId);
      alert("Complaint ID copied to clipboard!");
    }
  };

  if (successId) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-12 flex items-center justify-center">
        <div className="rounded-3xl bg-white p-8 shadow-sm sm:p-10 max-w-md w-full text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Complaint Submitted</h2>
          <p className="mt-3 text-slate-600">Your complaint has been securely recorded.</p>
          <div className="mt-6 rounded-xl bg-slate-50 p-4 border border-slate-200">
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-1">Your Tracking ID</p>
            <p className="text-xl font-bold text-slate-900">{successId}</p>
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button onClick={handleCopy} className="w-full rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50 transition">
              Copy ID
            </button>
            <button onClick={() => router.push("/track")} className="w-full rounded-xl bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800 transition">
              Track Status
            </button>
          </div>
          <button onClick={() => setSuccessId(null)} className="mt-6 text-sm font-medium text-green-700 hover:underline">
            Submit another complaint
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-3xl bg-white p-8 shadow-sm sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-wider text-green-700">Food Sentinel</p>
          <h1 className="mt-3 text-3xl font-bold text-slate-900">Report a Food Safety Issue</h1>
          <p className="mt-3 text-slate-600">Please provide detailed information about the issue so our AI and inspectors can take rapid action.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-slate-900">Full Name</label>
                <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} required className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100" />
              </div>
              <div>
                <label htmlFor="contact" className="block text-sm font-semibold text-slate-900">Contact Number</label>
                <input id="contact" type="tel" value={contact} onChange={(e) => setContact(e.target.value)} required className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100" />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-slate-900">Email Address</label>
              <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100" />
            </div>

            <div>
              <label htmlFor="location" className="block text-sm font-semibold text-slate-900">Where did this happen?</label>
              <div className="mt-2 flex gap-2">
                <input
                  id="location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Restaurant name, street, or city"
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
                <button
                  type="button"
                  onClick={handleGetLocation}
                  disabled={isFetchingLoc}
                  className="shrink-0 rounded-xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-200 focus:ring-2 focus:ring-slate-200"
                >
                  {isFetchingLoc ? "Locating..." : "📍 Use GPS"}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-semibold text-slate-900">Issue Description</label>
              <textarea id="description" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe what you saw, smelled, or experienced..." required className="mt-2 w-full resize-none rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"></textarea>
            </div>

            <div>
              <label htmlFor="photo" className="block text-sm font-semibold text-slate-900">Upload Evidence (Photo)</label>
              <input 
                type="file" 
                id="photo" 
                accept="image/*" 
                ref={fileInputRef}
                onChange={(e) => setPhoto(e.target.files ? e.target.files[0] : null)}
                className="mt-2 block w-full text-sm text-slate-500 file:mr-4 file:rounded-full file:border-0 file:bg-green-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-green-700 hover:file:bg-green-100"
              />
            </div>

            <button type="submit" disabled={isSubmitting} className="w-full rounded-xl bg-green-700 px-5 py-4 font-semibold text-white transition hover:bg-green-800 disabled:opacity-70 disabled:cursor-not-allowed">
              {isSubmitting ? "Submitting securely..." : "Submit Complaint"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
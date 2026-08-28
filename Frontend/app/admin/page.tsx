"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import dynamic from "next/dynamic";

// Dynamically import the map to prevent "window is not defined" SSR errors
const MapComponent = dynamic(() => import("./MapComponent"), { ssr: false });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface Complaint {
  id: string;
  name: string;
  email: string;
  contact: string;
  description: string;
  location: string;
  lat: number | null;
  lng: number | null;
  status: string;
  photo_url: string | null;
  category: string;
  severity: string;
  ai_flags: string | null;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    async function checkAuthAndFetch() {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        router.push("/admin/login");
        return;
      }
      
      setIsAuthenticated(true);

      try {
        const res = await fetch("/api/complaints/admin/complaints");
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        setComplaints(data.complaints || []);
      } catch (error) {
        console.error("Dashboard fetch error:", error);
      } finally {
        setLoading(false);
      }
    }
    
    checkAuthAndFetch();
  }, [router]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/admin/login");
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    setComplaints((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: newStatus } : c))
    );

    try {
      const res = await fetch("/api/complaints/admin/complaints", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });

      if (!res.ok) throw new Error("Failed to update status");
    } catch (error) {
      console.error("Status update error:", error);
      alert("Failed to update status in the database.");
      window.location.reload(); 
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "Critical": return "bg-red-100 text-red-800 border-red-200";
      case "High": return "bg-orange-100 text-orange-800 border-orange-200";
      case "Medium": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default: return "bg-green-100 text-green-800 border-green-200";
    }
  };

  if (loading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-slate-500 font-medium animate-pulse">Verifying credentials & loading data...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Authority Dashboard</h1>
            <p className="mt-2 text-slate-600">Review and manage incoming food safety complaints.</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-slate-500">
              Total Records: {complaints.length}
            </span>
            <button 
              onClick={handleSignOut}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* HEATMAP SECTION */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Incident Heatmap</h2>
          <MapComponent complaints={complaints} />
        </div>

        {/* DATA TABLE SECTION */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-100 text-slate-900">
                <tr>
                  <th className="p-4 font-semibold whitespace-nowrap">ID & Location</th>
                  <th className="p-4 font-semibold whitespace-nowrap">Reporter Details</th>
                  <th className="p-4 font-semibold">Issue Analysis</th>
                  <th className="p-4 font-semibold">AI Flags</th>
                  <th className="p-4 font-semibold">Evidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {complaints.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50 transition">
                    <td className="p-4 align-top whitespace-nowrap">
                      <p className="font-semibold text-slate-900">{c.id}</p>
                      <p className="text-slate-500 capitalize">{c.location}</p>
                      <div className="mt-2">
                        <select
                          value={c.status}
                          onChange={(e) => handleStatusChange(c.id, e.target.value)}
                          className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
                        >
                          <option value="under_review">Under Review</option>
                          <option value="investigating">Investigating</option>
                          <option value="resolved">Resolved</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </div>
                    </td>
                    <td className="p-4 align-top whitespace-nowrap">
                      <p className="font-medium text-slate-900">{c.name}</p>
                      <p className="text-xs text-slate-500 mt-1">{c.email}</p>
                      <p className="text-xs text-slate-500">{c.contact}</p>
                    </td>
                    <td className="p-4 align-top min-w-[250px]">
                      <div className="flex flex-wrap gap-2 mb-2">
                        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 border border-blue-200">
                          {c.category || "Uncategorized"}
                        </span>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium border ${getSeverityColor(c.severity)}`}>
                          {c.severity || "Unknown"}
                        </span>
                      </div>
                      <p className="text-slate-700 text-sm mt-2">{c.description}</p>
                    </td>
                    <td className="p-4 align-top min-w-[200px]">
                      {c.ai_flags ? (
                        <div className="rounded-lg bg-red-50 p-3 border border-red-100 text-red-800 text-xs font-medium leading-relaxed">
                          {c.ai_flags}
                        </div>
                      ) : (
                        <span className="text-slate-400 text-xs italic">No flags detected</span>
                      )}
                    </td>
                    <td className="p-4 align-top">
                      {c.photo_url ? (
                        <a href={c.photo_url} target="_blank" rel="noreferrer" className="block">
                          <img 
                            src={c.photo_url} 
                            alt="Evidence" 
                            className="h-20 w-20 rounded-lg object-cover border border-slate-200 shadow-sm hover:opacity-80 transition" 
                          />
                        </a>
                      ) : (
                        <div className="h-20 w-20 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center">
                          <span className="text-slate-400 text-xs text-center px-2">No photo</span>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {complaints.length === 0 && (
              <div className="p-12 text-center text-slate-500 font-medium">
                No complaints found in the database.
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
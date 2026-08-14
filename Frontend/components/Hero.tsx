import Link from "next/link";

export default function Hero() {
  return (
    <section className="bg-gradient-to-br from-[#E8F5EE] via-white to-white">
      <div className="mx-auto max-w-7xl px-6 py-20 sm:py-28">
        <div className="max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-3 py-1 text-sm font-medium text-green-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            AI-powered food safety
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl">
            Report unsafe food.
            <br />
            <span className="text-green-700">Protect your community.</span>
          </h1>

          <p className="mt-6 text-lg text-slate-600 sm:text-xl">
            Powered by AI. Backed by FSSAI.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/report"
              className="rounded-lg bg-green-700 px-6 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-green-800"
            >
              Report a Complaint
            </Link>
              
            <Link
              href="/track"
              className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-center text-sm font-semibold text-slate-700 transition hover:border-green-700 hover:text-green-700"
            >
              Track My Complaint
            </Link>
          </div>

          <div className="mt-10 grid gap-4 border-t border-slate-200 pt-6 sm:grid-cols-3">
            <div className="flex items-center gap-3">
              <span className="text-xl">🔒</span>
              <span className="text-sm font-medium text-slate-600">
                Secure & Anonymous
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xl">⚡</span>
              <span className="text-sm font-medium text-slate-600">
                AI-Powered Analysis
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xl">📋</span>
              <span className="text-sm font-medium text-slate-600">
                Real-time Tracking
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
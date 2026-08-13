import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 h-14 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2"
              className="h-5 w-5"
            >
              <path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
          </div>

          <div className="leading-tight">
            <div className="text-sm font-bold tracking-tight text-slate-900">
              FOOD SENTINEL
            </div>
            <div className="text-[8px] font-medium tracking-wide text-slate-500">
              U.S. FOOD SAFETY PORTAL
            </div>
          </div>
        </Link>

        {/* Right side */}
        <div className="flex items-center gap-4">
          {/* Language selector */}
          <select
            aria-label="Select language"
            className="bg-transparent text-sm font-medium text-slate-600 outline-none"
            defaultValue="EN"
          >
            <option value="EN">EN</option>
            <option value="HI">हिंदी</option>
            <option value="TA">தமிழ்</option>
            <option value="TE">తెలుగు</option>
            <option value="BN">বাংলা</option>
          </select>

          {/* Inspector login */}
          <Link
            href="/inspector-login"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-600 hover:text-blue-600"
          >
            Inspector / Admin Login
          </Link>
        </div>
      </div>
    </nav>
  );
}
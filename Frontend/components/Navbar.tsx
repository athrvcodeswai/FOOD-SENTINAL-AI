import Link from "next/link";
import Image from "next/image";

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 h-16 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-6">
        
        {/* Logo */}
        <Link href="/" className="flex items-center h-full w-[220px] overflow-hidden">
          <Image
            src="/logo.png"
            alt="Food Sentinel AI"
            width={400}
            height={150}
            priority
            className="w-full h-full object-contain mix-blend-multiply scale-[1.6]"
          />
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
            href="/admin/login"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-600 hover:text-blue-600"
          >
            Food Inspector Login
          </Link>
        </div>
      </div>
    </nav>
  );
}
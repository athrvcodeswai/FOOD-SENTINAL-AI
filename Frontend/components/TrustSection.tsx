export default function TrustSection() {
  return (
    <section className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="overflow-hidden rounded-3xl bg-green-900 px-8 py-12 sm:px-12 sm:py-16">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-green-300">
                Built for public safety
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Technology that helps communities act faster.
              </h2>

              <p className="mt-5 max-w-xl text-base leading-7 text-green-100">
                Food Sentinel AI helps citizens report food safety concerns
                while giving inspectors the information they need to review
                and prioritize cases more efficiently.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-white/10 p-6 ring-1 ring-white/10">
                <div className="text-2xl">🛡️</div>
                <h3 className="mt-4 font-bold text-white">
                  Citizen-first
                </h3>
                <p className="mt-2 text-sm leading-6 text-green-100">
                  Simple reporting with privacy and transparency at the
                  center.
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 p-6 ring-1 ring-white/10">
                <div className="text-2xl">🤖</div>
                <h3 className="mt-4 font-bold text-white">
                  AI-assisted
                </h3>
                <p className="mt-2 text-sm leading-6 text-green-100">
                  AI supports inspectors with analysis and summaries.
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 p-6 ring-1 ring-white/10">
                <div className="text-2xl">🇮🇳</div>
                <h3 className="mt-4 font-bold text-white">
                  India-focused
                </h3>
                <p className="mt-2 text-sm leading-6 text-green-100">
                  Designed around India's food safety reporting ecosystem.
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 p-6 ring-1 ring-white/10">
                <div className="text-2xl">📈</div>
                <h3 className="mt-4 font-bold text-white">
                  Data-driven
                </h3>
                <p className="mt-2 text-sm leading-6 text-green-100">
                  Complaint trends can help identify recurring safety issues.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="mx-auto mt-6 max-w-2xl text-center text-xs leading-5 text-slate-500">
          AI-generated insights are intended to assist food safety officials
          and should not replace official inspection or regulatory decisions.
        </p>
      </div>
    </section>
  );
}
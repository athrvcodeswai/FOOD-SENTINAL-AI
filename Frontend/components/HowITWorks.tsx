const steps = [
  {
    number: "01",
    title: "Report the issue",
    description:
      "Submit a food safety complaint with photos, location, and a short description.",
    icon: "📸",
  },
  {
    number: "02",
    title: "AI analyzes it",
    description:
      "Our AI helps identify visible food safety risks and summarizes the complaint for inspectors.",
    icon: "🤖",
  },
  {
    number: "03",
    title: "Track the action",
    description:
      "Follow your complaint from submission through inspection and resolution.",
    icon: "📋",
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
            How it works
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            From report to resolution
          </h2>

          <p className="mt-4 text-slate-600">
            A simple process that helps citizens report problems and helps
            inspectors respond faster.
          </p>
        </div>

        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.number}
              className="relative rounded-2xl border border-slate-200 bg-white p-7 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-2xl">
                  {step.icon}
                </div>

                <span className="text-sm font-bold text-slate-300">
                  {step.number}
                </span>
              </div>

              <h3 className="mt-6 text-xl font-bold text-slate-900">
                {step.title}
              </h3>

              <p className="mt-3 leading-7 text-slate-600">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
const features = [
  {
    icon: "🤖",
    title: "AI-Powered Analysis",
    description:
      "Analyze submitted images and complaint details to identify potential food safety risks and help inspectors prioritize cases.",
  },
  {
    icon: "📍",
    title: "Location Intelligence",
    description:
      "Capture the complaint location and help inspectors understand where food safety issues are being reported.",
  },
  {
    icon: "🔎",
    title: "Transparent Tracking",
    description:
      "Citizens can follow their complaint status from submission to inspection and resolution.",
  },
  {
    icon: "👮",
    title: "Inspector Dashboard",
    description:
      "Give food safety officers a centralized view of complaints, AI summaries, priorities, and follow-up actions.",
  },
  {
    icon: "🔔",
    title: "Real-Time Updates",
    description:
      "Keep citizens informed when their complaint is received, reviewed, inspected, or resolved.",
  },
  {
    icon: "📊",
    title: "Safety Insights",
    description:
      "Turn complaint data into useful trends that can help authorities identify recurring food safety problems.",
  },
];

export default function Features() {
  return (
    <section className="bg-slate-50 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
            Built for food safety
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            One platform. Faster action.
          </h2>

          <p className="mt-4 text-slate-600">
            Food Sentinel connects citizens, AI-assisted analysis, and
            inspectors in one simple workflow.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-2xl">
                {feature.icon}
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                {feature.title}
              </h3>

              <p className="mt-3 leading-7 text-slate-600">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
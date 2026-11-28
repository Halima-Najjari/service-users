export default function AdminPlaceholderPage({ title, description }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
        <span className="text-xl">✦</span>
      </div>

      <h2 className="mt-5 text-xl font-semibold text-slate-950">
        {title}
      </h2>

      <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
        {description}
      </p>

      <div className="mt-6 inline-flex rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700">
        Module à venir
      </div>
    </section>
  );
}

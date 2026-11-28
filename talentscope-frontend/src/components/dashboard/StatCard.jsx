export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  tone = "indigo",
}) {
  const tones = {
    indigo: {
      gradient: "from-indigo-600 to-violet-700",
      shadow: "shadow-indigo-900/10",
      icon: "text-indigo-100",
    },
    emerald: {
      gradient: "from-emerald-600 to-teal-700",
      shadow: "shadow-emerald-900/10",
      icon: "text-emerald-100",
    },
    sky: {
      gradient: "from-sky-500 to-blue-700",
      shadow: "shadow-blue-900/10",
      icon: "text-sky-100",
    },
    amber: {
      gradient: "from-amber-500 to-orange-600",
      shadow: "shadow-orange-900/10",
      icon: "text-amber-100",
    },
  };

  const style = tones[tone] || tones.indigo;

  return (
    <article
      className={`relative min-h-36 overflow-hidden rounded-2xl bg-gradient-to-br ${style.gradient} p-5 text-white shadow-lg ${style.shadow}`}
    >
      <div className="relative z-10 flex h-full items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-white/85">{title}</p>

          <p className="mt-2 text-4xl font-bold tracking-tight">{value}</p>

          {description && (
            <p className="mt-2 text-xs text-white/80">{description}</p>
          )}
        </div>

        {Icon && (
          <div className="shrink-0 rounded-xl bg-white/15 p-3">
            <Icon size={25} strokeWidth={1.9} />
          </div>
        )}
      </div>

      {Icon && (
        <Icon
          size={100}
          strokeWidth={2}
          className="absolute -bottom-7 -right-5 text-white/10"
        />
      )}
    </article>
  );
}


function StatCard({ title, value, subtitle, icon: Icon, color }) {
  const colorStyles = {
    indigo: 'bg-indigo-50 text-indigo-600',
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    orange: 'bg-orange-50 text-orange-600',
  };

  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 transition hover:shadow-md sm:p-5 lg:p-6">

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 sm:text-sm">
            {title}
          </p>

          <h3 className="mt-2 break-words text-2xl font-bold text-slate-800 sm:mt-3 sm:text-3xl">
            {value}
          </h3>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${
            colorStyles[color] || colorStyles.indigo
          }`}
        >
          {Icon && <Icon size={23} />}
        </div>
      </div>

      {subtitle && (
        <p className="mt-3 break-words text-xs text-slate-400 sm:mt-4">
          {subtitle}
        </p>
      )}

    </div>
  );
}

export default StatCard;

export default function StatCard({ icon: Icon, label, value, suffix = '', accent = 'primary' }) {
  const accents = {
    primary: 'bg-primary-50 dark:bg-primary-950 text-primary-600 dark:text-primary-400',
    green: 'bg-green-50 dark:bg-green-950 text-green-600 dark:text-green-400',
    red: 'bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400',
    amber: 'bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400',
  };
  return (
    <div className="card p-5 flex items-center gap-4 animate-fadeIn">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${accents[accent]}`}>
        {Icon && <Icon size={22} />}
      </div>
      <div className="min-w-0">
        <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{label}</p>
        <p className="text-2xl font-bold text-gray-900 dark:text-white">
          {value}
          {suffix}
        </p>
      </div>
    </div>
  );
}

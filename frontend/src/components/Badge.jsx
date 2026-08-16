const COLORS = {
  present: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400',
  paid: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400',
  active: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400',
  success: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400',
  absent: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400',
  overdue: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400',
  error: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400',
  late: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400',
  pending: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400',
  warning: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400',
  not_marked: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  info: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400',
};

const LABELS = {
  not_marked: 'Not marked',
};

export default function Badge({ status, children }) {
  const cls = COLORS[status] || COLORS.info;
  const label = children ?? LABELS[status] ?? (status ? status[0].toUpperCase() + status.slice(1) : '');
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold capitalize ${cls}`}>
      {label}
    </span>
  );
}

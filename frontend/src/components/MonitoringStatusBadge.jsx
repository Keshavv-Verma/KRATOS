const STATUS_STYLES = {
  up: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
  down: 'bg-red-500/15 text-red-400 border-red-500/25',
  unknown: 'bg-gray-500/15 text-gray-400 border-gray-500/25',
};

const STATUS_LABELS = {
  up: 'Up',
  down: 'Down',
  unknown: 'Unknown',
};

const MonitoringStatusBadge = ({ status = 'unknown', size = 'sm' }) => {
  const key = STATUS_STYLES[status] ? status : 'unknown';
  const sizeClass = size === 'xs'
    ? 'text-[10px] px-1.5 py-0.5'
    : 'text-[11px] px-2 py-0.5';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold tracking-wide border rounded ${sizeClass} ${STATUS_STYLES[key]}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          key === 'up' ? 'bg-emerald-400' : key === 'down' ? 'bg-red-400' : 'bg-gray-500'
        }`}
      />
      {STATUS_LABELS[key]}
    </span>
  );
};

export default MonitoringStatusBadge;
export { STATUS_STYLES, STATUS_LABELS };

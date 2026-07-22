import { formatDistanceToNow } from 'date-fns';
import MonitoringStatusBadge from './MonitoringStatusBadge';

const METHOD_COLORS = {
  GET: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-emerald-500/5',
  POST: 'bg-blue-500/10 text-blue-400 border-blue-500/30 shadow-blue-500/5',
  PUT: 'bg-amber-500/10 text-amber-400 border-amber-500/30 shadow-amber-500/5',
  PATCH: 'bg-purple-500/10 text-purple-400 border-purple-500/30 shadow-purple-500/5',
  DELETE: 'bg-red-500/10 text-red-400 border-red-500/30 shadow-red-500/5',
  HEAD: 'bg-gray-500/10 text-gray-300 border-gray-500/30 shadow-gray-500/5',
  OPTIONS: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30 shadow-cyan-500/5',
  TRACE: 'bg-pink-500/10 text-pink-400 border-pink-500/30 shadow-pink-500/5',
};

const safeFormatDate = (dateVal) => {
  if (!dateVal) return null;
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return null;
    return formatDistanceToNow(d, { addSuffix: true });
  } catch {
    return null;
  }
};

const EndpointRow = ({ endpoint, onClick }) => {
  if (!endpoint) return null;
  const methodClass = METHOD_COLORS[endpoint.method] || METHOD_COLORS.GET;
  const health = endpoint.monitoringStatus || {};
  const monitoringOn = Boolean(endpoint.monitoringEnabled);
  const formattedTime = safeFormatDate(health.lastCheckedAt);

  return (
    <tr
      onClick={() => onClick?.(endpoint)}
      className="border-b border-gray-800/60 hover:bg-gray-900/60 cursor-pointer transition-all group"
    >
      {/* Method Pill */}
      <td className="px-4 py-3.5 whitespace-nowrap">
        <span className={`inline-flex px-2.5 py-0.5 text-xs font-mono font-bold tracking-wider border rounded-md shadow-sm ${methodClass}`}>
          {endpoint.method}
        </span>
      </td>

      {/* Path & Deprecated Tag */}
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-2">
          <code className="text-xs text-gray-100 font-mono font-medium group-hover:text-indigo-400 transition-colors">
            {endpoint.path}
          </code>
          {endpoint.deprecated && (
            <span className="text-[10px] uppercase font-mono tracking-wider text-amber-400 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.2 rounded">
              Deprecated
            </span>
          )}
        </div>
      </td>

      {/* Summary */}
      <td className="px-4 py-3.5 text-xs text-gray-400 max-w-[220px] truncate">
        {endpoint.summary || <span className="text-gray-600 italic">—</span>}
      </td>

      {/* Monitoring Status Badge */}
      <td className="px-4 py-3.5 whitespace-nowrap">
        {monitoringOn ? (
          <MonitoringStatusBadge status={health.currentStatus || 'unknown'} size="xs" />
        ) : (
          <span className="text-xs text-gray-600 font-mono">—</span>
        )}
      </td>

      {/* Last Checked */}
      <td className="px-4 py-3.5 text-xs text-gray-400 whitespace-nowrap font-mono">
        {formattedTime ? formattedTime : <span className="text-gray-600">—</span>}
      </td>

      {/* Response Speed */}
      <td className="px-4 py-3.5 text-xs text-gray-300 font-mono whitespace-nowrap">
        {health.lastResponseTime != null ? (
          <span className="bg-black/60 border border-gray-800 px-2 py-0.5 rounded text-gray-300">
            {health.lastResponseTime} ms
          </span>
        ) : (
          <span className="text-gray-600">—</span>
        )}
      </td>

      {/* Active State */}
      <td className="px-4 py-3.5 whitespace-nowrap">
        <span
          className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full border ${
            monitoringOn
              ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10 font-bold'
              : 'text-gray-500 border-gray-800 bg-gray-900/40'
          }`}
        >
          {monitoringOn ? 'Active' : 'Off'}
        </span>
      </td>
    </tr>
  );
};

export default EndpointRow;
export { METHOD_COLORS };

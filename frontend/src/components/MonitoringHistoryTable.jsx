import { format } from 'date-fns';
import MonitoringStatusBadge from './MonitoringStatusBadge';

const MonitoringHistoryTable = ({
  results = [],
  loading = false,
  pagination,
  onPageChange,
}) => {
  const page = pagination?.page || 1;
  const totalPages = pagination?.totalPages || 1;
  const total = pagination?.total || 0;

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
      <div className="p-4 border-b border-gray-800 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">Monitoring History</h3>
          <p className="text-xs text-gray-500 mt-0.5">{total} check(s)</p>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-gray-500 text-sm">Loading history...</div>
      ) : results.length === 0 ? (
        <div className="py-16 text-center text-gray-500 text-sm">
          No monitoring checks recorded yet.
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-800 text-xs uppercase tracking-wider text-gray-500">
                  <th className="px-4 py-3 font-semibold">Timestamp</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">HTTP</th>
                  <th className="px-4 py-3 font-semibold">Response Time</th>
                  <th className="px-4 py-3 font-semibold">Attempt</th>
                  <th className="px-4 py-3 font-semibold">Error</th>
                </tr>
              </thead>
              <tbody>
                {results.map((row) => (
                  <tr key={row.id} className="border-b border-gray-800/80 hover:bg-white/[0.02]">
                    <td className="px-4 py-3 text-sm text-gray-300 whitespace-nowrap">
                      {row.timestamp
                        ? format(new Date(row.timestamp), 'MMM d, yyyy HH:mm:ss')
                        : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <MonitoringStatusBadge status={row.success ? 'up' : 'down'} size="xs" />
                    </td>
                    <td className="px-4 py-3 text-sm font-mono text-gray-300">
                      {row.statusCode || '—'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-300">
                      {row.responseTime != null ? `${row.responseTime} ms` : '—'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      #{row.attemptNumber || 1}
                    </td>
                    <td className="px-4 py-3 text-sm text-red-400/80 max-w-[240px] truncate">
                      {row.errorMessage || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="p-4 border-t border-gray-800 flex items-center justify-between">
              <p className="text-xs text-gray-500">
                Page {page} of {totalPages}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => onPageChange?.(page - 1)}
                  className="px-3 py-1.5 text-sm bg-black border border-gray-700 rounded-lg text-gray-300 hover:border-gray-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => onPageChange?.(page + 1)}
                  className="px-3 py-1.5 text-sm bg-black border border-gray-700 rounded-lg text-gray-300 hover:border-gray-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MonitoringHistoryTable;

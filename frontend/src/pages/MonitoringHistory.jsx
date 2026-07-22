import { useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEndpoint } from '../hooks/useEndpoints';
import { useMonitoring } from '../hooks/useMonitoring';
import MonitoringHistoryTable from '../components/MonitoringHistoryTable';
import MonitoringStatusBadge from '../components/MonitoringStatusBadge';
import { METHOD_COLORS } from '../components/EndpointRow';

const MonitoringHistory = () => {
  const { id: projectId, endpointId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const { endpoint, loading: endpointLoading } = useEndpoint(endpointId);
  const {
    monitoringConfig,
    monitoringStatus,
    history,
    pagination,
    historyLoading,
    fetchHistory,
    fetchStatus,
  } = useMonitoring(endpointId, {
    poll: true,
    pollHistory: true,
    pollIntervalMs: 8_000,
    historyPage: page,
    historyLimit: 20,
  });

  useEffect(() => {
    if (endpointId) {
      fetchHistory(page, 20);
      fetchStatus();
    }
  }, [endpointId, page, fetchHistory, fetchStatus]);

  const handlePageChange = (nextPage) => {
    setSearchParams({ page: String(nextPage) });
  };

  const methodClass = METHOD_COLORS[endpoint?.method] || METHOD_COLORS.GET;

  return (
    <div className="min-h-screen bg-brand-bg text-white">
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => navigate(`/projects/${projectId}`)}
              className="text-xs text-gray-500 hover:text-gray-300 transition-colors mb-1"
            >
              ← Back to project
            </button>
            <h1 className="text-xl font-semibold text-white">Monitoring History</h1>
            {endpoint && (
              <div className="flex items-center gap-2 mt-1 min-w-0">
                <span className={`inline-flex px-2 py-0.5 text-[11px] font-bold tracking-wide border rounded ${methodClass}`}>
                  {endpoint.method}
                </span>
                <code className="text-sm text-gray-300 font-mono truncate">{endpoint.path}</code>
              </div>
            )}
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {monitoringConfig?.enabled != null && (
              <span
                className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded border ${
                  monitoringConfig.enabled
                    ? 'text-emerald-400 border-emerald-500/25 bg-emerald-500/10'
                    : 'text-gray-500 border-gray-700'
                }`}
              >
                {monitoringConfig.enabled ? 'Monitoring On' : 'Off'}
              </span>
            )}
            <MonitoringStatusBadge status={monitoringStatus?.currentStatus || 'unknown'} />
            <span className="text-sm text-gray-500 hidden sm:inline">{user?.name}</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {endpointLoading ? (
          <div className="text-center text-gray-500 py-16">Loading endpoint...</div>
        ) : (
          <MonitoringHistoryTable
            results={history}
            loading={historyLoading && history.length === 0}
            pagination={pagination}
            onPageChange={handlePageChange}
          />
        )}
      </main>
    </div>
  );
};

export default MonitoringHistory;

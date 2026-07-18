import { METHOD_COLORS } from './EndpointRow';

const ProbableEndpointsReview = ({ endpoints = [], onImport, onIgnore, loadingId }) => {
  if (!endpoints.length) return null;

  return (
    <div className="bg-gray-900 border border-amber-500/20 rounded-lg p-6 mb-8">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-white mb-1">Possible Endpoints Detected</h3>
        <p className="text-sm text-gray-400">
          These candidates scored between 70–100. Import or ignore each one.
        </p>
      </div>

      <div className="space-y-3">
        {endpoints.map((endpoint) => {
          const methodClass = METHOD_COLORS[endpoint.method] || METHOD_COLORS.GET;
          const busy = loadingId === endpoint.id;

          return (
            <div
              key={endpoint.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-black/40 border border-gray-800 rounded-lg px-4 py-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`inline-flex px-2 py-0.5 text-[11px] font-bold tracking-wide border rounded ${methodClass}`}>
                    {endpoint.method}
                  </span>
                  <code className="text-sm text-gray-200 font-mono truncate">{endpoint.path}</code>
                  <span className="text-[10px] text-amber-400/80 border border-amber-500/20 px-1.5 py-0.5 rounded">
                    score {endpoint.confidenceScore ?? '—'}
                  </span>
                </div>
                <p className="text-xs text-gray-500 truncate">
                  {endpoint.summary || 'No summary'}
                </p>
              </div>

              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onImport?.(endpoint)}
                  className="px-3 py-1.5 text-xs font-semibold bg-white text-black rounded-lg hover:bg-gray-200 disabled:opacity-50 transition-colors"
                >
                  {busy ? '...' : '✓ Import'}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onIgnore?.(endpoint)}
                  className="px-3 py-1.5 text-xs font-semibold text-gray-400 border border-gray-700 rounded-lg hover:text-white hover:border-gray-500 disabled:opacity-50 transition-colors"
                >
                  ✗ Ignore
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProbableEndpointsReview;

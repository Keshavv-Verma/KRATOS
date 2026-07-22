import { METHOD_COLORS } from './EndpointRow';

const ProbableEndpointsReview = ({ endpoints = [], onImport, onIgnore, loadingId }) => {
  if (!endpoints.length) return null;

  return (
    <div className="bg-brand-card/90 border border-amber-500/30 rounded-2xl p-6 mb-8 shadow-xl space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-amber-500/20">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Possible Endpoints Detected</h3>
            <p className="text-xs text-gray-400">
              Scanned route candidates scored high confidence ({endpoints.length} pending review)
            </p>
          </div>
        </div>

        <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
          Review Required
        </span>
      </div>

      <div className="space-y-2.5">
        {endpoints.map((endpoint) => {
          const methodClass = METHOD_COLORS[endpoint.method] || METHOD_COLORS.GET;
          const busy = loadingId === endpoint.id;

          return (
            <div
              key={endpoint.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-black/60 border border-gray-800 rounded-xl p-3.5 hover:border-gray-700 transition-all"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className={`inline-flex px-2 py-0.5 text-xs font-mono font-bold tracking-wide border rounded ${methodClass}`}>
                    {endpoint.method}
                  </span>
                  <code className="text-xs text-white font-mono font-medium truncate">{endpoint.path}</code>
                  <span className="text-[10px] font-mono font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-md">
                    Confidence: {endpoint.confidenceScore ?? '75'}%
                  </span>
                </div>
                <p className="text-xs text-gray-400 truncate">
                  {endpoint.summary || 'Detected probable API endpoint'}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onImport?.(endpoint)}
                  className="px-3.5 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg disabled:opacity-50 transition-all flex items-center gap-1 shadow-sm"
                >
                  {busy ? 'Importing...' : '✓ Import'}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onIgnore?.(endpoint)}
                  className="px-3.5 py-1.5 text-xs font-semibold text-gray-400 bg-gray-900 border border-gray-700 rounded-lg hover:text-white hover:border-gray-500 disabled:opacity-50 transition-all flex items-center gap-1"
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

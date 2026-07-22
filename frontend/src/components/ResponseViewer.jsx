import { useState } from 'react';

const ResponseViewer = ({ response }) => {
  const [copiedBody, setCopiedBody] = useState(false);

  if (!response) {
    return (
      <div className="bg-black/40 border border-dashed border-gray-800 rounded-xl p-8 text-center">
        <svg className="w-8 h-8 text-gray-600 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <p className="text-xs text-gray-500 font-medium">No response data captured.</p>
        <p className="text-[11px] text-gray-600 mt-1">Click "Test Endpoint Now" to send a live request and view the server response.</p>
      </div>
    );
  }

  const { success, status, statusText, headers, data, responseTime, size, error } = response;
  const is2xx = status >= 200 && status < 300;
  const bodyText = typeof data === 'object' ? JSON.stringify(data, null, 2) : String(data ?? '');

  const handleCopyBody = () => {
    navigator.clipboard.writeText(bodyText);
    setCopiedBody(true);
    setTimeout(() => setCopiedBody(false), 2000);
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Response Status Metrics Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-brand-card/90 border border-brand-border rounded-xl p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          {/* Status Badge */}
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-mono font-bold tracking-wide border shadow-sm ${
            is2xx || success
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
              : 'bg-red-500/10 text-red-400 border-red-500/30'
          }`}>
            <span className={`w-2 h-2 rounded-full ${is2xx || success ? 'bg-emerald-400' : 'bg-red-400'}`} />
            {status || (success ? '200' : '500')} {statusText || (success ? 'OK' : 'Error')}
          </span>

          {/* Response Time Badge */}
          {responseTime != null && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-black/60 border border-gray-800 text-xs font-mono text-gray-300">
              <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{responseTime} ms</span>
            </span>
          )}

          {/* Size Badge */}
          {size != null && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-black/60 border border-gray-800 text-xs font-mono text-gray-300">
              <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
              </svg>
              <span>{size} B</span>
            </span>
          )}
        </div>

        {error && (
          <span className="text-xs text-red-400 font-mono bg-red-500/10 border border-red-500/20 px-2.5 py-1 rounded-md">
            {error}
          </span>
        )}
      </div>

      {/* Response Headers */}
      {headers && Object.keys(headers).length > 0 && (
        <div className="bg-brand-card/80 border border-brand-border rounded-xl p-4">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2.5">Response Headers</h4>
          <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {Object.entries(headers).map(([key, value]) => (
              <div key={key} className="flex items-start gap-2 text-xs font-mono bg-black/50 p-2 rounded-md border border-gray-800/60">
                <span className="text-indigo-400 font-semibold min-w-[140px] truncate">{key}:</span>
                <span className="text-gray-300 break-all">{value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Response Body Block */}
      {data !== null && data !== undefined && (
        <div className="relative group">
          <div className="flex items-center justify-between bg-gray-900/90 px-4 py-2 rounded-t-xl border-t border-x border-gray-800 text-xs font-mono text-gray-400">
            <span>Response Body</span>
            <button
              type="button"
              onClick={handleCopyBody}
              className="flex items-center gap-1 text-gray-400 hover:text-white transition-colors"
            >
              {copiedBody ? (
                <>
                  <svg className="w-3.5 h-3.5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-emerald-400 font-sans text-xs">Copied!</span>
                </>
              ) : (
                <>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  <span className="font-sans text-xs">Copy</span>
                </>
              )}
            </button>
          </div>
          <pre className="bg-black/90 border border-gray-800 rounded-b-xl p-4 text-xs text-gray-200 font-mono overflow-x-auto whitespace-pre-wrap break-all max-h-96 overflow-y-auto leading-relaxed selection:bg-indigo-500/30">
            {bodyText}
          </pre>
        </div>
      )}
    </div>
  );
};

export default ResponseViewer;

import { METHOD_COLORS } from './EndpointRow';

const Section = ({ title, children }) => (
  <div className="mb-6">
    <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">{title}</h4>
    {children}
  </div>
);

const JsonBlock = ({ value }) => (
  <pre className="bg-black border border-gray-800 rounded-lg p-3 text-xs text-gray-300 overflow-x-auto max-h-64 overflow-y-auto font-mono whitespace-pre-wrap break-words">
    {typeof value === 'string' ? value : JSON.stringify(value, null, 2)}
  </pre>
);

const EndpointDetailsDrawer = ({ endpoint, isOpen, onClose }) => {
  if (!isOpen || !endpoint) return null;

  const methodClass = METHOD_COLORS[endpoint.method] || METHOD_COLORS.GET;
  const parameters = Array.isArray(endpoint.parameters) ? endpoint.parameters : [];
  const headerParams = parameters.filter((p) => p.in === 'header');
  const otherParams = parameters.filter((p) => p.in !== 'header');
  const hasSecurity = Array.isArray(endpoint.security)
    ? endpoint.security.length > 0
    : Boolean(endpoint.security);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <aside className="relative w-full max-w-lg h-full bg-gray-950 border-l border-gray-800 shadow-2xl overflow-y-auto">
        <div className="sticky top-0 z-10 bg-gray-950/95 backdrop-blur border-b border-gray-800 px-5 py-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className={`inline-flex px-2 py-0.5 text-[11px] font-bold tracking-wide border rounded ${methodClass}`}>
                {endpoint.method}
              </span>
              {endpoint.deprecated && (
                <span className="text-[10px] uppercase tracking-wider text-amber-500 border border-amber-500/20 px-1.5 py-0.5 rounded">
                  Deprecated
                </span>
              )}
            </div>
            <code className="text-sm text-white font-mono break-all">{endpoint.path}</code>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-1"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-5">
          <Section title="Summary">
            <p className="text-sm text-gray-300">{endpoint.summary || 'No summary provided.'}</p>
          </Section>

          <Section title="Description">
            <p className="text-sm text-gray-400 whitespace-pre-wrap">
              {endpoint.description || 'No description provided.'}
            </p>
          </Section>

          {endpoint.operationId && (
            <Section title="Operation ID">
              <code className="text-sm text-gray-300 font-mono">{endpoint.operationId}</code>
            </Section>
          )}

          {endpoint.tags?.length > 0 && (
            <Section title="Tags">
              <div className="flex flex-wrap gap-1.5">
                {endpoint.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs px-2 py-0.5 rounded bg-white/5 border border-white/10 text-gray-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </Section>
          )}

          <Section title="Parameters">
            {otherParams.length === 0 ? (
              <p className="text-sm text-gray-500">No parameters.</p>
            ) : (
              <div className="space-y-2">
                {otherParams.map((param, idx) => (
                  <div key={`${param.name}-${idx}`} className="bg-black border border-gray-800 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm text-white font-medium">{param.name}</span>
                      <span className="text-[10px] uppercase text-gray-500 border border-gray-700 px-1.5 py-0.5 rounded">
                        {param.in || 'unknown'}
                      </span>
                      {param.required && (
                        <span className="text-[10px] uppercase text-red-400">required</span>
                      )}
                    </div>
                    {param.description && (
                      <p className="text-xs text-gray-500 mb-1">{param.description}</p>
                    )}
                    {(param.type || param.schema) && (
                      <code className="text-[11px] text-gray-400 font-mono">
                        {param.type || param.schema?.type || 'object'}
                      </code>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Section>

          <Section title="Headers">
            {headerParams.length === 0 ? (
              <p className="text-sm text-gray-500">No header parameters.</p>
            ) : (
              <div className="space-y-2">
                {headerParams.map((param, idx) => (
                  <div key={`${param.name}-h-${idx}`} className="bg-black border border-gray-800 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-white font-medium">{param.name}</span>
                      {param.required && (
                        <span className="text-[10px] uppercase text-red-400">required</span>
                      )}
                    </div>
                    {param.description && (
                      <p className="text-xs text-gray-500 mt-1">{param.description}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Section>

          <Section title="Request Body">
            {endpoint.requestBody ? (
              <JsonBlock value={endpoint.requestBody} />
            ) : (
              <p className="text-sm text-gray-500">No request body.</p>
            )}
          </Section>

          <Section title="Responses">
            {endpoint.responses && Object.keys(endpoint.responses).length > 0 ? (
              <JsonBlock value={endpoint.responses} />
            ) : (
              <p className="text-sm text-gray-500">No responses defined.</p>
            )}
          </Section>

          <Section title="Authentication Requirements">
            {hasSecurity ? (
              <JsonBlock value={endpoint.security} />
            ) : (
              <p className="text-sm text-gray-500">No authentication requirements specified.</p>
            )}
          </Section>
        </div>
      </aside>
    </div>
  );
};

export default EndpointDetailsDrawer;

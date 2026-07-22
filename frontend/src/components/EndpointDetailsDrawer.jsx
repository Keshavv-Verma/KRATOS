import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { METHOD_COLORS } from './EndpointRow';
import { useEndpointConfiguration } from '../hooks/useEndpointConfiguration';
import { useMonitoring } from '../hooks/useMonitoring';
import { useToast } from '../context/ToastContext';
import RequestBuilder from './RequestBuilder';
import ResponseViewer from './ResponseViewer';
import MonitoringSettings from './MonitoringSettings';
import MonitoringStatusBadge from './MonitoringStatusBadge';

const METHOD_GLOW = {
  GET: 'shadow-emerald-500/10 border-emerald-500/30 text-emerald-400 bg-emerald-500/10',
  POST: 'shadow-blue-500/10 border-blue-500/30 text-blue-400 bg-blue-500/10',
  PUT: 'shadow-amber-500/10 border-amber-500/30 text-amber-400 bg-amber-500/10',
  PATCH: 'shadow-purple-500/10 border-purple-500/30 text-purple-400 bg-purple-500/10',
  DELETE: 'shadow-red-500/10 border-red-500/30 text-red-400 bg-red-500/10',
  HEAD: 'shadow-gray-500/10 border-gray-500/30 text-gray-300 bg-gray-500/10',
  OPTIONS: 'shadow-cyan-500/10 border-cyan-500/30 text-cyan-400 bg-cyan-500/10',
  TRACE: 'shadow-pink-500/10 border-pink-500/30 text-pink-400 bg-pink-500/10',
};

const Section = ({ title, icon, children, badge }) => (
  <div className="bg-brand-card/70 border border-brand-border/80 rounded-xl p-5 shadow-sm transition-all hover:border-gray-800">
    <div className="flex items-center justify-between mb-3.5 pb-2 border-b border-gray-800/60">
      <div className="flex items-center gap-2">
        {icon && <span className="text-gray-400">{icon}</span>}
        <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400">{title}</h4>
      </div>
      {badge && (
        <span className="text-[10px] uppercase font-mono tracking-wider px-2 py-0.5 rounded-full bg-gray-800 text-gray-400 border border-gray-700">
          {badge}
        </span>
      )}
    </div>
    {children}
  </div>
);

const JsonBlock = ({ value, title }) => {
  const [copied, setCopied] = useState(false);
  const textContent = typeof value === 'string' ? value : JSON.stringify(value, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(textContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group">
      <div className="flex items-center justify-between bg-gray-900/90 px-3.5 py-1.5 rounded-t-lg border-t border-x border-gray-800/90 text-[11px] font-mono text-gray-400">
        <span>{title || 'JSON Payload'}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 text-gray-400 hover:text-white transition-colors"
        >
          {copied ? (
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
      <pre className="bg-black/90 border border-gray-800/90 rounded-b-lg p-4 text-xs text-emerald-400/90 overflow-x-auto max-h-72 overflow-y-auto font-mono whitespace-pre-wrap break-words leading-relaxed selection:bg-emerald-500/20">
        {textContent}
      </pre>
    </div>
  );
};

const EndpointDetailsDrawer = ({ endpoint, isOpen, onClose, onMonitoringChange }) => {
  const [activeTab, setActiveTab] = useState('details');
  const [copiedPath, setCopiedPath] = useState(false);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const endpointId = endpoint?.id;
  const { updateConfig, testRequest, testing, testResult } = useEndpointConfiguration(endpointId);
  const {
    monitoringConfig,
    monitoringStatus,
    saving: monitoringSaving,
    error: monitoringError,
    enable,
    disable,
    updateConfig: updateMonitoring,
    fetchStatus,
  } = useMonitoring(endpointId, {
    poll: Boolean(isOpen),
    pollIntervalMs: 8_000,
    onStatusChange: () => {
      onMonitoringChange?.();
    },
  });

  if (!isOpen || !endpoint) return null;

  const methodBadgeStyle = METHOD_GLOW[endpoint.method] || METHOD_GLOW.GET;
  const parameters = Array.isArray(endpoint.parameters) ? endpoint.parameters : [];
  const headerParams = parameters.filter((p) => p.in === 'header');
  const otherParams = parameters.filter((p) => p.in !== 'header');
  const hasSecurity = Array.isArray(endpoint.security)
    ? endpoint.security.length > 0
    : Boolean(endpoint.security);

  const handleCopyPath = () => {
    navigator.clipboard.writeText(endpoint.path);
    setCopiedPath(true);
    setTimeout(() => setCopiedPath(false), 2000);
  };

  const refreshSoon = () => {
    [3_000, 8_000, 15_000].forEach((delay) => {
      setTimeout(() => fetchStatus({ silent: true }), delay);
    });
  };

  const handleMonitoringSave = async (config) => {
    try {
      await updateMonitoring(config);
      showToast('Monitoring settings saved');
      onMonitoringChange?.();
      refreshSoon();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save monitoring settings', 'error');
    }
  };

  const handleMonitoringEnable = async (config) => {
    try {
      await enable(config);
      showToast('Monitoring enabled');
      onMonitoringChange?.();
      refreshSoon();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to enable monitoring', 'error');
    }
  };

  const handleMonitoringDisable = async () => {
    try {
      await disable();
      showToast('Monitoring disabled');
      onMonitoringChange?.();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to disable monitoring', 'error');
    }
  };

  const handleViewHistory = () => {
    navigate(`/projects/${endpoint.projectId}/endpoints/${endpointId}/monitoring`);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end animate-fadeIn">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity" 
        onClick={onClose} 
      />

      {/* Drawer Panel */}
      <aside className="relative w-full max-w-2xl lg:max-w-3xl xl:max-w-4xl h-full bg-brand-bg border-l border-gray-800/90 shadow-2xl flex flex-col z-10">
        
        {/* Header Bar */}
        <div className="sticky top-0 z-20 bg-brand-bg/95 backdrop-blur-xl border-b border-gray-800/80 px-6 pt-5 pb-4">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5 mb-2.5">
                <span className={`inline-flex items-center px-2.5 py-0.5 text-xs font-bold font-mono tracking-wider border rounded-md shadow-sm ${methodBadgeStyle}`}>
                  {endpoint.method}
                </span>
                
                {endpoint.deprecated && (
                  <span className="text-[10px] uppercase font-semibold tracking-wider text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-md">
                    Deprecated
                  </span>
                )}

                <MonitoringStatusBadge
                  status={
                    monitoringStatus?.currentStatus
                    || endpoint.monitoringStatus?.currentStatus
                    || 'unknown'
                  }
                  size="sm"
                />
              </div>

              {/* Endpoint Path with Copy button */}
              <div className="flex items-center gap-2 bg-black/60 border border-gray-800/80 rounded-lg px-3 py-2 group">
                <code className="text-sm font-mono text-gray-100 break-all flex-1 selection:bg-brand-border">
                  {endpoint.path}
                </code>
                <button
                  onClick={handleCopyPath}
                  className="p-1 text-gray-400 hover:text-white hover:bg-gray-800/80 rounded transition-colors"
                  title="Copy path"
                >
                  {copiedPath ? (
                    <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Close Drawer Button */}
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white hover:bg-gray-800/80 p-2 rounded-lg transition-colors border border-transparent hover:border-gray-700/60"
              aria-label="Close drawer"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Segmented Top Navigation Bar */}
          <div className="flex bg-gray-950/90 border border-gray-800/80 p-1 rounded-xl gap-1">
            <button
              onClick={() => setActiveTab('details')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'details'
                  ? 'bg-gray-800 text-white shadow-md border border-gray-700/60'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/60'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Endpoint Details</span>
            </button>

            <button
              onClick={() => setActiveTab('configuration')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'configuration'
                  ? 'bg-gray-800 text-white shadow-md border border-gray-700/60'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/60'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
              <span>Request Builder</span>
            </button>

            <button
              onClick={() => setActiveTab('monitoring')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'monitoring'
                  ? 'bg-gray-800 text-white shadow-md border border-gray-700/60'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/60'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <span>Monitoring</span>
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'details' && (
            <div className="space-y-5 animate-fadeIn">
              {/* Summary & Description */}
              <Section 
                title="Overview" 
                icon={
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                  </svg>
                }
              >
                <div className="space-y-3">
                  <div>
                    <span className="text-[11px] font-semibold uppercase text-gray-500 block mb-1">Summary</span>
                    <p className="text-sm text-gray-200 leading-relaxed font-medium">
                      {endpoint.summary || 'No summary provided.'}
                    </p>
                  </div>
                  {endpoint.description && (
                    <div className="pt-2 border-t border-gray-800/60">
                      <span className="text-[11px] font-semibold uppercase text-gray-500 block mb-1">Description</span>
                      <p className="text-xs text-gray-400 leading-relaxed whitespace-pre-wrap">
                        {endpoint.description}
                      </p>
                    </div>
                  )}
                  {endpoint.operationId && (
                    <div className="pt-2 border-t border-gray-800/60 flex items-center gap-2">
                      <span className="text-[11px] font-semibold uppercase text-gray-500">Operation ID:</span>
                      <code className="text-xs text-brand-muted font-mono bg-black/50 px-2 py-0.5 rounded border border-gray-800">
                        {endpoint.operationId}
                      </code>
                    </div>
                  )}
                </div>
              </Section>

              {/* Tags */}
              {endpoint.tags?.length > 0 && (
                <Section 
                  title="Tags" 
                  icon={
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                  }
                  badge={`${endpoint.tags.length} tag${endpoint.tags.length > 1 ? 's' : ''}`}
                >
                  <div className="flex flex-wrap gap-2">
                    {endpoint.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs font-mono px-2.5 py-1 rounded-lg bg-gray-900 border border-gray-800 text-gray-300 shadow-sm flex items-center gap-1.5"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                        {tag}
                      </span>
                    ))}
                  </div>
                </Section>
              )}

              {/* Parameters */}
              <Section 
                title="URL & Query Parameters" 
                icon={
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v25a1 1 0 01-1 1H4a1 1 0 01-1-1V4z" />
                  </svg>
                }
                badge={`${otherParams.length} param${otherParams.length !== 1 ? 's' : ''}`}
              >
                {otherParams.length === 0 ? (
                  <p className="text-xs text-gray-500 italic">No path or query parameters specified.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {otherParams.map((param, idx) => (
                      <div key={`${param.name}-${idx}`} className="bg-black/70 border border-gray-800/80 rounded-lg p-3.5 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs text-white font-mono font-semibold">{param.name}</span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] uppercase font-mono font-medium text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-1.5 py-0.5 rounded">
                              {param.in || 'query'}
                            </span>
                            {param.required && (
                              <span className="text-[10px] uppercase font-mono font-semibold text-red-400 bg-red-500/10 border border-red-500/20 px-1.5 py-0.5 rounded">
                                required
                              </span>
                            )}
                          </div>
                        </div>
                        {param.description && (
                          <p className="text-xs text-gray-400 leading-snug">{param.description}</p>
                        )}
                        {(param.type || param.schema) && (
                          <div className="text-[11px] text-gray-500 font-mono">
                            Type: <span className="text-gray-300">{param.type || param.schema?.type || 'string'}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Section>

              {/* Header Parameters */}
              <Section 
                title="Header Parameters" 
                icon={
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                  </svg>
                }
                badge={`${headerParams.length} header${headerParams.length !== 1 ? 's' : ''}`}
              >
                {headerParams.length === 0 ? (
                  <p className="text-xs text-gray-500 italic">No header parameters required.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {headerParams.map((param, idx) => (
                      <div key={`${param.name}-h-${idx}`} className="bg-black/70 border border-gray-800/80 rounded-lg p-3.5 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-white font-mono font-semibold">{param.name}</span>
                          {param.required && (
                            <span className="text-[10px] uppercase font-mono font-semibold text-red-400 bg-red-500/10 border border-red-500/20 px-1.5 py-0.5 rounded">
                              required
                            </span>
                          )}
                        </div>
                        {param.description && (
                          <p className="text-xs text-gray-400">{param.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Section>

              {/* Request Body Specification */}
              <Section 
                title="Request Body Schema" 
                icon={
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                }
              >
                {endpoint.requestBody ? (
                  <JsonBlock value={endpoint.requestBody} title="Request Schema" />
                ) : (
                  <p className="text-xs text-gray-500 italic">No request body expected for this endpoint.</p>
                )}
              </Section>

              {/* Responses Specification */}
              <Section 
                title="Expected Responses" 
                icon={
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                }
              >
                {endpoint.responses && Object.keys(endpoint.responses).length > 0 ? (
                  <JsonBlock value={endpoint.responses} title="Response Definitions" />
                ) : (
                  <p className="text-xs text-gray-500 italic">No response definitions specified.</p>
                )}
              </Section>

              {/* Security Specification */}
              <Section 
                title="Authentication Requirements" 
                icon={
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                }
              >
                {hasSecurity ? (
                  <JsonBlock value={endpoint.security} title="Security Schemes" />
                ) : (
                  <p className="text-xs text-gray-500 italic">Public endpoint (No explicit security requirement).</p>
                )}
              </Section>
            </div>
          )}

          {activeTab === 'configuration' && (
            <div className="space-y-6 animate-fadeIn">
              <RequestBuilder
                endpoint={endpoint}
                onSave={async (config) => {
                  await updateConfig(config);
                }}
                onTest={async (config) => {
                  await updateConfig(config);
                  await testRequest();
                }}
                testing={testing}
              />

              {testResult && (
                <div className="pt-4 border-t border-gray-800/80">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-2">
                    <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Test Execution Result
                  </h4>
                  <ResponseViewer response={testResult} />
                </div>
              )}
            </div>
          )}

          {activeTab === 'monitoring' && (
            <div className="space-y-4 animate-fadeIn">
              {monitoringError && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded-xl p-4 flex items-center gap-3">
                  <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>{monitoringError}</span>
                </div>
              )}
              <MonitoringSettings
                config={monitoringConfig}
                status={monitoringStatus}
                saving={monitoringSaving}
                onSave={handleMonitoringSave}
                onEnable={handleMonitoringEnable}
                onDisable={handleMonitoringDisable}
                onViewHistory={handleViewHistory}
              />
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};

export default EndpointDetailsDrawer;

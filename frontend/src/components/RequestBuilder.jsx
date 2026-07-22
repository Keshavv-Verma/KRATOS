import { useState } from 'react';
import HeaderEditor from './HeaderEditor';
import QueryEditor from './QueryEditor';
import BodyEditor from './BodyEditor';
import AuthEditor from './AuthEditor';

const RequestBuilder = ({ endpoint, onSave, onTest, testing }) => {
  const [activeTab, setActiveTab] = useState('headers');
  const [config, setConfig] = useState(endpoint?.requestConfig || {
    headers: [],
    queryParams: [],
    pathParams: [],
    cookies: [],
    body: {
      type: 'none',
      content: '',
      contentType: 'application/json',
    },
    timeout: 30000,
    authentication: {
      type: 'none',
      apiKey: {
        name: 'X-API-Key',
        value: '',
        location: 'header',
      },
      bearer: {
        token: '',
      },
      basic: {
        username: '',
        password: '',
      },
    },
  });

  const handleSave = () => {
    onSave(config);
  };

  const handleTest = () => {
    onTest(config);
  };

  const updateConfig = (field, value) => {
    setConfig({ ...config, [field]: value });
  };

  const tabs = [
    { id: 'headers', label: 'Headers', badge: config.headers?.length || 0 },
    { id: 'query', label: 'Query Params', badge: config.queryParams?.length || 0 },
    { id: 'body', label: 'Body', badge: config.body?.type !== 'none' ? config.body?.type : null },
    { id: 'auth', label: 'Auth', badge: config.authentication?.type !== 'none' ? config.authentication?.type : null },
    { id: 'settings', label: 'Settings' },
  ];

  return (
    <div className="space-y-5">
      {/* Sub-Tab Navigation Bar */}
      <div className="flex border border-gray-800/80 bg-black/60 p-1 rounded-xl gap-1 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 shadow-sm'
                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/60'
            }`}
          >
            <span>{tab.label}</span>
            {tab.badge ? (
              <span className="text-[10px] font-mono px-1.5 py-0.2 bg-indigo-500/20 text-indigo-300 rounded border border-indigo-500/30">
                {tab.badge}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {/* Editor Content Box */}
      <div className="bg-brand-card/70 border border-brand-border/80 rounded-xl p-5 shadow-sm space-y-4">
        {activeTab === 'headers' && (
          <div>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-800/60">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">HTTP Headers</h3>
              <span className="text-[11px] text-gray-500 font-mono">Custom headers sent with request</span>
            </div>
            <HeaderEditor
              headers={config.headers}
              onChange={(headers) => updateConfig('headers', headers)}
            />
          </div>
        )}

        {activeTab === 'query' && (
          <div>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-800/60">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">Query Parameters</h3>
              <span className="text-[11px] text-gray-500 font-mono">URL query string values</span>
            </div>
            <QueryEditor
              queryParams={config.queryParams}
              onChange={(queryParams) => updateConfig('queryParams', queryParams)}
            />
          </div>
        )}

        {activeTab === 'body' && (
          <div>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-800/60">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">Request Body Payload</h3>
              <span className="text-[11px] text-gray-500 font-mono">HTTP request payload</span>
            </div>
            <BodyEditor
              body={config.body}
              onChange={(body) => updateConfig('body', body)}
            />
          </div>
        )}

        {activeTab === 'auth' && (
          <div>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-800/60">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">Authentication Configuration</h3>
              <span className="text-[11px] text-gray-500 font-mono">API keys & credentials</span>
            </div>
            <AuthEditor
              authentication={config.authentication}
              onChange={(authentication) => updateConfig('authentication', authentication)}
            />
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-gray-800/60">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">Execution Settings</h3>
              <span className="text-[11px] text-gray-500 font-mono">Timeout limits</span>
            </div>
            <div className="max-w-md">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 block mb-1">
                Request Timeout (milliseconds)
              </label>
              <input
                type="number"
                value={config.timeout}
                onChange={(e) => updateConfig('timeout', parseInt(e.target.value) || 30000)}
                min={1000}
                max={300000}
                className="w-full px-3 py-2 bg-black border border-gray-800 rounded-lg text-white text-xs font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all"
              />
              <span className="text-[10px] text-gray-500 mt-1 block">Maximum waiting time before timing out request (1000ms - 300000ms)</span>
            </div>
          </div>
        )}
      </div>

      {/* Action Footer Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
        <button
          type="button"
          onClick={handleSave}
          className="w-full sm:flex-1 px-4 py-2.5 bg-gray-800 text-gray-100 hover:bg-gray-700 hover:text-white rounded-xl text-xs font-semibold border border-gray-700/60 transition-all shadow-sm flex items-center justify-center gap-2"
        >
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
          </svg>
          <span>Save Configuration</span>
        </button>

        <button
          type="button"
          onClick={handleTest}
          disabled={testing}
          className="w-full sm:flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm shadow-indigo-500/20"
        >
          {testing ? (
            <>
              <svg className="w-4 h-4 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Executing Request...</span>
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Test Endpoint Now</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default RequestBuilder;

import { useState } from 'react';

const AUTH_TYPES = [
  { id: 'none', label: 'No Auth', description: 'No authentication headers' },
  { id: 'api-key', label: 'API Key', description: 'Header or Query Key' },
  { id: 'bearer', label: 'Bearer Token', description: 'Authorization: Bearer <token>' },
  { id: 'basic', label: 'Basic Auth', description: 'Base64 Username & Password' },
];

const AuthEditor = ({ authentication = {}, onChange }) => {
  const { type = 'none', apiKey = {}, bearer = {}, basic = {} } = authentication;
  const [showPassword, setShowPassword] = useState(false);

  const handleTypeChange = (newType) => {
    onChange({
      type: newType,
      apiKey: { name: 'X-API-Key', value: '', location: 'header' },
      bearer: { token: '' },
      basic: { username: '', password: '' },
    });
  };

  const handleApiKeyChange = (field, value) => {
    onChange({
      type,
      apiKey: { ...apiKey, [field]: value },
      bearer,
      basic,
    });
  };

  const handleBearerChange = (token) => {
    onChange({
      type,
      apiKey,
      bearer: { token },
      basic,
    });
  };

  const handleBasicChange = (field, value) => {
    onChange({
      type,
      apiKey,
      bearer,
      basic: { ...basic, [field]: value },
    });
  };

  return (
    <div className="space-y-5">
      {/* Auth Type Cards */}
      <div>
        <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 block mb-2">
          Authentication Mode
        </label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {AUTH_TYPES.map((auth) => (
            <button
              type="button"
              key={auth.id}
              onClick={() => handleTypeChange(auth.id)}
              className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                type === auth.id
                  ? 'bg-indigo-600/15 border-indigo-500 text-white shadow-sm ring-1 ring-indigo-500/50'
                  : 'bg-black/60 border-gray-800 text-gray-400 hover:border-gray-700 hover:text-gray-200'
              }`}
            >
              <span className="text-xs font-semibold block">{auth.label}</span>
              <span className="text-[10px] text-gray-500 block mt-1 leading-tight">{auth.description}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Auth Configuration Forms */}
      {type === 'api-key' && (
        <div className="bg-black/80 border border-gray-800/90 rounded-xl p-4 space-y-3.5 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 block mb-1">
                Header / Param Name
              </label>
              <input
                type="text"
                value={apiKey.name || 'X-API-Key'}
                onChange={(e) => handleApiKeyChange('name', e.target.value)}
                className="w-full px-3 py-2 bg-gray-900/90 border border-gray-800 rounded-lg text-white text-xs font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all"
                placeholder="X-API-Key"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 block mb-1">
                Location
              </label>
              <select
                value={apiKey.location || 'header'}
                onChange={(e) => handleApiKeyChange('location', e.target.value)}
                className="w-full px-3 py-2 bg-gray-900/90 border border-gray-800 rounded-lg text-white text-xs focus:outline-none focus:border-indigo-500 transition-all"
              >
                <option value="header">HTTP Header</option>
                <option value="query">URL Query Parameter</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 block mb-1">
              API Key Value
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={apiKey.value || ''}
                onChange={(e) => handleApiKeyChange('value', e.target.value)}
                className="w-full px-3 py-2 bg-gray-900/90 border border-gray-800 rounded-lg text-white text-xs font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all pr-10"
                placeholder="Enter API key string"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
              >
                {showPassword ? (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" /></svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {type === 'bearer' && (
        <div className="bg-black/80 border border-gray-800/90 rounded-xl p-4 space-y-2 animate-fadeIn">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 block">
            Bearer Token
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={bearer.token || ''}
              onChange={(e) => handleBearerChange(e.target.value)}
              className="w-full px-3 py-2 bg-gray-900/90 border border-gray-800 rounded-lg text-white text-xs font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all pr-10"
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
            >
              {showPassword ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" /></svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
              )}
            </button>
          </div>
        </div>
      )}

      {type === 'basic' && (
        <div className="bg-black/80 border border-gray-800/90 rounded-xl p-4 space-y-3 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 block mb-1">
                Username
              </label>
              <input
                type="text"
                value={basic.username || ''}
                onChange={(e) => handleBasicChange('username', e.target.value)}
                className="w-full px-3 py-2 bg-gray-900/90 border border-gray-800 rounded-lg text-white text-xs font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all"
                placeholder="Enter username"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 block mb-1">
                Password
              </label>
              <input
                type="password"
                value={basic.password || ''}
                onChange={(e) => handleBasicChange('password', e.target.value)}
                className="w-full px-3 py-2 bg-gray-900/90 border border-gray-800 rounded-lg text-white text-xs font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all"
                placeholder="Enter password"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuthEditor;

import { useState, useEffect } from 'react';

const INTERVAL_OPTIONS = [
  { value: 60, label: '1 minute' },
  { value: 300, label: '5 minutes' },
  { value: 900, label: '15 minutes' },
  { value: 1800, label: '30 minutes' },
  { value: 3600, label: '1 hour' },
];

const DEFAULT_CONFIG = {
  enabled: false,
  interval: 300,
  timeout: 30000,
  retryCount: 0,
  retryDelay: 1000,
  expectedStatusCodes: [200],
  followRedirects: true,
};

const intervalLabel = (seconds) =>
  INTERVAL_OPTIONS.find((o) => o.value === Number(seconds))?.label || `${seconds}s`;

const MonitoringSettings = ({
  config,
  status,
  saving = false,
  onSave,
  onEnable,
  onDisable,
  onViewHistory,
}) => {
  const [form, setForm] = useState({
    ...DEFAULT_CONFIG,
    ...config,
    expectedStatusCodes: (config?.expectedStatusCodes || [200]).join(', '),
  });

  useEffect(() => {
    if (config) {
      setForm({
        ...DEFAULT_CONFIG,
        ...config,
        expectedStatusCodes: (config.expectedStatusCodes || [200]).join(', '),
      });
    }
  }, [config]);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const buildPayload = () => {
    const codes = String(form.expectedStatusCodes)
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean)
      .map((c) => Number(c));

    return {
      interval: Number(form.interval),
      timeout: Number(form.timeout),
      retryCount: Number(form.retryCount),
      retryDelay: Number(form.retryDelay),
      expectedStatusCodes: codes,
      followRedirects: Boolean(form.followRedirects),
    };
  };

  const handleSave = () => {
    onSave?.(buildPayload());
  };

  const handleToggle = async () => {
    const payload = buildPayload();
    if (config?.enabled) {
      await onDisable?.();
    } else {
      await onEnable?.(payload);
    }
  };

  const enabled = Boolean(config?.enabled);
  const savedInterval = Number(config?.interval) || 300;
  const formInterval = Number(form.interval);
  const intervalDirty = enabled && formInterval !== savedInterval;

  return (
    <div className="space-y-6">
      {/* Current Monitoring Status Dashboard Tile */}
      <div className="bg-brand-card/90 border border-brand-border rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-gray-800/80">
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${enabled ? 'bg-emerald-400 animate-pulse' : 'bg-gray-600'}`} />
            <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-300">
              Live Health Status
            </h4>
          </div>

          <span
            className={`text-xs font-mono font-bold tracking-wider px-2.5 py-0.5 rounded-full border shadow-sm ${
              enabled
                ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
                : 'text-gray-400 border-gray-700 bg-gray-800/50'
            }`}
          >
            {enabled ? 'Active Monitoring' : 'Disabled'}
          </span>
        </div>

        {/* 6-Grid Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="bg-black/60 border border-gray-800/80 rounded-lg p-3">
            <span className="text-[10px] uppercase font-mono tracking-wider text-gray-500 block mb-0.5">Health State</span>
            <p className="text-sm font-semibold text-gray-100 capitalize">
              {status?.currentStatus || (enabled ? 'Healthy' : 'Inactive')}
            </p>
          </div>

          <div className="bg-black/60 border border-gray-800/80 rounded-lg p-3">
            <span className="text-[10px] uppercase font-mono tracking-wider text-gray-500 block mb-0.5">Poll Interval</span>
            <p className="text-sm font-semibold text-gray-100">{enabled ? intervalLabel(savedInterval) : '—'}</p>
          </div>

          <div className="bg-black/60 border border-gray-800/80 rounded-lg p-3">
            <span className="text-[10px] uppercase font-mono tracking-wider text-gray-500 block mb-0.5">Response Speed</span>
            <p className="text-sm font-semibold text-gray-100 font-mono">
              {status?.lastResponseTime != null ? `${status.lastResponseTime} ms` : '—'}
            </p>
          </div>

          <div className="bg-black/60 border border-gray-800/80 rounded-lg p-3">
            <span className="text-[10px] uppercase font-mono tracking-wider text-gray-500 block mb-0.5">Last Check</span>
            <p className="text-xs text-gray-300">
              {status?.lastCheckedAt
                ? new Date(status.lastCheckedAt).toLocaleTimeString()
                : '—'}
            </p>
          </div>

          <div className="bg-black/60 border border-gray-800/80 rounded-lg p-3">
            <span className="text-[10px] uppercase font-mono tracking-wider text-gray-500 block mb-0.5">Next Check</span>
            <p className="text-xs text-gray-300">
              {status?.nextCheckAt
                ? new Date(status.nextCheckAt).toLocaleTimeString()
                : '—'}
            </p>
          </div>

          <div className="bg-black/60 border border-gray-800/80 rounded-lg p-3">
            <span className="text-[10px] uppercase font-mono tracking-wider text-gray-500 block mb-0.5">Streak</span>
            <p className="text-xs font-semibold text-gray-200">
              {status?.currentStatus === 'down'
                ? `${status.consecutiveFailures || 0} failure(s)`
                : `${status?.consecutiveSuccesses || 0} ok`}
            </p>
          </div>
        </div>
      </div>

      {/* Configuration Form Card */}
      <div className="bg-brand-card/90 border border-brand-border rounded-xl p-5 shadow-sm space-y-4">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400 pb-2 border-b border-gray-800/80">
          Monitoring Rules & Schedule
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 block mb-1">
              Check Interval
            </label>
            <select
              value={form.interval}
              onChange={(e) => updateField('interval', Number(e.target.value))}
              className="w-full px-3 py-2 bg-black border border-gray-800 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500 transition-all"
            >
              {INTERVAL_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            {intervalDirty && (
              <p className="text-[11px] text-amber-400 mt-1">
                Interval changed — click Save Settings to apply {intervalLabel(formInterval)}.
              </p>
            )}
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 block mb-1">
              Timeout (ms)
            </label>
            <input
              type="number"
              min={1000}
              max={300000}
              value={form.timeout}
              onChange={(e) => updateField('timeout', e.target.value)}
              className="w-full px-3 py-2 bg-black border border-gray-800 rounded-lg text-xs font-mono text-white focus:outline-none focus:border-indigo-500 transition-all"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 block mb-1">
              Retry Attempts
            </label>
            <input
              type="number"
              min={0}
              max={5}
              value={form.retryCount}
              onChange={(e) => updateField('retryCount', e.target.value)}
              className="w-full px-3 py-2 bg-black border border-gray-800 rounded-lg text-xs font-mono text-white focus:outline-none focus:border-indigo-500 transition-all"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 block mb-1">
              Retry Delay (ms)
            </label>
            <input
              type="number"
              min={0}
              max={60000}
              value={form.retryDelay}
              onChange={(e) => updateField('retryDelay', e.target.value)}
              className="w-full px-3 py-2 bg-black border border-gray-800 rounded-lg text-xs font-mono text-white focus:outline-none focus:border-indigo-500 transition-all"
            />
          </div>
        </div>

        <div>
          <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 block mb-1">
            Expected HTTP Status Codes
          </label>
          <input
            type="text"
            value={form.expectedStatusCodes}
            onChange={(e) => updateField('expectedStatusCodes', e.target.value)}
            placeholder="200, 201, 204"
            className="w-full px-3 py-2 bg-black border border-gray-800 rounded-lg text-xs font-mono text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition-all"
          />
          <p className="text-[10px] text-gray-500 mt-1">Comma-separated status codes considered successful</p>
        </div>

        <div className="pt-2">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={Boolean(form.followRedirects)}
              onChange={(e) => updateField('followRedirects', e.target.checked)}
              className="w-4 h-4 rounded border-gray-700 bg-black text-indigo-500 focus:ring-0 cursor-pointer"
            />
            <span className="text-xs text-gray-300 font-medium">Follow HTTP redirects automatically</span>
          </label>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2.5">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={handleToggle}
            disabled={saving}
            className={`flex-1 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed border shadow-sm flex items-center justify-center gap-2 ${
              enabled
                ? 'bg-red-500/10 text-red-400 border-red-500/30 hover:bg-red-500/20'
                : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
            }`}
          >
            {saving ? (
              <span>Saving...</span>
            ) : enabled ? (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Disable Monitoring</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Enable Monitoring</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className={`flex-1 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm ${
              intervalDirty
                ? 'bg-amber-400 text-black hover:bg-amber-300'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
          >
            {saving ? 'Saving...' : 'Save Monitoring Settings'}
          </button>
        </div>

        {onViewHistory && (
          <button
            type="button"
            onClick={onViewHistory}
            className="w-full px-4 py-2.5 bg-gray-900 border border-gray-800 text-gray-300 rounded-xl text-xs font-medium hover:bg-gray-800 hover:text-white transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>View Full Monitoring History & Logs</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default MonitoringSettings;
export { INTERVAL_OPTIONS, DEFAULT_CONFIG };

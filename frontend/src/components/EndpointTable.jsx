import { useState, useEffect } from 'react';
import EndpointRow from './EndpointRow';
import { bulkToggleEndpointMonitoring, getEndpointsSummary } from '../services/bulkOperationsService';

const METHODS = ['', 'GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS', 'TRACE'];
const SORT_OPTIONS = [
  { value: 'path', label: 'Path' },
  { value: 'method', label: 'Method' },
  { value: 'name', label: 'Name' },
];

const EndpointTable = ({
  endpoints = [],
  loading = false,
  search,
  method,
  tag,
  sortBy,
  sortOrder,
  availableTags = [],
  onSearchChange,
  onMethodChange,
  onTagChange,
  onSortByChange,
  onSortOrderChange,
  onEndpointClick,
  projectId,
  onBulkOperationComplete,
}) => {
  const [bulkLoading, setBulkLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);

  const handleBulkToggle = async (enabled) => {
    if (!projectId) return;
    
    setPendingAction(enabled);
    setShowConfirmDialog(true);
  };

  const confirmBulkToggle = async () => {
    setShowConfirmDialog(false);
    setBulkLoading(true);
    try {
      const filters = { method, tag, search };
      await bulkToggleEndpointMonitoring(projectId, pendingAction, filters);
      await fetchSummary();
      // Trigger parent to refresh endpoints list
      onBulkOperationComplete?.();
    } catch (error) {
      console.error('Bulk toggle failed:', error);
    } finally {
      setBulkLoading(false);
      setPendingAction(null);
    }
  };

  const cancelBulkToggle = () => {
    setShowConfirmDialog(false);
    setPendingAction(null);
  };

  const fetchSummary = async () => {
    if (!projectId) return;
    
    try {
      const filters = { method, tag, search };
      const response = await getEndpointsSummary(projectId, filters);
      setSummary(response.data);
    } catch (error) {
      console.error('Failed to fetch summary:', error);
    }
  };

  // Fetch summary when filters change
  useEffect(() => {
    if (projectId) fetchSummary();
  }, [projectId, search, method, tag]);
  return (
    <div className="bg-brand-card/90 border border-brand-border rounded-2xl overflow-hidden shadow-xl">
      {/* Filters Toolbar */}
      <div className="p-5 border-b border-gray-800/80 bg-black/40 flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-indigo-600/10 border border-indigo-500/20 text-indigo-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Discovered Endpoints</h3>
            <p className="text-xs text-gray-400">{endpoints.length} route{endpoints.length !== 1 ? 's' : ''} available</p>
          </div>
        </div>

        {/* Filter Controls Row */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full lg:w-auto">
          {/* Search Box */}
          <div className="relative flex-1 sm:w-60">
            <svg className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Search route path..."
              className="w-full pl-9 pr-3 py-2 bg-black border border-gray-800 rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all"
            />
          </div>

          {/* Method Filter */}
          <select
            value={method}
            onChange={(e) => onMethodChange?.(e.target.value)}
            className="px-3 py-2 bg-black border border-gray-800 rounded-xl text-xs text-gray-300 focus:outline-none focus:border-indigo-500 transition-all"
          >
            <option value="">All methods</option>
            {METHODS.filter(Boolean).map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>

          {/* Tag Filter */}
          <select
            value={tag}
            onChange={(e) => onTagChange?.(e.target.value)}
            className="px-3 py-2 bg-black border border-gray-800 rounded-xl text-xs text-gray-300 focus:outline-none focus:border-indigo-500 transition-all"
          >
            <option value="">All tags</option>
            {availableTags.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          {/* Sort Filter */}
          <select
            value={sortBy}
            onChange={(e) => onSortByChange?.(e.target.value)}
            className="px-3 py-2 bg-black border border-gray-800 rounded-xl text-xs text-gray-300 focus:outline-none focus:border-indigo-500 transition-all"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>Sort: {opt.label}</option>
            ))}
          </select>

          {/* Toggle Sort Order */}
          <button
            type="button"
            onClick={() => onSortOrderChange?.(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="px-3 py-2 bg-black border border-gray-800 rounded-xl text-xs text-gray-300 hover:text-white hover:border-gray-700 transition-all flex items-center gap-1"
            title="Toggle sort order"
          >
            <span>{sortOrder === 'asc' ? '↑ Asc' : '↓ Desc'}</span>
          </button>
        </div>

        {/* Bulk Actions */}
        {projectId && (
          <div className="flex items-center gap-2 border-t border-gray-800/80 pt-4 lg:border-t-0 lg:pt-0">
            {summary && (
              <span className="text-xs text-gray-400">
                {summary.enabled} enabled, {summary.disabled} disabled
              </span>
            )}
            <button
              onClick={() => handleBulkToggle(true)}
              disabled={bulkLoading}
              className="px-3 py-2 bg-green-600/10 border border-green-500/20 text-green-400 rounded-xl text-xs font-medium hover:bg-green-600/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {bulkLoading ? 'Processing...' : 'Enable All'}
            </button>
            <button
              onClick={() => handleBulkToggle(false)}
              disabled={bulkLoading}
              className="px-3 py-2 bg-red-600/10 border border-red-500/20 text-red-400 rounded-xl text-xs font-medium hover:bg-red-600/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {bulkLoading ? 'Processing...' : 'Disable All'}
            </button>
          </div>
        )}
      </div>

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl">
            <h3 className="text-lg font-semibold text-white mb-2">
              {pendingAction ? 'Enable Monitoring' : 'Disable Monitoring'}
            </h3>
            <p className="text-sm text-gray-400 mb-4">
              {pendingAction 
                ? `Are you sure you want to enable monitoring for ${summary?.total || 0} endpoint(s)?`
                : `Are you sure you want to disable monitoring for ${summary?.total || 0} endpoint(s)?`
              }
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={cancelBulkToggle}
                className="px-4 py-2 bg-gray-800 text-white rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmBulkToggle}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  pendingAction
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-red-600 text-white hover:bg-red-700'
                }`}
              >
                {pendingAction ? 'Enable' : 'Disable'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Table Content */}
      {loading ? (
        <div className="py-20 text-center text-gray-500 text-xs flex flex-col items-center gap-2">
          <div className="w-6 h-6 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
          <span>Loading endpoints...</span>
        </div>
      ) : endpoints.length === 0 ? (
        <div className="py-20 text-center text-gray-500 text-xs">
          <svg className="w-12 h-12 text-gray-600 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v25a1 1 0 01-1 1H4a1 1 0 01-1-1V4z" />
          </svg>
          <p className="font-semibold text-gray-400 text-sm">No endpoints match your filters</p>
          <p className="text-gray-500 mt-1">Try clearing or adjusting your search term and filter choices.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-800/80 bg-black/60 text-[11px] font-mono uppercase tracking-wider text-gray-400">
                <th className="px-4 py-3 font-semibold">Method</th>
                <th className="px-4 py-3 font-semibold">Route Path</th>
                <th className="px-4 py-3 font-semibold">Summary</th>
                <th className="px-4 py-3 font-semibold">Health</th>
                <th className="px-4 py-3 font-semibold">Last Checked</th>
                <th className="px-4 py-3 font-semibold">Speed</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {endpoints.map((endpoint) => (
                <EndpointRow
                  key={endpoint.id}
                  endpoint={endpoint}
                  onClick={onEndpointClick}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default EndpointTable;

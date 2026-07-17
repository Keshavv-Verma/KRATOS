import EndpointRow from './EndpointRow';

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
}) => {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
      <div className="p-4 border-b border-gray-800 flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">Discovered Endpoints</h3>
          <p className="text-xs text-gray-500 mt-0.5">{endpoints.length} endpoint(s)</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto">
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search path, summary, operationId..."
            className="w-full sm:w-64 px-3 py-2 bg-black border border-gray-700 rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-gray-500"
          />

          <select
            value={method}
            onChange={(e) => onMethodChange?.(e.target.value)}
            className="px-3 py-2 bg-black border border-gray-700 rounded-lg text-sm text-gray-300 focus:outline-none focus:border-gray-500"
          >
            <option value="">All methods</option>
            {METHODS.filter(Boolean).map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>

          <select
            value={tag}
            onChange={(e) => onTagChange?.(e.target.value)}
            className="px-3 py-2 bg-black border border-gray-700 rounded-lg text-sm text-gray-300 focus:outline-none focus:border-gray-500"
          >
            <option value="">All tags</option>
            {availableTags.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => onSortByChange?.(e.target.value)}
            className="px-3 py-2 bg-black border border-gray-700 rounded-lg text-sm text-gray-300 focus:outline-none focus:border-gray-500"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>Sort: {opt.label}</option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => onSortOrderChange?.(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="px-3 py-2 bg-black border border-gray-700 rounded-lg text-sm text-gray-300 hover:border-gray-500 transition-colors"
            title="Toggle sort order"
          >
            {sortOrder === 'asc' ? '↑ Asc' : '↓ Desc'}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-gray-500 text-sm">Loading endpoints...</div>
      ) : endpoints.length === 0 ? (
        <div className="py-16 text-center text-gray-500 text-sm">
          No endpoints match your filters.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-800 text-xs uppercase tracking-wider text-gray-500">
                <th className="px-4 py-3 font-semibold">Method</th>
                <th className="px-4 py-3 font-semibold">Route</th>
                <th className="px-4 py-3 font-semibold">Summary</th>
                <th className="px-4 py-3 font-semibold">Tags</th>
                <th className="px-4 py-3 font-semibold">Operation ID</th>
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

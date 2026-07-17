const METHOD_COLORS = {
  GET: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
  POST: 'bg-blue-500/15 text-blue-400 border-blue-500/25',
  PUT: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
  PATCH: 'bg-purple-500/15 text-purple-400 border-purple-500/25',
  DELETE: 'bg-red-500/15 text-red-400 border-red-500/25',
  HEAD: 'bg-gray-500/15 text-gray-300 border-gray-500/25',
  OPTIONS: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25',
  TRACE: 'bg-pink-500/15 text-pink-400 border-pink-500/25',
};

const EndpointRow = ({ endpoint, onClick }) => {
  const methodClass = METHOD_COLORS[endpoint.method] || METHOD_COLORS.GET;

  return (
    <tr
      onClick={() => onClick?.(endpoint)}
      className="border-b border-gray-800/80 hover:bg-white/[0.02] cursor-pointer transition-colors"
    >
      <td className="px-4 py-3 whitespace-nowrap">
        <span className={`inline-flex px-2 py-0.5 text-[11px] font-bold tracking-wide border rounded ${methodClass}`}>
          {endpoint.method}
        </span>
      </td>
      <td className="px-4 py-3">
        <code className="text-sm text-gray-200 font-mono">{endpoint.path}</code>
        {endpoint.deprecated && (
          <span className="ml-2 text-[10px] uppercase tracking-wider text-amber-500/80 border border-amber-500/20 px-1.5 py-0.5 rounded">
            Deprecated
          </span>
        )}
      </td>
      <td className="px-4 py-3 text-sm text-gray-400 max-w-[220px] truncate">
        {endpoint.summary || '—'}
      </td>
      <td className="px-4 py-3">
        <div className="flex flex-wrap gap-1">
          {endpoint.tags?.length > 0 ? (
            endpoint.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-gray-400"
              >
                {tag}
              </span>
            ))
          ) : (
            <span className="text-gray-600 text-xs">—</span>
          )}
          {endpoint.tags?.length > 3 && (
            <span className="text-[10px] text-gray-500">+{endpoint.tags.length - 3}</span>
          )}
        </div>
      </td>
      <td className="px-4 py-3 text-xs text-gray-500 font-mono max-w-[160px] truncate">
        {endpoint.operationId || '—'}
      </td>
    </tr>
  );
};

export default EndpointRow;
export { METHOD_COLORS };

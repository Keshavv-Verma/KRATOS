import { useState } from 'react';

const HeaderEditor = ({ headers = [], onChange }) => {
  const [newHeader, setNewHeader] = useState({ name: '', value: '', enabled: true });
  const [error, setError] = useState('');

  const handleAdd = () => {
    if (!newHeader.name.trim() || !newHeader.value.trim()) return;
    
    // Check for duplicates
    const exists = headers.some(h => h.name.toLowerCase() === newHeader.name.trim().toLowerCase());
    if (exists) {
      setError('Header with this name already exists');
      setTimeout(() => setError(''), 3000);
      return;
    }

    setError('');
    onChange([...headers, { name: newHeader.name.trim(), value: newHeader.value.trim(), enabled: true }]);
    setNewHeader({ name: '', value: '', enabled: true });
  };

  const handleRemove = (index) => {
    onChange(headers.filter((_, i) => i !== index));
  };

  const handleToggle = (index) => {
    const updated = headers.map((h, i) => 
      i === index ? { ...h, enabled: !h.enabled } : h
    );
    onChange(updated);
  };

  const handleUpdate = (index, field, value) => {
    const updated = headers.map((h, i) => 
      i === index ? { ...h, [field]: value } : h
    );
    onChange(updated);
  };

  return (
    <div className="space-y-4">
      {/* Existing Headers List */}
      {headers.length > 0 ? (
        <div className="space-y-2">
          {/* Table Header Labels */}
          <div className="grid grid-cols-12 gap-2 px-3 py-1 text-[11px] font-mono text-gray-500 uppercase tracking-wider">
            <div className="col-span-1 text-center">On</div>
            <div className="col-span-5">Header Key</div>
            <div className="col-span-5">Value</div>
            <div className="col-span-1 text-center">Remove</div>
          </div>

          {headers.map((header, index) => (
            <div 
              key={index} 
              className={`grid grid-cols-12 gap-2 items-center p-2 rounded-lg border transition-all ${
                header.enabled 
                  ? 'bg-black/60 border-gray-800/80' 
                  : 'bg-black/20 border-gray-800/40 opacity-60'
              }`}
            >
              <div className="col-span-1 flex justify-center">
                <input
                  type="checkbox"
                  checked={header.enabled}
                  onChange={() => handleToggle(index)}
                  className="w-4 h-4 rounded border-gray-700 bg-gray-900 text-indigo-500 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                />
              </div>

              <div className="col-span-5">
                <input
                  type="text"
                  value={header.name}
                  onChange={(e) => handleUpdate(index, 'name', e.target.value)}
                  placeholder="e.g. Content-Type"
                  className="w-full px-3 py-1.5 bg-gray-900/90 border border-gray-800 rounded-md text-white text-xs font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all"
                />
              </div>

              <div className="col-span-5">
                <input
                  type="text"
                  value={header.value}
                  onChange={(e) => handleUpdate(index, 'value', e.target.value)}
                  placeholder="e.g. application/json"
                  className="w-full px-3 py-1.5 bg-gray-900/90 border border-gray-800 rounded-md text-white text-xs font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all"
                />
              </div>

              <div className="col-span-1 flex justify-center">
                <button
                  type="button"
                  onClick={() => handleRemove(index)}
                  className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-md transition-colors"
                  title="Remove header"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-black/30 border border-dashed border-gray-800 rounded-lg p-5 text-center">
          <p className="text-xs text-gray-500 font-medium">No custom headers configured yet.</p>
          <p className="text-[11px] text-gray-600 mt-0.5">Use the form below to add custom HTTP headers.</p>
        </div>
      )}

      {/* Add New Header Input Row */}
      <div className="bg-gray-950/80 border border-gray-800/90 rounded-xl p-3.5 space-y-2">
        <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">Add Header</span>
        
        {error && (
          <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-2.5 py-1 rounded">
            {error}
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center gap-2">
          <input
            type="text"
            value={newHeader.name}
            onChange={(e) => setNewHeader({ ...newHeader, name: e.target.value })}
            placeholder="Header Name (e.g. Authorization)"
            className="flex-1 w-full px-3 py-2 bg-black border border-gray-800 rounded-lg text-white text-xs font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all placeholder-gray-600"
          />
          <input
            type="text"
            value={newHeader.value}
            onChange={(e) => setNewHeader({ ...newHeader, value: e.target.value })}
            placeholder="Header Value"
            className="flex-1 w-full px-3 py-2 bg-black border border-gray-800 rounded-lg text-white text-xs font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all placeholder-gray-600"
          />
          <button
            type="button"
            onClick={handleAdd}
            disabled={!newHeader.name.trim() || !newHeader.value.trim()}
            className="w-full sm:w-auto px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 shadow-sm"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Add Header</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default HeaderEditor;

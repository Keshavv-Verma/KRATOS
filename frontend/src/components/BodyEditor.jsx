import { useState } from 'react';

const BODY_TYPES = [
  { id: 'none', label: 'None' },
  { id: 'json', label: 'JSON' },
  { id: 'form-data', label: 'Form Data' },
  { id: 'x-www-form-urlencoded', label: 'Form URLEncoded' },
  { id: 'raw', label: 'Raw' },
];

const BodyEditor = ({ body = {}, onChange }) => {
  const { type = 'none', content = '', contentType = 'application/json' } = body;
  const [formatError, setFormatError] = useState('');

  const handleTypeChange = (newType) => {
    let defaultContentType = contentType;
    if (newType === 'json') defaultContentType = 'application/json';
    else if (newType === 'x-www-form-urlencoded') defaultContentType = 'application/x-www-form-urlencoded';
    else if (newType === 'form-data') defaultContentType = 'multipart/form-data';
    else if (newType === 'raw') defaultContentType = 'text/plain';

    onChange({ type: newType, content, contentType: defaultContentType });
  };

  const handleContentChange = (newContent) => {
    onChange({ type, content: newContent, contentType });
  };

  const handleContentTypeChange = (newContentType) => {
    onChange({ type, content, contentType: newContentType });
  };

  const handlePrettifyJson = () => {
    try {
      if (!content.trim()) return;
      const parsed = JSON.parse(content);
      const formatted = JSON.stringify(parsed, null, 2);
      onChange({ type, content: formatted, contentType });
      setFormatError('');
    } catch (err) {
      setFormatError('Invalid JSON format');
      setTimeout(() => setFormatError(''), 3000);
    }
  };

  return (
    <div className="space-y-4">
      {/* Body Type Selector Pill Bar */}
      <div>
        <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 block mb-2">
          Payload Type
        </label>
        <div className="flex flex-wrap gap-1.5 bg-black/60 border border-gray-800 p-1 rounded-xl">
          {BODY_TYPES.map((bt) => (
            <button
              type="button"
              key={bt.id}
              onClick={() => handleTypeChange(bt.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                type === bt.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/60'
              }`}
            >
              {bt.label}
            </button>
          ))}
        </div>
      </div>

      {type !== 'none' && (
        <div className="space-y-4 animate-fadeIn">
          {/* Content-Type Field */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 block mb-1">
                Content-Type
              </label>
              <input
                type="text"
                value={contentType}
                onChange={(e) => handleContentTypeChange(e.target.value)}
                className="w-full px-3 py-1.5 bg-black border border-gray-800 rounded-lg text-white text-xs font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all"
                placeholder="application/json"
              />
            </div>

            {type === 'json' && (
              <div className="sm:self-end flex items-center justify-end">
                <button
                  type="button"
                  onClick={handlePrettifyJson}
                  className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700/60 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5"
                >
                  <svg className="w-3.5 h-3.5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                  </svg>
                  <span>Prettify JSON</span>
                </button>
              </div>
            )}
          </div>

          {formatError && (
            <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-1.5 rounded-lg">
              {formatError}
            </div>
          )}

          {/* Code Textarea */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 block">
                Body Content
              </label>
              {type === 'json' && (
                <span className="text-[10px] text-gray-500 font-mono">
                  Supports variables e.g. {"{{token}}"}
                </span>
              )}
            </div>

            <textarea
              value={content}
              onChange={(e) => handleContentChange(e.target.value)}
              rows={9}
              className="w-full p-3.5 bg-black/90 border border-gray-800/90 rounded-xl text-white text-xs font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 leading-relaxed resize-none selection:bg-indigo-500/30"
              placeholder={type === 'json' ? '{\n  "key": "value"\n}' : 'Enter request body content...'}
            />
          </div>
        </div>
      )}

      {type === 'none' && (
        <div className="bg-black/30 border border-dashed border-gray-800 rounded-xl p-6 text-center">
          <p className="text-xs text-gray-500">No request body required for this configuration.</p>
        </div>
      )}
    </div>
  );
};

export default BodyEditor;

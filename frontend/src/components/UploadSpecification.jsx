import { useRef, useState } from 'react';
import { uploadSpecification, deleteSpecification } from '../services/specificationApi';

const ACCEPTED_EXTENSIONS = ['.json', '.yaml', '.yml'];
const MAX_SIZE = 5 * 1024 * 1024;

const isAcceptedFile = (file) => {
  const name = (file?.name || '').toLowerCase();
  return ACCEPTED_EXTENSIONS.some((ext) => name.endsWith(ext));
};

const UploadSpecification = ({ projectId, hasEndpoints = false, onUploadSuccess, onCleared }) => {
  const inputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [report, setReport] = useState(null);
  const [clearing, setClearing] = useState(false);

  const resetMessages = () => {
    setError('');
    setSuccess('');
    setReport(null);
  };

  const handleFile = async (file) => {
    resetMessages();

    if (!file) return;

    if (!isAcceptedFile(file)) {
      setError('Unsupported file type. Please upload a .json, .yaml, or .yml file.');
      return;
    }

    if (file.size === 0) {
      setError('The selected file is empty.');
      return;
    }

    if (file.size > MAX_SIZE) {
      setError('File is too large. Maximum size is 5MB.');
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      const response = await uploadSpecification(projectId, file, (event) => {
        if (!event.total) return;
        setProgress(Math.round((event.loaded * 100) / event.total));
      });

      setProgress(100);
      setSuccess(response.message || 'Import completed successfully.');
      setReport(response.data?.report || null);
      onUploadSuccess?.(response);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload file.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFile(file);
  };

  const handleClear = async () => {
    if (!window.confirm('Remove all imported endpoints for this project?')) {
      return;
    }
    resetMessages();
    setClearing(true);
    try {
      const response = await deleteSpecification(projectId);
      setSuccess(response.message || 'Endpoints cleared.');
      onCleared?.(response);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to clear endpoints.');
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="bg-brand-card/90 border border-brand-border rounded-2xl p-6 shadow-xl space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
            <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            Auto-Discover API Endpoints
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Upload OpenAPI/Swagger (.json, .yaml) or raw JSON payloads — KRATOS will scan and detect API routes automatically.
          </p>
        </div>

        {hasEndpoints && (
          <button
            type="button"
            onClick={handleClear}
            disabled={clearing || uploading}
            className="px-3.5 py-1.5 text-xs font-semibold text-red-400 border border-red-500/30 rounded-xl hover:bg-red-500/10 disabled:opacity-50 transition-all shrink-0 flex items-center gap-1.5"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            <span>{clearing ? 'Clearing...' : 'Clear All Endpoints'}</span>
          </button>
        )}
      </div>

      {/* Drag & Drop Surface */}
      <div
        onDragEnter={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setDragActive(false);
        }}
        onDrop={onDrop}
        className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
          dragActive
            ? 'border-indigo-500 bg-indigo-500/10 shadow-lg shadow-indigo-500/10 scale-[1.01]'
            : 'border-gray-800 bg-black/50 hover:border-gray-700'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".json,.yaml,.yml,application/json,text/yaml,application/x-yaml"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
          disabled={uploading}
        />

        <div className="w-12 h-12 rounded-full bg-gray-900 border border-gray-800 flex items-center justify-center mx-auto mb-3 text-indigo-400">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
        </div>

        <p className="text-white text-sm font-semibold mb-1">
          Drag & drop your OpenAPI / JSON spec file here
        </p>
        <p className="text-gray-500 text-xs mb-4">Supports .json, .yaml, .yml up to 5MB</p>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl disabled:opacity-50 transition-all shadow-md shadow-indigo-600/20"
        >
          {uploading ? 'Processing File...' : 'Browse Specification File'}
        </button>

        {uploading && (
          <div className="mt-5 max-w-xs mx-auto">
            <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-500 transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-indigo-400 font-mono mt-2">{progress}% completed</p>
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl text-xs font-medium flex items-center gap-2">
          <svg className="w-4 h-4 text-red-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-4 py-3 rounded-xl text-xs font-medium flex items-center gap-2">
          <svg className="w-4 h-4 text-emerald-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span>{success}</span>
        </div>
      )}

      {/* Scan Breakdown Report */}
      {report && (
        <div className="pt-3 border-t border-gray-800/80">
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-2.5">
            Discovery Report
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {[
              ['Scanned', report.totalObjectsScanned],
              ['Candidates', report.endpointCandidates],
              ['Imported', report.imported],
              ['Updated', report.updated],
              ['Probable', report.probable],
              ['Ignored', report.ignored],
            ].map(([label, value]) => (
              <div key={label} className="bg-black/60 border border-gray-800 rounded-xl p-3 text-center">
                <div className="text-[10px] uppercase font-mono tracking-wider text-gray-500 mb-0.5">{label}</div>
                <div className="text-sm font-bold text-white font-mono">{value ?? 0}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadSpecification;

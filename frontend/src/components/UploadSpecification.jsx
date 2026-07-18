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
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
        <div>
          <h3 className="text-lg font-semibold text-white mb-1">Upload Specification</h3>
          <p className="text-sm text-gray-400">
            Upload OpenAPI/Swagger, or any JSON file with API endpoints — KRATOS will scan and detect them automatically.
            Supported: .json, .yaml, .yml
          </p>
        </div>
        {hasEndpoints && (
          <button
            type="button"
            onClick={handleClear}
            disabled={clearing || uploading}
            className="px-3 py-2 text-xs font-semibold text-red-400 border border-red-500/20 rounded-lg hover:bg-red-500/5 disabled:opacity-50 transition-colors shrink-0"
          >
            {clearing ? 'Clearing...' : 'Clear Endpoints'}
          </button>
        )}
      </div>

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
        className={`relative border border-dashed rounded-xl p-8 text-center transition-colors ${
          dragActive
            ? 'border-white/40 bg-white/[0.04]'
            : 'border-gray-700 bg-black/40 hover:border-gray-600'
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

        <div className="text-gray-500 mb-4">
          <svg className="w-10 h-10 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
        </div>

        <p className="text-white text-sm font-medium mb-1">
          Drag & drop your file here
        </p>
        <p className="text-gray-500 text-xs mb-4">or</p>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="px-4 py-2 bg-white text-black text-sm font-medium rounded-lg hover:bg-gray-200 disabled:opacity-50 transition-colors"
        >
          {uploading ? 'Uploading...' : 'Choose File'}
        </button>

        <p className="text-gray-600 text-xs mt-4">
          Max 5MB · OpenAPI/Swagger or any endpoint JSON
        </p>

        {uploading && (
          <div className="mt-5 max-w-sm mx-auto">
            <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-white transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">{progress}%</p>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="mt-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3 rounded-lg text-sm">
          {success}
        </div>
      )}

      {report && (
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {[
            ['Scanned', report.totalObjectsScanned],
            ['Candidates', report.endpointCandidates],
            ['Imported', report.imported],
            ['Updated', report.updated],
            ['Probable', report.probable],
            ['Ignored', report.ignored],
          ].map(([label, value]) => (
            <div key={label} className="bg-black/40 border border-gray-800 rounded-lg px-3 py-2 text-center">
              <div className="text-[10px] uppercase tracking-wider text-gray-500 mb-0.5">{label}</div>
              <div className="text-sm font-semibold text-white">{value ?? 0}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UploadSpecification;

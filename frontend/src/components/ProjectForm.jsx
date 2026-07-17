import { useState, useEffect } from 'react';

const emptyForm = {
  name: '',
  description: '',
  baseUrl: '',
};

const ProjectForm = ({
  mode = 'create',
  initialValues = emptyForm,
  onSubmit,
  onCancel,
  loading = false,
  error = '',
}) => {
  const [formData, setFormData] = useState(emptyForm);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    setFormData({
      name: initialValues.name || '',
      description: initialValues.description || '',
      baseUrl: initialValues.baseUrl || '',
    });
  }, [initialValues.name, initialValues.description, initialValues.baseUrl]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setLocalError('');
  };

  const validate = () => {
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      return 'Project name must be at least 2 characters';
    }

    try {
      new URL(formData.baseUrl.trim());
    } catch {
      return 'Base URL must be a valid URL (e.g., https://api.example.com)';
    }

    if (formData.description && formData.description.trim().length > 500) {
      return 'Description cannot exceed 500 characters';
    }

    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setLocalError(validationError);
      return;
    }

    await onSubmit({
      name: formData.name.trim(),
      description: formData.description.trim(),
      baseUrl: formData.baseUrl.trim(),
    });
  };

  const displayError = localError || error;
  const submitLabel = mode === 'edit' ? 'Save Changes' : 'Create Project';
  const loadingLabel = mode === 'edit' ? 'Updating...' : 'Creating...';

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-5 relative z-10">
      <div>
        <label htmlFor="name" className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
          Project Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/30 transition-all"
          placeholder="e.g. API Sentinel Service"
          required
        />
      </div>

      <div>
        <label htmlFor="baseUrl" className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
          Base URL <span className="text-red-500">*</span>
        </label>
        <input
          type="url"
          id="baseUrl"
          name="baseUrl"
          value={formData.baseUrl}
          onChange={handleChange}
          className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/30 transition-all font-mono text-sm"
          placeholder="https://api.example.com"
          required
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={3}
          className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/30 transition-all resize-none leading-relaxed"
          placeholder="Optional summary of this project's APIs and scope..."
        />
      </div>

      {displayError && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm font-medium">
          {displayError}
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl border border-transparent hover:border-white/5 font-semibold transition-all"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-white text-black font-semibold py-3 rounded-xl hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-white/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {loading ? loadingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default ProjectForm;

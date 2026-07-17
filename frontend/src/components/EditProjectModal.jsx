import { useState, useEffect } from 'react';
import { updateProject } from '../services/projectService';

const EditProjectModal = ({ isOpen, onClose, onSuccess, project }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    baseUrl: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name,
        description: project.description || '',
        baseUrl: project.baseUrl,
      });
    }
  }, [project]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim() || formData.name.trim().length < 2) {
      setError('Project name must be at least 2 characters');
      return;
    }

    try {
      new URL(formData.baseUrl);
    } catch (error) {
      setError('Base URL must be a valid URL (e.g., https://api.example.com)');
      return;
    }

    if (formData.description && formData.description.length > 500) {
      setError('Description cannot exceed 500 characters');
      return;
    }

    setLoading(true);

    try {
      await updateProject(project.id, {
        name: formData.name.trim(),
        description: formData.description.trim(),
        baseUrl: formData.baseUrl.trim(),
      });
      onSuccess();
      handleClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update project');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setError('');
    onClose();
  };

  if (!isOpen || !project) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4 transition-all duration-300">
      <div className="bg-premium-gradient border border-white/10 rounded-2xl w-full max-w-md shadow-2xl relative overflow-hidden">
        {/* Glow overlay effect */}
        <div className="absolute -top-12 -left-12 w-32 h-32 bg-white/5 rounded-full blur-2xl pointer-events-none" />

        <div className="p-6 border-b border-white/5 relative z-10 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white tracking-tight">Edit Project</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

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

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm font-medium">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 px-4 py-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl border border-transparent hover:border-white/5 font-semibold transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-white text-black font-semibold py-3 rounded-xl hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-white/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? 'Updating...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProjectModal;

import { useState } from 'react';
import { updateProject } from '../services/projectApi';
import ProjectForm from './ProjectForm';

const EditProjectModal = ({ isOpen, onClose, onSuccess, project }) => {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleClose = () => {
    setError('');
    onClose();
  };

  const handleSubmit = async (formData) => {
    setError('');
    setLoading(true);
    try {
      const response = await updateProject(project.id, formData);
      onSuccess?.(response);
      handleClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update project');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !project) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4 transition-all duration-300">
      <div className="bg-premium-gradient border border-white/10 rounded-2xl w-full max-w-md shadow-2xl relative overflow-hidden">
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

        <ProjectForm
          mode="edit"
          initialValues={project}
          onSubmit={handleSubmit}
          onCancel={handleClose}
          loading={loading}
          error={error}
        />
      </div>
    </div>
  );
};

export default EditProjectModal;

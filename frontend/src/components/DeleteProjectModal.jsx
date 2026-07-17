const DeleteProjectModal = ({ isOpen, project, loading = false, error = '', onConfirm, onClose }) => {
  if (!isOpen || !project) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="bg-premium-gradient border border-white/10 rounded-2xl w-full max-w-md shadow-2xl relative overflow-hidden">
        <div className="absolute -top-12 -left-12 w-32 h-32 bg-red-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="p-6 border-b border-white/5 relative z-10">
          <h2 className="text-xl font-bold text-white tracking-tight">Delete Project</h2>
          <p className="text-sm text-gray-400 mt-2 leading-relaxed">
            Are you sure you want to delete <span className="text-white font-medium">"{project.name}"</span>?
            This action cannot be undone.
          </p>
        </div>

        <div className="p-6 relative z-10 space-y-4">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm font-medium">
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-4 py-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl border border-transparent hover:border-white/5 font-semibold transition-all disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className="flex-1 bg-red-500 text-white font-semibold py-3 rounded-xl hover:bg-red-400 focus:outline-none focus:ring-2 focus:ring-red-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? 'Deleting...' : 'Delete Project'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteProjectModal;

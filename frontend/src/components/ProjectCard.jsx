import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

const safeFormatDate = (dateVal) => {
  if (!dateVal) return 'recently';
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return 'recently';
    return formatDistanceToNow(d, { addSuffix: true });
  } catch {
    return 'recently';
  }
};

const ProjectCard = ({ project, onEdit, onDelete }) => {
  const navigate = useNavigate();

  if (!project) return null;

  const handleOpen = (e) => {
    e?.stopPropagation();
    if (project.id) {
      navigate(`/projects/${project.id}`);
    }
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    onEdit?.(project);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    onDelete?.(project);
  };

  return (
    <div
      onClick={handleOpen}
      className="bg-brand-card/90 border border-brand-border rounded-2xl p-6 hover:border-gray-700 hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 cursor-pointer group relative overflow-hidden flex flex-col justify-between"
    >
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-indigo-500/5 to-transparent rounded-bl-full pointer-events-none transition-opacity duration-300 opacity-50 group-hover:opacity-100" />

      <div>
        <div className="flex items-start justify-between mb-3 relative z-10">
          <div className="flex-1 min-w-0 pr-3">
            <div className="flex items-center gap-2 mb-1.5">
              <h3 className="text-base font-bold text-white truncate group-hover:text-indigo-300 transition-colors">
                {project.name || 'Untitled Project'}
              </h3>
              <span className="inline-flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] uppercase font-mono tracking-wider font-semibold px-2 py-0.5 rounded-full shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Active
              </span>
            </div>

            {project.baseUrl && (
              <div className="inline-flex items-center gap-1.5 text-gray-400 text-xs font-mono bg-black/60 border border-gray-800 rounded-lg px-2.5 py-1 w-fit max-w-full">
                <svg className="w-3.5 h-3.5 text-gray-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
                <span className="truncate">{project.baseUrl}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200 relative z-20">
            <button
              onClick={handleEdit}
              className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
              title="Edit Project"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              onClick={handleDelete}
              className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
              title="Delete Project"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>

        {project.description && (
          <p className="text-gray-400 text-xs mb-5 line-clamp-2 leading-relaxed relative z-10">
            {project.description}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-gray-500 border-t border-gray-800/80 pt-3 mt-4 relative z-10">
        <div className="flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>Created {safeFormatDate(project.createdAt)}</span>
        </div>
        <span className="text-indigo-400 group-hover:text-indigo-300 font-semibold text-xs flex items-center gap-1">
          <span>Open</span>
          <svg className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </span>
      </div>
    </div>
  );
};

export default ProjectCard;

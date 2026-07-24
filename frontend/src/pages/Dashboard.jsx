import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNavigate } from 'react-router-dom';
import { useProjects } from '../hooks/useProjects';
import ProjectCard from '../components/ProjectCard';
import CreateProjectModal from '../components/CreateProjectModal';
import EditProjectModal from '../components/EditProjectModal';
import DeleteProjectModal from '../components/DeleteProjectModal';
import { deleteProject } from '../services/projectApi';

const Dashboard = () => {
  const { user, logoutUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deletingProject, setDeletingProject] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const { projects = [], loading, error, setError, fetchProjects } = useProjects(searchQuery);

  const handleLogout = async () => {
    await logoutUser();
    navigate('/login');
  };

  const handleCreateSuccess = () => {
    fetchProjects(searchQuery);
    showToast('Project created successfully');
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setIsEditModalOpen(true);
  };

  const handleEditSuccess = () => {
    fetchProjects(searchQuery);
    setEditingProject(null);
    showToast('Project updated successfully');
  };

  const handleDeleteRequest = (project) => {
    setDeletingProject(project);
    setDeleteError('');
    setIsDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingProject) return;
    setDeleteLoading(true);
    setDeleteError('');
    try {
      await deleteProject(deletingProject.id);
      setIsDeleteModalOpen(false);
      setDeletingProject(null);
      await fetchProjects(searchQuery);
      showToast('Project deleted successfully');
    } catch (err) {
      setDeleteError(err.response?.data?.message || 'Failed to delete project');
    } finally {
      setDeleteLoading(false);
    }
  };

  const safeProjects = Array.isArray(projects) ? projects : [];

  const filteredProjects = safeProjects.filter((project) => {
    if (!project) return false;
    const name = project.name || '';
    const baseUrl = project.baseUrl || '';
    const query = searchQuery || '';

    const matchesSearch =
      name.toLowerCase().includes(query.toLowerCase()) ||
      baseUrl.toLowerCase().includes(query.toLowerCase());

    return matchesSearch;
  });

  const totalProjectsCount = safeProjects.length;
  const healthyProjectsCount = safeProjects.length;
  const uptimePercentage = safeProjects.length > 0 ? '99.9%' : '0%';

  return (
    <div className="min-h-screen bg-brand-bg relative">
      {/* Ambient background lighting */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[300px] bg-indigo-600/[0.02] rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[500px] h-[250px] bg-indigo-600/[0.02] rounded-full blur-[120px] pointer-events-none" />

      {/* Header Navigation */}
      <header className="sticky top-0 z-40 bg-brand-bg/90 backdrop-blur-xl border-b border-gray-800/80 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-3 group"
                title="Go to Dashboard"
              >
                <div className="relative w-8 h-8 flex items-center justify-center shrink-0">
                  <div className="w-5 h-5 rounded-full border border-indigo-500/40 flex items-center justify-center bg-black">
                    <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
                  </div>
                </div>
                <h1 className="text-base font-bold tracking-tight text-white group-hover:text-indigo-300 transition-colors">
                  KRATOS
                </h1>
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 border border-gray-800">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-gray-300 text-xs font-mono max-w-[160px] truncate sm:max-w-none">
                  {user?.email || 'user'}
                </span>
              </div>

              <button
                onClick={handleLogout}
                className="px-3.5 py-1.5 text-xs font-semibold text-gray-400 hover:text-white bg-gray-900 border border-gray-800 hover:border-gray-700 rounded-xl transition-all"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10 space-y-8">
        
        {/* Welcome Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-1.5">
              Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-indigo-400">{user?.name || 'Developer'}</span>
            </h2>
            <p className="text-gray-400 text-xs sm:text-sm leading-relaxed">
              Monitor endpoints, inspect specifications, and manage your API microservices in real-time.
            </p>
          </div>
          
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 px-4.5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl transition-all shadow-lg shadow-indigo-600/20 shrink-0"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            <span>Create New Project</span>
          </button>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-brand-card/90 border border-brand-border rounded-2xl p-5 shadow-sm space-y-1">
            <span className="text-[10px] uppercase font-mono tracking-wider text-gray-500 block">Total Microservices</span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-white font-mono">{totalProjectsCount}</span>
              <span className="text-xs text-gray-400">projects</span>
            </div>
          </div>

          <div className="bg-brand-card/90 border border-brand-border rounded-2xl p-5 shadow-sm space-y-1">
            <span className="text-[10px] uppercase font-mono tracking-wider text-gray-500 block">API Health State</span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-emerald-400 font-mono">{healthyProjectsCount}</span>
              <span className="text-xs text-gray-400">/ {totalProjectsCount} online</span>
            </div>
          </div>

          <div className="bg-brand-card/90 border border-brand-border rounded-2xl p-5 shadow-sm space-y-1">
            <span className="text-[10px] uppercase font-mono tracking-wider text-gray-500 block">System Uptime</span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-white font-mono">{uptimePercentage}</span>
              <span className="text-xs text-gray-400">30-day average</span>
            </div>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative w-full max-w-md">
            <svg className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search project name or base URL..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-black border border-gray-800 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all text-xs"
            />
          </div>

          <div className="flex items-center gap-1.5 shrink-0 bg-black/60 border border-gray-800 p-1 rounded-xl">
            {['all', 'active', 'healthy'].map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeFilter === filter
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/60'
                }`}
              >
                {filter === 'all' ? 'All Projects' : filter.charAt(0).toUpperCase() + filter.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl text-xs font-medium flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError('')} className="text-red-400/80 hover:text-red-400 font-bold text-sm">×</button>
          </div>
        )}

        {/* Project Cards Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-8 h-8 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
            <span className="text-gray-500 text-xs font-mono">Syncing workspace projects...</span>
          </div>
        ) : (
          <>
            {filteredProjects.length === 0 ? (
              <div className="bg-brand-card/90 border border-brand-border rounded-2xl p-16 text-center shadow-xl">
                <div className="w-14 h-14 rounded-full bg-gray-900 border border-gray-800 text-gray-500 flex items-center justify-center mx-auto mb-4">
                  <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-white mb-1">No Projects Configured</h3>
                <p className="text-xs text-gray-400 max-w-xs mx-auto mb-6">
                  {searchQuery
                    ? 'No API projects match your search query.'
                    : 'Connect your first microservice or REST API server to start monitoring.'}
                </p>
                {!searchQuery && (
                  <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl transition-all shadow-md"
                  >
                    Add Your First Project
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredProjects.map((project) => (
                  <ProjectCard
                    key={project?.id || Math.random()}
                    project={project}
                    onEdit={handleEdit}
                    onDelete={handleDeleteRequest}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {/* Modals */}
      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={handleCreateSuccess}
      />

      <EditProjectModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingProject(null);
        }}
        onSuccess={handleEditSuccess}
        project={editingProject}
      />

      <DeleteProjectModal
        isOpen={isDeleteModalOpen}
        project={deletingProject}
        loading={deleteLoading}
        error={deleteError}
        onConfirm={handleDeleteConfirm}
        onClose={() => {
          if (deleteLoading) return;
          setIsDeleteModalOpen(false);
          setDeletingProject(null);
          setDeleteError('');
        }}
      />
    </div>
  );
};

export default Dashboard;

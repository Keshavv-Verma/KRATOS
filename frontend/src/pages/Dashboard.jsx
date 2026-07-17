import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getProjects, deleteProject } from '../services/projectService';
import ProjectCard from '../components/ProjectCard';
import CreateProjectModal from '../components/CreateProjectModal';
import EditProjectModal from '../components/EditProjectModal';

const Dashboard = () => {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all'); // 'all', 'active', 'healthy'
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const fetchProjects = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getProjects(searchQuery);
      setProjects(response.data.projects);
    } catch (err) {
      setError('Failed to fetch projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      fetchProjects();
    }, 300);
    return () => clearTimeout(debounceTimer);
  }, [searchQuery]);

  const handleLogout = async () => {
    await logoutUser();
    navigate('/login');
  };

  const handleCreateSuccess = () => {
    fetchProjects();
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setIsEditModalOpen(true);
  };

  const handleEditSuccess = () => {
    fetchProjects();
    setEditingProject(null);
  };

  const handleDelete = async (project) => {
    if (window.confirm(`Are you sure you want to delete "${project.name}"?`)) {
      try {
        await deleteProject(project.id);
        fetchProjects();
      } catch (err) {
        setError('Failed to delete project');
      }
    }
  };

  // Perform client-side filtering based on selected pills
  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.baseUrl.toLowerCase().includes(searchQuery.toLowerCase());
    
    // In future phases active/healthy status will come from backend, for now all are active & healthy
    if (activeFilter === 'all') return matchesSearch;
    return matchesSearch; // Keep showing for prototype
  });

  // Calculate statistics
  const totalProjectsCount = projects.length;
  const healthyProjectsCount = projects.length; // mock for now
  const uptimePercentage = projects.length > 0 ? "100%" : "0%";

  return (
    <div className="min-h-screen bg-black bg-grid-pattern relative">
      {/* Dynamic Background Glows */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[300px] bg-white/[0.01] rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[500px] h-[250px] bg-white/[0.01] rounded-full blur-[100px] pointer-events-none" />

      {/* Header / Navbar */}
      <header className="sticky top-0 z-40 bg-black/45 backdrop-blur-md border-b border-white/5 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
                <span className="absolute inset-0 rounded-full border border-white/[0.08] scale-100 animate-ping" style={{ animationDuration: '3s' }} />
                <span className="absolute inset-2 rounded-full border border-white/[0.15]" />
                <div className="w-6 h-6 rounded-full border border-white/30 flex items-center justify-center bg-black">
                  <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
                </div>
              </div>
              <h1 className="text-lg font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
                API Sentinel
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-gray-400 text-xs font-medium max-w-[140px] truncate sm:max-w-none">
                  {user?.email}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="px-3.5 py-1.5 text-xs font-semibold text-gray-400 hover:text-white bg-transparent border border-white/10 hover:border-white/20 rounded-xl transition-all"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-white mb-2">
              Welcome back, {user?.name || 'Developer'}
            </h2>
            <p className="text-gray-400 text-sm leading-relaxed">
              Monitor, configure, and inspect all your connected microservices and REST APIs.
            </p>
          </div>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 px-4.5 py-2.5 bg-white text-black font-semibold text-sm rounded-xl hover:bg-gray-100 transition-colors shadow-xl shadow-white/5 shrink-0"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            Create Project
          </button>
        </div>

        {/* Statistics Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
          {/* Card 1: Total Projects */}
          <div className="bg-premium-gradient border border-white/5 rounded-xl p-5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-white/5 to-transparent rounded-bl-full pointer-events-none" />
            <div className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-2">Total Projects</div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-white tracking-tight">{totalProjectsCount}</span>
              <span className="text-gray-400 text-xs font-medium">monitored</span>
            </div>
          </div>

          {/* Card 2: Healthy APIs */}
          <div className="bg-premium-gradient border border-white/5 rounded-xl p-5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-emerald-500/5 to-transparent rounded-bl-full pointer-events-none" />
            <div className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-2">API Health</div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-emerald-400 tracking-tight">{healthyProjectsCount}</span>
              <span className="text-gray-500 text-xs font-medium">/ {totalProjectsCount} online</span>
            </div>
          </div>

          {/* Card 3: Uptime */}
          <div className="bg-premium-gradient border border-white/5 rounded-xl p-5 relative overflow-hidden group sm:col-span-2 lg:col-span-1">
            <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-white/5 to-transparent rounded-bl-full pointer-events-none" />
            <div className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-2">System Status</div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-white tracking-tight">{uptimePercentage}</span>
              <span className="text-gray-400 text-xs font-medium">Uptime current week</span>
            </div>
          </div>
        </div>

        {/* Filter Controls & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          {/* Search Box */}
          <div className="relative w-full max-w-md">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <svg className="h-4 w-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white/[0.02] border border-white/10 rounded-xl text-white placeholder-gray-550 focus:outline-none focus:border-white/20 focus:ring-1 focus:ring-white/10 transition-all text-sm"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex gap-2 shrink-0">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                activeFilter === 'all'
                  ? 'bg-white text-black border-white'
                  : 'bg-transparent text-gray-400 border-white/10 hover:border-white/20 hover:text-white'
              }`}
            >
              All Projects
            </button>
            <button
              onClick={() => setActiveFilter('active')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                activeFilter === 'active'
                  ? 'bg-white text-black border-white'
                  : 'bg-transparent text-gray-400 border-white/10 hover:border-white/20 hover:text-white'
              }`}
            >
              Active
            </button>
            <button
              onClick={() => setActiveFilter('healthy')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                activeFilter === 'healthy'
                  ? 'bg-white text-black border-white'
                  : 'bg-transparent text-gray-400 border-white/10 hover:border-white/20 hover:text-white'
              }`}
            >
              Healthy
            </button>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3.5 rounded-xl mb-6 font-medium text-sm flex items-center gap-3">
            <svg className="w-5 h-5 text-red-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            {error}
          </div>
        )}

        {/* Loading Spinner */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="relative h-10 w-10">
              <div className="absolute inset-0 border-2 border-white/5 rounded-full" />
              <div className="absolute inset-0 border-2 border-t-white border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin" />
            </div>
            <span className="text-gray-500 text-xs font-medium mt-4">Syncing workspace...</span>
          </div>
        ) : (
          <>
            {/* Empty State */}
            {filteredProjects.length === 0 ? (
              <div className="bg-premium-gradient border border-white/5 rounded-2xl p-16 text-center shadow-lg relative overflow-hidden animate-glow-pulse">
                <div className="absolute -top-24 -left-24 w-48 h-48 bg-white/[0.01] rounded-full blur-3xl pointer-events-none" />
                <div className="text-gray-600 mb-6">
                  <svg className="w-16 h-16 mx-auto text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">No projects configured</h3>
                <p className="text-gray-400 max-w-sm mx-auto mb-8 text-sm leading-relaxed">
                  {searchQuery ? 'No API projects match your search query.' : 'Add your first microservice or REST API server to start monitoring health status.'}
                </p>
                {!searchQuery && (
                  <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-black font-semibold text-sm rounded-xl hover:bg-gray-100 transition-colors shadow-md"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                    </svg>
                    Add Project
                  </button>
                )}
              </div>
            ) : (
              /* Projects Grid */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {/* Create Project Modal */}
      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={handleCreateSuccess}
      />

      {/* Edit Project Modal */}
      <EditProjectModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingProject(null);
        }}
        onSuccess={handleEditSuccess}
        project={editingProject}
      />
    </div>
  );
};

export default Dashboard;

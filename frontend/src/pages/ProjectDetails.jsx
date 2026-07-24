import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useProject } from '../hooks/useProjects';
import { useEndpoints } from '../hooks/useEndpoints';
import EditProjectModal from '../components/EditProjectModal';
import DeleteProjectModal from '../components/DeleteProjectModal';
import UploadSpecification from '../components/UploadSpecification';
import EndpointTable from '../components/EndpointTable';
import EndpointDetailsDrawer from '../components/EndpointDetailsDrawer';
import ProbableEndpointsReview from '../components/ProbableEndpointsReview';
import {
  getProbableEndpoints,
  reviewProbableEndpoint,
} from '../services/specificationApi';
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

const ProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, logoutUser } = useAuth();
  const { showToast } = useToast();
  const { project, loading, error, fetchProject, deleteProject } = useProject(id);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [copiedBaseUrl, setCopiedBaseUrl] = useState(false);

  const [search, setSearch] = useState('');
  const [method, setMethod] = useState('');
  const [tag, setTag] = useState('');
  const [sortBy, setSortBy] = useState('path');
  const [sortOrder, setSortOrder] = useState('asc');
  const [selectedEndpoint, setSelectedEndpoint] = useState(null);
  const [discoveredCount, setDiscoveredCount] = useState(0);
  const [probableEndpoints, setProbableEndpoints] = useState([]);
  const [reviewLoadingId, setReviewLoadingId] = useState(null);

  const {
    endpoints,
    total,
    loading: endpointsLoading,
    fetchEndpoints,
  } = useEndpoints(id, { search, method, tag, sortBy, sortOrder });

  const hasMonitoredEndpoints = useMemo(
    () => endpoints.some((ep) => ep.monitoringEnabled),
    [endpoints]
  );
  const drawerOpen = Boolean(selectedEndpoint);

  // Live-refresh endpoint health while monitoring is active (no full-page reload)
  useEffect(() => {
    if (!id || (!hasMonitoredEndpoints && !drawerOpen)) return undefined;

    const timer = setInterval(async () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        return;
      }
      try {
        const data = await fetchEndpoints({ silent: true });
        setSelectedEndpoint((prev) => {
          if (!prev || !data?.endpoints) return prev;
          const updated = data.endpoints.find(
            (ep) => String(ep.id) === String(prev.id)
          );
          return updated || prev;
        });
      } catch {
        // silent refresh
      }
    }, 10_000);

    return () => clearInterval(timer);
  }, [id, hasMonitoredEndpoints, drawerOpen, fetchEndpoints]);

  const loadProbable = async () => {
    try {
      const response = await getProbableEndpoints(id);
      setProbableEndpoints(response.data?.endpoints || []);
    } catch {
      setProbableEndpoints([]);
    }
  };

  useEffect(() => {
    if (id) loadProbable();
  }, [id]);

  useEffect(() => {
    if (!search && !method && !tag && !endpointsLoading) {
      setDiscoveredCount(total);
    }
  }, [search, method, tag, total, endpointsLoading]);

  const availableTags = useMemo(() => {
    const tags = new Set();
    endpoints.forEach((ep) => (ep.tags || []).forEach((t) => tags.add(t)));
    return Array.from(tags).sort();
  }, [endpoints]);

  const handleEditSuccess = () => {
    fetchProject();
    showToast('Project updated successfully');
  };

  const handleDeleteConfirm = async () => {
    setDeleteLoading(true);
    setDeleteError('');
    try {
      await deleteProject();
      showToast('Project deleted successfully');
      navigate('/dashboard');
    } catch (err) {
      setDeleteError(err.response?.data?.message || 'Failed to delete project');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleUploadSuccess = (response) => {
    const count = response?.data?.summary?.total ?? response?.data?.endpoints?.length ?? 0;
    setDiscoveredCount(count);
    setProbableEndpoints(response?.data?.probableEndpoints || []);
    fetchEndpoints();
    showToast(response.message || 'Import completed successfully');
  };

  const handleSpecCleared = (response) => {
    setDiscoveredCount(0);
    setProbableEndpoints([]);
    fetchEndpoints();
    setSelectedEndpoint(null);
    showToast(response.message || 'Endpoints cleared');
  };

  const handleProbableImport = async (endpoint) => {
    setReviewLoadingId(endpoint.id);
    try {
      await reviewProbableEndpoint(id, endpoint.id, 'import');
      showToast('Endpoint imported');
      await Promise.all([fetchEndpoints(), loadProbable()]);
      setDiscoveredCount((c) => c + 1);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to import endpoint', 'error');
    } finally {
      setReviewLoadingId(null);
    }
  };

  const handleProbableIgnore = async (endpoint) => {
    setReviewLoadingId(endpoint.id);
    try {
      await reviewProbableEndpoint(id, endpoint.id, 'ignore');
      showToast('Endpoint ignored');
      await loadProbable();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to ignore endpoint', 'error');
    } finally {
      setReviewLoadingId(null);
    }
  };

  const handleCopyBaseUrl = () => {
    if (!project?.baseUrl) return;
    navigator.clipboard.writeText(project.baseUrl);
    setCopiedBaseUrl(true);
    setTimeout(() => setCopiedBaseUrl(false), 2000);
  };

  const handleLogout = async () => {
    await logoutUser();
    navigate('/login');
  };

  const scrollToUpload = () => {
    document.getElementById('upload-specification')?.scrollIntoView({ behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
        <span className="text-gray-400 text-xs font-mono">Loading project context...</span>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center mb-4">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-white mb-2">{error || 'Project Not Found'}</h2>
        <p className="text-xs text-gray-400 mb-6 max-w-sm">The project you are looking for may have been removed or deleted.</p>
        <button
          onClick={() => navigate('/dashboard')}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl transition-all shadow-md"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const monitoredCount = endpoints.filter((ep) => ep.monitoringEnabled).length;

  return (
    <div className="min-h-screen bg-brand-bg relative">
      {/* Background ambient lighting */}
      <div className="absolute top-0 left-1/3 w-[600px] h-[300px] bg-indigo-600/[0.02] rounded-full blur-[140px] pointer-events-none" />

      {/* Main Header Bar */}
      <header className="sticky top-0 z-40 bg-brand-bg/90 backdrop-blur-xl border-b border-gray-800/80 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/dashboard')}
                className="p-2 text-gray-400 hover:text-white hover:bg-gray-800/60 rounded-xl transition-all border border-transparent hover:border-gray-700/60 flex items-center gap-1 text-xs font-semibold"
                title="Back to Dashboard"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                <span>Dashboard</span>
              </button>

              <div className="h-4 w-px bg-gray-800" />

              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-2.5 group"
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
                <span className="text-gray-300 text-xs font-mono max-w-[160px] truncate">
                  {user?.email}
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

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 relative z-10">
        
        {/* Breadcrumbs Navigation */}
        <div className="flex items-center gap-2 text-xs font-mono text-gray-400">
          <button onClick={() => navigate('/dashboard')} className="hover:text-white transition-colors">
            Projects
          </button>
          <span>/</span>
          <span className="text-gray-100 font-semibold">{project.name}</span>
        </div>

        {/* Hero Banner Card */}
        <div className="bg-premium-gradient border border-brand-border/80 rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden group">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  {project.name}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  Project #{id}
                </span>
              </div>

              <p className="text-sm text-gray-300 leading-relaxed">
                {project.description || 'No project description configured.'}
              </p>

              {/* Base URL block with Copy action */}
              <div className="inline-flex items-center gap-2 bg-black/80 border border-gray-800 rounded-xl px-3.5 py-2 max-w-full">
                <span className="text-[11px] font-mono text-gray-500 uppercase tracking-wider">Base URL:</span>
                <code className="text-xs text-indigo-300 font-mono break-all selection:bg-indigo-500/30">
                  {project.baseUrl}
                </code>
                <button
                  onClick={handleCopyBaseUrl}
                  className="p-1 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-colors"
                  title="Copy base URL"
                >
                  {copiedBaseUrl ? (
                    <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-white text-xs font-semibold rounded-xl border border-gray-700/60 transition-all flex items-center gap-2 shadow-sm"
              >
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span>Edit Project</span>
              </button>

              <button
                onClick={() => {
                  setDeleteError('');
                  setIsDeleteModalOpen(true);
                }}
                className="px-4 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold rounded-xl border border-red-500/30 transition-all flex items-center gap-2 shadow-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-brand-card/90 border border-brand-border rounded-xl p-5 shadow-sm space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-gray-500 block">Discovered Endpoints</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-white font-mono">{discoveredCount}</span>
              <span className="text-xs text-gray-400">routes</span>
            </div>
          </div>

          <div className="bg-brand-card/90 border border-brand-border rounded-xl p-5 shadow-sm space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-gray-500 block">Active Monitors</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-emerald-400 font-mono">{monitoredCount}</span>
              <span className="text-xs text-gray-400">/ {discoveredCount} active</span>
            </div>
          </div>

          <div className="bg-brand-card/90 border border-brand-border rounded-xl p-5 shadow-sm space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-gray-500 block">Created</span>
            <div className="text-sm font-medium text-gray-200">
              {safeFormatDate(project.createdAt)}
            </div>
          </div>

          <div className="bg-brand-card/90 border border-brand-border rounded-xl p-5 shadow-sm space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-gray-500 block">Last Updated</span>
            <div className="text-sm font-medium text-gray-200">
              {safeFormatDate(project.updatedAt)}
            </div>
          </div>
        </div>

        {/* Quick Action Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={scrollToUpload}
            className="bg-brand-card/90 border border-brand-border hover:border-gray-700 rounded-xl p-5 text-left transition-all group flex items-start justify-between"
          >
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">
                Upload API Specification
              </h4>
              <p className="text-xs text-gray-400">
                Import OpenAPI / Swagger files to auto-discover endpoints.
              </p>
            </div>
            <div className="p-2 rounded-lg bg-gray-900 border border-gray-800 text-gray-400 group-hover:text-white">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
            </div>
          </button>

          <button
            onClick={() => {
              document.getElementById('endpoints-table')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="bg-brand-card/90 border border-brand-border hover:border-gray-700 rounded-xl p-5 text-left transition-all group flex items-start justify-between"
          >
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">
                Configure Monitoring
              </h4>
              <p className="text-xs text-gray-400">
                Set polling schedules, health alerts, and retry limits for routes.
              </p>
            </div>
            <div className="p-2 rounded-lg bg-gray-900 border border-gray-800 text-gray-400 group-hover:text-white">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
            </div>
          </button>

          <div className="bg-brand-card/60 border border-gray-800/60 rounded-xl p-5 text-left flex items-start justify-between opacity-60">
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-gray-400">
                API Documentation
              </h4>
              <p className="text-xs text-gray-500">
                Interactive API docs viewer (Coming soon).
              </p>
            </div>
            <div className="p-2 rounded-lg bg-gray-900/50 border border-gray-800 text-gray-600">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
          </div>
        </div>

        {/* Upload Specification Panel */}
        <div id="upload-specification">
          <UploadSpecification
            projectId={id}
            hasEndpoints={discoveredCount > 0 || probableEndpoints.length > 0}
            onUploadSuccess={handleUploadSuccess}
            onCleared={handleSpecCleared}
          />
        </div>

        {/* Candidate Endpoints Review Alert */}
        <ProbableEndpointsReview
          endpoints={probableEndpoints}
          loadingId={reviewLoadingId}
          onImport={handleProbableImport}
          onIgnore={handleProbableIgnore}
        />

        {/* Endpoints Table Container */}
        {discoveredCount === 0 && !endpointsLoading ? (
          <div className="bg-brand-card/90 border border-brand-border rounded-2xl p-12 text-center shadow-xl">
            <div className="w-14 h-14 rounded-full bg-gray-900 border border-gray-800 text-gray-500 flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-white mb-1">No Endpoints Discovered Yet</h3>
            <p className="text-xs text-gray-400 max-w-sm mx-auto mb-6">
              Upload an OpenAPI/Swagger specification or JSON file above to auto-detect your project routes.
            </p>
            <button
              onClick={scrollToUpload}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl transition-all shadow-md"
            >
              Upload Specification Now
            </button>
          </div>
        ) : (
          <div id="endpoints-table">
            <EndpointTable
              endpoints={endpoints}
              loading={endpointsLoading}
              search={search}
              method={method}
              tag={tag}
              sortBy={sortBy}
              sortOrder={sortOrder}
              availableTags={availableTags}
              onSearchChange={setSearch}
              onMethodChange={setMethod}
              onTagChange={setTag}
              onSortByChange={setSortBy}
              onSortOrderChange={setSortOrder}
              onEndpointClick={setSelectedEndpoint}
              projectId={id}
              onBulkOperationComplete={fetchEndpoints}
            />
          </div>
        )}
      </main>

      {/* Endpoint Details Side Drawer */}
      <EndpointDetailsDrawer
        endpoint={selectedEndpoint}
        isOpen={Boolean(selectedEndpoint)}
        onClose={() => setSelectedEndpoint(null)}
        onMonitoringChange={async () => {
          try {
            const data = await fetchEndpoints({ silent: true });
            if (selectedEndpoint && data?.endpoints) {
              const updated = data.endpoints.find(
                (ep) => String(ep.id) === String(selectedEndpoint.id)
              );
              if (updated) setSelectedEndpoint(updated);
            }
          } catch {
            // list refresh
          }
        }}
      />

      {/* Edit & Delete Modals */}
      <EditProjectModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSuccess={handleEditSuccess}
        project={project}
      />

      <DeleteProjectModal
        isOpen={isDeleteModalOpen}
        project={project}
        loading={deleteLoading}
        error={deleteError}
        onConfirm={handleDeleteConfirm}
        onClose={() => {
          if (deleteLoading) return;
          setIsDeleteModalOpen(false);
          setDeleteError('');
        }}
      />
    </div>
  );
};

export default ProjectDetails;

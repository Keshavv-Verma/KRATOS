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

const ProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { project, loading, error, fetchProject, deleteProject } = useProject(id);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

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

  const scrollToUpload = () => {
    document.getElementById('upload-specification')?.scrollIntoView({ behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-gray-400">Loading project...</div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-4">
        <div className="text-red-400">{error || 'Project not found'}</div>
        <button
          onClick={() => navigate('/dashboard')}
          className="px-4 py-2 text-sm text-gray-300 hover:text-white border border-white/10 rounded-xl"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <header className="border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/dashboard')}
                className="text-gray-400 hover:text-white transition-colors mr-1"
                title="Back to Dashboard"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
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
              <span className="text-gray-400 text-sm">{user?.email}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-6 flex items-center gap-2 text-sm text-gray-400">
          <button onClick={() => navigate('/dashboard')} className="hover:text-white transition-colors">
            Dashboard
          </button>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <span className="text-white">{project.name}</span>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-lg p-8 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">{project.name}</h2>
              <p className="text-gray-400 mb-4">{project.description || 'No description provided.'}</p>
              <code className="text-sm font-mono text-gray-300 bg-black px-4 py-2 rounded-lg border border-gray-700">
                {project.baseUrl}
              </code>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="px-4 py-2 bg-white text-black font-medium rounded-lg hover:bg-gray-200 transition-colors"
              >
                Edit Project
              </button>
              <button
                onClick={() => {
                  setDeleteError('');
                  setIsDeleteModalOpen(true);
                }}
                className="px-4 py-2 bg-transparent border border-red-500/20 text-red-400 hover:bg-red-500/5 rounded-lg font-medium transition-colors"
              >
                Delete Project
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Project Information</h3>
            <div className="space-y-4">
              <div>
                <div className="text-sm text-gray-400 mb-1">Created</div>
                <div className="text-white">
                  {formatDistanceToNow(new Date(project.createdAt), { addSuffix: true })}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-400 mb-1">Last Updated</div>
                <div className="text-white">
                  {formatDistanceToNow(new Date(project.updatedAt), { addSuffix: true })}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-400 mb-1">Discovered Endpoints</div>
                <div className="text-white">{discoveredCount}</div>
              </div>
            </div>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button
                onClick={scrollToUpload}
                className="w-full px-4 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors text-left"
              >
                Upload API Spec / JSON
              </button>
              <button
                disabled
                className="w-full px-4 py-3 bg-gray-800/50 text-gray-500 rounded-lg text-left cursor-not-allowed"
                title="Coming in a later phase"
              >
                Configure Monitoring
              </button>
              <button
                disabled
                className="w-full px-4 py-3 bg-gray-800/50 text-gray-500 rounded-lg text-left cursor-not-allowed"
                title="Coming in a later phase"
              >
                View API Documentation
              </button>
            </div>
          </div>
        </div>

        <div id="upload-specification" className="mb-8">
          <UploadSpecification
            projectId={id}
            hasEndpoints={discoveredCount > 0 || probableEndpoints.length > 0}
            onUploadSuccess={handleUploadSuccess}
            onCleared={handleSpecCleared}
          />
        </div>

        <ProbableEndpointsReview
          endpoints={probableEndpoints}
          loadingId={reviewLoadingId}
          onImport={handleProbableImport}
          onIgnore={handleProbableIgnore}
        />

        {discoveredCount === 0 && !endpointsLoading ? (
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-12 text-center">
            <div className="text-gray-400 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">No Endpoints Yet</h3>
            <p className="text-gray-400 max-w-md mx-auto">
              Upload an OpenAPI/Swagger file or any JSON containing API endpoints to discover them automatically.
            </p>
          </div>
        ) : (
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
          />
        )}
      </main>

      <EndpointDetailsDrawer
        endpoint={selectedEndpoint}
        isOpen={Boolean(selectedEndpoint)}
        onClose={() => setSelectedEndpoint(null)}
      />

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

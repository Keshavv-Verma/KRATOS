import { useState, useEffect, useCallback } from 'react';
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} from '../services/projectApi';

export const useProjects = (searchQuery = '') => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchProjects = useCallback(async (search = searchQuery) => {
    setLoading(true);
    setError('');
    try {
      const response = await getProjects(search);
      setProjects(response.data.projects);
      return response.data.projects;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch projects';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      fetchProjects(searchQuery);
    }, searchQuery ? 300 : 0);
    return () => clearTimeout(debounceTimer);
  }, [searchQuery, fetchProjects]);

  const create = async (projectData) => {
    const response = await createProject(projectData);
    await fetchProjects(searchQuery);
    return response;
  };

  const update = async (id, projectData) => {
    const response = await updateProject(id, projectData);
    await fetchProjects(searchQuery);
    return response;
  };

  const remove = async (id) => {
    const response = await deleteProject(id);
    await fetchProjects(searchQuery);
    return response;
  };

  return {
    projects,
    loading,
    error,
    setError,
    fetchProjects,
    createProject: create,
    updateProject: update,
    deleteProject: remove,
  };
};

export const useProject = (id) => {
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchProject = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const response = await getProjectById(id);
      setProject(response.data);
      return response.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch project';
      setError(message);
      setProject(null);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProject().catch(() => {});
  }, [fetchProject]);

  const update = async (projectData) => {
    const response = await updateProject(id, projectData);
    await fetchProject();
    return response;
  };

  const remove = async () => {
    return deleteProject(id);
  };

  return {
    project,
    loading,
    error,
    setError,
    fetchProject,
    updateProject: update,
    deleteProject: remove,
  };
};

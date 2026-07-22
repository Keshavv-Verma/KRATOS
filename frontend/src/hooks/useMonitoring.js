import { useState, useCallback, useEffect, useRef } from 'react';
import {
  enableMonitoring,
  disableMonitoring,
  updateMonitoringConfig,
  getMonitoringStatus,
  getMonitoringHistory,
} from '../services/monitoringApi';

/**
 * @param {string} endpointId
 * @param {Object} [options]
 * @param {boolean} [options.poll=false] - Poll for live status updates
 * @param {number} [options.pollIntervalMs=10000]
 * @param {boolean} [options.pollHistory=false] - Also refresh history while polling
 * @param {number} [options.historyPage=1]
 * @param {number} [options.historyLimit=20]
 * @param {(data: object) => void} [options.onStatusChange] - Fires when lastCheckedAt changes
 */
export const useMonitoring = (endpointId, options = {}) => {
  const {
    poll = false,
    pollIntervalMs = 10_000,
    pollHistory = false,
    historyPage = 1,
    historyLimit = 20,
    onStatusChange,
  } = options;

  const [monitoringConfig, setMonitoringConfig] = useState(null);
  const [monitoringStatus, setMonitoringStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [history, setHistory] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
    hasMore: false,
  });
  const [historyLoading, setHistoryLoading] = useState(false);

  const lastCheckedRef = useRef(null);
  const onStatusChangeRef = useRef(onStatusChange);
  onStatusChangeRef.current = onStatusChange;

  const fetchStatus = useCallback(async ({ silent = false } = {}) => {
    if (!endpointId) return;

    if (!silent) {
      setLoading(true);
      setError('');
    }

    try {
      const response = await getMonitoringStatus(endpointId);
      const data = response.data;
      const nextStatus = data?.monitoringStatus || null;
      const nextConfig = data?.monitoringConfig || null;

      setMonitoringConfig(nextConfig);
      setMonitoringStatus(nextStatus);

      const nextChecked = nextStatus?.lastCheckedAt
        ? new Date(nextStatus.lastCheckedAt).getTime()
        : null;

      if (
        nextChecked != null
        && lastCheckedRef.current != null
        && nextChecked !== lastCheckedRef.current
      ) {
        onStatusChangeRef.current?.(data);
      }
      lastCheckedRef.current = nextChecked;

      return data;
    } catch (err) {
      if (!silent) {
        setError(err.response?.data?.message || 'Failed to fetch monitoring status');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [endpointId]);

  const fetchHistory = useCallback(async (page = 1, limit = 20, { silent = false } = {}) => {
    if (!endpointId) return;

    if (!silent) {
      setHistoryLoading(true);
      setError('');
    }

    try {
      const response = await getMonitoringHistory(endpointId, { page, limit });
      setHistory(response.data?.results || []);
      setPagination(response.data?.pagination || {
        page,
        limit,
        total: 0,
        totalPages: 1,
        hasMore: false,
      });
      return response.data;
    } catch (err) {
      if (!silent) {
        setError(err.response?.data?.message || 'Failed to fetch monitoring history');
      }
    } finally {
      if (!silent) setHistoryLoading(false);
    }
  }, [endpointId]);

  const enable = useCallback(async (config = {}) => {
    setSaving(true);
    setError('');
    try {
      const response = await enableMonitoring(endpointId, config);
      setMonitoringConfig(response.data?.monitoringConfig || null);
      setMonitoringStatus(response.data?.monitoringStatus || null);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to enable monitoring');
      throw err;
    } finally {
      setSaving(false);
    }
  }, [endpointId]);

  const disable = useCallback(async () => {
    setSaving(true);
    setError('');
    try {
      const response = await disableMonitoring(endpointId);
      setMonitoringConfig(response.data?.monitoringConfig || null);
      setMonitoringStatus(response.data?.monitoringStatus || null);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to disable monitoring');
      throw err;
    } finally {
      setSaving(false);
    }
  }, [endpointId]);

  const updateConfig = useCallback(async (config) => {
    setSaving(true);
    setError('');
    try {
      const response = await updateMonitoringConfig(endpointId, config);
      setMonitoringConfig(response.data?.monitoringConfig || null);
      setMonitoringStatus(response.data?.monitoringStatus || null);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update monitoring configuration');
      throw err;
    } finally {
      setSaving(false);
    }
  }, [endpointId]);

  // Initial load
  useEffect(() => {
    lastCheckedRef.current = null;
    if (endpointId) {
      fetchStatus();
    } else {
      setMonitoringConfig(null);
      setMonitoringStatus(null);
    }
  }, [endpointId, fetchStatus]);

  // Live polling — silent, no loading flicker
  useEffect(() => {
    if (!endpointId || !poll) return undefined;

    const tick = async () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        return;
      }

      const data = await fetchStatus({ silent: true });
      if (pollHistory && data?.monitoringConfig?.enabled) {
        await fetchHistory(historyPage, historyLimit, { silent: true });
      }
    };

    const timer = setInterval(tick, pollIntervalMs);
    return () => clearInterval(timer);
  }, [
    endpointId,
    poll,
    pollIntervalMs,
    pollHistory,
    historyPage,
    historyLimit,
    fetchStatus,
    fetchHistory,
  ]);

  return {
    monitoringConfig,
    monitoringStatus,
    loading,
    saving,
    error,
    history,
    pagination,
    historyLoading,
    fetchStatus,
    fetchHistory,
    enable,
    disable,
    updateConfig,
  };
};

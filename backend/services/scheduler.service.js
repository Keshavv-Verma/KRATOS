/**
 * In-process Monitoring Scheduler
 *
 * Runs independently of HTTP request handling. Polls for due endpoints and
 * dispatches checks via monitoring.service.runEndpointCheck.
 *
 * Design notes for future scale-out:
 * - runEndpointCheck is the unit of work; a BullMQ/Redis worker can call it
 *   instead of this local loop with minimal changes.
 * - Duplicate executions are prevented via atomic claim + in-memory inFlight set.
 * - Batch size + concurrency are tunable for thousands of endpoints.
 */

import {
  findDueEndpoints,
  claimEndpointForCheck,
  runEndpointCheck,
} from './monitoring.service.js';

const DEFAULT_OPTIONS = {
  // How often the scheduler scans for due work
  pollIntervalMs: 10_000,
  // Max endpoints claimed per poll tick
  batchSize: 50,
  // Max concurrent checks within a batch
  concurrency: 10,
};

class MonitoringScheduler {
  constructor(options = {}) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
    this.timer = null;
    this.running = false;
    this.tickInProgress = false;
    /** @type {Set<string>} */
    this.inFlight = new Set();
  }

  /**
   * Start the background scheduler. Safe to call multiple times.
   */
  start() {
    if (this.running) return;

    this.running = true;
    console.log(
      `[scheduler] Monitoring scheduler started (poll=${this.options.pollIntervalMs}ms, ` +
      `batch=${this.options.batchSize}, concurrency=${this.options.concurrency})`
    );

    this.timer = setInterval(() => {
      this.tick().catch((err) => {
        console.error('[scheduler] Unhandled tick error:', err.message);
      });
    }, this.options.pollIntervalMs);

    // Don't keep the process alive solely because of the timer
    if (typeof this.timer.unref === 'function') {
      this.timer.unref();
    }

    // Kick off an immediate tick
    this.tick().catch((err) => {
      console.error('[scheduler] Initial tick error:', err.message);
    });
  }

  /**
   * Stop the scheduler.
   */
  stop() {
    this.running = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    console.log('[scheduler] Monitoring scheduler stopped');
  }

  /**
   * One scheduler cycle: claim due endpoints and run checks with concurrency limit.
   * Overlapping ticks are skipped (prevents pile-up under load).
   */
  async tick() {
    if (!this.running || this.tickInProgress) return;
    this.tickInProgress = true;

    try {
      const due = await findDueEndpoints(this.options.batchSize);
      if (!due.length) return;

      const candidates = due
        .map((doc) => doc._id.toString())
        .filter((id) => !this.inFlight.has(id));

      if (!candidates.length) return;

      // Atomically claim each endpoint so concurrent ticks don't double-run
      const claimed = [];
      for (const id of candidates) {
        const claimedId = await claimEndpointForCheck(id);
        if (claimedId) claimed.push(claimedId);
      }

      if (!claimed.length) return;

      await this.runWithConcurrency(claimed, this.options.concurrency);
    } catch (err) {
      // Never crash the process — log and continue on next tick
      console.error('[scheduler] Tick failed:', err.message);
    } finally {
      this.tickInProgress = false;
    }
  }

  /**
   * Run checks for a list of endpoint IDs with a concurrency pool.
   * Failures on one endpoint never block others.
   */
  async runWithConcurrency(endpointIds, concurrency) {
    let index = 0;

    const worker = async () => {
      while (index < endpointIds.length) {
        const current = index;
        index += 1;
        const endpointId = endpointIds[current];

        if (this.inFlight.has(endpointId)) continue;

        this.inFlight.add(endpointId);
        try {
          await runEndpointCheck(endpointId);
        } catch (err) {
          console.error(
            `[scheduler] Check failed for endpoint ${endpointId}:`,
            err.message
          );
        } finally {
          this.inFlight.delete(endpointId);
        }
      }
    };

    const poolSize = Math.min(concurrency, endpointIds.length);
    await Promise.all(Array.from({ length: poolSize }, () => worker()));
  }

  /**
   * Snapshot for debugging / health probes.
   */
  getStats() {
    return {
      running: this.running,
      inFlight: this.inFlight.size,
      options: { ...this.options },
    };
  }
}

// Singleton — import and call startScheduler() from server bootstrap
const scheduler = new MonitoringScheduler();

export const startScheduler = (options) => {
  if (options) {
    Object.assign(scheduler.options, options);
  }
  scheduler.start();
  return scheduler;
};

export const stopScheduler = () => scheduler.stop();

export const getSchedulerStats = () => scheduler.getStats();

export default scheduler;

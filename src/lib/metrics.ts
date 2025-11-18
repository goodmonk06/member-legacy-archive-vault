import { logger } from './logger';

/**
 * Simple metrics abstraction for tracking application events.
 * In production, this could be replaced with a real metrics provider
 * like Prometheus, DataDog, New Relic, etc.
 */

export interface MetricLabels {
  [key: string]: string | number;
}

class MetricsCollector {
  private counters: Map<string, number> = new Map();
  private gauges: Map<string, number> = new Map();
  private histograms: Map<string, number[]> = new Map();

  /**
   * Increment a counter metric
   */
  incrementCounter(name: string, labels?: MetricLabels, value: number = 1) {
    const key = this.buildKey(name, labels);
    const current = this.counters.get(key) || 0;
    this.counters.set(key, current + value);

    logger.debug(
      { metric: name, labels, value, total: current + value },
      'Counter incremented'
    );
  }

  /**
   * Set a gauge metric (current value)
   */
  setGauge(name: string, value: number, labels?: MetricLabels) {
    const key = this.buildKey(name, labels);
    this.gauges.set(key, value);

    logger.debug({ metric: name, labels, value }, 'Gauge set');
  }

  /**
   * Record a histogram value (for timing, sizes, etc.)
   */
  recordHistogram(name: string, value: number, labels?: MetricLabels) {
    const key = this.buildKey(name, labels);
    const values = this.histograms.get(key) || [];
    values.push(value);
    this.histograms.set(key, values);

    logger.debug({ metric: name, labels, value }, 'Histogram recorded');
  }

  /**
   * Time an async operation
   */
  async timeAsync<T>(
    name: string,
    operation: () => Promise<T>,
    labels?: MetricLabels
  ): Promise<T> {
    const start = Date.now();
    try {
      const result = await operation();
      const duration = Date.now() - start;
      this.recordHistogram(`${name}.duration_ms`, duration, labels);
      this.incrementCounter(`${name}.success`, labels);
      return result;
    } catch (error) {
      const duration = Date.now() - start;
      this.recordHistogram(`${name}.duration_ms`, duration, labels);
      this.incrementCounter(`${name}.error`, labels);
      throw error;
    }
  }

  /**
   * Get all current metrics (for debugging/monitoring)
   */
  getMetrics() {
    return {
      counters: Object.fromEntries(this.counters),
      gauges: Object.fromEntries(this.gauges),
      histograms: Object.fromEntries(
        Array.from(this.histograms.entries()).map(([key, values]) => [
          key,
          {
            count: values.length,
            sum: values.reduce((a, b) => a + b, 0),
            min: Math.min(...values),
            max: Math.max(...values),
            avg: values.reduce((a, b) => a + b, 0) / values.length,
          },
        ])
      ),
    };
  }

  /**
   * Reset all metrics (useful for testing)
   */
  reset() {
    this.counters.clear();
    this.gauges.clear();
    this.histograms.clear();
  }

  private buildKey(name: string, labels?: MetricLabels): string {
    if (!labels || Object.keys(labels).length === 0) {
      return name;
    }

    const labelStr = Object.entries(labels)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}="${v}"`)
      .join(',');

    return `${name}{${labelStr}}`;
  }
}

export const metrics = new MetricsCollector();

// Convenience functions
export const incrementCounter = metrics.incrementCounter.bind(metrics);
export const setGauge = metrics.setGauge.bind(metrics);
export const recordHistogram = metrics.recordHistogram.bind(metrics);
export const timeAsync = metrics.timeAsync.bind(metrics);

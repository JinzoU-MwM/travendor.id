import { apiFetch } from './api';

export interface VariantResponse {
  experimentId: string;
  variant: string | null;
  userId?: string;
  message?: string;
}

export interface ConversionRequest {
  experimentId: string;
  variant: string;
  metadata?: any;
}

export interface ConversionResponse {
  success: boolean;
  message: string;
}

export interface Experiment {
  id: string;
  name: string;
  variants: Array<{
    id: string;
    name: string;
    allocation: number;
  }>;
  isActive: boolean;
  startDate?: string;
  endDate?: string;
}

export interface ExperimentsResponse {
  experiments: Experiment[];
}

export interface ExperimentStatsResponse {
  experiment: {
    id: string;
    name: string;
  };
  stats: {
    totalConversions: number;
    conversionsByVariant: Record<string, number>;
  };
}

/**
 * Get the variant assigned to the current user for an experiment
 * @param experimentId - The ID of the experiment
 * @returns Promise with variant assignment
 */
export async function getVariant(experimentId: string): Promise<VariantResponse> {
  try {
    const response = await apiFetch<VariantResponse>(
      `/ab-testing/variant/${encodeURIComponent(experimentId)}`
    );
    return response;
  } catch (error) {
    console.error(`Failed to get variant for experiment ${experimentId}:`, error);
    // Return null variant on error to fail gracefully
    return {
      experimentId,
      variant: null,
      message: error instanceof Error ? error.message : 'Failed to fetch variant',
    };
  }
}

/**
 * Track a conversion event for an experiment
 * @param experimentId - The ID of the experiment
 * @param variant - The variant that converted
 * @param metadata - Optional metadata about the conversion
 * @returns Promise with conversion tracking result
 */
export async function trackConversion(
  experimentId: string,
  variant: string,
  metadata?: any
): Promise<ConversionResponse | null> {
  try {
    const response = await apiFetch<ConversionResponse>('/ab-testing/conversion', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        experimentId,
        variant,
        metadata,
      }),
    });
    return response;
  } catch (error) {
    console.error(`Failed to track conversion for experiment ${experimentId}:`, error);
    // Don't throw - conversion tracking failures shouldn't break the user experience
    return null;
  }
}

/**
 * Get all active experiments
 * @returns Promise with list of active experiments
 */
export async function getActiveExperiments(): Promise<Experiment[]> {
  try {
    const response = await apiFetch<ExperimentsResponse>('/ab-testing/experiments');
    return response.experiments;
  } catch (error) {
    console.error('Failed to fetch active experiments:', error);
    return [];
  }
}

/**
 * Check if a specific experiment is active
 * @param experimentId - The ID of the experiment to check
 * @returns Promise indicating if the experiment is active
 */
export async function isExperimentActive(experimentId: string): Promise<boolean> {
  try {
    const experiments = await getActiveExperiments();
    return experiments.some(exp => exp.id === experimentId && exp.isActive);
  } catch (error) {
    console.error(`Failed to check if experiment ${experimentId} is active:`, error);
    return false;
  }
}

/**
 * Get the variant for an experiment and cache it in session storage
 * This avoids repeated API calls for the same experiment
 * @param experimentId - The ID of the experiment
 * @returns Promise with variant assignment
 */
export async function getVariantWithCache(experimentId: string): Promise<VariantResponse> {
  const cacheKey = `ab-test-${experimentId}`;

  // Check session storage first
  if (typeof window !== 'undefined') {
    try {
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        return JSON.parse(cached);
      }
    } catch (error) {
      console.warn('Failed to read from session storage:', error);
    }
  }

  // Fetch from API
  const result = await getVariant(experimentId);

  // Cache the result
  if (typeof window !== 'undefined' && result.variant !== null) {
    try {
      sessionStorage.setItem(cacheKey, JSON.stringify(result));
    } catch (error) {
      console.warn('Failed to write to session storage:', error);
    }
  }

  return result;
}

/**
 * Track a page view for an experiment (for analytics)
 * This can be used to track when a user is exposed to a variant
 * @param experimentId - The ID of the experiment
 * @param variant - The variant the user was exposed to
 */
export function trackExperimentView(experimentId: string, variant: string): void {
  // Send to analytics (e.g., Google Analytics, Mixpanel, etc.)
  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('event', 'ab_test_view', {
      experiment_id: experimentId,
      variant,
    });
  }

  // You can also send to your own analytics endpoint here
  // For example, send to UserInteraction table
}

/**
 * Hook-friendly function to get and track variant assignment
 * Combines getting the variant with view tracking
 * @param experimentId - The ID of the experiment
 * @returns Promise with variant assignment
 */
export async function getAndTrackVariant(experimentId: string): Promise<VariantResponse> {
  const result = await getVariantWithCache(experimentId);

  if (result.variant) {
    trackExperimentView(experimentId, result.variant);
  }

  return result;
}

// Constants for the initial experiment
export const INITIAL_EXPERIMENT = {
  id: 'inquiry-form-2024-04',
  name: 'Quick Modal vs Full Page',
  variants: {
    MODAL: 'modal',
    FULL_PAGE: 'full-page',
  },
} as const;

/**
 * Convenience function to get variant for the initial inquiry form experiment
 * @returns Promise with variant assignment for the inquiry form experiment
 */
export async function getInquiryFormVariant(): Promise<string | null> {
  const result = await getVariantWithCache(INITIAL_EXPERIMENT.id);
  return result.variant;
}

/**
 * Convenience function to track conversion for the initial inquiry form experiment
 * @param variant - The variant that converted
 * @param metadata - Optional metadata about the conversion
 */
export async function trackInquiryFormConversion(
  variant: string,
  metadata?: any
): Promise<ConversionResponse | null> {
  return trackConversion(INITIAL_EXPERIMENT.id, variant, metadata);
}

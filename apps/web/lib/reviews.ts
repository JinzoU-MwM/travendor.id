import type { BuyerReviewCollection } from '@travendor/contracts';
import { apiFetch } from './api';
import type { ViewerContext } from './auth';

export async function listBuyerReviews(_viewer: ViewerContext): Promise<BuyerReviewCollection> {
  return apiFetch<BuyerReviewCollection>('/api/reviews');
}

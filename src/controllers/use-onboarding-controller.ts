import { router } from 'expo-router';
import { useState } from 'react';

export const ONBOARDING_PAGES = 3;

/**
 * CONTROLLER · Onboarding
 * Which page is showing and what the buttons do. Scrolling and the swipe-driven
 * animation stay in the view; the view reports the settled page via `setPage`.
 */
export function useOnboardingController() {
  const [page, setPage] = useState(0);
  const lastPage = ONBOARDING_PAGES - 1;

  return {
    page,
    setPage,
    pageCount: ONBOARDING_PAGES,
    isLastPage: page === lastPage,
    nextPage: Math.min(lastPage, page + 1),
    lastPage,

    openLogin: () => router.push('/login'),
  };
}

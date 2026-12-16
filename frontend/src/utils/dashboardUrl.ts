import type { DashboardNavItem } from '../components/Sidebar';

const DASHBOARD_NAV_ITEMS: DashboardNavItem[] = [
  'pulpit',
  'tematy',
  'baza',
  'arkusze',
  'wzory',
];

const isDashboardNavItem = (
  item: string | null
): item is DashboardNavItem => DASHBOARD_NAV_ITEMS.some((navItem) => navItem === item);

export const getQuizIdFromUrl = () =>
  new URLSearchParams(window.location.search).get('quizId') || null;

export const getQuestionCategoryIdFromUrl = () =>
  new URLSearchParams(window.location.search).get('categoryId') || null;

export const getTopicIdFromUrl = () =>
  new URLSearchParams(window.location.search).get('topicId') || null;

export const isProfileFromUrl = () =>
  new URLSearchParams(window.location.search).get('profile') === '1';

export const getActiveNavFromUrl = (): DashboardNavItem => {
  const searchParams = new URLSearchParams(window.location.search);
  const section = searchParams.get('section');
  if (searchParams.get('topicId')) {
    return isDashboardNavItem(section) ? section : 'tematy';
  }
  if (searchParams.get('quizId') || searchParams.get('categoryId')) {
    return section === 'baza' ? 'baza' : 'arkusze';
  }
  return isDashboardNavItem(section) ? section : 'pulpit';
};

export const setDashboardUrl = (
  section: DashboardNavItem,
  quizId: string | null,
  historyAction: 'push' | 'replace' = 'push',
  categoryId: string | null = null,
  topicId: string | null = null
) => {
  const url = new URL(window.location.href);
  url.hash = '';

  if (section === 'pulpit' && !topicId) {
    url.searchParams.delete('section');
  } else {
    url.searchParams.set('section', section);
  }

  if (quizId) {
    url.searchParams.set('quizId', quizId);
  } else {
    url.searchParams.delete('quizId');
  }

  if (categoryId) {
    url.searchParams.set('categoryId', categoryId);
  } else {
    url.searchParams.delete('categoryId');
  }

  if (topicId) {
    url.searchParams.set('topicId', topicId);
  } else {
    url.searchParams.delete('topicId');
  }

  url.searchParams.delete('profile');

  const historyUrl = `${url.pathname}${url.search}${url.hash}`;
  if (historyAction === 'replace') {
    window.history.replaceState(window.history.state, '', historyUrl);
  } else {
    window.history.pushState(window.history.state, '', historyUrl);
  }
};

export const setProfileUrl = () => {
  const url = new URL(window.location.href);
  url.searchParams.delete('section');
  url.searchParams.delete('quizId');
  url.searchParams.delete('categoryId');
  url.searchParams.delete('topicId');
  url.searchParams.set('profile', '1');
  url.hash = '';
  window.history.pushState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
};
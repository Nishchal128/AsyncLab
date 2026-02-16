export const ROUTES = {
  root: '/',
  login: '/login',
  register: '/register',
  appRoot: '/app',
  dashboard: '/app/dashboard',
  phase: '/app/phases/:phaseId',
  module: '/app/phases/:phaseId/modules/:moduleOrder',
  lesson: '/app/phases/:phaseId/modules/:moduleOrder/lessons/:lessonId',
  concept:
    '/app/phases/:phaseId/modules/:moduleOrder/lessons/:lessonId/concepts/:conceptId',
  practice:
    '/app/phases/:phaseId/modules/:moduleOrder/lessons/:lessonId/concepts/:conceptId/practice/:practiceId',
  notFound: '/not-found',
} as const;

export const routePaths = {
  dashboard: () => ROUTES.dashboard,
  phase: (phaseId: string) => `/app/phases/${phaseId}`,
  module: (phaseId: string, moduleOrder: number | string) =>
    `/app/phases/${phaseId}/modules/${moduleOrder}`,
  lesson: (phaseId: string, moduleOrder: number | string, lessonId: string) =>
    `/app/phases/${phaseId}/modules/${moduleOrder}/lessons/${lessonId}`,
  concept: (
    phaseId: string,
    moduleOrder: number | string,
    lessonId: string,
    conceptId: string,
  ) =>
    `/app/phases/${phaseId}/modules/${moduleOrder}/lessons/${lessonId}/concepts/${conceptId}`,
  practice: (
    phaseId: string,
    moduleOrder: number | string,
    lessonId: string,
    conceptId: string,
    practiceId: string,
  ) =>
    `/app/phases/${phaseId}/modules/${moduleOrder}/lessons/${lessonId}/concepts/${conceptId}/practice/${practiceId}`,
};

export const legacyPaths = {
  dashboard: '/dashboard',
  lesson: '/lessons/:lessonId',
  concept: '/concepts/:conceptId',
  practice: '/practice/:practiceId',
};

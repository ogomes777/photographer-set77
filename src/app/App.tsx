import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { SiteShell } from './SiteShell.tsx';
import Landing from '../routes/Landing.tsx';
import NotFound from '../routes/NotFound.tsx';
import { privateRoutes } from '../features/events/routes.tsx';

const ProjectPage = lazy(() => import('../routes/ProjectPage.tsx'));
const wait = (el: ReactNode) => <Suspense fallback={<div className="min-h-[60svh]" aria-busy="true" />}>{el}</Suspense>;

const pages = [
  { index: true, element: <Landing /> },
  { path: 'projetos/:slug', element: wait(<ProjectPage />) },
  ...privateRoutes(wait),
  { path: '*', element: <NotFound /> },
];

export const router = createBrowserRouter([
  { path: '/en', element: <SiteShell locale="en" />, children: pages },
  { path: '/', element: <SiteShell locale="pt" />, children: pages },
]);

export function App() {
  return <RouterProvider router={router} />;
}

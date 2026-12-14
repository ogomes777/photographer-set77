import { lazy, type ReactNode } from 'react';

// Private surfaces (docs/00-PRODUCT.md): fast, private, no-store on the API side, noindex.
const Redeem = lazy(() => import('./RedeemPage.tsx'));
const SignIn = lazy(() => import('./SignInPage.tsx'));
const MyPhotos = lazy(() => import('./MyPhotosPage.tsx'));
const OrderPage = lazy(() => import('./OrderPage.tsx'));
const Admin = lazy(() => import('../admin/AdminPage.tsx'));

export function privateRoutes(wait: (el: ReactNode) => ReactNode) {
  return [
    { path: 'resgatar', element: wait(<Redeem />) },
    { path: 'entrar', element: wait(<SignIn />) },
    { path: 'minhas-fotos', element: wait(<MyPhotos />) },
    { path: 'pedido/:id', element: wait(<OrderPage />) },
    { path: 'admin/*', element: wait(<Admin />) },
  ];
}

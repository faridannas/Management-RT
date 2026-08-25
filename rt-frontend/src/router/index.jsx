import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import AppLayout from '../layouts/AppLayout';
import AuthLayout from '../layouts/AuthLayout';
import LoginPage from '../pages/auth/LoginPage';
import ResidentListPage from '../pages/residents/ResidentListPage';
import ResidentFormPage from '../pages/residents/ResidentFormPage';
import ResidentDetailPage from '../pages/residents/ResidentDetailPage';
import HouseListPage from '../pages/houses/HouseListPage';
import HouseDetailPage from '../pages/houses/HouseDetailPage';
import PaymentListPage from '../pages/payments/PaymentListPage';
import PaymentFormPage from '../pages/payments/PaymentFormPage';
import ExpenseListPage from '../pages/expenses/ExpenseListPage';
import ExpenseFormPage from '../pages/expenses/ExpenseFormPage';
import DashboardPage from '../pages/dashboard/DashboardPage';

const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
      },
    ],
  },
  {
    element: <AppLayout />,
    children: [
      {
        path: '/',
        element: <DashboardPage />,
      },
      {
        path: '/houses',
        element: <HouseListPage />,
      },
      {
        path: '/houses/:id',
        element: <HouseDetailPage />,
      },
      {
        path: '/residents',
        element: <ResidentListPage />,
      },
      {
        path: '/residents/new',
        element: <ResidentFormPage />,
      },
      {
        path: '/residents/:id',
        element: <ResidentDetailPage />,
      },
      {
        path: '/residents/:id/edit',
        element: <ResidentFormPage />,
      },
      {
        path: '/payments',
        element: <PaymentListPage />,
      },
      {
        path: '/payments/new',
        element: <PaymentFormPage />,
      },
      {
        path: '/expenses',
        element: <ExpenseListPage />,
      },
      {
        path: '/expenses/new',
        element: <ExpenseFormPage />,
      },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}

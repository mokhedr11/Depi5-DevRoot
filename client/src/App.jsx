
import React, { Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { PublicLayout } from './layouts/PublicLayout';
import { DashboardLayout } from './layouts/DashboardLayout';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { Loading } from './components/ui/Display';
import { healthApi } from './services';
import { useAsync } from './hooks/useAsync';
import { Register } from './pages/public/Auth';

// Pages are code-split per role so a customer never downloads the admin bundle.
const Home = lazy(() => import('./pages/public/Home'));
const Search = lazy(() => import('./pages/public/Search'));
const PropertyDetails = lazy(() => import('./pages/public/PropertyDetails'));
const Contact = lazy(() => import('./pages/public/Contact'));
const AuthLogin = lazy(() => import('./pages/public/Auth').then((m) => ({ default: m.Login })));
const MyRequests = lazy(() => import('./pages/client/MyRequests'));
const MyInstallments = lazy(() => import('./pages/client/MyInstallments'));
const Favorites = lazy(() => import('./pages/client/Favorites'));
const Profile = lazy(() => import('./pages/client/Profile'));
const AgentDashboard = lazy(() => import('./pages/agent/Dashboard'));
const ManageProperties = lazy(() => import('./pages/agent/Properties'));
const PropertyForm = lazy(() => import('./pages/agent/PropertyForm'));
const AgentRequests = lazy(() => import('./pages/agent/Requests'));
const AgentInquiries = lazy(() => import('./pages/agent/Inquiries'));
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
const AdminTransactions = lazy(() => import('./pages/admin/Transactions'));
const TransactionDetail = lazy(() => import('./pages/admin/TransactionDetail'));
const AdminReports = lazy(() => import('./pages/admin/Reports'));
const AdminUsers = lazy(() => import('./pages/admin/Users'));
const ActivityLogs = lazy(() => import('./pages/admin/Activity'));
const AdminPayments = lazy(() => import('./pages/admin/Payments'));

function LoginPage() {
  const health = useAsync(() => healthApi.get().catch(() => null), []);
  return <AuthLogin demo={health.data?.driver === 'sqlite-demo'} />;
}

// Chatling appears on public pages only.
function ChatlingVisibility() {
  const location = useLocation();

  useEffect(() => {
    const isDashboard =
      location.pathname.startsWith('/admin') ||
      location.pathname.startsWith('/agent');

    document.body.classList.toggle('hide-chatling', isDashboard);

    if (!isDashboard && !document.getElementById('chtl-script')) {
      window.chtlConfig = {
        chatbotId: '8737733732',
      };

      const script = document.createElement('script');
      script.id = 'chtl-script';
      script.async = true;
      script.type = 'text/javascript';
      script.dataset.id = '8737733732';
      script.src = 'https://chatling.ai/js/embed.js';

      document.body.appendChild(script);
    }

    return () => {
      document.body.classList.remove('hide-chatling');
    };
  }, [location.pathname]);

  return null;
}

export default function App() {
  return (
    <>
      <ChatlingVisibility />

      <Suspense fallback={<Loading height={400} />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<Search />} />
            <Route path="/properties/:id" element={<PropertyDetails />} />
           <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<Register />} />

            <Route element={<ProtectedRoute roles={['client']} />}>
              <Route path="/requests" element={<MyRequests />} />
              <Route path="/payments" element={<MyInstallments />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/profile" element={<Profile />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute roles={['agent']} />}>
            <Route path="/agent" element={<DashboardLayout kind="agent" />}>
              <Route index element={<AgentDashboard />} />
              <Route path="properties" element={<ManageProperties />} />
              <Route path="listings" element={<Navigate to="/agent/properties" replace />} />
              <Route path="new" element={<PropertyForm />} />
              <Route path="edit/:id" element={<PropertyForm edit />} />
              <Route path="requests" element={<AgentRequests />} />
              <Route path="inquiries" element={<AgentInquiries />} />
              <Route path="profile" element={<Profile />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute roles={['admin']} />}>
            <Route path="/admin" element={<DashboardLayout kind="admin" />}>
              <Route index element={<AdminDashboard />} />
              <Route path="transactions" element={<AdminTransactions />} />
              <Route path="transactions/:id" element={<TransactionDetail />} />
              <Route path="reports" element={<AdminReports />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="activity" element={<ActivityLogs />} />
              <Route path="payments" element={<AdminPayments />} />
              <Route path="profile" element={<Profile />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}

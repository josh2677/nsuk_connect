import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { GoogleOAuthProvider } from '@react-oauth/google';
import ErrorBoundary from './components/common/ErrorBoundary';
import Loading from './components/common/Loading';

// Layout
import Sidebar from './components/common/Sidebar';
import Navbar from './components/common/Navbar';   // if you have one

import StaffLostQueue from './Components/staff/StaffLostQueue';
import StaffFoundQueue from './Components/staff/StaffFoundQueue';

// Guards
import ProfileGuard from './Components/ProfileGuard';   // ✅ correct casing
import RoleRoute from './Components/RoleRoute';
import Profile from './components/user/Profile';
import ManageClaims from './Components/admin/ManageClaims';
import VerifyClaims from './Components/security/VerifyClaims';

// Public pages
import WelcomePage from './components/pages/WelcomePage';
import Login from './Components/auth/Login';
import Register from './Components/auth/Register';
import CompleteProfile from './Components/pages/CompleteProfile';
import AcceptInvite from './Components/pages/AcceptInvite';
import OAuthSuccess from './components/auth/OAuthSuccess';

// Dashboards
import UserDashboard from './Components/pages/UserDashboard';
import StaffDashboard from './Components/pages/StaffDahboard';
import SecurityDashboard from './Components/pages/SecurityDashboard';
import AdminDashboard from './Components/pages/AdminDashboard';

// User pages
import ReportLost from './components/user/ReportLost';
import ReportFound from './components/user/ReportFound';
import SubmitComplaint from './components/user/SubmitComplaint';
import MyReports from './components/user/MyReports';
import ClaimItem from './components/user/ClaimItem';
import ReportDetails from './components/user/ReportDetails';

import BrowseLostItems from './Components/pages/BrowseLostItems';
import BrowseFoundItems from './Components/pages/BrowseFoundItems';
import ItemDetail from './Components/pages/ItemDetail';
import AdminFoundItems from './Components/admin/AdminFoundItems';
import AdminLostItems from './Components/admin/AdminLostItems'; 

// Staff pages
// import StaffLostQueue from './components/staff/StaffLostQueue';
// import StaffFoundQueue from './components/staff/StaffFoundQueue';
// import StaffComplaints from './components/staff/StaffComplaints';

// Security pages
// import SecurityFoundItems from './components/security/SecurityFoundItems';
// import SecurityClaims from './components/security/SecurityClaims';

// Admin pages
import ManageUsers from './components/admin/ManageUsers';
import ManageLostItems from './components/admin/ManageLostItems';
import ManageReports from './components/admin/ManageReports';
import ManageComplaints from './components/admin/ManageComplaints';
import CreateUser from './components/admin/CreateUser';
import InviteUser from './Components/admin/InviteUser';
import AnalyticsDashboard from './components/admin/AnalyticsDashboard';

// ---------- Layout wrapper ----------
const AppLayout = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <Loading />;

  return (
    <div className="flex min-h-screen bg-gray-50">
      {user && <Sidebar />}
      <div className={`flex-1 flex flex-col ${user ? '' : ''}`}>
        <main className="flex-grow">{children}</main>
      </div>
    </div>
  );
};

// ---------- Auth-only pages (login/register/welcome don't need layout) ----------
const AuthPage = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  // If already logged in, redirect to their home
  if (user) {
    const home =
      user.role === 'admin'
        ? '/admin-dashboard'
        : user.role === 'staff'
        ? '/staff-dashboard'
        : user.role === 'security'
        ? '/security-dashboard'
        : '/dashboard';
    return <Navigate to={home} replace />;
    }
  return children;
};

// ---------- Main app content ----------
const AppContent = () => {
  return (
    <Routes>
      {/* ===== PUBLIC ROUTES ===== */}
      <Route path="/" element={<AuthPage><WelcomePage /></AuthPage>} />
      <Route path="/login" element={<AuthPage><Login /></AuthPage>} />
      <Route path="/register" element={<AuthPage><Register /></AuthPage>} />
      <Route path="/oauth-success" element={<OAuthSuccess />} />
      <Route path="/accept-invite/:token" element={<AcceptInvite />} />
      <Route path="/invite/:token" element={<AcceptInvite />} />

<Route
  path="/lost-items"
  element={
    <RoleRoute allow={['user', 'staff', 'security', 'admin']}>
      <AppLayout>
        <BrowseLostItems />
      </AppLayout>
    </RoleRoute>
  }
/>
  <Route
    path="/found-items"
    element={
      <RoleRoute allow={['user', 'staff', 'security', 'admin']}>
        <AppLayout>
          <BrowseFoundItems />
        </AppLayout>
      </RoleRoute>
    }
  />
  <Route
    path="/items/:type/:id"
    element={
      <RoleRoute allow={['user', 'staff', 'security', 'admin']}>
        <AppLayout>
          <ItemDetail />
        </AppLayout>
      </RoleRoute>
    }
  />

      {/* ===== PROFILE COMPLETION (any authenticated user) ===== */}
      <Route
        path="/complete-profile"
        element={
          <RoleRoute allow={['user', 'staff', 'security', 'admin']}>
            <AppLayout>
              <CompleteProfile />
            </AppLayout>
          </RoleRoute>
        }
      />

      {/* ===== USER ROUTES ===== */}
      <Route
        path="/dashboard"
        element={
          <RoleRoute allow={['user']}>
            <AppLayout>
              <UserDashboard />
            </AppLayout>
          </RoleRoute>
        }
      />
      <Route
        path="/report-lost"
        element={
          <RoleRoute allow={['user']}>
            <ProfileGuard>
              <AppLayout>
                <ReportLost />
              </AppLayout>
            </ProfileGuard>
          </RoleRoute>
        }
      />
      <Route
        path="/report-found"
        element={
          <RoleRoute allow={['user']}>
            <ProfileGuard>
              <AppLayout>
                <ReportFound />
              </AppLayout>
            </ProfileGuard>
          </RoleRoute>
        }
      />
      <Route
        path="/submit-complaint"
        element={
          <RoleRoute allow={['user']}>
            <ProfileGuard>
              <AppLayout>
                <SubmitComplaint />
              </AppLayout>
            </ProfileGuard>
          </RoleRoute>
        }
      />
      <Route
        path="/claim-item/:id"
        element={
          <RoleRoute allow={['user']}>
            <ProfileGuard>
              <AppLayout>
                <ClaimItem />
              </AppLayout>
            </ProfileGuard>
          </RoleRoute>
        }
      />
      <Route
        path="/my-reports"
        element={
          <RoleRoute allow={['user']}>
            <AppLayout>
              <MyReports />
            </AppLayout>
          </RoleRoute>
        }
      />
      <Route
        path="/reports/:id"
        element={
          <RoleRoute allow={['user', 'staff', 'admin']}>
            <AppLayout>
              <ReportDetails />
            </AppLayout>
          </RoleRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <RoleRoute allow={['user', 'staff', 'security', 'admin']}>
            <AppLayout>
              <Profile />
            </AppLayout>
          </RoleRoute>
        }
      />

      {/* ===== STAFF ROUTES ===== */}
      <Route
        path="/staff-dashboard"
        element={
          <RoleRoute allow={['staff']}>
            <AppLayout>
              <StaffDashboard />
            </AppLayout>
          </RoleRoute>
        }
      />
      {/* <Route
        path="/staff/lost"
        element={
          <RoleRoute allow={['staff']}>
            <AppLayout>
              <StaffLostQueue />
            </AppLayout>
          </RoleRoute>
        }
      /> */}
      {/* <Route
        path="/staff/found"
        element={
          <RoleRoute allow={['staff']}>
            <AppLayout>
              <StaffFoundQueue />
            </AppLayout>
          </RoleRoute>
        } */}
      {/* />
      <Route
        path="/staff/complaints"
        element={
          <RoleRoute allow={['staff']}>
            <AppLayout>
              <StaffComplaints />
            </AppLayout>
          </RoleRoute>
        }
      /> */}

      import StaffLostQueue from './components/staff/StaffLostQueue';
import StaffFoundQueue from './components/staff/StaffFoundQueue';

<Route
  path="/staff/lost"
  element={
    <RoleRoute allow={['staff', 'admin']}>
      <AppLayout>
        <StaffLostQueue />
      </AppLayout>
    </RoleRoute>
  }
/>
<Route
  path="/staff/found"
  element={
    <RoleRoute allow={['staff', 'admin']}>
      <AppLayout>
        <StaffFoundQueue />
      </AppLayout>
    </RoleRoute>
  }
/>
      

      {/* ===== SECURITY ROUTES ===== */}
      <Route
        path="/security-dashboard"
        element={
          <RoleRoute allow={['security']}>
            <AppLayout>
              <SecurityDashboard />
            </AppLayout>
          </RoleRoute>
        }
      />
      <Route
  path="/security/claims"
  element={
    <RoleRoute allow={['security', 'admin']}>
      <AppLayout>
        <VerifyClaims />
      </AppLayout>
    </RoleRoute>
  }
/>
      {/* <Route
        path="/security/found"
        element={
          <RoleRoute allow={['security']}>
            <AppLayout>
              <SecurityFoundItems />
            </AppLayout>
          </RoleRoute>
        }
      /> */}
      {/* <Route
        path="/security/claims"
        element={
          <RoleRoute allow={['security']}>
            <AppLayout>
              <SecurityClaims />
            </AppLayout>
          </RoleRoute>
        }
      /> */}

      {/* ===== ADMIN ROUTES ===== */}
      <Route
        path="/admin-dashboard"
        element={
          <RoleRoute allow={['admin']}>
            <AppLayout>
              <AdminDashboard />
            </AppLayout>
          </RoleRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <RoleRoute allow={['admin']}>
            <AppLayout>
              <ManageUsers />
            </AppLayout>
          </RoleRoute>
        }
      />

<Route
  path="/admin/claims"
  element={
    <RoleRoute allow={['admin', 'staff']}>
      <AppLayout>
        <ManageClaims />
      </AppLayout>
    </RoleRoute>
  }
/>

<Route
  path="/admin/lost-items"
  element={
    <RoleRoute allow={['admin']}>
      <AppLayout>
        <AdminLostItems />
      </AppLayout>
    </RoleRoute>
  }
/>
<Route
  path="/admin/found-items"
  element={
    <RoleRoute allow={['admin']}>
      <AppLayout>
        <AdminFoundItems />
      </AppLayout>
    </RoleRoute>
  }
/>

      <Route
        path="/admin/users/create"
        element={
          <RoleRoute allow={['admin']}>
            <AppLayout>
              <CreateUser />
            </AppLayout>
          </RoleRoute>
        }
      />
      <Route
        path="/admin/invite"
        element={
          <RoleRoute allow={['admin']}>
            <AppLayout>
              <InviteUser />
            </AppLayout>
          </RoleRoute>
        }
      />
      <Route
        path="/admin/lost-items"
        element={
          <RoleRoute allow={['admin']}>
            <AppLayout>
              <ManageLostItems />
            </AppLayout>
          </RoleRoute>
        }
      />
      <Route
        path="/admin/reports"
        element={
          <RoleRoute allow={['admin']}>
            <AppLayout>
              <ManageReports />
            </AppLayout>
          </RoleRoute>
        }
      />
      <Route
        path="/admin/complaints"
        element={
          <RoleRoute allow={['admin']}>
            <AppLayout>
              <ManageComplaints />
            </AppLayout>
          </RoleRoute>
        }
      />
      <Route
        path="/admin/analytics"
        element={
          <RoleRoute allow={['admin']}>
            <AppLayout>
              <AnalyticsDashboard />
            </AppLayout>
          </RoleRoute>
        }
      />

      {/* ===== FALLBACK ===== */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

// ---------- Root App ----------
function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

  return (
    <ErrorBoundary>
      <GoogleOAuthProvider clientId={googleClientId}>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </GoogleOAuthProvider>
    </ErrorBoundary>
  );
}

export default App;
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from '../NotificationBell';
import {
  HomeIcon,
  PlusCircleIcon,
  ClipboardDocumentListIcon,
  UserCircleIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  ExclamationTriangleIcon,   // 👈 ADD THIS
  CheckCircleIcon,
  DocumentTextIcon,
  UsersIcon,
  Bars3Icon,
  XMarkIcon,
  ShieldCheckIcon,
  ChartBarIcon,
  UserPlusIcon,
  ClockIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline';

import nsukLogo from '../../assets/nsuk logo.jpg';
import srcLogo from '../../assets/SRC logo.png';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Auto-close/open based on screen size
  useEffect(() => {
    const checkScreenSize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      setIsOpen(!mobile);
    };
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setIsOpen(false);
  };

  const closeSidebar = () => {
    if (isMobile) setIsOpen(false);
  };

  // ============================================
  // NAVIGATION BY ROLE (Lost & Found only)
  // ============================================

  // USER (student) — report, track
  const userNavigation = user
    ? [
        { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
        { name: 'Report Lost', href: '/report-lost', icon: PlusCircleIcon },
        { name: 'Report Found', href: '/report-found', icon: PlusCircleIcon },
        { name: 'My Reports', href: '/my-reports', icon: ClipboardDocumentListIcon },
        { name: 'My Profile', href: '/profile', icon: UserCircleIcon },
        { name: 'Browse Lost', href: '/lost-items', icon: ExclamationTriangleIcon },
        { name: 'Browse Found', href: '/found-items', icon: CheckCircleIcon },
      ]
    : [];

  // STAFF — approve reports, manage queues
  const staffNavigation =
    user?.role === 'staff'
      ? [
          { name: 'Staff Dashboard', href: '/staff-dashboard', icon: HomeIcon },
          { name: 'Lost Queue', href: '/staff/lost', icon: DocumentTextIcon },
          { name: 'Found Queue', href: '/staff/found', icon: CheckCircleIcon },
          { name: 'My Profile', href: '/profile', icon: UserCircleIcon },
        ]
      : [];

  // SECURITY — verify claims, manage found items
  const securityNavigation =
    user?.role === 'security'
      ? [
          { name: 'Security Dashboard', href: '/security-dashboard', icon: HomeIcon },
          { name: 'Found Items', href: '/security/found', icon: CheckCircleIcon },
          { name: 'Verify Claims', href: '/security/claims', icon: ShieldCheckIcon },
          { name: 'Search Item', href: '/security/search', icon: MagnifyingGlassIcon },
          { name: 'My Profile', href: '/profile', icon: UserCircleIcon },
        ]
      : [];

  // ADMIN — full system control
  const adminNavigation =
    user?.role === 'admin'
      ? [
          { name: 'Admin Dashboard', href: '/admin-dashboard', icon: Cog6ToothIcon },
          { name: 'Manage Users', href: '/admin/users', icon: UsersIcon },
          { name: 'Invite Staff', href: '/admin/invite', icon: UserPlusIcon },
          { name: 'Manage Lost Items', href: '/admin/lost-items', icon: DocumentTextIcon },
          { name: 'Manage Found Items', href: '/admin/found-items', icon: CheckCircleIcon },
          { name: 'Claim Review', href: '/admin/claims', icon: ShieldCheckIcon },
          { name: 'All Reports', href: '/admin/reports', icon: ClipboardDocumentListIcon },
          { name: 'Analytics', href: '/admin/analytics', icon: ChartBarIcon },
          { name: 'My Profile', href: '/profile', icon: UserCircleIcon },
          { name: 'Claim Review', href: '/admin/claims', icon: ShieldCheckIcon},
          { name: 'Verify Claims', href: '/security/claims', icon: ShieldCheckIcon },
        ]
      : [];

  const getNavigation = () => {
    if (!user) return [];
    switch (user.role) {
      case 'admin':
        return adminNavigation;
      case 'staff':
        return staffNavigation;
      case 'security':
        return securityNavigation;
      case 'user':
      default:
        return userNavigation;
    }
  };

  const navigation = getNavigation();

  const isActive = (href) =>
    location.pathname === href || location.pathname.startsWith(href + '/');

  if (!user) return null;

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 md:hidden bg-green-700 text-white p-2 rounded-lg shadow-lg hover:bg-green-800 transition-colors"
      >
        {isOpen ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
      </button>

      {/* Mobile overlay */}
      {isMobile && isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-full w-64 bg-white shadow-xl z-40
          flex flex-col
          transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0
        `}
      >
        {/* ===== HEADER ===== */}
        <div className="flex-shrink-0 p-4 border-b bg-gradient-to-r from-green-700 to-emerald-700">
          <Link
            to={
              user.role === 'admin'
                ? '/admin-dashboard'
                : user.role === 'staff'
                ? '/staff-dashboard'
                : user.role === 'security'
                ? '/security-dashboard'
                : '/dashboard'
            }
            className="flex items-center space-x-2"
            onClick={closeSidebar}
          >
            <Link to="/WelcomePage" className="flex items-center space-x-2">
            <img
              src={nsukLogo}
              alt="NSUK"
              className="h-9 w-9 object-contain bg-white rounded-full p-0.5 flex-shrink-0"
            />
            </Link>
            <div className="flex flex-col leading-tight min-w-0">
              <span className="text-sm font-bold text-white truncate">NSUK Connect</span>
              <span className="text-[10px] text-green-100 truncate">Lost & Found</span>
            </div>
          </Link>
        </div>

        {/* ===== USER INFO ===== */}
        <div className="flex-shrink-0 p-4 border-b bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 min-w-0">
              {user.profilePicture ? (
                <img
                  src={`http://localhost:5000${user.profilePicture}`}
                  alt={user.name}
                  className="h-10 w-10 rounded-full object-cover flex-shrink-0"
                />
              ) : (
                <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-green-700 font-bold text-lg">
                    {user.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {user.name}
                </p>
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
              </div>
            </div>
            <NotificationBell />
          </div>
          <div className="mt-2">
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                user.role === 'admin'
                  ? 'bg-purple-100 text-purple-800'
                  : user.role === 'staff'
                  ? 'bg-blue-100 text-blue-800'
                  : user.role === 'security'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
            </span>
            {!user.profileCompleted && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-800 font-medium ml-1">
                Incomplete
              </span>
            )}
          </div>
        </div>

              {/* ===== NAVIGATION ===== */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <p className="px-3 mb-2 text-[10px] uppercase tracking-wider text-gray-400 font-bold">
            {user.role === 'admin' ? 'Administration' : user.role === 'staff' ? 'Staff Tools' : user.role === 'security' ? 'Security Tools' : 'Main Menu'}
          </p>
          
          <div className="space-y-1">
            {navigation.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={closeSidebar}
                  className={`
                    flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                    ${
                      active
                        ? 'bg-green-50 text-green-800 shadow-sm'
                        : 'text-gray-700 hover:bg-gray-100 hover:text-green-700'
                    }
                  `}
                >
                  <item.icon
                    className={`h-5 w-5 mr-3 flex-shrink-0 ${
                      active ? 'text-green-700' : 'text-gray-400'
                    }`}
                  />
                  <span className="truncate">{item.name}</span>
                  {active && (
                    <span className="ml-auto h-2 w-2 rounded-full bg-green-600"></span>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* ===== FOOTER ===== */}
        <div className="flex-shrink-0 p-4 border-t bg-gray-50">
          <button
            onClick={handleLogout}
  className="w-full bg-red-500 hover:bg-red-600 text-white font-medium py-2 rounded-lg transition">
            <ArrowRightOnRectangleIcon className="h-5 w-5 mr-3" />
            Logout
          </button>
          <p className="text-xs text-gray-400 text-center mt-2">
            © {new Date().getFullYear()} NSUK Connect
          </p>
        </div>
      </aside>

      {/* ===== SPACER (pushes content right on desktop) ===== */}
      <div className="hidden md:block w-64 flex-shrink-0" />
    </>
  );
};

export default Sidebar;
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from '../NotificationBell';
import { 
  HomeIcon, 
  PlusCircleIcon, 
  ClipboardDocumentListIcon,
  UserCircleIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  DocumentTextIcon,
  UsersIcon,
  ChatBubbleLeftRightIcon,
} from '@heroicons/react/24/outline';
import { Disclosure, Menu, Transition } from '@headlessui/react';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';

// ✅ Import your logos from the assets folder
import nsukLogo from '../../assets/nsuk logo.jpg';
import srcLogo from '../../assets/SRC logo.png';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // User navigation (visible to all logged-in users)
  const userNavigation = user ? [
    { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
    { name: 'Report Lost', href: '/report-lost', icon: PlusCircleIcon },
    { name: 'Report Found', href: '/report-found', icon: PlusCircleIcon },
    { name: 'My Reports', href: '/my-reports', icon: ClipboardDocumentListIcon },
    { name: 'Submit Complaint', href: '/submit-complaint', icon: ChatBubbleLeftRightIcon },
  ] : [];

  // Admin navigation (visible only to admins)
  const adminNavigation = user?.role === 'admin' ? [
    { name: 'Admin Dashboard', href: '/admin-dashboard', icon: Cog6ToothIcon },
    { name: 'Manage Users', href: '/admin/users', icon: UsersIcon },
    { name: 'Manage Lost Items', href: '/admin/lost-items', icon: DocumentTextIcon },
    { name: 'Manage Found Items', href: '/admin/found-items', icon: CheckCircleIcon },
    { name: 'Manage Complaints', href: '/admin/complaints', icon: ExclamationTriangleIcon },
  ] : [];

  // Staff navigation (visible to staff)
  const staffNavigation = user?.role === 'staff' ? [
    { name: 'Staff Dashboard', href: '/staff-dashboard', icon: HomeIcon },
    { name: 'Manage Reports', href: '/admin/reports', icon: ClipboardDocumentListIcon },
    { name: 'Manage Complaints', href: '/admin/complaints', icon: ExclamationTriangleIcon },
  ] : [];

  // Security navigation (visible to security)
  const securityNavigation = user?.role === 'security' ? [
    { name: 'Security Dashboard', href: '/security-dashboard', icon: HomeIcon },
    { name: 'Found Items', href: '/admin/found-items', icon: CheckCircleIcon },
    { name: 'Verify Claims', href: '/admin/complaints', icon: ExclamationTriangleIcon },
  ] : [];

  // Combine all navigation based on role
  const getNavigation = () => {
    let nav = [];
    if (user) {
      nav = [...nav, ...userNavigation];
      if (user.role === 'admin') nav = [...nav, ...adminNavigation];
      if (user.role === 'staff') nav = [...nav, ...staffNavigation];
      if (user.role === 'security') nav = [...nav, ...securityNavigation];
    }
    return nav;
  };

  const navigation = getNavigation();

  return (
    <Disclosure as="nav" className="bg-white shadow-md">
      {({ open }) => (
        <>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex">
                {/* ✅ UPDATED: Logo section with NSUK and SRC logos */}
                <div className="flex-shrink-0 flex items-center">
                  <Link to={user ? '/dashboard' : '/'} className="flex items-center space-x-3">
                    {/* NSUK Logo */}
                    <img 
                      src={nsukLogo} 
                      alt="NSUK Logo" 
                      className="h-10 w-10 object-contain"
                    />
                    
                    {/* SRC Logo */}
                    <img 
                      src={srcLogo} 
                      alt="SRC Logo" 
                      className="h-10 w-10 object-contain"
                    />
                    
                    {/* Text next to logos */}
                    <div className="flex flex-col leading-tight">
                      <span className="text-sm font-bold text-blue-700">
                        NSUK Connect
                      </span>
                      <span className="text-[10px] text-gray-500">
                        Lost & Found & Complaints
                      </span>
                    </div>
                  </Link>
                </div>

                <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                  {navigation.map((item) => {
                    const isAdmin = user?.role === 'admin' && item.name !== 'Dashboard' && item.name !== 'Report Lost' && item.name !== 'Report Found' && item.name !== 'My Reports' && item.name !== 'Submit Complaint';
                    return (
                      <Link
                        key={item.name}
                        to={item.href}
                        className={`inline-flex items-center px-1 pt-1 text-sm font-medium border-b-2 border-transparent hover:border-blue-600 ${
                          isAdmin ? 'text-red-600 hover:text-red-800 hover:border-red-600' : 'text-gray-700 hover:text-blue-600'
                        }`}
                      >
                        <item.icon className="h-5 w-5 mr-1" />
                        {item.name}
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="hidden sm:ml-6 sm:flex sm:items-center">
                {user ? (
                  <Menu as="div" className="ml-3 relative">
                    <Menu.Button className="flex items-center space-x-2 text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                      <UserCircleIcon className="h-8 w-8 text-gray-600" />
                      <span className="text-gray-700 font-medium">{user.name}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        user.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                        user.role === 'staff' ? 'bg-blue-100 text-blue-800' :
                        user.role === 'security' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {user.role}
                      </span>
                    </Menu.Button>
                    <Transition
                      enter="transition duration-100 ease-out"
                      enterFrom="transform scale-95 opacity-0"
                      enterTo="transform scale-100 opacity-100"
                      leave="transition duration-75 ease-out"
                      leaveFrom="transform scale-100 opacity-100"
                      leaveTo="transform scale-95 opacity-0"
                    >
                      <Menu.Items className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5 focus:outline-none">
                        <Menu.Item>
                          {({ active }) => (
                            <button
                              onClick={handleLogout}
                              className={`${
                                active ? 'bg-gray-100' : ''
                              } flex w-full items-center px-4 py-2 text-sm text-red-600 hover:text-red-700`}
                            >
                              <ArrowRightOnRectangleIcon className="h-5 w-5 mr-2" />
                              Logout
                            </button>
                          )}
                        </Menu.Item>
                      </Menu.Items>
                    </Transition>
                    <NotificationBell />
                  </Menu>
                ) : (
                  <div className="flex space-x-4">
                    <Link to="/login" className="btn-primary">Login</Link>
                    <Link to="/register" className="btn-secondary">Register</Link>
                  </div>
                )}
              </div>

              <div className="-mr-2 flex items-center sm:hidden">
                <Disclosure.Button className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500">
                  <span className="sr-only">Open main menu</span>
                  {open ? (
                    <XMarkIcon className="block h-6 w-6" aria-hidden="true" />
                  ) : (
                    <Bars3Icon className="block h-6 w-6" aria-hidden="true" />
                  )}
                </Disclosure.Button>
              </div>
            </div>
          </div>

          {/* Mobile Menu */}
          <Disclosure.Panel className="sm:hidden">
            <div className="pt-2 pb-3 space-y-1">
              {navigation.map((item) => {
                const isAdmin = user?.role === 'admin' && item.name !== 'Dashboard' && item.name !== 'Report Lost' && item.name !== 'Report Found' && item.name !== 'My Reports' && item.name !== 'Submit Complaint';
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`block pl-3 pr-4 py-2 text-base font-medium ${
                      isAdmin ? 'text-red-600 hover:text-red-800 hover:bg-red-50' : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
                    }`}
                  >
                    <item.icon className="h-5 w-5 inline mr-2" />
                    {item.name}
                  </Link>
                );
              })}
              {user && (
                <button
                  onClick={handleLogout}
                  className="block w-full text-left pl-3 pr-4 py-2 text-base font-medium text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <ArrowRightOnRectangleIcon className="h-5 w-5 inline mr-2" />
                  Logout
                </button>
              )}
            </div>
          </Disclosure.Panel>
        </>
      )}
    </Disclosure>
  );
};

export default Navbar;
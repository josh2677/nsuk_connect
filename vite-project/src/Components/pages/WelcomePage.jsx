import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from '../NotificationBell';
import { motion } from 'framer-motion';
import {
  CheckCircleIcon,
  ClipboardDocumentListIcon,
  UserGroupIcon,
  DocumentTextIcon,
  MagnifyingGlassIcon,
  ShieldCheckIcon,
  ClockIcon,
  AcademicCapIcon,
  BuildingLibraryIcon,
  BellIcon,
  QrCodeIcon,
  ArrowRightIcon,
  Bars3Icon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

import nsukLogo from '../../assets/nsuk logo.jpg';

const ScrollReveal = ({ children, delay = 0 }) => {
  return (
    <motion.div
    className={className}
      initial={{ opacity: 0, y: 70 }}           // Starts 80px lower and transparent
      whileInView={{ opacity: 1, y: 0 }}        // Slides up to original position
      viewport={{ once: true, margin: "-50px" }} // Triggers when 100px into view
      transition={{ 
        duration: 0.7, 
        delay: delay, 
        ease: [0.25, 0.1, 0.25, 1]            // Smooth cubic-bezier easing
      }}
    >
      {children}
    </motion.div>
  );
};

const Welcome = () => {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const stats = [
    { number: '2,500+', label: 'Students Enrolled', icon: UserGroupIcon },
    { number: '150+', label: 'Staff & Faculty', icon: ClipboardDocumentListIcon },
    { number: '94%', label: 'Recovery Rate', icon: CheckCircleIcon },
    { number: '24/7', label: 'Availability', icon: ClockIcon },
  ];

  const features = [
    {
      icon: MagnifyingGlassIcon,
      title: 'Smart Item Matching',
      description:
        'An intelligent keyword-based algorithm pairs lost reports with found items using category, description, and location.',
      color: 'text-blue-700',
      bg: 'bg-blue-50',
    },
    {
      icon: QrCodeIcon,
      title: 'QR Code Verification',
      description:
        'Every claim is verified with a unique QR code, preventing fraudulent ownership and ensuring secure handover.',
      color: 'text-emerald-700',
      bg: 'bg-emerald-50',
    },
    {
      icon: BellIcon,
      title: 'Real-Time Notifications',
      description:
        'Automated email alerts keep users informed the moment a potential match is found or a report status changes.',
      color: 'text-amber-700',
      bg: 'bg-amber-50',
    },
    {
      icon: DocumentTextIcon,
      title: 'Structured Reports',
      description:
        'Report lost or found items with description, location, date, and photo. Receive a unique tracking reference instantly.',
      color: 'text-red-700',
      bg: 'bg-red-50',
    },
    {
      icon: UserGroupIcon,
      title: 'Role-Based Access',
      description:
        'Purpose-built dashboards for students, staff, security personnel, and administrators with appropriate permissions.',
      color: 'text-purple-700',
      bg: 'bg-purple-50', 
    },
    {
      icon: AcademicCapIcon,
      title: 'Campus-Wide Solution',
      description:
        'Purpose-built for Nasarawa State University, Keffi — aligned with institutional workflow and campus policy.',
      color: 'text-indigo-700',
      bg: 'bg-indigo-50',
    },
  ];

  const steps = [
    {
      step: '01',
      title: 'Report Lost or Found',
      description:
        'Log an item with description, location, date, and optional photo. Receive a unique tracking reference immediately.',
      icon: DocumentTextIcon,
    },
    {
      step: '02',
      title: 'Match & Track',
      description:
        'The system automatically suggests potential matches. Follow your report\'s status in real time from your dashboard.',
      icon: MagnifyingGlassIcon,
    },
    {
      step: '03',
      title: 'Verify & Recover',
      description:
        'Verify ownership with QR code scanning, coordinate safe handover with security, and complete the recovery process.',
      icon: ShieldCheckIcon,
    },
  ];

  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'Features', href: '#features' },
    { name: 'How It Works', href: '#how-it-works' },
    { name: 'About', href: '#about' },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* ============ HEADER ============ */}
      <header
        className={`sticky top-0 z-50 bg-white transition-shadow duration-200 ${
          scrolled ? 'shadow-md' : 'border-b border-gray-100'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Brand */}
            <Link to="/" className="flex items-center space-x-3">
              <img src={nsukLogo} alt="NSUK Logo" className="h-11 w-11 object-contain" />
              <div className="hidden sm:block h-8 w-px bg-gray-300"></div>
              <div className="flex flex-col leading-tight ml-1">
                <span className="text-base font-bold text-gray-900 tracking-tight">
                  NSUK Connect
                </span>
                <span className="text-[11px] text-gray-500 font-medium">
                  Campus Lost & Found
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-1">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-green-700 hover:bg-green-50 rounded-md transition"
                >
                  {link.name}
                </a>
              ))}
            </nav>

            {/* Right Actions */}
            <div className="hidden lg:flex items-center space-x-3">
              {user && <NotificationBell />}
              {user ? (
                <Link
                  to="/dashboard"
                  className="inline-flex items-center px-5 py-2 bg-green-700 hover:bg-green-800 text-white text-sm font-semibold rounded-lg transition shadow-sm"
                >
                  Dashboard
                  <ArrowRightIcon className="h-4 w-4 ml-1" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-green-700 transition"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex items-center px-5 py-2 bg-green-700 hover:bg-green-800 text-white text-sm font-semibold rounded-lg transition shadow-sm"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-gray-700 hover:bg-gray-100 rounded-md"
            >
              {mobileMenuOpen ? (
                <XMarkIcon className="h-6 w-6" />
              ) : (
                <Bars3Icon className="h-6 w-6" />
              )}
            </button>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="lg:hidden py-3 border-t border-gray-100">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-md"
                >
                  {link.name}
                </a>
              ))}
              <div className="pt-2 mt-2 border-t border-gray-100 flex flex-col gap-2">
                {user ? (
                  <Link
                    to="/dashboard"
                    className="block text-center px-4 py-2 bg-green-700 text-white text-sm font-semibold rounded-md"
                  >
                    Go to Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="block text-center px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-md"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      className="block text-center px-4 py-2 bg-green-700 text-white text-sm font-semibold rounded-md"
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* ============ HERO ============ */}
      <section
        id="home"
        className="relative bg-gradient-to-br from-green-800 via-green-700 to-emerald-900 text-white overflow-hidden"
      >
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-400 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-green-500 rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="inline-flex items-center px-3 py-1 bg-white/15 backdrop-blur-sm text-xs font-semibold uppercase tracking-wider rounded-full border border-white/20">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 mr-2"></span>
                Official NSUK Platform
              </span>

              <h1 className="mt-6 text-4xl sm:text-5xl lg:text-4xl font-bold leading-tight tracking-tight">
                Campus Lost & Found
                <span className="block text-emerald-200 font-semibold">
                  Recovery System
                </span>
              </h1>

              <p className="mt-6 text-lg text-green-100/90 max-w-xl leading-relaxed">
                A unified digital platform for reporting, matching, and recovering lost
                property — purpose-built for Nasarawa State University, Keffi.
              </p>

              <div className="mt-10 flex flex-wrap gap-3">
                {user ? (
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center px-6 py-3 bg-white text-green-800 hover:bg-gray-100 font-semibold rounded-lg transition shadow-lg"
                  >
                    Go to Dashboard
                    <ArrowRightIcon className="h-5 w-5 ml-2" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="inline-flex items-center px-6 py-3 bg-white text-green-800 hover:bg-gray-100 font-semibold rounded-lg transition shadow-lg"
                    >
                      Get Started
                      <ArrowRightIcon className="h-5 w-5 ml-2" />
                    </Link>
                    <a
                      href="#features"
                      className="inline-flex items-center px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white font-semibold rounded-lg transition border border-white/20"
                    >
                      Explore Features
                    </a>
                  </>
                )}
              </div>

              <div className="mt-8 flex items-center space-x-6 text-sm text-green-100/80">
                <div className="flex items-center">
                  <CheckCircleIcon className="h-5 w-5 mr-1.5 text-emerald-300" />
                  Free for all students
                </div>
                <div className="flex items-center">
                  <ShieldCheckIcon className="h-5 w-5 mr-1.5 text-emerald-300" />
                  Secure & verified
                </div>
              </div>
            </div>

            <div className="hidden lg:block">
              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-emerald-400 to-green-400 rounded-3xl blur opacity-30"></div>
                <div className="relative bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20">
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-sm font-semibold text-emerald-200 uppercase tracking-wider">
                      Platform Overview
                    </span>
                    <span className="flex items-center text-xs text-emerald-300">
                      <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse mr-1.5"></span>
                      Live
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {stats.map((s, i) => (
                      <div
                        key={i}
                        className="bg-white/10 rounded-xl p-4 border border-white/10"
                      >
                        <s.icon className="h-5 w-5 text-emerald-300 mb-2" />
                        <p className="text-2xl font-bold text-white">{s.number}</p>
                        <p className="text-xs text-green-100/70 mt-1">{s.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ STATS BAR ============ */}
      <section className="py-14 bg-gray-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mb-3">
                  <stat.icon className="h-6 w-6 text-green-700" />
                </div>
                <p className="text-3xl font-bold text-gray-900">{stat.number}</p>
                <p className="text-sm text-gray-600 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ HOW IT WORKS ============ */}
      <section id="how-it-works" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-sm font-semibold text-green-700 uppercase tracking-wider">
              Simple Process
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-gray-900">
              How It Works
            </h2>
            <p className="mt-4 text-gray-600">
              Three straightforward steps to report, match, and recover lost property.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, index) => (
              <div key={step.step} className="relative">
                <div className="flex flex-col items-center text-center">
                  <div className="relative">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-green-600 to-emerald-700 flex items-center justify-center shadow-lg">
                      <step.icon className="h-10 w-10 text-white" />
                    </div>
                    <span className="absolute -top-2 -right-2 bg-white text-green-700 text-xs font-bold w-8 h-8 rounded-full flex items-center justify-center border-2 border-green-600 shadow">
                      {step.step}
                    </span>
                  </div>
                  <h3 className="mt-6 text-xl font-bold text-gray-900">{step.title}</h3>
                  <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-10 left-[60%] w-[80%] h-px bg-gradient-to-r from-green-300 to-transparent"></div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ FEATURES ============ */}
      <section id="features" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-sm font-semibold text-green-700 uppercase tracking-wider">
              Capabilities
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-gray-900">
              Powerful Features
            </h2>
            <p className="mt-4 text-gray-600">
              Everything you need to manage campus lost and found property — in one
              integrated system.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group bg-white rounded-xl p-6 border border-gray-100 hover:border-green-200 hover:shadow-lg transition-all duration-200"
              >
                <div
                  className={`${feature.bg} w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
                >
                  <feature.icon className={`h-6 w-6 ${feature.color}`} />
                </div>
                <h3 className="text-lg font-bold text-gray-900">{feature.title}</h3>
                <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ ABOUT ============ */}
      <section id="about" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="w-14 h-14 bg-gradient-to-br from-green-600 to-emerald-700 rounded-xl flex items-center justify-center mb-6 shadow-lg">
                <BuildingLibraryIcon className="text-white h-7 w-7" />
              </div>
              <span className="text-sm font-semibold text-green-700 uppercase tracking-wider">
                About the Platform
              </span>
              <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-gray-900">
                Built for NSUK, by NSUK
              </h2>
              <p className="mt-4 text-gray-600 leading-relaxed">
                The Campus Lost and Found Management System streamlines the process of
                reporting lost items, matching them with found reports, and safely
                recovering property at Nasarawa State University, Keffi.
              </p>

              <ul className="mt-6 space-y-3">
                {[
                  'Centralized lost and found management',
                  'Intelligent keyword-based item matching',
                  'Secure QR code claim verification',
                  'Role-based dashboards for students, staff, security, and admins',
                ].map((item, i) => (
                  <li key={i} className="flex items-start text-gray-700">
                    <CheckCircleIcon className="h-5 w-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-8 border border-green-100">
              <div className="flex items-center mb-5">
                <img
                  src={nsukLogo}
                  alt="NSUK Logo"
                  className="h-14 w-14 object-contain mr-3"
                />
                <div>
                  <p className="font-bold text-gray-900">Nasarawa State University, Keffi</p>
                  <p className="text-sm text-gray-600">Department of Computer Science</p>
                </div>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">
                Developed as a final year project to serve the entire campus community with
                a reliable, transparent, and efficient platform for recovering lost
                property.
              </p>
              <div className="mt-5 pt-5 border-t border-green-200">
                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">
                  Developed By
                </p>
                <p className="text-sm text-gray-800 mt-1 font-medium">
                  Joseph Chris · Andrew Ezra · Oboshi Hussein Titus · Umar Usman · Awodi Daniel
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ CTA ============ */}
      <section className="py-20 bg-gradient-to-r from-green-800 via-green-700 to-emerald-800">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Lost something? Let's find it.
          </h2>
          <p className="mt-4 text-lg text-green-100/90 max-w-2xl mx-auto">
            Join the campus community in streamlining the recovery of lost property today.
          </p>
          <div className="mt-8 flex justify-center gap-3 flex-wrap">
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center px-7 py-3 bg-white text-green-800 hover:bg-gray-100 font-semibold rounded-lg transition shadow-lg"
              >
                Go to Dashboard
                <ArrowRightIcon className="h-5 w-5 ml-2" />
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="inline-flex items-center px-7 py-3 bg-white text-green-800 hover:bg-gray-100 font-semibold rounded-lg transition shadow-lg"
                >
                  Create Free Account
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center px-7 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-lg transition border border-white/30"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ============ FOOTER ============ */}
      <footer className="bg-gray-900 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-10">
            <div className="md:col-span-1">
              <div className="flex items-center space-x-2 mb-4">
                <img
                  src={nsukLogo}
                  alt="NSUK Logo"
                  className="h-9 w-9 object-contain bg-white rounded-full p-0.5"
                />
                <span className="text-base font-bold">NSUK Connect</span>
              </div>
              <p className="text-sm text-gray-400 leading-relaxed">
                Campus Lost and Found Management System for Nasarawa State University,
                Keffi.
              </p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
                Platform
              </h4>
              <ul className="space-y-2.5 text-sm text-gray-400">
                <li>
                  <a href="#home" className="hover:text-white transition">Home</a>
                </li>
                <li>
                  <a href="#features" className="hover:text-white transition">Features</a>
                </li>
                <li>
                  <a href="#how-it-works" className="hover:text-white transition">How It Works</a>
                </li>
                <li>
                  <a href="#about" className="hover:text-white transition">About</a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
                Account
              </h4>
              <ul className="space-y-2.5 text-sm text-gray-400">
                <li>
                  <Link to="/login" className="hover:text-white transition">Sign In</Link>
                </li>
                <li>
                  <Link to="/register" className="hover:text-white transition">Register</Link>
                </li>
                <li>
                  <Link to="/dashboard" className="hover:text-white transition">Dashboard</Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
                Institution
              </h4>
              <p className="text-sm text-gray-400 leading-relaxed">
                Department of Computer Science
                <br />
                Nasarawa State University
                <br />
                Keffi, Nasarawa State, Nigeria
              </p>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
            <p>
              © {new Date().getFullYear()} Department of Computer Science, NSUK. All rights
              reserved.
            </p>
            <p className="mt-2 md:mt-0 text-xs">
              Developed by Joseph Chris · Andrew Ezra · Oboshi Hussein Titus · Umar Usman · Awodi Daniel
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Welcome;
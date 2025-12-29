import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiLayout, FiUsers, FiBook, FiBookOpen } from 'react-icons/fi';
import '../../styles/dashboard.css';

const Layout = ({ children }) => {
  const location = useLocation();

  const navItems = [
    { path: '/dashboard', icon: FiLayout, label: 'Dashboard' },
    { path: '/students', icon: FiUsers, label: 'Students' },
    { path: '/books', icon: FiBook, label: 'Books' },
    { path: '/borrow', icon: FiBookOpen, label: 'Borrow Book' },
  ];

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>Library System</h2>
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="top-navbar">
          <h1>Library Management System</h1>
        </header>
        <div className="content-area">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;


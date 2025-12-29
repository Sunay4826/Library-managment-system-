import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUsers, FiBook, FiBookOpen, FiCheckCircle } from 'react-icons/fi';
import { dashboardAPI } from '../../services/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalBooks: 0,
    booksBorrowed: 0,
    availableBooks: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await dashboardAPI.getStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Students',
      value: stats.totalStudents,
      icon: FiUsers,
      color: 'blue',
      path: '/students'
    },
    {
      title: 'Total Books',
      value: stats.totalBooks,
      icon: FiBook,
      color: 'green',
      path: '/books'
    },
    {
      title: 'Books Borrowed',
      value: stats.booksBorrowed,
      icon: FiBookOpen,
      color: 'orange',
      path: '/borrow'
    },
    {
      title: 'Available Books',
      value: stats.availableBooks,
      icon: FiCheckCircle,
      color: 'purple',
      path: '/books'
    },
  ];

  if (loading) {
    return (
      <div className="loading-state">
        <div className="loading-spinner"></div>
        <div>Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
      </div>

      <div className="stats-grid">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={index}
              className={`stat-card ${card.color}`}
              onClick={() => navigate(card.path)}
            >
              <div className="stat-card-header">
                <span className="stat-card-title">{card.title}</span>
                <Icon className="stat-card-icon" />
              </div>
              <div className="stat-card-value">{card.value}</div>
              {card.description && (
                <div style={{ marginTop: '12px', fontSize: '13px', color: '#7f8c8d', fontWeight: 500 }}>
                  {card.description}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Dashboard;


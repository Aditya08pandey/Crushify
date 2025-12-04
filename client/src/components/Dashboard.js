import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './Dashboard.css';

const Dashboard = () => {
  const { userType } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-card">
        <h1 className="dashboard-title">
          Welcome, {user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : 'User'}! 🎉
        </h1>
        <p className="dashboard-subtitle">
          You're logged in as a <strong>{userType}</strong>
        </p>
        <p className="dashboard-info">
          Dashboard features coming soon...
        </p>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </div>
  );
};

export default Dashboard;



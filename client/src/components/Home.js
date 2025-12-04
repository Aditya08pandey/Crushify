import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import EditProfileModal from './EditProfileModal';
import './Home.css';

const Home = () => {
  const { userType } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const handleUpdateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const fetchUser = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/');
        return;
      }

      const response = await axios.get('http://localhost:5000/api/profile/me', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      setUser(response.data);

      // If profile not completed, redirect to profile completion
      if (!response.data.profileCompleted) {
        if (response.data.userType === 'socialiser') {
          navigate('/profile/socialiser');
        } else {
          navigate('/profile/dating');
        }
      }
    } catch (error) {
      console.error('Error fetching user:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [navigate, userType]);

  if (loading) {
    return (
      <div className="home-container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="home-container">
      <nav className="home-nav">
        <div className="nav-brand">
          <h1>Crushify</h1>
        </div>
        <div className="nav-user">
          {user.profilePicture && (
            <img 
              src={`http://localhost:5000${user.profilePicture}`} 
              alt="Profile" 
              className="nav-avatar"
            />
          )}
          <span className="nav-name">{user.firstName} {user.lastName}</span>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <div className="home-content">
        <div className="welcome-section">
          <h2>Welcome back, {user.firstName} {user.lastName}! 👋</h2>
          <p className="user-type-badge">
            {user.userType === 'socialiser' ? '👥 Socialiser' : '💕 Dating'}
          </p>
        </div>

        {user.userType === 'socialiser' ? (
          <div className="content-section">
            <div className="section-header">
              <h3>Your Profile</h3>
              <button className="edit-btn" onClick={() => setIsEditModalOpen(true)}>
                ✏️ Edit Profile
              </button>
            </div>
            <div className="profile-card">
              {user.profilePicture && (
                <img 
                  src={`http://localhost:5000${user.profilePicture}`} 
                  alt="Profile" 
                  className="profile-image"
                />
              )}
              <div className="profile-info">
                <h4>{user.firstName} {user.lastName}</h4>
                {user.bio && <p className="bio">{user.bio}</p>}
              </div>
            </div>
            <p className="coming-soon">Social media features coming soon...</p>
          </div>
        ) : (
          <div className="content-section">
            <div className="section-header">
              <h3>Your Profile</h3>
              <button className="edit-btn" onClick={() => setIsEditModalOpen(true)}>
                ✏️ Edit Profile
              </button>
            </div>
            <div className="profile-card dating-profile">
              {user.profilePicture && (
                <img 
                  src={`http://localhost:5000${user.profilePicture}`} 
                  alt="Profile" 
                  className="profile-image"
                />
              )}
              <div className="profile-info">
                <h4>{user.firstName} {user.lastName}</h4>
                {user.age && <p><strong>Age:</strong> {user.age}</p>}
                {user.gender && <p><strong>Gender:</strong> {user.gender.charAt(0).toUpperCase() + user.gender.slice(1)}</p>}
                {user.occupation && <p><strong>Occupation:</strong> {user.occupation.charAt(0).toUpperCase() + user.occupation.slice(1)}</p>}
                {user.location && <p><strong>Location:</strong> {user.location}</p>}
                {user.bio && <p className="bio"><strong>Bio:</strong> {user.bio}</p>}
                {user.hobbies && user.hobbies.length > 0 && (
                  <p><strong>Hobbies:</strong> {user.hobbies.join(', ')}</p>
                )}
                {user.interests && user.interests.length > 0 && (
                  <p><strong>Interests:</strong> {user.interests.join(', ')}</p>
                )}
                {user.introductoryVideo && (
                  <div className="video-section">
                    <p><strong>Introductory Video:</strong></p>
                    <video 
                      src={`http://localhost:5000${user.introductoryVideo}`} 
                      controls 
                      className="intro-video"
                    />
                  </div>
                )}
              </div>
            </div>
            <p className="coming-soon">Dating features coming soon...</p>
          </div>
        )}
      </div>

      <EditProfileModal
        user={user}
        userType={user?.userType}
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onUpdate={handleUpdateUser}
      />
    </div>
  );
};

export default Home;


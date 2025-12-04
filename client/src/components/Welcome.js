import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Welcome.css';

const Welcome = () => {
  const navigate = useNavigate();

  const handleButtonClick = (userType) => {
    navigate(`/auth/${userType}`);
  };

  return (
    <div className="welcome-container">
      <div className="welcome-content">
        <h1 className="welcome-title">Welcome to Crushify</h1>
        <p className="welcome-subtitle">Choose your journey</p>
        
        <div className="buttons-container">
          <button
            className="welcome-btn socialiser-btn"
            onClick={() => handleButtonClick('socialiser')}
          >
            <span className="btn-icon">👥</span>
            <span className="btn-text">Join as a Socialiser</span>
          </button>
          
          <button
            className="welcome-btn dating-btn"
            onClick={() => handleButtonClick('dating')}
          >
            <span className="btn-icon">💕</span>
            <span className="btn-text">Join for Dating</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Welcome;





import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './EditProfileModal.css';

const EditProfileModal = ({ user, userType, isOpen, onClose, onUpdate }) => {
  const [formData, setFormData] = useState({});
  const [profilePicture, setProfilePicture] = useState(null);
  const [preview, setPreview] = useState(null);
  const [introductoryVideo, setIntroductoryVideo] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [videoDuration, setVideoDuration] = useState(0);

  useEffect(() => {
    if (isOpen && user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        bio: user.bio || '',
        ...(userType === 'dating' && {
          hobbies: user.hobbies ? user.hobbies.join(', ') : '',
          gender: user.gender || '',
          occupation: user.occupation || '',
          age: user.age ? String(user.age) : '',
          location: user.location || '',
          interests: user.interests ? user.interests.join(', ') : '',
        }),
      });
      setPreview(user.profilePicture ? `http://localhost:5000${user.profilePicture}` : null);
      setVideoPreview(user.introductoryVideo ? `http://localhost:5000${user.introductoryVideo}` : null);
      setError('');
      setProfilePicture(null);
      setIntroductoryVideo(null);
      setVideoDuration(0);
    }
  }, [isOpen, user, userType]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError('Image size should be less than 10MB');
        return;
      }
      setProfilePicture(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 100 * 1024 * 1024) {
        setError('Video size should be less than 100MB');
        return;
      }
      setIntroductoryVideo(file);
      
      const video = document.createElement('video');
      video.preload = 'metadata';
      const videoUrl = URL.createObjectURL(file);
      video.src = videoUrl;
      
      video.onloadedmetadata = () => {
        window.URL.revokeObjectURL(videoUrl);
        const duration = video.duration;
        setVideoDuration(duration);
        if (duration < 30) {
          setError(`Video must be at least 30 seconds long. Current duration: ${Math.floor(duration)}s`);
        } else {
          setError('');
        }
      };
      
      video.onerror = () => {
        setError('Error loading video. Please try another file.');
        setIntroductoryVideo(null);
        setVideoPreview(null);
        setVideoDuration(0);
      };
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setVideoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('You are not authenticated. Please login again.');
        setLoading(false);
        return;
      }
      
      const formDataToSend = new FormData();

      // Common fields
      formDataToSend.append('firstName', formData.firstName.trim());
      formDataToSend.append('lastName', formData.lastName.trim());
      formDataToSend.append('bio', formData.bio.trim());

      if (userType === 'socialiser') {
        // Socialiser validation
        if (!formData.firstName.trim() || !formData.lastName.trim()) {
          setError('First name and last name are required');
          setLoading(false);
          return;
        }

        if (profilePicture) {
          formDataToSend.append('profilePicture', profilePicture);
        }

        const response = await axios.put(
          'http://localhost:5000/api/profile/socialiser/update',
          formDataToSend,
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'multipart/form-data',
            },
          }
        );

        onUpdate(response.data.user);
        onClose();
      } else {
        // Dating validation
        if (!formData.firstName.trim() || !formData.lastName.trim()) {
          setError('First name and last name are required');
          setLoading(false);
          return;
        }
        if (!formData.bio.trim()) {
          setError('Bio is required');
          setLoading(false);
          return;
        }
        if (!formData.hobbies.trim()) {
          setError('Hobbies are required');
          setLoading(false);
          return;
        }
        if (!formData.gender) {
          setError('Please select your gender');
          setLoading(false);
          return;
        }
        if (!formData.occupation) {
          setError('Please select your occupation');
          setLoading(false);
          return;
        }
        const ageNum = parseInt(formData.age);
        if (!formData.age || formData.age === '' || isNaN(ageNum) || ageNum < 18 || ageNum > 100) {
          setError('Age is required and must be between 18 and 100');
          setLoading(false);
          return;
        }
        if (!formData.location || !formData.location.trim()) {
          setError('Location is required');
          setLoading(false);
          return;
        }
        if (!formData.interests || !formData.interests.trim()) {
          setError('Interests are required');
          setLoading(false);
          return;
        }
        if (introductoryVideo && videoDuration < 30) {
          setError('Video must be at least 30 seconds long');
          setLoading(false);
          return;
        }

        formDataToSend.append('hobbies', formData.hobbies.trim());
        formDataToSend.append('gender', formData.gender);
        formDataToSend.append('occupation', formData.occupation);
        formDataToSend.append('age', String(ageNum));
        formDataToSend.append('location', formData.location.trim());
        formDataToSend.append('interests', formData.interests.trim());

        if (profilePicture) {
          formDataToSend.append('profilePicture', profilePicture);
        }
        if (introductoryVideo) {
          formDataToSend.append('introductoryVideo', introductoryVideo);
        }

        const response = await axios.put(
          'http://localhost:5000/api/profile/dating/update',
          formDataToSend,
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'multipart/form-data',
            },
          }
        );

        onUpdate(response.data.user);
        onClose();
      }
    } catch (err) {
      console.error('Error updating profile:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Something went wrong. Please try again.';
      setError(errorMessage);
      console.error('Full error response:', err.response?.data);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Edit Profile</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit} className="edit-form">
          <div className="form-group">
            <label htmlFor="firstName">First Name *</label>
            <input
              type="text"
              id="firstName"
              name="firstName"
              value={formData.firstName || ''}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="lastName">Last Name *</label>
            <input
              type="text"
              id="lastName"
              name="lastName"
              value={formData.lastName || ''}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="bio">{userType === 'dating' ? 'Bio *' : 'Bio'}</label>
            <textarea
              id="bio"
              name="bio"
              value={formData.bio || ''}
              onChange={handleChange}
              rows="4"
              maxLength="500"
              required={userType === 'dating'}
            />
            <span className="char-count">{(formData.bio || '').length}/500</span>
          </div>

          <div className="form-group">
            <label htmlFor="profilePicture">Profile Picture</label>
            <div className="file-upload-container">
              <input
                type="file"
                id="profilePicture"
                accept="image/*"
                onChange={handleFileChange}
                className="file-input"
              />
              <label htmlFor="profilePicture" className="file-label">
                {preview ? 'Change Picture' : 'Change Picture'}
              </label>
              {preview && (
                <div className="image-preview">
                  <img src={preview} alt="Preview" />
                </div>
              )}
            </div>
            <small>Leave empty to keep current picture</small>
          </div>

          {userType === 'dating' && (
            <>
              <div className="form-group">
                <label htmlFor="hobbies">Hobbies *</label>
                <input
                  type="text"
                  id="hobbies"
                  name="hobbies"
                  value={formData.hobbies || ''}
                  onChange={handleChange}
                  placeholder="e.g., Reading, Traveling, Cooking (comma-separated)"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="gender">Gender *</label>
                  <select
                    id="gender"
                    name="gender"
                    value={formData.gender || ''}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="trans">Trans</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="occupation">Occupation *</label>
                  <select
                    id="occupation"
                    name="occupation"
                    value={formData.occupation || ''}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Occupation</option>
                    <option value="student">Student</option>
                    <option value="working">Working Professional</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="age">Age *</label>
                  <input
                    type="number"
                    id="age"
                    name="age"
                    value={formData.age || ''}
                    onChange={handleChange}
                    min="18"
                    max="100"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="location">Location *</label>
                  <input
                    type="text"
                    id="location"
                    name="location"
                    value={formData.location || ''}
                    onChange={handleChange}
                    placeholder="City, Country"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="interests">Interests *</label>
                <input
                  type="text"
                  id="interests"
                  name="interests"
                  value={formData.interests || ''}
                  onChange={handleChange}
                  placeholder="e.g., Movies, Music, Sports (comma-separated)"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="introductoryVideo">Introductory Video (Min 30 seconds)</label>
                <div className="file-upload-container">
                  <input
                    type="file"
                    id="introductoryVideo"
                    accept="video/*"
                    onChange={handleVideoChange}
                    className="file-input"
                  />
                  <label htmlFor="introductoryVideo" className="file-label">
                    {videoPreview ? 'Change Video' : 'Change Video'}
                  </label>
                  {videoPreview && (
                    <div className="video-preview">
                      <video src={videoPreview} controls style={{ maxWidth: '100%', maxHeight: '200px' }} />
                      {videoDuration > 0 && (
                        <p className="video-duration">
                          Duration: {Math.floor(videoDuration)}s {videoDuration < 30 && '(Must be at least 30s)'}
                        </p>
                      )}
                    </div>
                  )}
                </div>
                <small>Leave empty to keep current video</small>
              </div>
            </>
          )}

          {error && (
            <div className="error-message" style={{ 
              background: '#fee', 
              color: '#c33', 
              padding: '12px', 
              borderRadius: '8px', 
              marginBottom: '10px',
              border: '1px solid #fcc',
              fontSize: '0.9rem',
              textAlign: 'center'
            }}>
              ⚠️ {error}
            </div>
          )}

          <div className="modal-actions">
            <button type="button" className="cancel-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="save-btn" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfileModal;


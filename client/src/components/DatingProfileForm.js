import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './ProfileForm.css';

const DatingProfileForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    bio: '',
    hobbies: '',
    gender: '',
    occupation: '',
    age: '',
    location: '',
    interests: '',
  });
  const [profilePicture, setProfilePicture] = useState(null);
  const [introductoryVideo, setIntroductoryVideo] = useState(null);
  const [preview, setPreview] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [videoDuration, setVideoDuration] = useState(0);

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
        setIntroductoryVideo(null);
        setVideoPreview(null);
        setVideoDuration(0);
        return;
      }
      setIntroductoryVideo(file);
      setError('Checking video duration...');
      
      // Create video element to check duration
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
      
      // Create preview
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

    // Validation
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
    if (!profilePicture) {
      setError('Profile picture is required');
      setLoading(false);
      return;
    }
    if (!introductoryVideo) {
      setError('Introductory video is required');
      setLoading(false);
      return;
    }
    if (videoDuration < 30) {
      setError('Video must be at least 30 seconds long');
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

    try {
      const token = localStorage.getItem('token');
      const formDataToSend = new FormData();
      formDataToSend.append('firstName', formData.firstName.trim());
      formDataToSend.append('lastName', formData.lastName.trim());
      formDataToSend.append('bio', formData.bio.trim());
      formDataToSend.append('hobbies', formData.hobbies.trim());
      formDataToSend.append('gender', formData.gender);
      formDataToSend.append('occupation', formData.occupation);
      formDataToSend.append('age', String(ageNum));
      formDataToSend.append('location', formData.location.trim());
      formDataToSend.append('interests', formData.interests.trim());
      formDataToSend.append('profilePicture', profilePicture);
      formDataToSend.append('introductoryVideo', introductoryVideo);

      const response = await axios.post(
        'http://localhost:5000/api/profile/dating/complete',
        formDataToSend,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      // Update user in localStorage
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      // Redirect to home
      navigate('/home/dating');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-form-container">
      <div className="profile-form-card dating-form">
        <h1 className="profile-form-title">Complete Your Dating Profile</h1>
        <p className="profile-form-subtitle">All fields are required</p>

        <form onSubmit={handleSubmit} className="profile-form">
          <div className="form-group">
            <label htmlFor="firstName">First Name *</label>
            <input
              type="text"
              id="firstName"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              placeholder="Enter your first name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="lastName">Last Name *</label>
            <input
              type="text"
              id="lastName"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              placeholder="Enter your last name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="profilePicture">Profile Picture *</label>
            <div className="file-upload-container">
              <input
                type="file"
                id="profilePicture"
                accept="image/*"
                onChange={handleFileChange}
                className="file-input"
                required
              />
              <label htmlFor="profilePicture" className="file-label">
                {preview ? 'Change Picture' : 'Choose Picture'}
              </label>
              {preview && (
                <div className="image-preview">
                  <img src={preview} alt="Preview" />
                </div>
              )}
            </div>
            <small>Please upload a real photo of yourself</small>
          </div>

          <div className="form-group">
            <label htmlFor="bio">Bio *</label>
            <textarea
              id="bio"
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              placeholder="Tell us about yourself..."
              rows="4"
              maxLength="500"
              required
            />
            <span className="char-count">{formData.bio.length}/500</span>
          </div>

          <div className="form-group">
            <label htmlFor="hobbies">Hobbies *</label>
            <input
              type="text"
              id="hobbies"
              name="hobbies"
              value={formData.hobbies}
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
                value={formData.gender}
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
                value={formData.occupation}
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
                value={formData.age}
                onChange={handleChange}
                placeholder="Your age"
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
                value={formData.location}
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
              value={formData.interests}
              onChange={handleChange}
              placeholder="e.g., Movies, Music, Sports (comma-separated)"
              required
            />
            <small>Enter at least one interest (comma-separated)</small>
          </div>

          <div className="form-group">
            <label htmlFor="introductoryVideo">Introductory Video * (Min 30 seconds)</label>
            <div className="file-upload-container">
              <input
                type="file"
                id="introductoryVideo"
                accept="video/*"
                onChange={handleVideoChange}
                className="file-input"
                required
              />
              <label htmlFor="introductoryVideo" className="file-label">
                {videoPreview ? 'Change Video' : 'Choose Video'}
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
            <small>Upload a video introducing yourself (minimum 30 seconds)</small>
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="submit-btn" disabled={loading || videoDuration < 30}>
            {loading ? 'Saving...' : 'Complete Profile'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default DatingProfileForm;


import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Welcome from './components/Welcome';
import Auth from './components/Auth';
import SocialiserProfileForm from './components/SocialiserProfileForm';
import DatingProfileForm from './components/DatingProfileForm';
import Home from './components/Home';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/auth/:userType" element={<Auth />} />
          <Route path="/profile/socialiser" element={<SocialiserProfileForm />} />
          <Route path="/profile/dating" element={<DatingProfileForm />} />
          <Route path="/home/:userType" element={<Home />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;


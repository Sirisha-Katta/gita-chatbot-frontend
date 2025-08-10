import React, { useState, useEffect } from 'react';
import { loginUser, getDemoUsers } from '../services/api';

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [demoUsers, setDemoUsers] = useState([]);

  useEffect(() => {
    fetchDemoUsers();
  }, []);

  const fetchDemoUsers = async () => {
    try {
      const users = await getDemoUsers();
      setDemoUsers(users);
    } catch (error) {
      console.error('Error fetching demo users:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await loginUser(email, password);
      onLogin({
        name: response.user_name,
        email: response.email
      }, response.access_token);
    } catch (error) {
      setError('Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (demoUser) => {
    setEmail(demoUser.email);
    setPassword(demoUser.password);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>🕉️ Bhagavad Gita Chatbot</h1>
          <p>Seek wisdom from the eternal teachings</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email:</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Enter your email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password:</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter your password"
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" disabled={loading} className="login-button">
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="demo-users">
          <h3>Demo Users (Click to auto-fill):</h3>
          <div className="demo-users-grid">
            {demoUsers.map((user, index) => (
              <div
                key={index}
                className="demo-user-card"
                onClick={() => handleDemoLogin(user)}
              >
                <strong>{user.name}</strong>
                <p>{user.email}</p>
                <small>Password: {user.password}</small>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
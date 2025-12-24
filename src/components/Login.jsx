import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import './Login.css';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authAPI.login(email, password);
      
      if (response.success) {
        // Store user data
        localStorage.setItem('user', JSON.stringify(response.data.user));
        // Navigate to orders page
        navigate('/orders');
      }
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please check your email and password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-content">
          <div className="logo-section">
            <span className="logo-text">BookingApp</span>
          </div>
          <div className="nav-links">
            <a href="#home">Home</a>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
            <button className="signup-btn">Sign Up</button>
          </div>
        </div>
      </nav>

      {/* Login Form */}
      <div className="form-wrapper">
        <div className="form-card">
          <h1 className="form-title">Welcome Back</h1>
          <p className="form-subtitle">Please enter your details to sign in</p>

          {/* Error Message */}
          {error && (
            <div className="error-box">
              <div className="error-icon">!</div>
              <div>
                <p className="error-title">Login Failed</p>
                <p className="error-message">{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSignIn}>
            {/* Email Field */}
            <div className="input-group">
              <label>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
                className="input-field"
                required
                disabled={loading}
              />
            </div>

            {/* Password Field */}
            <div className="input-group">
              <label>Password</label>
              <div className="password-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field"
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="eye-btn"
                  disabled={loading}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            {/* Forgot Password */}
            <div className="forgot-section">
              <a href="#forgot" className="forgot-link">
                Forgot password?
              </a>
            </div>

            {/* Sign In Button */}
            <button 
              type="submit" 
              className="signin-btn"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Divider */}
          <div className="divider">
            <span>Or continue with</span>
          </div>

          {/* Social Login */}
          <div className="social-btns">
            <button className="social-btn">G</button>
            <button className="social-btn">X</button>
          </div>

          {/* Sign Up Link */}
          <p className="signup-text">
            Don't have an account?{' '}
            <a href="#signup" className="signup-link">
              Sign up
            </a>
          </p>
        </div>
      </div>

      {/* Footer */}
      <footer className="footer">
        <p>© 2025 BookingApp. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default Login;
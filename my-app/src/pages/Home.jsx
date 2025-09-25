import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="home-container">
      <div className="hero-section">
        <h1 className="hero-title">Stay Hydrated, Stay Healthy 💧</h1>
        <p className="hero-subtitle">
          Track your daily water intake and build healthy hydration habits
        </p>
        
        {user ? (
          <div className="hero-actions">
            <Link to="/dashboard" className="btn btn-primary btn-large">
              Go to Dashboard
            </Link>
            <Link to="/history" className="btn btn-outline btn-large">
              View History
            </Link>
          </div>
        ) : (
          <div className="hero-actions">
            <Link to="/signup" className="btn btn-primary btn-large">
              Get Started
            </Link>
            <Link to="/login" className="btn btn-outline btn-large">
              Login
            </Link>
          </div>
        )}
      </div>

      <div className="features-section">
        <h2>Why Track Your Water Intake?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Track Progress</h3>
            <p>Monitor your daily water consumption and see your hydration patterns over time.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">📅</div>
            <h3>Daily Reminders</h3>
            <p>Log your water intake once per day and stay consistent with your hydration goals.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">📈</div>
            <h3>Compare & Analyze</h3>
            <p>Compare your water intake between different dates and analyze your hydration trends.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">✏️</div>
            <h3>Easy Management</h3>
            <p>Edit or delete your entries anytime. Full control over your hydration data.</p>
          </div>
        </div>
      </div>

      <div className="cta-section">
        <h2>Ready to Start Your Hydration Journey?</h2>
        <p>Join thousands of users who are already tracking their water intake and building healthier habits.</p>
        {!user && (
          <Link to="/signup" className="btn btn-primary btn-large">
            Sign Up Now - It's Free!
          </Link>
        )}
      </div>
    </div>
  );
};

export default Home;

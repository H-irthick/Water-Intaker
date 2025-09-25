import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="logo">
          💧 Water Tracker
        </Link>
        
        {user ? (
          <nav className="nav">
            <Link to="/dashboard" className="nav-link">Dashboard</Link>
            <Link to="/history" className="nav-link">History</Link>
            <Link to="/comparison" className="nav-link">Compare</Link>
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </nav>
        ) : (
          <nav className="nav">
            <Link to="/login" className="nav-link">Login</Link>
            <Link to="/signup" className="nav-link">Sign Up</Link>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;

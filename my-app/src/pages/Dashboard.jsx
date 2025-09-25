import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';
import Input from '../components/Input';
import Button from '../components/Button';

const Dashboard = () => {
  const { user } = useAuth();
  const [waterIntake, setWaterIntake] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [todayEntry, setTodayEntry] = useState(null);
  const [loading, setLoading] = useState(false);

  const today = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    // Check if user already has an entry for today
    const data = JSON.parse(localStorage.getItem('waterIntakeData') || '[]');
    const todayData = data.find(entry => 
      entry.userId === user.id && entry.date === today
    );
    setTodayEntry(todayData);
  }, [user.id, today]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const amount = parseFloat(waterIntake);
      
      if (isNaN(amount) || amount <= 0) {
        setError('Please enter a valid water intake amount');
        setLoading(false);
        return;
      }

      if (todayEntry) {
        setError('You have already logged water intake for today');
        setLoading(false);
        return;
      }

      // Get existing data
      const data = JSON.parse(localStorage.getItem('waterIntakeData') || '[]');
      
      // Create new entry
      const newEntry = {
        id: Date.now().toString(),
        userId: user.id,
        amount: amount,
        date: today,
        time: new Date().toISOString(),
        createdAt: new Date().toISOString()
      };

      data.push(newEntry);
      localStorage.setItem('waterIntakeData', JSON.stringify(data));
      
      setTodayEntry(newEntry);
      setWaterIntake('');
      setSuccess(`Successfully logged ${amount}ml of water intake for today!`);
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const amount = parseFloat(waterIntake);
      
      if (isNaN(amount) || amount <= 0) {
        setError('Please enter a valid water intake amount');
        setLoading(false);
        return;
      }

      // Get existing data
      const data = JSON.parse(localStorage.getItem('waterIntakeData') || '[]');
      
      // Update the entry
      const updatedData = data.map(entry => 
        entry.id === todayEntry.id 
          ? { ...entry, amount: amount, time: new Date().toISOString() }
          : entry
      );

      localStorage.setItem('waterIntakeData', JSON.stringify(updatedData));
      
      setTodayEntry({ ...todayEntry, amount: amount, time: new Date().toISOString() });
      setWaterIntake('');
      setSuccess(`Successfully updated water intake to ${amount}ml!`);
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome back, {user.name}! 💧</h1>
        <p className="dashboard-subtitle">
          Track your daily water intake and stay hydrated
        </p>
      </div>

      <div className="dashboard-content">
        <div className="water-form-card">
          <h2>Today's Water Intake</h2>
          <p className="date-info">
            {format(new Date(), 'EEEE, MMMM do, yyyy')}
          </p>

          {todayEntry ? (
            <div className="existing-entry">
              <div className="entry-info">
                <h3>✅ Entry Logged</h3>
                <p><strong>Amount:</strong> {todayEntry.amount}ml</p>
                <p><strong>Time:</strong> {format(new Date(todayEntry.time), 'h:mm a')}</p>
              </div>
              
              <form onSubmit={handleUpdate} className="water-form">
                <Input
                  type="number"
                  label="Update Amount (ml)"
                  placeholder="Enter water intake amount"
                  value={waterIntake}
                  onChange={(e) => setWaterIntake(e.target.value)}
                  required
                />
                <Button type="submit" disabled={loading}>
                  {loading ? 'Updating...' : 'Update Entry'}
                </Button>
              </form>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="water-form">
              <Input
                type="number"
                label="Water Intake Amount (ml)"
                placeholder="Enter water intake amount"
                value={waterIntake}
                onChange={(e) => setWaterIntake(e.target.value)}
                required
              />
              <Button type="submit" disabled={loading}>
                {loading ? 'Logging...' : 'Log Water Intake'}
              </Button>
            </form>
          )}

          {error && <div className="error-banner">{error}</div>}
          {success && <div className="success-banner">{success}</div>}
        </div>

        <div className="stats-card">
          <h3>Quick Stats</h3>
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-value">{todayEntry ? todayEntry.amount : 0}ml</span>
              <span className="stat-label">Today's Intake</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">
                {JSON.parse(localStorage.getItem('waterIntakeData') || '[]')
                  .filter(entry => entry.userId === user.id).length}
              </span>
              <span className="stat-label">Total Entries</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

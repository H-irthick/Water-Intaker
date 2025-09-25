import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { format, parseISO, differenceInDays } from 'date-fns';
import Input from '../components/Input';
import Button from '../components/Button';

const Comparison = () => {
  const { user } = useAuth();
  const [date1, setDate1] = useState('');
  const [date2, setDate2] = useState('');
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Set default dates (today and yesterday)
    const today = format(new Date(), 'yyyy-MM-dd');
    const yesterday = format(new Date(Date.now() - 24 * 60 * 60 * 1000), 'yyyy-MM-dd');
    setDate1(yesterday);
    setDate2(today);
  }, []);

  const handleCompare = async () => {
    if (!date1 || !date2) {
      alert('Please select both dates');
      return;
    }

    if (date1 === date2) {
      alert('Please select different dates');
      return;
    }

    setLoading(true);
    try {
      const data = JSON.parse(localStorage.getItem('waterIntakeData') || '[]');
      const userEntries = data.filter(entry => entry.userId === user.id);

      // Find entries for both dates
      const entry1 = userEntries.find(entry => entry.date === date1);
      const entry2 = userEntries.find(entry => entry.date === date2);

      const comparisonData = {
        date1: {
          date: date1,
          amount: entry1 ? entry1.amount : 0,
          hasEntry: !!entry1,
          time: entry1 ? entry1.time : null
        },
        date2: {
          date: date2,
          amount: entry2 ? entry2.amount : 0,
          hasEntry: !!entry2,
          time: entry2 ? entry2.time : null
        },
        difference: (entry2 ? entry2.amount : 0) - (entry1 ? entry1.amount : 0),
        daysDifference: Math.abs(differenceInDays(parseISO(date1), parseISO(date2)))
      };

      setComparison(comparisonData);
    } catch (err) {
      alert('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getDifferenceColor = (difference) => {
    if (difference > 0) return 'positive';
    if (difference < 0) return 'negative';
    return 'neutral';
  };

  const getDifferenceIcon = (difference) => {
    if (difference > 0) return '📈';
    if (difference < 0) return '📉';
    return '➖';
  };

  return (
    <div className="comparison-container">
      <div className="comparison-header">
        <h1>Water Intake Comparison</h1>
        <p>Compare your water intake between two different dates</p>
      </div>

      <div className="comparison-form">
        <div className="date-inputs">
          <Input
            type="date"
            label="First Date"
            value={date1}
            onChange={(e) => setDate1(e.target.value)}
            required
          />
          
          <Input
            type="date"
            label="Second Date"
            value={date2}
            onChange={(e) => setDate2(e.target.value)}
            required
          />
        </div>

        <Button onClick={handleCompare} disabled={loading}>
          {loading ? 'Comparing...' : 'Compare'}
        </Button>
      </div>

      {comparison && (
        <div className="comparison-results">
          <h2>Comparison Results</h2>
          
          <div className="comparison-cards">
            <div className="comparison-card">
              <h3>{format(parseISO(comparison.date1.date), 'MMM dd, yyyy')}</h3>
              <div className="amount-display">
                <span className="amount">{comparison.date1.amount}ml</span>
                {comparison.date1.hasEntry && (
                  <span className="time">
                    {format(parseISO(comparison.date1.time), 'h:mm a')}
                  </span>
                )}
              </div>
              {!comparison.date1.hasEntry && (
                <span className="no-entry">No entry recorded</span>
              )}
            </div>

            <div className="comparison-card">
              <h3>{format(parseISO(comparison.date2.date), 'MMM dd, yyyy')}</h3>
              <div className="amount-display">
                <span className="amount">{comparison.date2.amount}ml</span>
                {comparison.date2.hasEntry && (
                  <span className="time">
                    {format(parseISO(comparison.date2.time), 'h:mm a')}
                  </span>
                )}
              </div>
              {!comparison.date2.hasEntry && (
                <span className="no-entry">No entry recorded</span>
              )}
            </div>
          </div>

          <div className={`difference-card ${getDifferenceColor(comparison.difference)}`}>
            <h3>Difference</h3>
            <div className="difference-content">
              <span className="difference-icon">
                {getDifferenceIcon(comparison.difference)}
              </span>
              <span className="difference-amount">
                {Math.abs(comparison.difference)}ml
              </span>
              <span className="difference-text">
                {comparison.difference > 0 
                  ? 'more water' 
                  : comparison.difference < 0 
                    ? 'less water' 
                    : 'same amount'
                }
              </span>
            </div>
            <p className="difference-details">
              {comparison.difference > 0 
                ? `You drank ${Math.abs(comparison.difference)}ml more water on ${format(parseISO(comparison.date2.date), 'MMM dd')} compared to ${format(parseISO(comparison.date1.date), 'MMM dd')}`
                : comparison.difference < 0
                  ? `You drank ${Math.abs(comparison.difference)}ml less water on ${format(parseISO(comparison.date2.date), 'MMM dd')} compared to ${format(parseISO(comparison.date1.date), 'MMM dd')}`
                  : `You drank the same amount of water on both dates`
              }
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Comparison;

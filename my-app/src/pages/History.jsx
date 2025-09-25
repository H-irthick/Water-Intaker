import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { format, parseISO } from 'date-fns';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Input from '../components/Input';

const History = () => {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage] = useState(10);
  const [editingEntry, setEditingEntry] = useState(null);
  const [deleteEntry, setDeleteEntry] = useState(null);
  const [editAmount, setEditAmount] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadEntries();
  }, [user.id]);

  const loadEntries = () => {
    const data = JSON.parse(localStorage.getItem('waterIntakeData') || '[]');
    const userEntries = data
      .filter(entry => entry.userId === user.id)
      .sort((a, b) => new Date(b.time) - new Date(a.time));
    setEntries(userEntries);
  };

  const handleEdit = (entry) => {
    setEditingEntry(entry);
    setEditAmount(entry.amount.toString());
  };

  const handleUpdate = async () => {
    if (!editingEntry) return;

    setLoading(true);
    try {
      const amount = parseFloat(editAmount);
      
      if (isNaN(amount) || amount <= 0) {
        alert('Please enter a valid amount');
        setLoading(false);
        return;
      }

      const data = JSON.parse(localStorage.getItem('waterIntakeData') || '[]');
      const updatedData = data.map(entry => 
        entry.id === editingEntry.id 
          ? { ...entry, amount: amount, time: new Date().toISOString() }
          : entry
      );

      localStorage.setItem('waterIntakeData', JSON.stringify(updatedData));
      loadEntries();
      setEditingEntry(null);
      setEditAmount('');
    } catch (err) {
      alert('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteEntry) return;

    setLoading(true);
    try {
      const data = JSON.parse(localStorage.getItem('waterIntakeData') || '[]');
      const updatedData = data.filter(entry => entry.id !== deleteEntry.id);
      localStorage.setItem('waterIntakeData', JSON.stringify(updatedData));
      loadEntries();
      setDeleteEntry(null);
    } catch (err) {
      alert('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Pagination logic
  const indexOfLastEntry = currentPage * entriesPerPage;
  const indexOfFirstEntry = indexOfLastEntry - entriesPerPage;
  const currentEntries = entries.slice(indexOfFirstEntry, indexOfLastEntry);
  const totalPages = Math.ceil(entries.length / entriesPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div className="history-container">
      <div className="history-header">
        <h1>Water Intake History</h1>
        <p>View and manage your water intake records</p>
      </div>

      {entries.length === 0 ? (
        <div className="empty-state">
          <h3>No entries found</h3>
          <p>Start tracking your water intake by logging your first entry!</p>
        </div>
      ) : (
        <>
          <div className="entries-table">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Amount (ml)</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentEntries.map(entry => (
                  <tr key={entry.id}>
                    <td>{format(parseISO(entry.time), 'MMM dd, yyyy')}</td>
                    <td>{format(parseISO(entry.time), 'h:mm a')}</td>
                    <td>{entry.amount}ml</td>
                    <td>
                      <div className="action-buttons">
                        <Button 
                          variant="outline" 
                          onClick={() => handleEdit(entry)}
                          className="edit-btn"
                        >
                          Edit
                        </Button>
                        <Button 
                          variant="danger" 
                          onClick={() => setDeleteEntry(entry)}
                          className="delete-btn"
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <Button 
                variant="outline"
                onClick={() => paginate(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              
              <span className="pagination-info">
                Page {currentPage} of {totalPages}
              </span>
              
              <Button 
                variant="outline"
                onClick={() => paginate(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}

      {/* Edit Modal */}
      <Modal
        isOpen={!!editingEntry}
        onClose={() => setEditingEntry(null)}
        title="Edit Water Intake"
      >
        <div className="modal-form">
          <Input
            type="number"
            label="Amount (ml)"
            placeholder="Enter water intake amount"
            value={editAmount}
            onChange={(e) => setEditAmount(e.target.value)}
            required
          />
          <div className="modal-actions">
            <Button variant="outline" onClick={() => setEditingEntry(null)}>
              Cancel
            </Button>
            <Button onClick={handleUpdate} disabled={loading}>
              {loading ? 'Updating...' : 'Update'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteEntry}
        onClose={() => setDeleteEntry(null)}
        title="Confirm Delete"
      >
        <div className="delete-confirmation">
          <p>Are you sure you want to delete this water intake entry?</p>
          <p><strong>Date:</strong> {deleteEntry && format(parseISO(deleteEntry.time), 'MMM dd, yyyy')}</p>
          <p><strong>Amount:</strong> {deleteEntry?.amount}ml</p>
          <div className="modal-actions">
            <Button variant="outline" onClick={() => setDeleteEntry(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete} disabled={loading}>
              {loading ? 'Deleting...' : 'Delete'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default History;

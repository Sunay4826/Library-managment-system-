import React, { useState, useEffect } from 'react';
import { FiPlus, FiTrash2, FiCheckCircle, FiSearch } from 'react-icons/fi';
import { borrowAPI, studentAPI, bookAPI } from '../../services/api';
import { toast } from 'react-toastify';
import Modal from '../common/Modal';
import '../../styles/table.css';

const Borrow = () => {
  const [records, setRecords] = useState([]);
  const [students, setStudents] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    student_id: '',
    book_id: '',
    borrow_date: ''
  });

  const limit = 10;

  useEffect(() => {
    fetchRecords();
    fetchDropdownData();
  }, [currentPage, searchTerm]);

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const response = await borrowAPI.getAll(currentPage, limit, searchTerm);
      setRecords(response.data.records);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      toast.error('Failed to fetch borrow records');
    } finally {
      setLoading(false);
    }
  };

  const fetchDropdownData = async () => {
    try {
      const [studentsRes, booksRes] = await Promise.all([
        studentAPI.getAll(1, 1000, ''),
        bookAPI.getAvailable()
      ]);
      setStudents(studentsRes.data.students);
      setBooks(booksRes.data.books);
    } catch (error) {
      console.error('Error fetching dropdown data:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await borrowAPI.create(formData);
      toast.success('Book borrowed successfully');
      resetForm();
      fetchRecords();
      fetchDropdownData();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to save borrow record');
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async (id) => {
    if (!window.confirm('Mark this book as returned?')) return;
    try {
      await borrowAPI.returnBook(id);
      toast.success('Book returned successfully');
      fetchRecords();
      fetchDropdownData();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to return book');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;
    try {
      await borrowAPI.delete(id);
      toast.success('Record deleted successfully');
      fetchRecords();
      fetchDropdownData();
    } catch (error) {
      toast.error('Failed to delete record');
    }
  };

  const resetForm = () => {
    setFormData({ student_id: '', book_id: '', borrow_date: '' });
    setIsModalOpen(false);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div>
      <div className="page-actions">
        <h1 className="page-title">Borrow Book</h1>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <FiPlus /> Borrow Book
        </button>
      </div>

      <div className="search-bar">
        <FiSearch style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#b0b0b0', fontSize: '18px' }} />
        <input
          type="text"
          className="search-input"
          placeholder="Search by student or book name..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          style={{ paddingLeft: '48px' }}
        />
      </div>

      <div className="table-container">
        {loading && records.length === 0 ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <div>Loading borrow records...</div>
          </div>
        ) : records.length === 0 ? (
          <div className="empty-state">No borrow records found. Click "Borrow Book" to create one.</div>
        ) : (
          <>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Book Name</th>
                  <th>Borrow Date</th>
                  <th>Return Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.map(record => (
                  <tr key={record.id}>
                    <td>{record.student_name}</td>
                    <td>{record.book_name}</td>
                    <td>{formatDate(record.borrow_date)}</td>
                    <td>{formatDate(record.return_date)}</td>
                    <td>
                      <span className={`status-badge ${record.status === 'returned' ? 'returned' : 'borrowed'}`}>
                        {record.status === 'returned' ? 'Returned' : 'Borrowed'}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        {record.status !== 'returned' && (
                          <button className="btn btn-success btn-sm" onClick={() => handleReturn(record.id)}>
                            <FiCheckCircle /> Return
                          </button>
                        )}
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(record.id)}>
                          <FiTrash2 /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {totalPages > 1 && (
              <div className="pagination">
                <button onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} disabled={currentPage === 1}>
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={currentPage === page ? 'active' : ''}
                  >
                    {page}
                  </button>
                ))}
                <button onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))} disabled={currentPage === totalPages}>
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={resetForm}
        title="Borrow Book"
        footer={
          <>
            <button className="btn btn-secondary" onClick={resetForm}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
              Save
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">
              Student <span style={{ color: '#e74c3c' }}>*</span>
            </label>
            <select
              className="form-select"
              name="student_id"
              value={formData.student_id}
              onChange={handleInputChange}
              required
            >
              <option value="">Select a student...</option>
              {students.map(student => (
                <option key={student.id} value={student.id}>
                  {student.name} - {student.class}
                </option>
              ))}
            </select>
            {students.length === 0 && (
              <small style={{ color: '#f39c12', marginTop: '8px', display: 'block' }}>
                No students available. Please add students first.
              </small>
            )}
          </div>
          <div className="form-group">
            <label className="form-label">
              Book <span style={{ color: '#e74c3c' }}>*</span>
            </label>
            <select
              className="form-select"
              name="book_id"
              value={formData.book_id}
              onChange={handleInputChange}
              required
            >
              <option value="">Select an available book...</option>
              {books.map(book => (
                <option key={book.id} value={book.id}>
                  {book.name} - {book.author} ({book.publisher})
                </option>
              ))}
            </select>
            {books.length === 0 && (
              <small style={{ color: '#f39c12', marginTop: '8px', display: 'block' }}>
                No available books. All books are currently borrowed.
              </small>
            )}
          </div>
          <div className="form-group">
            <label className="form-label">
              Borrow Date <span style={{ color: '#e74c3c' }}>*</span>
            </label>
            <input
              type="date"
              className="form-input"
              name="borrow_date"
              value={formData.borrow_date}
              onChange={handleInputChange}
              max={new Date().toISOString().split('T')[0]}
              required
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Borrow;


import React, { useState, useEffect } from 'react';
import { libraryAPI, studentAPI, bookAPI } from '../services/api';
import './Module.css';

const LibraryModule = () => {
  const [records, setRecords] = useState([]);
  const [students, setStudents] = useState([]);
  const [books, setBooks] = useState([]);
  const [formData, setFormData] = useState({
    student_id: '',
    book_id: '',
    start_date: '',
    end_date: ''
  });
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const limit = 10;

  // Fetch library records
  const fetchRecords = async () => {
    try {
      setLoading(true);
      const response = await libraryAPI.getAll(currentPage, limit, searchTerm);
      setRecords(response.data.records);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error fetching library records:', error);
      alert('Failed to fetch library records');
    } finally {
      setLoading(false);
    }
  };

  // Fetch students and books for dropdowns
  const fetchDropdownData = async () => {
    try {
      const [studentsRes, booksRes] = await Promise.all([
        studentAPI.getAll(1, 1000, ''),
        bookAPI.getAll(1, 1000, '')
      ]);
      setStudents(studentsRes.data.students);
      setBooks(booksRes.data.books);
    } catch (error) {
      console.error('Error fetching dropdown data:', error);
    }
  };

  useEffect(() => {
    fetchRecords();
    fetchDropdownData();
  }, [currentPage, searchTerm]);

  // Refresh dropdown data when window gains focus (user switches back to tab)
  // This ensures new students/books appear in dropdowns after they're created
  useEffect(() => {
    const handleFocus = () => {
      fetchDropdownData();
    };
    
    window.addEventListener('focus', handleFocus);
    
    // Also refresh dropdowns when clicking on the module (better UX)
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  // Handle form input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      if (editingId) {
        await libraryAPI.update(editingId, formData);
      } else {
        await libraryAPI.create(formData);
      }
      resetForm();
      fetchRecords();
      fetchDropdownData(); // Refresh dropdowns after save
    } catch (error) {
      console.error('Error saving library record:', error);
      alert(error.response?.data?.error || 'Failed to save library record');
    } finally {
      setLoading(false);
    }
  };

  // Handle edit
  const handleEdit = async (id) => {
    try {
      const response = await libraryAPI.getById(id);
      const record = response.data;
      setFormData({
        student_id: record.student_id.toString(),
        book_id: record.book_id.toString(),
        start_date: record.start_date,
        end_date: record.end_date
      });
      setEditingId(id);
    } catch (error) {
      console.error('Error fetching library record:', error);
      alert('Failed to fetch library record data');
    }
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this library record?')) {
      return;
    }
    try {
      await libraryAPI.delete(id);
      fetchRecords();
    } catch (error) {
      console.error('Error deleting library record:', error);
      alert('Failed to delete library record');
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      student_id: '',
      book_id: '',
      start_date: '',
      end_date: ''
    });
    setEditingId(null);
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  return (
    <div className="module">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 className="module-title" style={{ marginBottom: 0 }}>3. Library</h2>
        <button 
          type="button" 
          onClick={fetchDropdownData}
          style={{ 
            padding: '8px 16px', 
            backgroundColor: '#3498db', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px', 
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          🔄 Refresh Lists
        </button>
      </div>
      
      {/* Form */}
      <form className="module-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Student Name:</label>
          <div className="select-wrapper">
            <select
              name="student_id"
              value={formData.student_id}
              onChange={handleInputChange}
              onFocus={fetchDropdownData}
              required
            >
              <option value="">Select Student</option>
              {students.map(student => (
                <option key={student.id} value={student.id}>
                  {student.name} - {student.class}
                </option>
              ))}
            </select>
            <span className="dropdown-icon">▼</span>
          </div>
        </div>
        
        <div className="form-group">
          <label>Book Name:</label>
          <div className="select-wrapper">
            <select
              name="book_id"
              value={formData.book_id}
              onChange={handleInputChange}
              onFocus={fetchDropdownData}
              required
            >
              <option value="">Select Book</option>
              {books.map(book => (
                <option key={book.id} value={book.id}>
                  {book.name} - {book.author}
                </option>
              ))}
            </select>
            <span className="dropdown-icon">▼</span>
          </div>
        </div>
        
        <div className="form-group">
          <label>Start Date:</label>
          <div className="date-input-wrapper">
            <input
              type="date"
              name="start_date"
              value={formData.start_date}
              onChange={handleInputChange}
              required
            />
            <span className="calendar-icon">📅</span>
          </div>
        </div>
        
        <div className="form-group">
          <label>End Date:</label>
          <div className="date-input-wrapper">
            <input
              type="date"
              name="end_date"
              value={formData.end_date}
              onChange={handleInputChange}
              required
            />
            <span className="calendar-icon">📅</span>
          </div>
        </div>
        
        <div className="form-actions">
          <button type="submit" disabled={loading}>
            {editingId ? 'Update' : 'Save'}
          </button>
          <button type="button" onClick={resetForm} disabled={loading}>
            Cancel
          </button>
        </div>
      </form>

      {/* Table */}
      <div className="module-table-container">
        <div className="table-header">
          <h3>Library Table</h3>
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="search-input"
          />
        </div>
        
        {loading ? (
          <div className="loading">Loading...</div>
        ) : (
          <>
            <table className="module-table">
              <thead>
                <tr>
                  <th>S. Name ↕</th>
                  <th>B Name ↕</th>
                  <th>Start Date ↕</th>
                  <th>End Date ↕</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="no-data">No library records found</td>
                  </tr>
                ) : (
                  records.map(record => (
                    <tr key={record.id}>
                      <td>{record.student_name}</td>
                      <td>{record.book_name}</td>
                      <td>{formatDate(record.start_date)}</td>
                      <td>{formatDate(record.end_date)}</td>
                      <td>
                        <button
                          className="btn-edit"
                          onClick={() => handleEdit(record.id)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn-delete"
                          onClick={() => handleDelete(record.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            
            {/* Pagination */}
            <div className="pagination">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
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
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default LibraryModule;


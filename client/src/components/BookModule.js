import React, { useState, useEffect } from 'react';
import { bookAPI } from '../services/api';
import './Module.css';

const BookModule = () => {
  const [books, setBooks] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    author: '',
    publication: '',
    year: ''
  });
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const limit = 10;

  // Fetch books
  const fetchBooks = async () => {
    try {
      setLoading(true);
      const response = await bookAPI.getAll(currentPage, limit, searchTerm);
      setBooks(response.data.books);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error fetching books:', error);
      alert('Failed to fetch books');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [currentPage, searchTerm]);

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
        await bookAPI.update(editingId, formData);
      } else {
        await bookAPI.create(formData);
      }
      resetForm();
      fetchBooks();
    } catch (error) {
      console.error('Error saving book:', error);
      alert('Failed to save book');
    } finally {
      setLoading(false);
    }
  };

  // Handle edit
  const handleEdit = async (id) => {
    try {
      const response = await bookAPI.getById(id);
      const book = response.data;
      setFormData({
        name: book.name,
        author: book.author,
        publication: book.publication,
        year: book.year
      });
      setEditingId(id);
    } catch (error) {
      console.error('Error fetching book:', error);
      alert('Failed to fetch book data');
    }
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this book?')) {
      return;
    }
    try {
      await bookAPI.delete(id);
      fetchBooks();
    } catch (error) {
      console.error('Error deleting book:', error);
      alert('Failed to delete book');
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: '',
      author: '',
      publication: '',
      year: ''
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
      <h2 className="module-title">2. Book</h2>
      
      {/* Form */}
      <form className="module-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Name:</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
          />
        </div>
        
        <div className="form-group">
          <label>Author:</label>
          <input
            type="text"
            name="author"
            value={formData.author}
            onChange={handleInputChange}
            required
          />
        </div>
        
        <div className="form-group">
          <label>Publication:</label>
          <input
            type="text"
            name="publication"
            value={formData.publication}
            onChange={handleInputChange}
            required
          />
        </div>
        
        <div className="form-group">
          <label>Year:</label>
          <div className="date-input-wrapper">
            <input
              type="date"
              name="year"
              value={formData.year}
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
          <h3>Book Table</h3>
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
                  <th>Name ↕</th>
                  <th>Author ↕</th>
                  <th>Pub ↕</th>
                  <th>Year ↕</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {books.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="no-data">No books found</td>
                  </tr>
                ) : (
                  books.map(book => (
                    <tr key={book.id}>
                      <td>{book.name}</td>
                      <td>{book.author}</td>
                      <td>{book.publication}</td>
                      <td>{formatDate(book.year)}</td>
                      <td>
                        <button
                          className="btn-edit"
                          onClick={() => handleEdit(book.id)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn-delete"
                          onClick={() => handleDelete(book.id)}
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

export default BookModule;


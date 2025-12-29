import React, { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';
import { bookAPI } from '../../services/api';
import { toast } from 'react-toastify';
import Modal from '../common/Modal';
import '../../styles/table.css';

const Books = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    author: '',
    publisher: '',
    publication_year: ''
  });

  const limit = 10;

  useEffect(() => {
    fetchBooks();
  }, [currentPage, searchTerm]);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const response = await bookAPI.getAll(currentPage, limit, searchTerm);
      setBooks(response.data.books);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      toast.error('Failed to fetch books');
    } finally {
      setLoading(false);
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
      if (editingId) {
        await bookAPI.update(editingId, formData);
        toast.success('Book updated successfully');
      } else {
        await bookAPI.create(formData);
        toast.success('Book created successfully');
      }
      resetForm();
      fetchBooks();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to save book');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (id) => {
    try {
      const response = await bookAPI.getById(id);
      const book = response.data;
      setFormData({
        name: book.name,
        author: book.author,
        publisher: book.publisher,
        publication_year: book.publication_year.toString()
      });
      setEditingId(id);
      setIsModalOpen(true);
    } catch (error) {
      toast.error('Failed to fetch book data');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this book?')) return;
    try {
      await bookAPI.delete(id);
      toast.success('Book deleted successfully');
      fetchBooks();
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to delete book';
      toast.error(errorMessage);
      console.error('Delete error:', error);
    }
  };

  const resetForm = () => {
    setFormData({ name: '', author: '', publisher: '', publication_year: '' });
    setEditingId(null);
    setIsModalOpen(false);
  };

  return (
    <div>
      <div className="page-actions">
        <h1 className="page-title">Books</h1>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <FiPlus /> Add Book
        </button>
      </div>

      <div className="search-bar">
        <FiSearch style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#b0b0b0', fontSize: '18px' }} />
        <input
          type="text"
          className="search-input"
          placeholder="Search by name, author, or publisher..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          style={{ paddingLeft: '48px' }}
        />
      </div>

      <div className="table-container">
        {loading && books.length === 0 ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <div>Loading books...</div>
          </div>
        ) : books.length === 0 ? (
          <div className="empty-state">No books found. Click "Add Book" to create one.</div>
        ) : (
          <>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Author</th>
                  <th>Publisher</th>
                  <th>Year</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {books.map(book => (
                  <tr key={book.id}>
                    <td>{book.name}</td>
                    <td>{book.author}</td>
                    <td>{book.publisher}</td>
                    <td>{book.publication_year}</td>
                    <td>
                      <span className={`status-badge ${book.is_available ? 'available' : 'borrowed'}`}>
                        {book.is_available ? 'Available' : 'Borrowed'}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(book.id)}>
                          <FiEdit2 /> Edit
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(book.id)}>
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
        title={editingId ? 'Edit Book' : 'Add Book'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={resetForm}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
              {editingId ? 'Update' : 'Save'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">
              Book Name <span style={{ color: '#e74c3c' }}>*</span>
            </label>
            <input
              type="text"
              className="form-input"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Enter book title"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">
              Author <span style={{ color: '#e74c3c' }}>*</span>
            </label>
            <input
              type="text"
              className="form-input"
              name="author"
              value={formData.author}
              onChange={handleInputChange}
              placeholder="Enter author name"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">
              Publisher <span style={{ color: '#e74c3c' }}>*</span>
            </label>
            <input
              type="text"
              className="form-input"
              name="publisher"
              value={formData.publisher}
              onChange={handleInputChange}
              placeholder="e.g., Penguin Books, HarperCollins, Random House"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">
              Publication Year <span style={{ color: '#e74c3c' }}>*</span>
            </label>
            <input
              type="number"
              className="form-input"
              name="publication_year"
              value={formData.publication_year}
              onChange={handleInputChange}
              min="1000"
              max={new Date().getFullYear()}
              placeholder={`e.g., ${new Date().getFullYear()}`}
              required
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Books;


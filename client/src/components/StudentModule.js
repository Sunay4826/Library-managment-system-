import React, { useState, useEffect } from 'react';
import { studentAPI } from '../services/api';
import './Module.css';

const StudentModule = () => {
  const [students, setStudents] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    class: '',
    photo: null,
    video: null
  });
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const limit = 10;

  // Fetch students
  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await studentAPI.getAll(currentPage, limit, searchTerm);
      setStudents(response.data.students);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error fetching students:', error);
      alert('Failed to fetch students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [currentPage, searchTerm]);

  // Handle form input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle file input change
  const handleFileChange = (e) => {
    const { name, files } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: files[0] || null
    }));
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('class', formData.class);
      if (formData.photo) {
        formDataToSend.append('photo', formData.photo);
      }
      if (formData.video) {
        formDataToSend.append('video', formData.video);
      }

      if (editingId) {
        await studentAPI.update(editingId, formDataToSend);
      } else {
        await studentAPI.create(formDataToSend);
      }

      resetForm();
      fetchStudents();
    } catch (error) {
      console.error('Error saving student:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Failed to save student';
      alert(`Failed to save student: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  // Handle edit
  const handleEdit = async (id) => {
    try {
      const response = await studentAPI.getById(id);
      const student = response.data;
      setFormData({
        name: student.name,
        class: student.class,
        photo: null,
        video: null
      });
      setEditingId(id);
    } catch (error) {
      console.error('Error fetching student:', error);
      alert('Failed to fetch student data');
    }
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student?')) {
      return;
    }
    try {
      await studentAPI.delete(id);
      fetchStudents();
    } catch (error) {
      console.error('Error deleting student:', error);
      alert('Failed to delete student');
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: '',
      class: '',
      photo: null,
      video: null
    });
    setEditingId(null);
  };

  // Get file URL for display
  const getFileUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `http://localhost:5001${url}`;
  };

  return (
    <div className="module">
      <h2 className="module-title">1. Student</h2>
      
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
          <label>Class:</label>
          <input
            type="text"
            name="class"
            value={formData.class}
            onChange={handleInputChange}
            required
          />
        </div>
        
        <div className="form-group">
          <label>Photo:</label>
          <div className="file-input-wrapper">
            <input
              type="file"
              name="photo"
              accept="image/*"
              onChange={handleFileChange}
            />
            <button type="button" className="file-button">Photo</button>
          </div>
          {formData.photo && (
            <small className="file-name">{formData.photo.name}</small>
          )}
        </div>
        
        <div className="form-group">
          <label>Video:</label>
          <div className="file-input-wrapper">
            <input
              type="file"
              name="video"
              accept="video/*"
              onChange={handleFileChange}
            />
            <button type="button" className="file-button">Video</button>
          </div>
          {formData.video && (
            <small className="file-name">{formData.video.name}</small>
          )}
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
          <h3>Student Table</h3>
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
                  <th>Class ↕</th>
                  <th>Photo ↕</th>
                  <th>Video ↕</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {students.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="no-data">No students found</td>
                  </tr>
                ) : (
                  students.map(student => (
                    <tr key={student.id}>
                      <td>{student.name}</td>
                      <td>{student.class}</td>
                      <td>
                        {student.photo_url ? (
                          <a href={getFileUrl(student.photo_url)} target="_blank" rel="noopener noreferrer">
                            View Photo
                          </a>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td>
                        {student.video_url ? (
                          <a href={getFileUrl(student.video_url)} target="_blank" rel="noopener noreferrer">
                            View Video
                          </a>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td>
                        <button
                          className="btn-edit"
                          onClick={() => handleEdit(student.id)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn-delete"
                          onClick={() => handleDelete(student.id)}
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

export default StudentModule;


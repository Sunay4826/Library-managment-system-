import React, { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';
import { studentAPI } from '../../services/api';
import { toast } from 'react-toastify';
import Modal from '../common/Modal';
import '../../styles/table.css';

const Students = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    class: '',
    photo: null,
    video: null
  });

  const limit = 10;

  useEffect(() => {
    fetchStudents();
  }, [currentPage, searchTerm]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await studentAPI.getAll(currentPage, limit, searchTerm);
      setStudents(response.data.students);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      toast.error('Failed to fetch students');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    setFormData(prev => ({ ...prev, [name]: files[0] || null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('class', formData.class);
      if (formData.photo) formDataToSend.append('photo', formData.photo);
      if (formData.video) formDataToSend.append('video', formData.video);

      if (editingId) {
        await studentAPI.update(editingId, formDataToSend);
        toast.success('Student updated successfully');
      } else {
        await studentAPI.create(formDataToSend);
        toast.success('Student created successfully');
      }

      resetForm();
      fetchStudents();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to save student');
    } finally {
      setLoading(false);
    }
  };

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
      setIsModalOpen(true);
    } catch (error) {
      toast.error('Failed to fetch student data');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student?')) return;
    try {
      await studentAPI.delete(id);
      toast.success('Student deleted successfully');
      fetchStudents();
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to delete student';
      toast.error(errorMessage);
      console.error('Delete error:', error);
    }
  };

  const resetForm = () => {
    setFormData({ name: '', class: '', photo: null, video: null });
    setEditingId(null);
    setIsModalOpen(false);
  };

  const getFileUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `http://localhost:5001${url}`;
  };

  return (
    <div>
      <div className="page-actions">
        <h1 className="page-title">Students</h1>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <FiPlus /> Add Student
        </button>
      </div>

      <div className="search-bar">
        <input
          type="text"
          className="search-input"
          placeholder="Search by name or class..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
        />
      </div>

      <div className="table-container">
        {loading && students.length === 0 ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <div>Loading students...</div>
          </div>
        ) : students.length === 0 ? (
          <div className="empty-state">No students found. Click "Add Student" to create one.</div>
        ) : (
          <>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Class</th>
                  <th>Photo</th>
                  <th>Video</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map(student => (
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
                      <div className="action-buttons">
                        <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(student.id)}>
                          <FiEdit2 /> Edit
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(student.id)}>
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
        title={editingId ? 'Edit Student' : 'Add Student'}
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
              Name <span style={{ color: '#e74c3c' }}>*</span>
            </label>
            <input
              type="text"
              className="form-input"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Enter student name"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">
              Class <span style={{ color: '#e74c3c' }}>*</span>
            </label>
            <input
              type="text"
              className="form-input"
              name="class"
              value={formData.class}
              onChange={handleInputChange}
              placeholder="Enter class name"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Photo (Optional)</label>
            <div className="file-input-wrapper">
              <input
                type="file"
                className="file-input"
                name="photo"
                accept="image/*"
                onChange={handleFileChange}
              />
            </div>
            {formData.photo && <div className="file-name">{formData.photo.name}</div>}
          </div>
          <div className="form-group">
            <label className="form-label">Video (Optional)</label>
            <div className="file-input-wrapper">
              <input
                type="file"
                className="file-input"
                name="video"
                accept="video/*"
                onChange={handleFileChange}
              />
            </div>
            {formData.video && <div className="file-name">{formData.video.name}</div>}
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Students;


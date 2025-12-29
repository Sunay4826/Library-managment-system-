// Student Routes
const express = require('express');
const router = express.Router();
const multerConfig = require('../config/multer');
const upload = multerConfig;
const handleMulterError = multerConfig.handleMulterError;
const {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent
} = require('../controllers/studentController');

// GET /students - Get all students with pagination and search
router.get('/', getAllStudents);

// GET /students/:id - Get single student
router.get('/:id', getStudentById);

// POST /students - Create new student (with file uploads)
router.post(
  '/',
  upload.fields([
    { name: 'photo', maxCount: 1 },
    { name: 'video', maxCount: 1 }
  ]),
  handleMulterError,
  createStudent
);

// PUT /students/:id - Update student (with optional file uploads)
router.put(
  '/:id',
  upload.fields([
    { name: 'photo', maxCount: 1 },
    { name: 'video', maxCount: 1 }
  ]),
  handleMulterError,
  updateStudent
);

// DELETE /students/:id - Delete student
router.delete('/:id', deleteStudent);

module.exports = router;


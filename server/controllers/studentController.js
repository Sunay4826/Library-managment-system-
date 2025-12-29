// Student Controller - Handles all student-related operations
const Student = require('../models/Student');
const path = require('path');

// Get all students with pagination and search
const getAllStudents = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const offset = (page - 1) * limit;

    // Build where clause for search
    const whereClause = search
      ? {
          [require('sequelize').Op.or]: [
            { name: { [require('sequelize').Op.iLike]: `%${search}%` } },
            { class: { [require('sequelize').Op.iLike]: `%${search}%` } }
          ]
        }
      : {};

    const { count, rows } = await Student.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['created_at', 'DESC']]
    });

    res.json({
      students: rows,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalRecords: count
    });
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ error: 'Failed to fetch students' });
  }
};

// Get single student by ID
const getStudentById = async (req, res) => {
  try {
    const student = await Student.findByPk(req.params.id);
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }
    res.json(student);
  } catch (error) {
    console.error('Error fetching student:', error);
    res.status(500).json({ error: 'Failed to fetch student' });
  }
};

// Create new student
const createStudent = async (req, res) => {
  try {
    console.log('Request body:', req.body);
    console.log('Request files:', req.files);
    
    // Get fields from body (multer puts text fields in req.body)
    const name = req.body.name;
    const studentClass = req.body.class; // 'class' is the field name from the form
    
    // Validate required fields
    if (!name || !studentClass) {
      return res.status(400).json({ 
        error: 'Name and Class are required',
        received: { name, class: studentClass }
      });
    }

    // Get file paths if uploaded
    const photo_url = req.files && req.files.photo && req.files.photo[0] 
      ? `/uploads/${req.files.photo[0].filename}` 
      : null;
    const video_url = req.files && req.files.video && req.files.video[0] 
      ? `/uploads/${req.files.video[0].filename}` 
      : null;

    console.log('Creating student with:', { name, class: studentClass, photo_url, video_url });

    const student = await Student.create({
      name: name.trim(),
      class: studentClass.trim(),
      photo_url,
      video_url
    });

    console.log('Student created successfully:', student.id);
    res.status(201).json(student);
  } catch (error) {
    console.error('Error creating student:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ 
      error: 'Failed to create student',
      message: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// Update student
const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, class: studentClass } = req.body;

    const student = await Student.findByPk(id);
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Update fields
    if (name) student.name = name;
    if (studentClass) student.class = studentClass;

    // Update file paths if new files uploaded
    if (req.files?.photo) {
      student.photo_url = `/uploads/${req.files.photo[0].filename}`;
    }
    if (req.files?.video) {
      student.video_url = `/uploads/${req.files.video[0].filename}`;
    }

    await student.save();
    res.json(student);
  } catch (error) {
    console.error('Error updating student:', error);
    res.status(500).json({ error: 'Failed to update student' });
  }
};

// Delete student
const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`Attempting to delete student with ID: ${id}`);
    const student = await Student.findByPk(parseInt(id));
    
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Check if student has borrow records in both tables (library and borrow_records)
    const BorrowRecord = require('../models/Library');
    const { sequelize } = require('../config/database');
    
    // Check borrow_records table
    const borrowRecords = await BorrowRecord.findAll({ where: { student_id: parseInt(id) } });
    console.log(`Found ${borrowRecords.length} borrow records for student ${id}`);
    
    // Also check old library table if it exists
    let libraryCount = 0;
    try {
      const [libraryRecords] = await sequelize.query(
        "SELECT COUNT(*) as count FROM library WHERE student_id = :studentId",
        { replacements: { studentId: parseInt(id) } }
      );
      libraryCount = parseInt(libraryRecords[0]?.count || 0);
    } catch (err) {
      // Table doesn't exist, that's fine
      console.log('Library table check skipped (table may not exist)');
    }
    
    const totalRecords = borrowRecords.length + libraryCount;
    console.log(`Total records (borrow_records: ${borrowRecords.length} + library: ${libraryCount}) = ${totalRecords}`);
    
    if (totalRecords > 0) {
      return res.status(400).json({ 
        error: `Cannot delete student. This student has ${totalRecords} active borrow record(s). Please delete or return all borrow records first.` 
      });
    }

    // Delete the student
    await student.destroy();
    console.log(`Student ${id} deleted successfully`);
    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    console.error('Error deleting student:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    
    // Handle foreign key constraint errors
    if (error.name === 'SequelizeForeignKeyConstraintError' || error.name === 'SequelizeDatabaseError') {
      return res.status(400).json({ 
        error: 'Cannot delete student. This student has active borrow records. Please return all books first.' 
      });
    }
    
    res.status(500).json({ 
      error: error.message || 'Failed to delete student',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent
};


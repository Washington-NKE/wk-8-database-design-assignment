const { pool } = require('../config/database');

const studentController = {
  // Get all students
  getAllStudents: async (req, res) => {
    try {
      const [rows] = await pool.execute(
        'SELECT * FROM students ORDER BY created_at DESC'
      );
      
      res.json({
        success: true,
        data: rows,
        message: 'Students retrieved successfully'
      });
    } catch (error) {
      console.error('Error fetching students:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  },

  // Get student by ID
  getStudentById: async (req, res) => {
    try {
      const { id } = req.params;
      
      const [rows] = await pool.execute(
        'SELECT * FROM students WHERE id = ?',
        [id]
      );
      
      if (rows.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Student not found'
        });
      }
      
      res.json({
        success: true,
        data: rows[0],
        message: 'Student retrieved successfully'
      });
    } catch (error) {
      console.error('Error fetching student:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  },

  // Create new student
  createStudent: async (req, res) => {
    try {
      const { first_name, last_name, email, phone, date_of_birth } = req.body;
      
      const [result] = await pool.execute(
        `INSERT INTO students (first_name, last_name, email, phone, date_of_birth) 
         VALUES (?, ?, ?, ?, ?)`,
        [first_name, last_name, email, phone || null, date_of_birth || null]
      );
      
      // Get the created student
      const [newStudent] = await pool.execute(
        'SELECT * FROM students WHERE id = ?',
        [result.insertId]
      );
      
      res.status(201).json({
        success: true,
        data: newStudent[0],
        message: 'Student created successfully'
      });
    } catch (error) {
      console.error('Error creating student:', error);
      
      // Handle duplicate email error
      if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
          success: false,
          error: 'Email already exists',
          details: 'A student with this email address already exists'
        });
      }
      
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  },

  // Update student
  updateStudent: async (req, res) => {
    try {
      const { id } = req.params;
      const { first_name, last_name, email, phone, date_of_birth } = req.body;
      
      // Check if student exists
      const [existingStudent] = await pool.execute(
        'SELECT * FROM students WHERE id = ?',
        [id]
      );
      
      if (existingStudent.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Student not found'
        });
      }
      
      // Update student
      await pool.execute(
        `UPDATE students 
         SET first_name = ?, last_name = ?, email = ?, phone = ?, date_of_birth = ? 
         WHERE id = ?`,
        [first_name, last_name, email, phone || null, date_of_birth || null, id]
      );
      
      // Get updated student
      const [updatedStudent] = await pool.execute(
        'SELECT * FROM students WHERE id = ?',
        [id]
      );
      
      res.json({
        success: true,
        data: updatedStudent[0],
        message: 'Student updated successfully'
      });
    } catch (error) {
      console.error('Error updating student:', error);
      
      // Handle duplicate email error
      if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
          success: false,
          error: 'Email already exists',
          details: 'Another student with this email address already exists'
        });
      }
      
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  },

  // Delete student
  deleteStudent: async (req, res) => {
    try {
      const { id } = req.params;
      
      // Check if student exists
      const [existingStudent] = await pool.execute(
        'SELECT * FROM students WHERE id = ?',
        [id]
      );
      
      if (existingStudent.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Student not found'
        });
      }
      
      // Delete student (enrollments will be deleted automatically due to CASCADE)
      await pool.execute('DELETE FROM students WHERE id = ?', [id]);
      
      res.json({
        success: true,
        message: 'Student deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting student:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  },

  // Get student with their enrollments
  getStudentWithEnrollments: async (req, res) => {
    try {
      const { id } = req.params;
      
      // Get student details
      const [studentRows] = await pool.execute(
        'SELECT * FROM students WHERE id = ?',
        [id]
      );
      
      if (studentRows.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Student not found'
        });
      }
      
      // Get student's enrollments with course details
      const [enrollmentRows] = await pool.execute(
        `SELECT e.*, c.course_code, c.course_name, c.credits, c.instructor
         FROM enrollments e
         JOIN courses c ON e.course_id = c.id
         WHERE e.student_id = ?
         ORDER BY e.enrollment_date DESC`,
        [id]
      );
      
      const student = studentRows[0];
      student.enrollments = enrollmentRows;
      
      res.json({
        success: true,
        data: student,
        message: 'Student with enrollments retrieved successfully'
      });
    } catch (error) {
      console.error('Error fetching student with enrollments:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  }
};

module.exports = studentController;
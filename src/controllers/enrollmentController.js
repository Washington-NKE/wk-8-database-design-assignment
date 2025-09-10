const { pool } = require('../config/database');

const enrollmentController = {
  // Get all enrollments
  getAllEnrollments: async (req, res) => {
    try {
      const [rows] = await pool.execute(
        `SELECT e.*, 
                s.first_name, s.last_name, s.email,
                c.course_code, c.course_name, c.credits, c.instructor
         FROM enrollments e
         JOIN students s ON e.student_id = s.id
         JOIN courses c ON e.course_id = c.id
         ORDER BY e.enrollment_date DESC`
      );
      
      res.json({
        success: true,
        data: rows,
        message: 'Enrollments retrieved successfully'
      });
    } catch (error) {
      console.error('Error fetching enrollments:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  },

  // Get enrollment by ID
  getEnrollmentById: async (req, res) => {
    try {
      const { id } = req.params;
      
      const [rows] = await pool.execute(
        `SELECT e.*, 
                s.first_name, s.last_name, s.email,
                c.course_code, c.course_name, c.credits, c.instructor
         FROM enrollments e
         JOIN students s ON e.student_id = s.id
         JOIN courses c ON e.course_id = c.id
         WHERE e.id = ?`,
        [id]
      );
      
      if (rows.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Enrollment not found'
        });
      }
      
      res.json({
        success: true,
        data: rows[0],
        message: 'Enrollment retrieved successfully'
      });
    } catch (error) {
      console.error('Error fetching enrollment:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  },

  // Get enrollments by student ID
  getEnrollmentsByStudent: async (req, res) => {
    try {
      const { studentId } = req.params;
      
      // Check if student exists
      const [studentCheck] = await pool.execute(
        'SELECT id FROM students WHERE id = ?',
        [studentId]
      );
      
      if (studentCheck.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Student not found'
        });
      }
      
      const [rows] = await pool.execute(
        `SELECT e.*, c.course_code, c.course_name, c.credits, c.instructor
         FROM enrollments e
         JOIN courses c ON e.course_id = c.id
         WHERE e.student_id = ?
         ORDER BY e.enrollment_date DESC`,
        [studentId]
      );
      
      res.json({
        success: true,
        data: rows,
        message: 'Student enrollments retrieved successfully'
      });
    } catch (error) {
      console.error('Error fetching student enrollments:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  },

  // Get enrollments by course ID
  getEnrollmentsByCourse: async (req, res) => {
    try {
      const { courseId } = req.params;
      
      // Check if course exists
      const [courseCheck] = await pool.execute(
        'SELECT id FROM courses WHERE id = ?',
        [courseId]
      );
      
      if (courseCheck.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Course not found'
        });
      }
      
      const [rows] = await pool.execute(
        `SELECT e.*, s.first_name, s.last_name, s.email
         FROM enrollments e
         JOIN students s ON e.student_id = s.id
         WHERE e.course_id = ?
         ORDER BY s.last_name, s.first_name`,
        [courseId]
      );
      
      res.json({
        success: true,
        data: rows,
        message: 'Course enrollments retrieved successfully'
      });
    } catch (error) {
      console.error('Error fetching course enrollments:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  },

  // Create new enrollment
  createEnrollment: async (req, res) => {
    try {
      const { student_id, course_id, enrollment_date, grade, status } = req.body;
      
      // Check if student exists
      const [studentCheck] = await pool.execute(
        'SELECT id FROM students WHERE id = ?',
        [student_id]
      );
      
      if (studentCheck.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Student not found'
        });
      }
      
      // Check if course exists
      const [courseCheck] = await pool.execute(
        'SELECT id FROM courses WHERE id = ?',
        [course_id]
      );
      
      if (courseCheck.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Course not found'
        });
      }
      
      // Check if enrollment already exists
      const [existingEnrollment] = await pool.execute(
        'SELECT id FROM enrollments WHERE student_id = ? AND course_id = ?',
        [student_id, course_id]
      );
      
      if (existingEnrollment.length > 0) {
        return res.status(409).json({
          success: false,
          error: 'Enrollment already exists',
          details: 'Student is already enrolled in this course'
        });
      }
      
      const [result] = await pool.execute(
        `INSERT INTO enrollments (student_id, course_id, enrollment_date, grade, status) 
         VALUES (?, ?, ?, ?, ?)`,
        [
          student_id,
          course_id,
          enrollment_date || new Date().toISOString().split('T')[0],
          grade || null,
          status || 'active'
        ]
      );
      
      // Get the created enrollment with joined data
      const [newEnrollment] = await pool.execute(
        `SELECT e.*, 
                s.first_name, s.last_name, s.email,
                c.course_code, c.course_name, c.credits, c.instructor
         FROM enrollments e
         JOIN students s ON e.student_id = s.id
         JOIN courses c ON e.course_id = c.id
         WHERE e.id = ?`,
        [result.insertId]
      );
      
      res.status(201).json({
        success: true,
        data: newEnrollment[0],
        message: 'Enrollment created successfully'
      });
    } catch (error) {
      console.error('Error creating enrollment:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  },

  // Update enrollment
  updateEnrollment: async (req, res) => {
    try {
      const { id } = req.params;
      const { enrollment_date, grade, status } = req.body;
      
      // Check if enrollment exists
      const [existingEnrollment] = await pool.execute(
        'SELECT * FROM enrollments WHERE id = ?',
        [id]
      );
      
      if (existingEnrollment.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Enrollment not found'
        });
      }
      
      // Update enrollment (only updatable fields)
      await pool.execute(
        `UPDATE enrollments 
         SET enrollment_date = ?, grade = ?, status = ?
         WHERE id = ?`,
        [
          enrollment_date || existingEnrollment[0].enrollment_date,
          grade || existingEnrollment[0].grade,
          status || existingEnrollment[0].status,
          id
        ]
      );
      
      // Get updated enrollment with joined data
      const [updatedEnrollment] = await pool.execute(
        `SELECT e.*, 
                s.first_name, s.last_name, s.email,
                c.course_code, c.course_name, c.credits, c.instructor
         FROM enrollments e
         JOIN students s ON e.student_id = s.id
         JOIN courses c ON e.course_id = c.id
         WHERE e.id = ?`,
        [id]
      );
      
      res.json({
        success: true,
        data: updatedEnrollment[0],
        message: 'Enrollment updated successfully'
      });
    } catch (error) {
      console.error('Error updating enrollment:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  },

  // Delete enrollment
  deleteEnrollment: async (req, res) => {
    try {
      const { id } = req.params;
      
      // Check if enrollment exists
      const [existingEnrollment] = await pool.execute(
        'SELECT * FROM enrollments WHERE id = ?',
        [id]
      );
      
      if (existingEnrollment.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Enrollment not found'
        });
      }
      
      // Delete enrollment
      await pool.execute('DELETE FROM enrollments WHERE id = ?', [id]);
      
      res.json({
        success: true,
        message: 'Enrollment deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting enrollment:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  }
};

module.exports = enrollmentController;
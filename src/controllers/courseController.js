const { pool } = require('../config/database');

const courseController = {
  // Get all courses
  getAllCourses: async (req, res) => {
    try {
      const [rows] = await pool.execute(
        'SELECT * FROM courses ORDER BY course_code ASC'
      );
      
      res.json({
        success: true,
        data: rows,
        message: 'Courses retrieved successfully'
      });
    } catch (error) {
      console.error('Error fetching courses:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  },

  // Get course by ID
  getCourseById: async (req, res) => {
    try {
      const { id } = req.params;
      
      const [rows] = await pool.execute(
        'SELECT * FROM courses WHERE id = ?',
        [id]
      );
      
      if (rows.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Course not found'
        });
      }
      
      res.json({
        success: true,
        data: rows[0],
        message: 'Course retrieved successfully'
      });
    } catch (error) {
      console.error('Error fetching course:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  },

  // Create new course
  createCourse: async (req, res) => {
    try {
      const { course_code, course_name, description, credits, instructor } = req.body;
      
      const [result] = await pool.execute(
        `INSERT INTO courses (course_code, course_name, description, credits, instructor) 
         VALUES (?, ?, ?, ?, ?)`,
        [course_code, course_name, description || null, credits, instructor || null]
      );
      
      // Get the created course
      const [newCourse] = await pool.execute(
        'SELECT * FROM courses WHERE id = ?',
        [result.insertId]
      );
      
      res.status(201).json({
        success: true,
        data: newCourse[0],
        message: 'Course created successfully'
      });
    } catch (error) {
      console.error('Error creating course:', error);
      
      // Handle duplicate course code error
      if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
          success: false,
          error: 'Course code already exists',
          details: 'A course with this code already exists'
        });
      }
      
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  },

  // Update course
  updateCourse: async (req, res) => {
    try {
      const { id } = req.params;
      const { course_code, course_name, description, credits, instructor } = req.body;
      
      // Check if course exists
      const [existingCourse] = await pool.execute(
        'SELECT * FROM courses WHERE id = ?',
        [id]
      );
      
      if (existingCourse.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Course not found'
        });
      }
      
      // Update course
      await pool.execute(
        `UPDATE courses 
         SET course_code = ?, course_name = ?, description = ?, credits = ?, instructor = ? 
         WHERE id = ?`,
        [course_code, course_name, description || null, credits, instructor || null, id]
      );
      
      // Get updated course
      const [updatedCourse] = await pool.execute(
        'SELECT * FROM courses WHERE id = ?',
        [id]
      );
      
      res.json({
        success: true,
        data: updatedCourse[0],
        message: 'Course updated successfully'
      });
    } catch (error) {
      console.error('Error updating course:', error);
      
      // Handle duplicate course code error
      if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
          success: false,
          error: 'Course code already exists',
          details: 'Another course with this code already exists'
        });
      }
      
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  },

  // Delete course
  deleteCourse: async (req, res) => {
    try {
      const { id } = req.params;
      
      // Check if course exists
      const [existingCourse] = await pool.execute(
        'SELECT * FROM courses WHERE id = ?',
        [id]
      );
      
      if (existingCourse.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Course not found'
        });
      }
      
      // Delete course (enrollments will be deleted automatically due to CASCADE)
      await pool.execute('DELETE FROM courses WHERE id = ?', [id]);
      
      res.json({
        success: true,
        message: 'Course deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting course:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  },

  // Get course with enrolled students
  getCourseWithEnrollments: async (req, res) => {
    try {
      const { id } = req.params;
      
      // Get course details
      const [courseRows] = await pool.execute(
        'SELECT * FROM courses WHERE id = ?',
        [id]
      );
      
      if (courseRows.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Course not found'
        });
      }
      
      // Get course enrollments with student details
      const [enrollmentRows] = await pool.execute(
        `SELECT e.*, s.first_name, s.last_name, s.email
         FROM enrollments e
         JOIN students s ON e.student_id = s.id
         WHERE e.course_id = ?
         ORDER BY s.last_name, s.first_name`,
        [id]
      );
      
      const course = courseRows[0];
      course.enrollments = enrollmentRows;
      
      res.json({
        success: true,
        data: course,
        message: 'Course with enrollments retrieved successfully'
      });
    } catch (error) {
      console.error('Error fetching course with enrollments:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  }
};

module.exports = courseController;
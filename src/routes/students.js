const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { validateStudent, validateId } = require('../middleware/validation');

// Routes for /api/students

// GET /api/students - Get all students
router.get('/', studentController.getAllStudents);

// GET /api/students/:id - Get student by ID
router.get('/:id', validateId, studentController.getStudentById);

// GET /api/students/:id/enrollments - Get student with enrollments
router.get('/:id/enrollments', validateId, studentController.getStudentWithEnrollments);

// POST /api/students - Create new student
router.post('/', validateStudent, studentController.createStudent);

// PUT /api/students/:id - Update student
router.put('/:id', validateId, validateStudent, studentController.updateStudent);

// DELETE /api/students/:id - Delete student
router.delete('/:id', validateId, studentController.deleteStudent);

module.exports = router;
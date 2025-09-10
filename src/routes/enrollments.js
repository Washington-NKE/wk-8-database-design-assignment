const express = require('express');
const router = express.Router();
const enrollmentController = require('../controllers/enrollmentController');
const { validateEnrollment, validateId } = require('../middleware/validation');

// Routes for /api/enrollments

// GET /api/enrollments - Get all enrollments
router.get('/', enrollmentController.getAllEnrollments);

// GET /api/enrollments/:id - Get enrollment by ID
router.get('/:id', validateId, enrollmentController.getEnrollmentById);

// GET /api/enrollments/student/:studentId - Get enrollments by student ID
router.get('/student/:studentId', validateId, enrollmentController.getEnrollmentsByStudent);

// GET /api/enrollments/course/:courseId - Get enrollments by course ID
router.get('/course/:courseId', validateId, enrollmentController.getEnrollmentsByCourse);

// POST /api/enrollments - Create new enrollment
router.post('/', validateEnrollment, enrollmentController.createEnrollment);

// PUT /api/enrollments/:id - Update enrollment
router.put('/:id', validateId, enrollmentController.updateEnrollment);

// DELETE /api/enrollments/:id - Delete enrollment
router.delete('/:id', validateId, enrollmentController.deleteEnrollment);

module.exports = router;
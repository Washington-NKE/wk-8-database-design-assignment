const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const { validateCourse, validateId } = require('../middleware/validation');

// Routes for /api/courses

// GET /api/courses - Get all courses
router.get('/', courseController.getAllCourses);

// GET /api/courses/:id - Get course by ID
router.get('/:id', validateId, courseController.getCourseById);

// GET /api/courses/:id/enrollments - Get course with enrollments
router.get('/:id/enrollments', validateId, courseController.getCourseWithEnrollments);

// POST /api/courses - Create new course
router.post('/', validateCourse, courseController.createCourse);

// PUT /api/courses/:id - Update course
router.put('/:id', validateId, validateCourse, courseController.updateCourse);

// DELETE /api/courses/:id - Delete course
router.delete('/:id', validateId, courseController.deleteCourse);

module.exports = router;
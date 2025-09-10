const { body, param, validationResult } = require('express-validator');

// Middleware to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

// Student validation rules
const validateStudent = [
  body('first_name')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),
  
  body('last_name')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),
  
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('phone')
    .optional()
    .trim()
    .matches(/^[\+]?[1-9][\d]{0,15}$/)
    .withMessage('Please provide a valid phone number'),
  
  body('date_of_birth')
    .optional()
    .isDate()
    .withMessage('Please provide a valid date (YYYY-MM-DD)'),
  
  handleValidationErrors
];

// Course validation rules
const validateCourse = [
  body('course_code')
    .trim()
    .notEmpty()
    .withMessage('Course code is required')
    .isLength({ min: 2, max: 20 })
    .withMessage('Course code must be between 2 and 20 characters')
    .matches(/^[A-Z0-9]+$/)
    .withMessage('Course code must contain only uppercase letters and numbers'),
  
  body('course_name')
    .trim()
    .notEmpty()
    .withMessage('Course name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Course name must be between 2 and 100 characters'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must not exceed 1000 characters'),
  
  body('credits')
    .notEmpty()
    .withMessage('Credits are required')
    .isInt({ min: 1, max: 6 })
    .withMessage('Credits must be between 1 and 6'),
  
  body('instructor')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Instructor name must be between 2 and 100 characters'),
  
  handleValidationErrors
];

// Enrollment validation rules
const validateEnrollment = [
  body('student_id')
    .notEmpty()
    .withMessage('Student ID is required')
    .isInt({ min: 1 })
    .withMessage('Student ID must be a positive integer'),
  
  body('course_id')
    .notEmpty()
    .withMessage('Course ID is required')
    .isInt({ min: 1 })
    .withMessage('Course ID must be a positive integer'),
  
  body('enrollment_date')
    .optional()
    .isDate()
    .withMessage('Please provide a valid enrollment date (YYYY-MM-DD)'),
  
  body('grade')
    .optional()
    .trim()
    .matches(/^[A-F][\+\-]?$/)
    .withMessage('Grade must be A, B, C, D, or F with optional + or -'),
  
  body('status')
    .optional()
    .isIn(['active', 'completed', 'dropped', 'withdrawn'])
    .withMessage('Status must be one of: active, completed, dropped, withdrawn'),
  
  handleValidationErrors
];

// ID parameter validation
const validateId = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID must be a positive integer'),
  
  handleValidationErrors
];

module.exports = {
  validateStudent,
  validateCourse,
  validateEnrollment,
  validateId,
  handleValidationErrors
};
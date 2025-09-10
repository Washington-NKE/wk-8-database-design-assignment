-- Student-Course Management System Database Schema
-- Execute this script in your Hostinger MySQL database

-- Create Students table
CREATE TABLE IF NOT EXISTS students (
    id INT PRIMARY KEY AUTO_INCREMENT,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    date_of_birth DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_email (email),
    INDEX idx_full_name (first_name, last_name)
);

-- Create Courses table
CREATE TABLE IF NOT EXISTS courses (
    id INT PRIMARY KEY AUTO_INCREMENT,
    course_code VARCHAR(20) UNIQUE NOT NULL,
    course_name VARCHAR(100) NOT NULL,
    description TEXT,
    credits INT NOT NULL DEFAULT 3,
    instructor VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_course_code (course_code),
    INDEX idx_course_name (course_name),
    INDEX idx_instructor (instructor)
);

-- Create Enrollments table (Junction table for many-to-many relationship)
CREATE TABLE IF NOT EXISTS enrollments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    course_id INT NOT NULL,
    enrollment_date DATE NOT NULL DEFAULT (CURRENT_DATE),
    grade VARCHAR(5) DEFAULT NULL,
    status ENUM('active', 'completed', 'dropped', 'withdrawn') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    UNIQUE KEY unique_enrollment (student_id, course_id),
    INDEX idx_student_id (student_id),
    INDEX idx_course_id (course_id),
    INDEX idx_status (status)
);

-- Insert sample data for testing

-- Sample Students
INSERT IGNORE INTO students (first_name, last_name, email, phone, date_of_birth) VALUES
('John', 'Doe', 'john.doe@example.com', '+1234567890', '2000-01-15'),
('Jane', 'Smith', 'jane.smith@example.com', '+1234567891', '1999-05-20'),
('Michael', 'Johnson', 'michael.johnson@example.com', '+1234567892', '2001-03-10'),
('Emily', 'Brown', 'emily.brown@example.com', '+1234567893', '2000-07-25'),
('David', 'Wilson', 'david.wilson@example.com', '+1234567894', '1998-12-05');

-- Sample Courses
INSERT IGNORE INTO courses (course_code, course_name, description, credits, instructor) VALUES
('CS101', 'Introduction to Computer Science', 'Basic concepts of computer science and programming', 3, 'Dr. Smith'),
('MATH201', 'Calculus I', 'Differential and integral calculus', 4, 'Prof. Johnson'),
('ENG102', 'English Composition', 'Academic writing and composition skills', 3, 'Dr. Davis'),
('PHYS101', 'General Physics I', 'Mechanics, waves, and thermodynamics', 4, 'Prof. Anderson'),
('HIST105', 'World History', 'Survey of world history from ancient to modern times', 3, 'Dr. Thompson');

-- Sample Enrollments
INSERT IGNORE INTO enrollments (student_id, course_id, enrollment_date, status) VALUES
(1, 1, '2024-01-15', 'active'),
(1, 2, '2024-01-15', 'active'),
(2, 1, '2024-01-16', 'active'),
(2, 3, '2024-01-16', 'active'),
(3, 2, '2024-01-17', 'active'),
(3, 4, '2024-01-17', 'active'),
(4, 1, '2024-01-18', 'active'),
(4, 5, '2024-01-18', 'active'),
(5, 3, '2024-01-19', 'active'),
(5, 4, '2024-01-19', 'active');
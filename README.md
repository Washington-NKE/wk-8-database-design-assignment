# SkillsArena Student-Course Management System

A complete CRUD application built with Node.js, Express.js, and MySQL for managing students and courses with enrollment functionality.

## 📋 Features

- **Student Management**: Create, read, update, and delete student records
- **Course Management**: Full CRUD operations for courses
- **Enrollment System**: Manage student-course relationships
- **RESTful API**: Clean and documented API endpoints
- **Data Validation**: Input validation and error handling
- **MySQL Database**: Relational database with proper foreign key constraints

## 🛠 Technologies Used

- **Backend**: Node.js, Express.js
- **Database**: MySQL (Hostinger)
- **ORM/Query Builder**: mysql2 package
- **Validation**: express-validator
- **Environment Variables**: dotenv
- **Development**: nodemon

## 📁 Project Structure

```
wk-8-database-design-assignment/
├── src/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── studentController.js
│   │   ├── courseController.js
│   │   └── enrollmentController.js
│   ├── models/
│   │   └── database.sql
│   ├── routes/
│   │   ├── students.js
│   │   ├── courses.js
│   │   └── enrollments.js
│   ├── middleware/
│   │   └── validation.js
│   └── app.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (version 14 or higher)
- MySQL database (Hostinger account)
- Git

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/Washington-NKE/wk-8-database-design-assignment.git
cd student-course-crud
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
```

Edit `.env` file with your Hostinger MySQL credentials:
```env
# Database Configuration
DB_HOST=your-hostinger-mysql-host
DB_USER=your-mysql-username
DB_PASSWORD=your-mysql-password
DB_NAME=your-database-name
DB_PORT=3306

# Server Configuration
PORT=3000
NODE_ENV=development
```

4. **Set up the database**

Execute the SQL script in `src/models/database.sql` in your Hostinger MySQL database to create the required tables.

5. **Run the application**

For development:
```bash
npm run dev
```

For production:
```bash
npm start
```

The server will start on `http://localhost:3000`

## 📊 Database Schema

### Students Table
```sql
CREATE TABLE students (
    id INT PRIMARY KEY AUTO_INCREMENT,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    date_of_birth DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Courses Table
```sql
CREATE TABLE courses (
    id INT PRIMARY KEY AUTO_INCREMENT,
    course_code VARCHAR(20) UNIQUE NOT NULL,
    course_name VARCHAR(100) NOT NULL,
    description TEXT,
    credits INT NOT NULL DEFAULT 3,
    instructor VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Enrollments Table (Junction Table)
```sql
CREATE TABLE enrollments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    course_id INT NOT NULL,
    enrollment_date DATE NOT NULL DEFAULT (CURRENT_DATE),
    grade VARCHAR(5),
    status ENUM('active', 'completed', 'dropped') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    UNIQUE KEY unique_enrollment (student_id, course_id)
);
```

## 🔗 API Endpoints

### Students API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/students` | Get all students |
| GET | `/api/students/:id` | Get student by ID |
| POST | `/api/students` | Create new student |
| PUT | `/api/students/:id` | Update student |
| DELETE | `/api/students/:id` | Delete student |

### Courses API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/courses` | Get all courses |
| GET | `/api/courses/:id` | Get course by ID |
| POST | `/api/courses` | Create new course |
| PUT | `/api/courses/:id` | Update course |
| DELETE | `/api/courses/:id` | Delete course |

### Enrollments API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/enrollments` | Get all enrollments |
| GET | `/api/enrollments/student/:studentId` | Get student's enrollments |
| GET | `/api/enrollments/course/:courseId` | Get course enrollments |
| POST | `/api/enrollments` | Enroll student in course |
| PUT | `/api/enrollments/:id` | Update enrollment |
| DELETE | `/api/enrollments/:id` | Remove enrollment |

## 📝 API Usage Examples

### Create a Student
```bash
curl -X POST http://localhost:3000/api/students \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "John",
    "last_name": "Doe",
    "email": "john.doe@example.com",
    "phone": "+1234567890",
    "date_of_birth": "2000-01-15"
  }'
```

### Create a Course
```bash
curl -X POST http://localhost:3000/api/courses \
  -H "Content-Type: application/json" \
  -d '{
    "course_code": "CS101",
    "course_name": "Introduction to Computer Science",
    "description": "Basic concepts of computer science",
    "credits": 3,
    "instructor": "Dr. Smith"
  }'
```

### Enroll Student in Course
```bash
curl -X POST http://localhost:3000/api/enrollments \
  -H "Content-Type: application/json" \
  -d '{
    "student_id": 1,
    "course_id": 1,
    "enrollment_date": "2024-01-15"
  }'
```

### Get All Students
```bash
curl http://localhost:3000/api/students
```

## 🧪 Testing the API

You can test the API using:

1. **curl commands** (examples provided above)
2. **Postman** - Import the endpoints and test manually
3. **Thunder Client** (VS Code extension)
4. **Insomnia** or any other API testing tool

## 🔍 Response Format

All API responses follow this format:

**Success Response:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully"
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Error message",
  "details": "Additional error details"
}
```

## ⚙️ Configuration

### Environment Variables

- `DB_HOST`: Your Hostinger MySQL host
- `DB_USER`: MySQL username
- `DB_PASSWORD`: MySQL password  
- `DB_NAME`: Database name
- `DB_PORT`: MySQL port (usually 3306)
- `PORT`: Application port (default: 3000)
- `NODE_ENV`: Environment (development/production)

### Development Scripts

```json
{
  "scripts": {
    "start": "node src/app.js",
    "dev": "nodemon src/app.js",
    "test": "echo \"No tests specified\" && exit 0"
  }
}
```

## 🚨 Error Handling

The application includes comprehensive error handling for:

- Database connection errors
- Validation errors
- Duplicate entries
- Foreign key constraint violations
- Not found errors
- Server errors

## 🔐 Security Considerations

- Input validation using express-validator
- SQL injection prevention through parameterized queries
- Environment variables for sensitive data
- CORS configuration
- Error message sanitization

## 📈 Future Enhancements

- [ ] Add authentication and authorization
- [ ] Implement pagination for large datasets
- [ ] Add search and filtering capabilities
- [ ] Include unit and integration tests
- [ ] Add API documentation with Swagger
- [ ] Implement caching for better performance
- [ ] Add logging with Winston

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

If you have any questions or issues, please:

1. Check the existing issues on GitHub
2. Create a new issue with detailed information
3. Contact the maintainers

## 🙏 Acknowledgments

- Express.js team for the excellent framework
- MySQL community for the reliable database
- Hostinger for database hosting
- Node.js community for the ecosystem

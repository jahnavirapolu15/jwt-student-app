// server.js
const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
require("dotenv").config();
 
const app = express();
 
app.use(cors({
    origin: "https://jwtstudentappfrontend.vercel.app"
}));
app.use(express.json());

// origin: "https://jwt-student-app-five.vercel.app"
// origin: "http://localhost:5173"
 
// Demo user store. In a real application, use a database.
let users = [];
let students = [
    { id: 1, name: "Ravi", course: "Java Full Stack" },
    { id: 2, name: "Kiran", course: "ReactJS" },
    { id: 3, name: "Suresh", course: "Angular" }
];
 
async function initializeUser() {
    const hashedPassword = await bcrypt.hash("admin123", 10);
    users.push({
        id: 1,
        username: "admin",
        password: hashedPassword
    });
}
 
app.post("/api/students", verifyToken, (req, res) => {
    const { name, course } = req.body;

    if (!name || !course) {
        return res.status(400).json({
            message: "Name and course are required"
        });
    }

    // Check for duplicate students
    const existingStudent = students.find(
        s =>
            s.name.trim().toLowerCase() === name.trim().toLowerCase() &&
            s.course.trim().toLowerCase() === course.trim().toLowerCase()
    );

    if (existingStudent) {
        return res.status(409).json({
            message: "Student with the same name and course already exists!"
        });
    }

    const newStudent = {
        id: Date.now(),
        name,
        course
    };

    students.push(newStudent);

    res.status(201).json({
        message: "Student added successfully",
        student: newStudent
    });
});
 
// JWT authentication middleware
function verifyToken(req, res, next) {
    const authHeader = req.headers.authorization;
 
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Access denied. Token missing."
        });
    }
 
    const token = authHeader.split(" ")[1];
 
    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );
 
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(403).json({
            message: "Invalid or expired token"
        });
    }
}
 
// GET /api/students - protected endpoint
app.get("/api/students", verifyToken, (req, res) => {
    res.json({
        message: "Students retrieved successfully",
        user: req.user.username,
        students: students
    });
});
 
// POST /api/students - protected endpoint
app.post("/api/students", verifyToken, (req, res) => {
    const { name, course } = req.body;
 
    if (!name || !course) {
        return res.status(400).json({
            message: "Name and course are required"
        });
    }
 
    const newStudent = {
        id: Date.now(),
        name,
        course
    };
 
    students.push(newStudent);
 
    res.status(201).json({
        message: "Student added successfully",
        student: newStudent
    });
});
// PUT /api/students/:id - Update student
app.put("/api/students/:id", verifyToken, (req, res) => {
    const id = Number(req.params.id);
    const { name, course } = req.body;

    if (!name || !course) {
        return res.status(400).json({
            message: "Name and course are required"
        });
    }

    const student = students.find(s => s.id === id);

    if (!student) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    const duplicate = students.find(
        s =>
            s.id !== id &&
            s.name.trim().toLowerCase() === name.trim().toLowerCase() &&
            s.course.trim().toLowerCase() === course.trim().toLowerCase()
    );

    if (duplicate) {
        return res.status(409).json({
            message: "Student with the same name and course already exists!"
        });
    }

    student.name = name;
    student.course = course;

    res.json({
        message: "Student updated successfully",
        student
    });
});
 
// DELETE /api/students/:id - protected endpoint
app.delete("/api/students/:id", verifyToken, (req, res) => {
    const id = Number(req.params.id);
    const initialLength = students.length;
 
    students = students.filter(s => s.id !== id);
 
    if (students.length === initialLength) {
        return res.status(404).json({
            message: "Student not found"
        });
    }
 
    res.json({
        message: "Student deleted successfully"
    });
});
 
const PORT = process.env.PORT || 5000;
 
initializeUser().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});

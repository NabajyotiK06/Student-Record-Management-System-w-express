const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());

const filePath = path.join(__dirname, "data", "students.json");

// Read students from file
function readStudents() {
    const data = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(data);
}

// Write students to file
function writeStudents(students) {
    fs.writeFileSync(filePath, JSON.stringify(students, null, 2));
}




app.post("/students", (req, res) => {
    const students = readStudents();

    const { id, name, email, course } = req.body;

    if (!id || !name || !email || !course) {
        return res.status(400).json({ message: "All fields are required" });
    }

    // Checking if ID already exists
    const exists = students.find(s => s.id === id);
    if (exists) {
        return res.status(400).json({ message: "Student with this ID already exists" });
    }

    const newStudent = { id, name, email, course };
    students.push(newStudent);

    writeStudents(students);

    res.status(201).json({
        message: "Student added successfully",
        student: newStudent
    });
});




app.get("/students", (req, res) => {
    const students = readStudents();
    res.json(students);
});




app.get("/students/:id", (req, res) => {
    const students = readStudents();
    const student = students.find(s => s.id === req.params.id);

    if (!student) {
        return res.status(404).json({ message: "Student not found" });
    }

    res.json(student);
});




app.put("/students/:id", (req, res) => {
    const students = readStudents();
    const index = students.findIndex(s => s.id === req.params.id);

    if (index === -1) {
        return res.status(404).json({ message: "Student not found" });
    }

    const { name, email, course } = req.body;

    // Update only provided fields
    if (name) students[index].name = name;
    if (email) students[index].email = email;
    if (course) students[index].course = course;

    writeStudents(students);

    res.json({
        message: "Student updated successfully",
        student: students[index]
    });
});




app.delete("/students/:id", (req, res) => {
    const students = readStudents();
    const filteredStudents = students.filter(s => s.id !== req.params.id);

    if (students.length === filteredStudents.length) {
        return res.status(404).json({ message: "Student not found" });
    }

    writeStudents(filteredStudents);

    res.json({ message: "Student deleted successfully" });
});




const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running...`);
});

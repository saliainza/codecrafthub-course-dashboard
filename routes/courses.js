const express = require("express");
const fs = require("fs");
const path = require("path");
const router = express.Router();

const DATA_FILE = path.join(__dirname, "..", "data", "courses.json");

const normalizeCourse = (course) => ({
    id: course.id,
    name: course.name || course.courseName || "",
    description: course.description || "",
    target_date: course.target_date || course.targetCompletionDate || "",
    status: course.status || course.status || "Not Started",
    created_at: course.created_at || course.createdAt || new Date().toISOString()
});

// Helper: lire les données
const getCourses = () => {
    try {
        const data = fs.readFileSync(DATA_FILE, "utf8");
        const courses = JSON.parse(data || "[]");
        return Array.isArray(courses) ? courses.map(normalizeCourse) : [];
    } catch (err) {
        if (err.code === 'ENOENT') return [];
        throw err;
    }
};

// Helper: sauvegarder
const saveCourses = (data) => {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
};

// GET ALL
router.get("/", (req, res) => {
    const courses = getCourses();
    res.json(courses);
});

// GET ONE
router.get("/:id", (req, res) => {
    const courses = getCourses();
    const course = courses.find(c => String(c.id) === String(req.params.id));

    if (!course) {
        return res.status(404).json({ error: "Course not found" });
    }

    res.json(course);
});

// CREATE
router.post("/", (req, res) => {
    const courses = getCourses();

    const { name, description, target_date, status } = req.body;

    if (!name) {
        return res.status(400).json({ error: "name is required" });
    }

    const now = new Date().toISOString();
    const newCourse = normalizeCourse({
        id: Date.now(),
        name,
        description,
        target_date,
        status: status || "Not Started",
        created_at: now
    });

    courses.push(newCourse);
    saveCourses(courses);

    res.status(201).json(newCourse);
});

// UPDATE
router.put("/:id", (req, res) => {
    const courses = getCourses();

    const index = courses.findIndex(c => String(c.id) === String(req.params.id));

    if (index === -1) {
        return res.status(404).json({ error: "Course not found" });
    }

    const updated = normalizeCourse({
        ...courses[index],
        ...req.body,
        id: courses[index].id,
        created_at: courses[index].created_at
    });

    courses[index] = updated;
    saveCourses(courses);

    res.json(updated);
});

// DELETE
router.delete("/:id", (req, res) => {
    const courses = getCourses();

    const filtered = courses.filter(c => String(c.id) !== String(req.params.id));

    if (filtered.length === courses.length) {
        return res.status(404).json({ error: "Course not found" });
    }

    saveCourses(filtered);

    res.json({ message: "Course deleted successfully" });
});

module.exports = router;
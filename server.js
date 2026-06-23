console.log('server.js: starting');

process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err);
});
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason);
});

const express = require("express");
const cors = require("cors");
const path = require("path");

console.log('server.js: required express and cors');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Request logger for debugging
app.use((req, res, next) => {
  console.log('>> REQ', req.method, req.originalUrl);
  next();
});

app.get("/status", (req, res) => {
  res.json({ message: "CodeCraftHub API Running" });
});

const PORT = 3000;
const courseRoutes = require("./routes/courses");

app.use("/api/courses", courseRoutes);

console.log('server.js: end of file');

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  try {
    console.log('mounted /api/courses, routes count =',
      Array.isArray(courseRoutes.stack) ? courseRoutes.stack.length : 'unknown');
  } catch (e) {
    console.log('could not inspect courseRoutes stack');
  }
});
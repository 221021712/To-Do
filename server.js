import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

// Needed to get __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Serve frontend
app.use(express.static(path.join(__dirname, "public")));

let tasks = [];
let deletedTasks = [];

// --- API routes ---

// Get all active tasks
app.get("/tasks", (req, res) => res.json(tasks));

// Create Task (default status = todo)
app.post("/tasks", (req, res) => {
  const { title } = req.body;
  const newTask = { 
    id: Date.now(), 
    title, 
    status: "todo", // 👈 new field
    createdAt: new Date()
  };
  tasks.push(newTask);
  res.json(newTask);
});

// Update Task Status (todo → inprogress → completed, etc.)
app.put("/tasks/:id", (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // expects "todo", "inprogress", or "completed"
  
  tasks = tasks.map(task =>
    task.id == id ? { ...task, status } : task
  );
  res.json({ success: true });
});

// Delete Task → moves to deletedTasks
app.delete("/tasks/:id", (req, res) => {
  const { id } = req.params;
  const task = tasks.find(t => t.id == id);
  tasks = tasks.filter(t => t.id != id);
  if (task) deletedTasks.push(task);
  res.json({ success: true });
});

// Get all deleted tasks
app.get("/deleted", (req, res) => res.json(deletedTasks));

// Restore a specific deleted task
app.post("/tasks/restore", (req, res) => {
  const { id } = req.body;
  const index = deletedTasks.findIndex(t => t.id == id);
  if (index !== -1) {
    const [task] = deletedTasks.splice(index, 1);
    tasks.push(task);
    return res.json(task);
  }
  res.json({});
});

// Fallback: serve index.html for unknown routes
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () =>
  console.log(`✅ Server running at http://localhost:${PORT}`)
);

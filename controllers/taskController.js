import db from "../config/db.js";

// CREATE TASK (Admin)
export const createTask = (req, res) => {
  const { title, project_id, user_id, due_date, priority } = req.body;

  // Validation
  if (!title || title.trim() === "") {
    return res.status(400).json({ message: "Task title is required" });
  }
  if (!project_id) {
    return res.status(400).json({ message: "Project ID is required" });
  }
  if (!user_id) {
    return res.status(400).json({ message: "User ID is required" });
  }

  db.query(
    "INSERT INTO tasks (title, project_id, user_id, status, due_date, priority) VALUES (?,?,?,?,?,?)",
    [
      title.trim(),
      project_id,
      user_id,
      "pending",
      due_date || null,
      priority || "medium",
    ],
    (err, result) => {
      if (err) {
        console.error("Database Error while creating task:", err); // ← یہ لائن شامل کریں
        return res.status(500).json({
          message: "Database error",
          error: err.message,
        });
      }
      createNotification(
        user_id,
        `You have been assigned a new task: "${title}" in project ID ${project_id}`
      );
      res.json({
        id: result.insertId,
        title: title.trim(),
        project_id,
        user_id,
        status: "pending",
        due_date: due_date || null,
        priority: priority || "medium",
      });
    }
  );
};

// GET MY TASKS (Admin = all, Member = own)
export const getTasks = (req, res) => {
  const query =
    req.user.role === "admin"
      ? "SELECT * FROM tasks"
      : "SELECT * FROM tasks WHERE user_id=?";

  const params = req.user.role === "admin" ? [] : [req.user.id];

  db.query(query, params, (err, data) => {
    if (err) return res.status(500).json(err);
    res.json(data);
  });
};

// UPDATE TASK (Admin)
export const updateTask = (req, res) => {
  const { title, project_id, user_id, due_date, priority } = req.body;

  db.query(
    "UPDATE tasks SET title=?, project_id=?, user_id=?, due_date=?, priority=? WHERE id=?",
    [
      title,
      project_id,
      user_id,
      due_date || null,
      priority || "medium",
      req.params.id,
    ],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Task updated" });
    }
  );
};

// GET /api/tasks/member
export const getMemberTasks = (req, res) => {
  const userId = req.user.id;
  db.query("SELECT * FROM tasks WHERE user_id=?", [userId], (err, data) => {
    if (err) return res.status(500).json(err);
    res.json(data);
  });
};

// UPDATE STATUS (Member)
export const updateTaskStatus = (req, res) => {
  const { status } = req.body;

  db.query(
    "UPDATE tasks SET status=? WHERE id=? AND user_id=?",
    [status, req.params.id, req.user.id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Status updated" });
    }
  );
};

// DELETE TASK (Admin)
export const deleteTask = (req, res) => {
  db.query("DELETE FROM tasks WHERE id=?", [req.params.id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Task deleted" });
  });
};

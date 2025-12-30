import db from "../config/db.js";

// Create
export const createProject = (req, res) => {
  const { title, description } = req.body;
  db.query(
    "INSERT INTO projects (title, description, admin_id) VALUES (?, ?, ?)",
    [title, description, req.user.id],
    (err, result) => {
      if (err) return res.status(500).json({ message: err.message });
      // Return the created project
      db.query("SELECT * FROM projects WHERE id = ?", [result.insertId], (err2, data) => {
        if (err2) return res.status(500).json({ message: err2.message });
        res.json(data[0]);
      });
    }
  );
};

// Read
export const getProjects = (req, res) => {
  db.query("SELECT * FROM projects", (err, data) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json(data);
  });
};

// Get assigned projects for a member
export const getMemberProjects = (req, res) => {
  const userId = req.user.id;

  db.query(
    `SELECT DISTINCT p.*
     FROM projects p
     LEFT JOIN tasks t ON p.id = t.project_id
     WHERE p.admin_id = ? OR t.user_id = ?`,
    [userId, userId],
    (err, data) => {
      if (err) return res.status(500).json({ message: err.message });
      res.json(data);
    }
  );
};


// Update
export const updateProject = (req, res) => {
  const { id } = req.params;
  const { title, description } = req.body;

  db.query(
    "UPDATE projects SET title = ?, description = ? WHERE id = ?",
    [title, description, id],
    (err, result) => {
      if (err) return res.status(500).json({ message: err.message });
      if (result.affectedRows === 0) return res.status(404).json({ message: "Project not found" });

      // Return updated project
      db.query("SELECT * FROM projects WHERE id = ?", [id], (err2, data) => {
        if (err2) return res.status(500).json({ message: err2.message });
        res.json(data[0]);
      });
    }
  );
};

// Delete
export const deleteProject = (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM projects WHERE id = ?", [id], (err, result) => {
    if (err) return res.status(500).json({ message: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ message: "Project not found" });

    res.json({ message: "Project deleted successfully" });
  });
};

import db from "../config/db.js";

// Add comment
export const addComment = (req, res) => {
  const { task_id, project_id, message } = req.body;
  const user_id = req.user.id;

  if (!message?.trim()) {
    return res.status(400).json({ message: "Message is required" });
  }

  db.query(
    "INSERT INTO comments (task_id, project_id, user_id, message) VALUES (?, ?, ?, ?)",
    [task_id || null, project_id || null, user_id, message.trim()],
    (err, result) => {
      if (err) {
        console.error("DB error:", err);
        return res.status(500).json({ message: "Database error" });
      }

      // نیا comment return کریں
      db.query(
        "SELECT c.*, u.name as user_name FROM comments c JOIN users u ON c.user_id = u.id WHERE c.id = ?",
        [result.insertId],
        (err, rows) => {
          if (err || rows.length === 0) return res.status(500).json({ message: "Error fetching comment" });
          res.json(rows[0]);
        }
      );
    }
  );
};
// Get comments for task or project
export const getComments = (req, res) => {
  const { task_id, project_id } = req.query;

  // کم از کم ایک parameter ہونا چاہیے
  if (!task_id && !project_id) {
    return res.status(400).json({ message: "task_id or project_id required" });
  }

  let query = `
    SELECT c.*, u.name as user_name 
    FROM comments c 
    JOIN users u ON c.user_id = u.id 
    WHERE 1=1
  `;
  const params = [];

  if (task_id) {
    query += " AND c.task_id = ?";
    params.push(task_id);
  }

  if (project_id) {
    query += " AND c.project_id = ?";
    params.push(project_id);
  }

  query += " ORDER BY c.created_at ASC";

  db.query(query, params, (err, results) => {
    if (err) {
      console.error("DB error in getComments:", err);
      return res.status(500).json({ message: "Database error" });
    }
    res.json(results);
  });
};
// Update comment
export const updateComment = (req, res) => {
  const { message } = req.body;
  const commentId = req.params.id;
  const userId = req.user.id;

  if (!message?.trim()) {
    return res.status(400).json({ message: "Message is required" });
  }

  // Optional: check if user owns the comment or is admin
  db.query("SELECT user_id FROM comments WHERE id = ?", [commentId], (err, results) => {
    if (err || results.length === 0) return res.status(404).json({ message: "Comment not found" });

    const comment = results[0];
    if (comment.user_id !== userId && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to edit this comment" });
    }

    db.query(
      "UPDATE comments SET message = ? WHERE id = ?",
      [message.trim(), commentId],
      (err) => {
        if (err) return res.status(500).json({ message: "Database error" });

        // Updated comment return کریں
        db.query(
          "SELECT c.*, u.name as user_name FROM comments c JOIN users u ON c.user_id = u.id WHERE c.id = ?",
          [commentId],
          (err, rows) => {
            if (err || rows.length === 0) return res.status(500).json({ message: "Error fetching updated comment" });
            res.json(rows[0]);
          }
        );
      }
    );
  });
};

// Delete comment
export const deleteComment = (req, res) => {
  const commentId = req.params.id;
  const userId = req.user.id;

  db.query("SELECT user_id FROM comments WHERE id = ?", [commentId], (err, results) => {
    if (err || results.length === 0) return res.status(404).json({ message: "Comment not found" });

    const comment = results[0];
    if (comment.user_id !== userId && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to delete this comment" });
    }

    db.query("DELETE FROM comments WHERE id = ?", [commentId], (err) => {
      if (err) return res.status(500).json({ message: "Database error" });
      res.json({ message: "Comment deleted" });
    });
  });
};
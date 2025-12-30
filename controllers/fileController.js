import multer from "multer";
import path from "path";
import db from "../config/db.js";

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// Upload file and save in DB
export const uploadFile = (req, res) => {
  upload.single("file")(req, res, async (err) => {
    if (err) return res.status(500).json({ message: "Upload error" });

    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const { task_id, project_id } = req.body;
    const user_id = req.user.id;
    const filename = req.file.filename;
    const original_name = req.file.originalname;
    const mimetype = req.file.mimetype;

    db.query(
      "INSERT INTO attachments (task_id, project_id, user_id, filename, original_name, mimetype) VALUES (?, ?, ?, ?, ?, ?)",
      [task_id || null, project_id || null, user_id, filename, original_name, mimetype],
      (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({
          id: result.insertId,
          filename,
          original_name,
          mimetype,
          task_id,
          project_id,
        });
      }
    );
  });
};

// Get attachments
export const getAttachments = (req, res) => {
  const { task_id, project_id } = req.query;

  db.query(
    "SELECT a.*, u.name as user_name FROM attachments a JOIN users u ON a.user_id = u.id WHERE task_id = ? OR project_id = ?",
    [task_id || null, project_id || null],
    (err, results) => {
      if (err) return res.status(500).json(err);
      res.json(results);
    }
  );
};

// Delete attachment
export const deleteAttachment = (req, res) => {
  const id = req.params.id;

  db.query("DELETE FROM attachments WHERE id = ?", [id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Attachment deleted" });
  });
};
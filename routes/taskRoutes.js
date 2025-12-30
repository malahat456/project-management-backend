import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  createTask,
  getTasks,
  updateTask,
  updateTaskStatus,
  deleteTask,
  getMemberTasks,
} from "../controllers/taskController.js";

const router = express.Router();

router.get("/", protect, getTasks);
router.post("/", protect, createTask);
router.put("/:id", protect, updateTask);
router.put("/status/:id", protect, updateTaskStatus);
router.delete("/:id", protect, deleteTask);
router.get("/member-tasks", protect, getMemberTasks);


export default router;

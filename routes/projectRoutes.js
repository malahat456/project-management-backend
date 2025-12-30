import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { createProject, getProjects, updateProject, deleteProject, getMemberProjects } from "../controllers/projectController.js";

const router = express.Router();

router.post("/", protect, createProject);
router.get("/", protect, getProjects);
router.put("/:id", protect, updateProject);      // <-- add update route
router.delete("/:id", protect, deleteProject);   // <-- add delete route
router.get("/member-projects", protect, getMemberProjects);


export default router;

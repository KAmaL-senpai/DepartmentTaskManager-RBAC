import express from "express";
import { Router } from "express";
import { tasks, users, getNextTaskId } from "../data/Seed.js";
import authenticate from "../middlewares/auth.js";
import {
  canViewTask,
  canCreateTask,
  canUpdateTaskStatus,
  canDeleteTask,
  canAssignTask,
  isDeptHead,
} from "../middlewares/rbac.js";

const router = Router();

// All task routes require authentication
router.use(authenticate);

//Get tasks

// Returns only tasks the logged-in user is authorized to see
router.get("/", (req, res) => {
  const visibleTasks = tasks.filter((task) => canViewTask(req.user, task));

  // Enrich tasks with assignee name for convenience
  const enriched = visibleTasks.map((task) => {
    const assignee = users.find((u) => u.id === task.assignedTo);
    return { ...task, assigneeName: assignee ? assignee.name : "Unassigned" };
  });

  res.json(enriched);
});

//Post tasks

// Only Dept Head (for their dept) or Org Admin can create tasks
router.post("/", (req, res) => {
  if (!canCreateTask(req.user)) {
    return res.status(403).json({
      error: "Forbidden: Only Dept Heads and Org Admins can create tasks",
    });
  }

  const { title, assignedTo } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ error: "Bad Request: title is required" });
  }

  // Dept Head can only create tasks in their own department
  const department = isDeptHead(req.user)
    ? req.user.department
    : req.body.department;

  if (!department) {
    return res
      .status(400)
      .json({ error: "Bad Request: department is required" });
  }

  // If assigning, validate the assignee is in the same department
  if (assignedTo) {
    const assignee = users.find((u) => u.id === assignedTo);
    if (!assignee) {
      return res.status(400).json({ error: "Bad Request: assignee not found" });
    }
    if (assignee.department !== department) {
      return res.status(400).json({
        error: "Bad Request: assignee must belong to the same department",
      });
    }

    // Dept Head can only assign within their own department
    if (isDeptHead(req.user) && !canAssignTask(req.user)) {
      return res.status(403).json({
        error: "Forbidden: You cannot assign tasks outside your department",
      });
    }
  }

  const newTask = {
    id: getNextTaskId(),
    title: title.trim(),
    department,
    assignedTo: assignedTo || null,
    status: "todo",
  };

  tasks.push(newTask);
  res.status(201).json(newTask);
});

//Patch /tasks/:id/status

// Assigned member or higher access can update status
router.patch("/:id/status", (req, res) => {
  const taskId = parseInt(req.params.id);
  const task = tasks.find((t) => t.id === taskId);

  if (!task) {
    return res.status(404).json({ error: "Not Found: Task does not exist" });
  }

  if (!canUpdateTaskStatus(req.user, task)) {
    return res.status(403).json({
      error: "Forbidden: You cannot update the status of this task",
    });
  }

  const { status } = req.body;
  const validStatuses = ["todo", "in_progress", "completed"];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      error: `Bad Request: status must be one of ${validStatuses.join(", ")}`,
    });
  }

  task.status = status;
  res.json(task);
});

// PATCH /tasks/:id/assign
router.patch("/:id/assign", (req, res) => {
  const task = tasks.find((t) => t.id === parseInt(req.params.id));
  if (!task) return res.status(404).json({ error: "Task not found" });

  const user = req.user;
  if (user.role === "member")
    return res.status(403).json({ error: "Forbidden" });
  if (user.role === "dept_head" && task.department !== user.department)
    return res.status(403).json({ error: "Forbidden" });

  const { assignedTo } = req.body;
  task.assignedTo = assignedTo || null;

  const assignee = assignedTo ? users.find((u) => u.id === assignedTo) : null;
  task.assigneeName = assignee ? assignee.name : "Unassigned";

  res.json(task);
});

//Delete  /tasks/:id

// Only Org Admin can delete tasks
router.delete("/:id", (req, res) => {
  if (!canDeleteTask(req.user)) {
    return res.status(403).json({
      error: "Forbidden: Only Org Admins can delete tasks",
    });
  }

  const taskId = parseInt(req.params.id);
  const taskIndex = tasks.findIndex((t) => t.id === taskId);

  if (taskIndex === -1) {
    return res.status(404).json({ error: "Not Found: Task does not exist" });
  }

  tasks.splice(taskIndex, 1);
  res.json({ message: "Task deleted successfully" });
});

export default router;

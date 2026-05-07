import express from "express";
import { Router } from "express";
import { users } from "../data/Seed.js";
import authenticate from "../middlewares/auth.js";
import { canViewUsers , canManageUsers, ROLES} from "../middlewares/rbac.js";

const router = Router();

router.use(authenticate);


//Get /users

// Dept Head and Org Admin can view all users
router.get("/", (req, res) => {
  if (!canViewUsers(req.user)) {
    return res.status(403).json({
      error: "Forbidden: You do not have permission to view users",
    });
  }
  res.json(users);
});


//Patch /users/:id/role

// Only Org Admin can change roles
router.patch("/:id/role", (req, res) => {
  if (!canManageUsers(req.user)) {
    return res.status(403).json({
      error: "Forbidden: Only Org Admins can change user roles",
    });
  }
 
  const userId = parseInt(req.params.id);
  const user = users.find((u) => u.id === userId);
 
  if (!user) {
    return res.status(404).json({ error: "Not Found: User does not exist" });
  }
 
  const { role } = req.body;
  const validRoles = Object.values(ROLES);
 
  if (!validRoles.includes(role)) {
    return res.status(400).json({
      error: `Bad Request: role must be one of ${validRoles.join(", ")}`,
    });
  }
 
  user.role = role;
  res.json(user);
});


//Patch /users/:id/department

// Only Org Admin can change departments
router.patch("/:id/department", (req, res) => {
  if (!canManageUsers(req.user)) {
    return res.status(403).json({
      error: "Forbidden: Only Org Admins can change user departments",
    });
  }
 
  const userId = parseInt(req.params.id);
  const user = users.find((u) => u.id === userId);
 
  if (!user) {
    return res.status(404).json({ error: "Not Found: User does not exist" });
  }
 
  const { department } = req.body;
 
  if (!department || !department.trim()) {
    return res.status(400).json({ error: "Bad Request: department is required" });
  }
 
  user.department = department.trim().toLowerCase();
  res.json(user);
});

export default router;
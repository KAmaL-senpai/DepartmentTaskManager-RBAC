//Roles constants
const ROLES = {
  ORG_ADMIN: "org_admin",
  DEPT_HEAD: "dept_head",
  MEMBER: "member",
};

//Role Checks

const isOrgAdmin = (user) => user.role === ROLES.ORG_ADMIN;
const isDeptHead = (user) => user.role === ROLES.DEPT_HEAD;
const isMember = (user) => user.role === ROLES.MEMBER;

const isHigherThanMember = (user) => isOrgAdmin(user) || isDeptHead(user);

//Task Permission checks

//Can the user see a given task?
const canViewTask = (user, task) => {
  if (isOrgAdmin(user)) return true;
  if (isDeptHead(user)) return user.department === task.department;
  if (isMember(user)) return task.assignedTo === user.id;
  return false;
};

//Can the user create a task?
const canCreateTask = (user) => isHigherThanMember(user);

//Can the user Update a task's status?
const canUpdateTaskStatus = (user, task) => {
  if (isOrgAdmin(user)) return true;
  if (isDeptHead(user)) return user.department === task.department;
  if (isMember(user)) return task.assignedTo === user.id;
  return false;
};

// Can the user DELETE a task?
const canDeleteTask = (user) => isOrgAdmin(user);

// Can the user ASSIGN a task (set assignedTo)?
const canAssignTask = (user) => isDeptHead(user);

//The permision checks

// Can the user view all users?
const canViewUsers = (user) => isHigherThanMember(user);

// Can the user change another user's role or department?
const canManageUsers = (user) => isOrgAdmin(user);

//Middleware Factory

// Usage: router.delete("/:id", requirePermission(canDeleteTask), handler)
const requirePermission = (checkFn) => (req, res, next) => {
  if (checkFn(req.user, req.task)) {
    return next();
  }
  return res.status(403).json({
    error: "Forbidden: You do not have permission to perform this action",
  });
};

export {
  ROLES,
  isOrgAdmin,
  isDeptHead,
  isMember,
  canViewTask,
  canCreateTask,
  canUpdateTaskStatus,
  canDeleteTask,
  canAssignTask,
  canViewUsers,
  canManageUsers,
  requirePermission,
};

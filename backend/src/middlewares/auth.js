import {users} from "../data/Seed.js";

// Mock auth: frontend sends X-User-Id header to simulate logged-in user

const authenticate = (req, res, next) => {
  const userId = parseInt(req.headers["x-user-id"]);

  if (!userId) {
    return res.status(401).json({ error: "Unauthorized no user id provided" });
  }

  const user = users.find((u) => u.id === userId);

  if (!user) {
    return res.status(401).json({ error: "Unauthorized user not found" });
  }

    req.user = user; // Attach user to request for use in routes
    
    next();
}

export default authenticate;
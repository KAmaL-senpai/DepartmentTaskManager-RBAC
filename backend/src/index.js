import express from "express";
import cors from "cors";

const app = express();
const PORT = 3001;

//Middleware
app.use(
  cors({
    origin: "http://localhost:5173",
    allowedHeaders: ["Content-Type", "X-User-Id"],
  }),
); //Vite server
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "TaskManager API is running" });
});

//Routes
import tasksRouter from "./routes/tasks.js";
import usersRouter from "./routes/users.js";
app.use("/tasks", tasksRouter);
app.use("/users", usersRouter);

//Global error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || "Internal Server error",
  });
});

app.listen(PORT, () => {
  console.log(`Server running at PORT ${PORT}`);
});

import express from "express";
import cors from "cors";
import { errorHandler } from "./middleware/errorHandler.js";
import {
  approveUserByID,
  createShift,
  deleteShiftByID,
  editShiftByID,
  getShiftByID,
  getShifts,
  getShiftsByPeriod,
  getShiftsSumByPeriod,
  getUsers,
  loginUser,
  registerUser,
} from "./controllers/controller.js";
import { PORT, ORIGIN } from "./config/env.js";
import { authenticateToken } from "./middleware/authToken.js";
import { requireAdmin } from "./middleware/requireAdmin.js";
const app = express();

app.use(express.json());
app.use(cors({ origin: ORIGIN }));

app.post("/shifts", authenticateToken, createShift);
app.get("/shifts", authenticateToken, getShifts);
app.get("/shifts/:id", authenticateToken, getShiftByID);
app.delete("/shifts/:id", authenticateToken, deleteShiftByID);
app.put("/shifts/:id", authenticateToken, editShiftByID);
app.get("/shifts/period/:period/sum", authenticateToken, getShiftsSumByPeriod);
app.get("/shifts/period/:period/list", authenticateToken, getShiftsByPeriod);
app.get("/users", authenticateToken, requireAdmin, getUsers);
app.put("/users/approve/:id", authenticateToken, requireAdmin, approveUserByID);
app.post("/users/register", registerUser);
app.post("/users/login", loginUser);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

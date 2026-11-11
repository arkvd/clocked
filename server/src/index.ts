import express from "express";
import cors from "cors";
import { errorHandler } from "./middleware/errorHandler.js";
import {
  createShift,
  deleteShiftByID,
  editShiftByID,
  getShiftByID,
  getShifts,
  getShiftsByPeriod,
  loginUser,
  registerUser,
} from "./controllers/controller.js";
import { PORT, ORIGIN } from "./config/env.js";
import { authenticateToken } from "./middleware/authToken.js";
const app = express();

app.use(express.json());
app.use(cors({ origin: ORIGIN }));

app.post("/shifts", authenticateToken, createShift);
app.get("/shifts", authenticateToken, getShifts);
app.get("/shifts/:id", authenticateToken, getShiftByID);
app.delete("/shifts/:id", authenticateToken, deleteShiftByID);
app.put("/shifts/:id", authenticateToken, editShiftByID);
app.get("/shifts/period/:period", authenticateToken, getShiftsByPeriod);
app.post("/users/register", registerUser);
app.post("/users/login", loginUser);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

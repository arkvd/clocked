import express from "express";
import cors from "cors";
import path from "path";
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
import { fileURLToPath } from "url";
import { dirname } from "path";

const app = express();
const router = express.Router();
const __dirname = dirname(fileURLToPath(import.meta.url));
const clientDist = path.join(__dirname, "..", "..", "client", "dist");

app.use(express.json());
app.use(cors({ origin: ORIGIN }));
app.use("/api", router);
app.use(express.static(clientDist));
app.get("/{*splat}", (_req, res) => {
  res.sendFile(path.join(clientDist, "index.html"));
});

router.post("/shifts", authenticateToken, createShift);
router.get("/shifts", authenticateToken, getShifts);
router.get("/shifts/:id", authenticateToken, getShiftByID);
router.delete("/shifts/:id", authenticateToken, deleteShiftByID);
router.put("/shifts/:id", authenticateToken, editShiftByID);
router.get(
  "/shifts/period/:period/sum",
  authenticateToken,
  getShiftsSumByPeriod,
);
router.get("/shifts/period/:period/list", authenticateToken, getShiftsByPeriod);
router.get("/users", authenticateToken, requireAdmin, getUsers);
router.put(
  "/users/approve/:id",
  authenticateToken,
  requireAdmin,
  approveUserByID,
);
router.post("/users/register", registerUser);
router.post("/users/login", loginUser);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

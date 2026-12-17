const express = require("express");
const {
  createDarshan,
  getDarshans,
  deleteDarshan,
} = require("../controllers/darshanController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getDarshans);
router.post("/", protect, adminOnly, createDarshan);
router.delete("/:id", protect, adminOnly, deleteDarshan);

module.exports = router;
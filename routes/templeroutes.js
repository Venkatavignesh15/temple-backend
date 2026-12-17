const upload = require("../middleware/uploadmiddleware");
const express = require("express");
const {
  createTemple,
  getTemples,
  getTempleById,
  updateTemple,
  deleteTemple,
} = require("../controllers/templecontroller");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getTemples);
router.get("/:id", getTempleById);
router.post("/", protect, adminOnly, upload.single("image"), createTemple);
router.put("/:id", protect, adminOnly, upload.single("image"), updateTemple);
router.delete("/:id", protect, adminOnly, deleteTemple);

module.exports = router;
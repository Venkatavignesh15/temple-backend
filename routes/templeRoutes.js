


const express = require("express");
const {
  createTemple,
  getTemples,
  getTempleById,
  updateTemple,
  deleteTemple,
} = require("../controllers/templeController");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const { upload, uploadToCloudinary } = require("../middleware/uploadMiddleware");
const router = express.Router();

router.get("/", getTemples);
router.get("/:id", getTempleById);
router.post("/", protect, adminOnly, upload.single("image"), uploadToCloudinary, createTemple);
router.put("/:id", protect, adminOnly, upload.single("image"), uploadToCloudinary, updateTemple);
router.delete("/:id", protect, adminOnly, deleteTemple);

module.exports = router;
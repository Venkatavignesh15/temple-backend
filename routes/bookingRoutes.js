const express = require("express");
const {
  createBooking,
  getMyBookings,
  cancelBooking,
  getAdminBookings,
} = require("../controllers/bookingController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, createBooking);
router.get("/my", protect, getMyBookings);
router.get("/admin", protect, adminOnly, getAdminBookings);
router.put("/:id/cancel", protect, cancelBooking);

module.exports = router;

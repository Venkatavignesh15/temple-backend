const cron = require("node-cron");
const Booking = require("../models/Booking");
const { getSlotEnd } = require("../utils/slotTime");

const markCompleted = async () => {
  try {
    const now = new Date();
    const bookings = await Booking.find({ status: "confirmed" }).populate("darshan");

    for (const b of bookings) {
      if (!b.darshan) continue;
      const end = getSlotEnd(b.darshan.date, b.darshan.timeSlot);
      if (end && end < now) {
        await Booking.updateOne(
          { _id: b._id, status: "confirmed" },
          { $set: { status: "completed", completedAt: now } }
        );
      }
    }
  } catch (err) {
    console.error("completeBookings job failed:", err.message);
  }
};

// runs every 5 minutes
cron.schedule("*/5 * * * *", markCompleted);

module.exports = markCompleted;

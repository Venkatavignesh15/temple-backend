const mongoose = require("mongoose");

const darshanSchema = new mongoose.Schema(
  {
    temple: { type: mongoose.Schema.Types.ObjectId, ref: "Temple", required: true },
    date: { type: Date, required: true },
    timeSlot: { type: String, required: true }, // e.g. "6:00 AM - 8:00 AM"
    capacity: { type: Number, required: true },
    bookedCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Darshan", darshanSchema);
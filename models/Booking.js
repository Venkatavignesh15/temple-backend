const mongoose = require("mongoose");

// one entry per person attending the darshan
const devoteeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 1, max: 120 },
    gender: { type: String, enum: ["male", "female", "other"] },
    idProof: { type: String, trim: true }, // optional, e.g. last 4 digits of Aadhaar
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    darshan: { type: mongoose.Schema.Types.ObjectId, ref: "Darshan", required: true },
    devotees: {
      type: [devoteeSchema],
      validate: [(v) => v.length >= 1, "At least one devotee is required"],
    },
    persons: { type: Number, default: 1, min: 1 }, // = devotees.length
    totalAmount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["confirmed", "cancelled", "completed"],
      default: "confirmed",
    },
    completedAt: { type: Date },
    cancelledAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);
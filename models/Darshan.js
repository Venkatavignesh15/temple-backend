const mongoose = require("mongoose");

// price PER PERSON. Change the numbers if your temple uses different rates.
const PRICES = {
  sarva: 10,
  vip: 300,
  senior_citizen: 0,
};

const darshanSchema = new mongoose.Schema(
  {
    temple: { type: mongoose.Schema.Types.ObjectId, ref: "Temple", required: true },
    type: {
      type: String,
      enum: ["sarva", "vip", "senior_citizen"],
      default: "sarva",
    },
    price: { type: Number, default: 0 },
    date: { type: Date, required: true },
    timeSlot: { type: String, required: true }, // e.g. "6:00 AM - 8:00 AM"
    capacity: { type: Number, required: true },
    bookedCount: { type: Number, default: 0 },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// slot availability, sent to the frontend as "seatsLeft"
darshanSchema.virtual("seatsLeft").get(function () {
  return Math.max(this.capacity - this.bookedCount, 0);
});

// price is always set from the type, so the admin can't enter a wrong one
darshanSchema.pre("validate", function () {
  this.price = PRICES[this.type];
});

module.exports = mongoose.model("Darshan", darshanSchema);
module.exports.PRICES = PRICES;

const mongoose = require("mongoose");

const templeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    location: { type: String, required: true },
    description: { type: String },
    deity: { type: String },
    image: { type: String }, // filled in 3.4 (image upload)
  },
  { timestamps: true }
);

module.exports = mongoose.model("Temple", templeSchema);
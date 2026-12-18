const Darshan = require("../models/Darshan");
const Temple = require("../models/Temple");

// POST /api/darshans (admin)
exports.createDarshan = async (req, res) => {
  try {
    const { temple, type, date, timeSlot, capacity } = req.body;

    if (!temple || !type || !date || !timeSlot || !capacity) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (!["sarva", "vip", "senior_citizen"].includes(type)) {
      return res.status(400).json({ message: "Invalid darshan type" });
    }
    if (capacity < 1) {
      return res.status(400).json({ message: "Capacity must be at least 1" });
    }

    const templeExists = await Temple.findById(temple);
    if (!templeExists) {
      return res.status(404).json({ message: "Temple not found" });
    }

    const darshan = await Darshan.create({ temple, type: type || "sarva",date, timeSlot, capacity });
    res.status(201).json(darshan);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/darshans?temple=<templeId> (public)
exports.getDarshans = async (req, res) => {
  try {
    const filter = req.query.temple ? { temple: req.query.temple } : {};
    const darshans = await Darshan.find(filter)
      .populate("temple", "name location")
      .sort({ date: 1 });
    res.json(darshans);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/darshans/:id (admin)
exports.deleteDarshan = async (req, res) => {
  try {
    const darshan = await Darshan.findByIdAndDelete(req.params.id);
    if (!darshan) return res.status(404).json({ message: "Slot not found" });
    res.json({ message: "Slot deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
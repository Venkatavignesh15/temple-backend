const Temple = require("../models/Temple");

// POST /api/temples (admin)
exports.createTemple = async (req, res) => {
  try {
    const { name, location, description, deity } = req.body;
    if (!name || !location) {
      return res.status(400).json({ message: "Name and location are required" });
    }
    const image = req.file ? req.file.path : undefined;
    const temple = await Temple.create({ name, location, description, deity, image });
    res.status(201).json(temple);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/temples (public)
exports.getTemples = async (req, res) => {
  try {
    const temples = await Temple.find().sort({ createdAt: -1 });
    res.json(temples);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/temples/:id (public)
exports.getTempleById = async (req, res) => {
  try {
    const temple = await Temple.findById(req.params.id);
    if (!temple) return res.status(404).json({ message: "Temple not found" });
    res.json(temple);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/temples/:id (admin)
exports.updateTemple = async (req, res) => {
  try {
    if (req.file) req.body.image = req.file.path;
    const temple = await Temple.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!temple) return res.status(404).json({ message: "Temple not found" });
    res.json(temple);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/temples/:id (admin)
exports.deleteTemple = async (req, res) => {
  try {
    const temple = await Temple.findByIdAndDelete(req.params.id);
    if (!temple) return res.status(404).json({ message: "Temple not found" });
    res.json({ message: "Temple deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
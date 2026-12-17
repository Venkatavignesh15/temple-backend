const Booking = require("../models/Booking");
const Darshan = require("../models/Darshan");
const { getSlotEnd } = require("../utils/slotTime");

// POST /api/bookings (logged-in user)
// body: { darshanId, devotees: [{ name, age, gender, idProof }] }
exports.createBooking = async (req, res) => {
  try {
    const { darshanId, devotees } = req.body;

    if (!darshanId) {
      return res.status(400).json({ message: "darshanId is required" });
    }
    if (!Array.isArray(devotees) || devotees.length < 1) {
      return res.status(400).json({ message: "At least one devotee is required" });
    }
    for (const d of devotees) {
      if (!d.name || !d.age) {
        return res.status(400).json({ message: "Each devotee needs a name and age" });
      }
    }

    const darshan = await Darshan.findById(darshanId);
    if (!darshan) {
      return res.status(404).json({ message: "Darshan slot not found" });
    }

    // slot already over?
    const end = getSlotEnd(darshan.date, darshan.timeSlot);
    if (end && end < new Date()) {
      return res.status(400).json({ message: "This slot has already ended" });
    }

    // senior citizen slots: everyone must be 60+
    if (darshan.type === "senior_citizen" && devotees.some((d) => Number(d.age) < 60)) {
      return res
        .status(400)
        .json({ message: "Senior citizen darshan is only for devotees aged 60 or above" });
    }

    // no duplicate booking
    const already = await Booking.findOne({
      user: req.user._id,
      darshan: darshanId,
      status: "confirmed",
    });
    if (already) {
      return res.status(400).json({ message: "You already booked this slot" });
    }

    const count = devotees.length;

    // atomic check + update: only succeeds if enough seats are left
    const updated = await Darshan.findOneAndUpdate(
      {
        _id: darshanId,
        $expr: { $lte: [{ $add: ["$bookedCount", count] }, "$capacity"] },
      },
      { $inc: { bookedCount: count } },
      { new: true }
    );
    if (!updated) {
      return res.status(400).json({ message: "Not enough seats available" });
    }

    try {
      const booking = await Booking.create({
        user: req.user._id,
        darshan: darshanId,
        devotees,
        persons: count,
        totalAmount: darshan.price * count,
      });
      return res.status(201).json(booking);
    } catch (err) {
      // booking failed -> give the seats back
      await Darshan.findByIdAndUpdate(darshanId, { $inc: { bookedCount: -count } });
      throw err;
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/bookings/my (logged-in user)
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate({
        path: "darshan",
        populate: { path: "temple", select: "name location" },
      })
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/bookings/:id/cancel (logged-in user)
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not your booking" });
    }
    if (booking.status !== "confirmed") {
      return res.status(400).json({ message: `Cannot cancel a ${booking.status} booking` });
    }

    booking.status = "cancelled";
    booking.cancelledAt = new Date();
    await booking.save();

    // give the seats back
    await Darshan.findByIdAndUpdate(booking.darshan, {
      $inc: { bookedCount: -booking.persons },
    });

    res.json({ message: "Booking cancelled", booking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/bookings/admin?temple=<id>&darshan=<slotId>&status=<status> (admin)
// shows who booked, with devotee details, grouped by whatever filter you pass
exports.getAdminBookings = async (req, res) => {
  try {
    const { temple, darshan, status } = req.query;
    const filter = {};
    if (status) filter.status = status;

    if (darshan) {
      filter.darshan = darshan;
    } else if (temple) {
      const slotIds = await Darshan.find({ temple }).distinct("_id");
      filter.darshan = { $in: slotIds };
    }

    const bookings = await Booking.find(filter)
      .populate("user", "name email")
      .populate({
        path: "darshan",
        select: "type date timeSlot price temple",
        populate: { path: "temple", select: "name location" },
      })
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const Booking = require("../models/Booking");
const Darshan = require("../models/Darshan");

// POST /api/bookings (logged-in user)
exports.createBooking = async (req, res) => {
  try {
    const { darshanId, persons } = req.body;
    const count = Number(persons) || 1;

    if (!darshanId) {
      return res.status(400).json({ message: "darshanId is required" });
    }
    if (count < 1) {
      return res.status(400).json({ message: "Persons must be at least 1" });
    }

    const darshan = await Darshan.findById(darshanId);
    if (!darshan) {
      return res.status(404).json({ message: "Darshan slot not found" });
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

    const booking = await Booking.create({
      user: req.user._id,
      darshan: darshanId,
      persons: count,
    });

    res.status(201).json(booking);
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
    if (booking.status === "cancelled") {
      return res.status(400).json({ message: "Already cancelled" });
    }

    booking.status = "cancelled";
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
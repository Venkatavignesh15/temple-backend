process.env.TZ = "Asia/Kolkata";
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());              // required, or the frontend is blocked
app.use(express.json());

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/temples", require("./routes/templeRoutes"));
app.use("/api/darshans", require("./routes/darshanRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));
require("./jobs/completeBookings"); 

app.listen(process.env.PORT || 5000, () => console.log("Server running"));
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();
connectDB();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));
app.use("/api/auth", require("./routes/authroutes"));
app.use("/api/temples", require("./routes/templeroutes"));
app.use("/api/darshans", require("./routes/darshanroutes"));
app.use("/api/bookings", require("./routes/bookingroutes"));
app.get("/", (req, res) => res.send("Temple API running"));

const PORT = process.env.PORT || 5000;
app.use((err, req, res, next) => {
  res.status(400).json({ message: err.message });
});
app.listen(PORT, () => console.log(`Server on port ${PORT}`));
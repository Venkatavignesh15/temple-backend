const express = require("express");
const { register, login } = require("../controllers/authcontroller");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

// test route to check the token works
router.get("/me", protect, (req, res) => res.json(req.user));

module.exports = router;
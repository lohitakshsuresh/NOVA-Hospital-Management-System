const express = require("express");
const router = express.Router();
const pool = require("../db");

router.post("/add", async (req, res) => {
  const { aadhar, name, specialty, exp } = req.body;
  try {
    await pool.query("CALL add_doctor($1,$2,$3,$4)", [
      aadhar,
      name,
      specialty,
      exp,
    ]);
    res.json({ message: "Doctor added" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;

const express = require("express");
const router = express.Router();
const pool = require("../db.js");

router.post("/add", async (req, res) => {
  const { doctor, patient, date } = req.body;
  try {
    await pool.query("CALL add_prescription($1,$2,$3)", [
      doctor,
      patient,
      date,
    ]);
    res.json({ message: "Prescription added" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;

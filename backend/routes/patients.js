const express = require("express");
const router = express.Router();
const pool = require("../db.js");

router.post("/add", async (req, res) => {
  const { aadhar, name, address, age, doctor } = req.body;
  try {
    await pool.query("CALL add_patient($1,$2,$3,$4,$5)", [
      aadhar,
      name,
      address,
      age,
      doctor,
    ]);
    res.json({ message: "Patient added" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.delete("/delete/:aadhar", async (req, res) => {
  try {
    await pool.query("DELETE FROM Patient WHERE aadhar_id = $1", [
      req.params.aadhar,
    ]);
    res.json({ message: "Patient deleted" });
  } catch (e) {
    res.json({ error: e.message });
  }
});

module.exports = router;

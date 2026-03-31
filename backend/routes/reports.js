const express = require("express");
const router = express.Router();
const pool = require("../db.js");

router.get("/patient/:aadhar", async (req, res) => {
  const { from, to } = req.query;
  const result = await pool.query(
    "SELECT * FROM prescription_report($1,$2,$3)",
    [req.params.aadhar, from, to]
  );
  res.json(result.rows);
});

router.get("/doctor/:aadhar", async (req, res) => {
  const result = await pool.query("SELECT * FROM patients_of_doctor($1)", [
    req.params.aadhar,
  ]);
  res.json(result.rows);
});

module.exports = router;

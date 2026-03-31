const express = require("express");
const router = express.Router();
const pool = require("../db.js");

router.post("/add", async (req, res) => {
  const { name, address, phone } = req.body;
  try {
    await pool.query(
      "INSERT INTO Pharmacy(name,address,phone) VALUES ($1,$2,$3)",
      [name, address, phone]
    );
    res.json({ message: "Pharmacy added" });
  } catch (e) {
    res.json({ error: e.message });
  }
});

module.exports = router;

const express = require("express");
const router = express.Router();
const pool = require("../db.js");

router.post("/add", async (req, res) => {
  const { company, trade, formula } = req.body;
  try {
    await pool.query("INSERT INTO Drug VALUES ($1,$2,$3)", [
      company,
      trade,
      formula,
    ]);
    res.json({ message: "Drug added" });
  } catch (e) {
    res.json({ error: e.message });
  }
});

module.exports = router;

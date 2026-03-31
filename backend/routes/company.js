const express = require("express");
const router = express.Router();
const pool = require("../db.js");

router.post("/add", async (req, res) => {
  const { name, phone } = req.body;
  try {
    await pool.query("INSERT INTO PharmaCompany VALUES ($1,$2)", [name, phone]);
    res.json({ message: "Company added" });
  } catch (e) {
    res.json({ error: e.message });
  }
});

module.exports = router;

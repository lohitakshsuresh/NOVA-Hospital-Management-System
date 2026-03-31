const express = require("express");
const router = express.Router();
const pool = require("../db");

/* -------- ADD DRUG TO PRESCRIPTION -------- */
router.post("/add", async (req, res) => {
  const { prescription_id, company, drug, quantity } = req.body;

  try {
    await pool.query("INSERT INTO PrescriptionDrug VALUES ($1,$2,$3,$4)", [
      prescription_id,
      company,
      drug,
      quantity,
    ]);

    res.json({ message: "Drug added to prescription" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;

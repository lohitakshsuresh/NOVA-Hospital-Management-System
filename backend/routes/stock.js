const express = require("express");
const router = express.Router();
const pool = require("../db.js");

router.post("/add", async (req, res) => {
  const { pid, company, drug, price, stock } = req.body;
  try {
    await pool.query("INSERT INTO PharmacyDrug VALUES ($1,$2,$3,$4,$5)", [
      pid,
      company,
      drug,
      price,
      stock,
    ]);
    res.json({ message: "Stock added" });
  } catch (e) {
    res.json({ error: e.message });
  }
});

router.delete("/delete", async (req, res) => {
  const { pharmacy_id, company, drug } = req.body;

  try {
    await pool.query(
      "DELETE FROM PharmacyDrug WHERE pharmacy_id=$1 AND company_name=$2 AND trade_name=$3",
      [pharmacy_id, company, drug]
    );

    res.json({ message: "Stock deleted" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;

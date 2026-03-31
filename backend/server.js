const express = require("express");
const cors = require("cors");
const pool = require("./db.js");

const patientRoutes = require("./routes/patients");
const doctorRoutes = require("./routes/doctors");
const prescriptionRoutes = require("./routes/prescriptions");
const reportRoutes = require("./routes/reports");
const pharmacyRoutes = require("./routes/pharmacy");
const companyRoutes = require("./routes/company");
const drugRoutes = require("./routes/drug");
const stockRoutes = require("./routes/stock");
const prescriptionDrugRoutes = require("./routes/prescriptionDrug");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/patients", patientRoutes);
app.use("/doctors", doctorRoutes);
app.use("/prescriptions", prescriptionRoutes);
app.use("/reports", reportRoutes);
app.use("/pharmacy", pharmacyRoutes);
app.use("/company", companyRoutes);
app.use("/drug", drugRoutes);
app.use("/stock", stockRoutes);
app.use("/prescription-drug", prescriptionDrugRoutes);

app.get("/debug", async (req, res) => {
  const result = await pool.query("SELECT * FROM Doctor");
  res.json(result.rows);
});

app.listen(3000, () => console.log("Backend running on http://localhost:3000"));

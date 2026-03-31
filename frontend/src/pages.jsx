import { useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "./api";
import { Button, Card, Field, Page } from "./components";

function showResult(message) {
  window.alert(message);
}

async function runWithAlert(action) {
  try {
    await action();
  } catch (error) {
    showResult(error.message);
  }
}

function textValue(value) {
  return value;
}

function useFormState(initialState) {
  const [form, setForm] = useState(initialState);

  function updateField(key, transform = textValue) {
    return (event) => {
      setForm((current) => ({
        ...current,
        [key]: transform(event.target.value),
      }));
    };
  }

  function reset() {
    setForm(initialState);
  }

  return { form, updateField, reset, setForm };
}

export function HomePage() {
  const sections = [
    {
      title: "Master Data",
      links: [
        { to: "/doctors", label: "Doctors" },
        { to: "/patients", label: "Patients" },
        { to: "/pharmacy", label: "Pharmacies" },
        { to: "/company", label: "Pharma Companies" },
        { to: "/drug", label: "Drugs" },
        { to: "/stock", label: "Pharmacy Stock" },
      ],
    },
    {
      title: "Transactions",
      links: [
        { to: "/prescriptions", label: "Prescriptions" },
        { to: "/prescription-drug", label: "Add Drug to Prescription" },
      ],
    },
    {
      title: "Reports",
      links: [{ to: "/reports", label: "Reports" }],
    },
  ];

  return (
    <Page
      title="NOVA Pharmacy System"
      description="The frontend is now React-based, while the backend API and data flow remain unchanged."
    >
      <div className="home-grid">
        {sections.map((section) => (
          <Card key={section.title} title={section.title}>
            <div className="link-list">
              {section.links.map((link) => (
                <Link key={link.to} className="home-link" to={link.to}>
                  {link.label}
                </Link>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </Page>
  );
}

export function DoctorsPage() {
  const { form, updateField, reset } = useFormState({
    aadhar: "",
    name: "",
    specialty: "",
    exp: "",
  });

  async function addDoctor(event) {
    event.preventDefault();
    await runWithAlert(async () => {
      await apiFetch("/doctors/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          aadhar: form.aadhar,
          name: form.name,
          specialty: form.specialty,
          exp: Number(form.exp),
        }),
      });
      reset();
      showResult("Doctor added");
    });
  }

  return (
    <Page title="Doctors">
      <Card title="Add Doctor">
        <form className="form-grid" onSubmit={addDoctor}>
          <Field label="Aadhar">
            <input value={form.aadhar} onChange={updateField("aadhar")} />
          </Field>
          <Field label="Name">
            <input value={form.name} onChange={updateField("name")} />
          </Field>
          <Field label="Specialty">
            <input value={form.specialty} onChange={updateField("specialty")} />
          </Field>
          <Field label="Experience">
            <input value={form.exp} onChange={updateField("exp")} />
          </Field>
          <Button type="submit">Add</Button>
        </form>
      </Card>
    </Page>
  );
}

export function PatientsPage() {
  const addForm = useFormState({
    aadhar: "",
    name: "",
    address: "",
    age: "",
    doctor: "",
  });
  const deleteForm = useFormState({ delAadhar: "" });

  async function addPatient(event) {
    event.preventDefault();
    await runWithAlert(async () => {
      await apiFetch("/patients/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          aadhar: addForm.form.aadhar,
          name: addForm.form.name,
          address: addForm.form.address,
          age: Number(addForm.form.age),
          doctor: addForm.form.doctor,
        }),
      });
      addForm.reset();
      showResult("Patient added");
    });
  }

  async function deletePatient(event) {
    event.preventDefault();
    await runWithAlert(async () => {
      const data = await apiFetch(`/patients/delete/${deleteForm.form.delAadhar}`, {
        method: "DELETE",
      });
      deleteForm.reset();
      showResult(data.error || "Patient deleted");
    });
  }

  return (
    <Page title="Patients">
      <div className="stack">
        <Card title="Add Patient">
          <form className="form-grid" onSubmit={addPatient}>
            <Field label="Aadhar">
              <input value={addForm.form.aadhar} onChange={addForm.updateField("aadhar")} />
            </Field>
            <Field label="Name">
              <input value={addForm.form.name} onChange={addForm.updateField("name")} />
            </Field>
            <Field label="Address">
              <input value={addForm.form.address} onChange={addForm.updateField("address")} />
            </Field>
            <Field label="Age">
              <input value={addForm.form.age} onChange={addForm.updateField("age")} />
            </Field>
            <Field label="Primary Doctor Aadhar">
              <input value={addForm.form.doctor} onChange={addForm.updateField("doctor")} />
            </Field>
            <Button type="submit">Add</Button>
          </form>
        </Card>

        <Card title="Delete Patient">
          <form className="form-grid" onSubmit={deletePatient}>
            <Field label="Patient Aadhar">
              <input
                value={deleteForm.form.delAadhar}
                onChange={deleteForm.updateField("delAadhar")}
              />
            </Field>
            <Button type="submit">Delete</Button>
          </form>
        </Card>
      </div>
    </Page>
  );
}

export function PharmacyPage() {
  const { form, updateField, reset } = useFormState({
    name: "",
    address: "",
    phone: "",
  });

  async function addPharmacy(event) {
    event.preventDefault();
    await runWithAlert(async () => {
      await apiFetch("/pharmacy/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      reset();
      showResult("Pharmacy added");
    });
  }

  return (
    <Page title="Pharmacy">
      <Card title="Add Pharmacy">
        <form className="form-grid" onSubmit={addPharmacy}>
          <Field label="Name">
            <input value={form.name} onChange={updateField("name")} />
          </Field>
          <Field label="Address">
            <input value={form.address} onChange={updateField("address")} />
          </Field>
          <Field label="Phone">
            <input value={form.phone} onChange={updateField("phone")} />
          </Field>
          <Button type="submit">Add</Button>
        </form>
      </Card>
    </Page>
  );
}

export function CompanyPage() {
  const { form, updateField, reset } = useFormState({
    name: "",
    phone: "",
  });

  async function addCompany(event) {
    event.preventDefault();
    await runWithAlert(async () => {
      await apiFetch("/company/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      reset();
      showResult("Company added");
    });
  }

  return (
    <Page title="Pharmaceutical Companies">
      <Card title="Add Company">
        <form className="form-grid" onSubmit={addCompany}>
          <Field label="Company Name">
            <input value={form.name} onChange={updateField("name")} />
          </Field>
          <Field label="Phone">
            <input value={form.phone} onChange={updateField("phone")} />
          </Field>
          <Button type="submit">Add</Button>
        </form>
      </Card>
    </Page>
  );
}

export function DrugPage() {
  const { form, updateField, reset } = useFormState({
    company: "",
    trade: "",
    formula: "",
  });

  async function addDrug(event) {
    event.preventDefault();
    await runWithAlert(async () => {
      await apiFetch("/drug/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      reset();
      showResult("Drug added");
    });
  }

  return (
    <Page title="Drugs">
      <Card title="Add Drug">
        <form className="form-grid" onSubmit={addDrug}>
          <Field label="Company Name">
            <input value={form.company} onChange={updateField("company")} />
          </Field>
          <Field label="Trade Name">
            <input value={form.trade} onChange={updateField("trade")} />
          </Field>
          <Field label="Formula">
            <input value={form.formula} onChange={updateField("formula")} />
          </Field>
          <Button type="submit">Add</Button>
        </form>
      </Card>
    </Page>
  );
}

export function StockPage() {
  const addForm = useFormState({
    pid: "",
    company: "",
    drug: "",
    price: "",
    stock: "",
  });
  const deleteForm = useFormState({
    pharmacy_id: "",
    company: "",
    drug: "",
  });

  async function addStock(event) {
    event.preventDefault();
    await runWithAlert(async () => {
      const data = await apiFetch("/stock/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pid: addForm.form.pid,
          company: addForm.form.company,
          drug: addForm.form.drug,
          price: Number(addForm.form.price),
          stock: Number(addForm.form.stock),
        }),
      });
      addForm.reset();
      showResult(data.error || "Stock added");
    });
  }

  async function deleteStock(event) {
    event.preventDefault();
    await runWithAlert(async () => {
      const data = await apiFetch("/stock/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(deleteForm.form),
      });
      deleteForm.reset();
      showResult(data.error || "Stock deleted");
    });
  }

  return (
    <Page title="Pharmacy Stock">
      <div className="stack">
        <Card title="Add Stock">
          <form className="form-grid" onSubmit={addStock}>
            <Field label="Pharmacy ID">
              <input value={addForm.form.pid} onChange={addForm.updateField("pid")} />
            </Field>
            <Field label="Company">
              <input value={addForm.form.company} onChange={addForm.updateField("company")} />
            </Field>
            <Field label="Drug">
              <input value={addForm.form.drug} onChange={addForm.updateField("drug")} />
            </Field>
            <Field label="Price">
              <input value={addForm.form.price} onChange={addForm.updateField("price")} />
            </Field>
            <Field label="Stock">
              <input value={addForm.form.stock} onChange={addForm.updateField("stock")} />
            </Field>
            <Button type="submit">Add</Button>
          </form>
        </Card>

        <Card
          title="Delete Stock"
          note="Deletion may fail if minimum 10 drugs constraint is violated."
        >
          <form className="form-grid" onSubmit={deleteStock}>
            <Field label="Pharmacy ID">
              <input
                value={deleteForm.form.pharmacy_id}
                onChange={deleteForm.updateField("pharmacy_id")}
              />
            </Field>
            <Field label="Company">
              <input
                value={deleteForm.form.company}
                onChange={deleteForm.updateField("company")}
              />
            </Field>
            <Field label="Drug">
              <input value={deleteForm.form.drug} onChange={deleteForm.updateField("drug")} />
            </Field>
            <Button type="submit">Delete</Button>
          </form>
        </Card>
      </div>
    </Page>
  );
}

export function PrescriptionsPage() {
  const { form, updateField, reset } = useFormState({
    doctor: "",
    patient: "",
    date: "",
  });

  async function addPrescription(event) {
    event.preventDefault();
    await runWithAlert(async () => {
      await apiFetch("/prescriptions/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      reset();
      showResult("Prescription added");
    });
  }

  return (
    <Page title="Prescriptions">
      <Card title="Add Prescription">
        <form className="form-grid" onSubmit={addPrescription}>
          <Field label="Doctor Aadhar">
            <input value={form.doctor} onChange={updateField("doctor")} />
          </Field>
          <Field label="Patient Aadhar">
            <input value={form.patient} onChange={updateField("patient")} />
          </Field>
          <Field label="Prescription Date">
            <input type="date" value={form.date} onChange={updateField("date")} />
          </Field>
          <Button type="submit">Add Prescription</Button>
        </form>
      </Card>
    </Page>
  );
}

export function PrescriptionDrugPage() {
  const { form, updateField, reset } = useFormState({
    prescription_id: "",
    company: "",
    drug: "",
    quantity: "",
  });

  async function addDrug(event) {
    event.preventDefault();
    await runWithAlert(async () => {
      const data = await apiFetch("/prescription-drug/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prescription_id: form.prescription_id,
          company: form.company,
          drug: form.drug,
          quantity: Number(form.quantity),
        }),
      });
      reset();
      showResult(data.error || "Drug added to prescription");
    });
  }

  return (
    <Page title="Add Drug to Prescription">
      <Card title="Attach Drug">
        <form className="form-grid" onSubmit={addDrug}>
          <Field label="Prescription ID">
            <input
              value={form.prescription_id}
              onChange={updateField("prescription_id")}
            />
          </Field>
          <Field label="Company Name">
            <input value={form.company} onChange={updateField("company")} />
          </Field>
          <Field label="Drug Name">
            <input value={form.drug} onChange={updateField("drug")} />
          </Field>
          <Field label="Quantity">
            <input value={form.quantity} onChange={updateField("quantity")} />
          </Field>
          <Button type="submit">Add Drug</Button>
        </form>
      </Card>
    </Page>
  );
}

export function ReportsPage() {
  const { form, updateField } = useFormState({
    pid: "",
    from: "",
    to: "",
  });
  const [rows, setRows] = useState([]);

  async function loadReport(event) {
    event.preventDefault();
    await runWithAlert(async () => {
      const data = await apiFetch(
        `/reports/patient/${form.pid}?from=${form.from}&to=${form.to}`
      );
      setRows(data);
    });
  }

  return (
    <Page title="Reports">
      <div className="stack">
        <Card title="Patient Prescription Report">
          <form className="form-grid" onSubmit={loadReport}>
            <Field label="Patient Aadhar">
              <input value={form.pid} onChange={updateField("pid")} />
            </Field>
            <Field label="From Date">
              <input type="date" value={form.from} onChange={updateField("from")} />
            </Field>
            <Field label="To Date">
              <input type="date" value={form.to} onChange={updateField("to")} />
            </Field>
            <Button type="submit">Get Report</Button>
          </form>
        </Card>

        <Card title="Results">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Date</th>
                  <th>Drug</th>
                  <th>Qty</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={`${row.doctor_id}-${row.drug}-${index}`}>
                    <td>{row.doctor_id}</td>
                    <td>{row.prescription_date}</td>
                    <td>{row.drug}</td>
                    <td>{row.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </Page>
  );
}

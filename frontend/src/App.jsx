import { Link, Route, Routes, useLocation } from "react-router-dom";
import {
  CompanyPage,
  DoctorsPage,
  DrugPage,
  HomePage,
  PatientsPage,
  PharmacyPage,
  PrescriptionDrugPage,
  PrescriptionsPage,
  ReportsPage,
  StockPage,
} from "./pages";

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

function Sidebar() {
  const location = useLocation();

  return (
    <aside className="sidebar">
      <Link className="brand" to="/">
        NOVA Pharmacy System
      </Link>
      {sections.map((section) => (
        <div key={section.title} className="nav-section">
          <h3>{section.title}</h3>
          <nav>
            {section.links.map((link) => (
              <Link
                key={link.to}
                className={location.pathname === link.to ? "nav-link active" : "nav-link"}
                to={link.to}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      ))}
    </aside>
  );
}

export default function App() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/doctors" element={<DoctorsPage />} />
          <Route path="/patients" element={<PatientsPage />} />
          <Route path="/pharmacy" element={<PharmacyPage />} />
          <Route path="/company" element={<CompanyPage />} />
          <Route path="/drug" element={<DrugPage />} />
          <Route path="/stock" element={<StockPage />} />
          <Route path="/prescriptions" element={<PrescriptionsPage />} />
          <Route path="/prescription-drug" element={<PrescriptionDrugPage />} />
          <Route path="/reports" element={<ReportsPage />} />
        </Routes>
      </main>
    </div>
  );
}

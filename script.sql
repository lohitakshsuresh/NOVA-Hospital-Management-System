POSTGRES SCRIPT
*******// This is Phase 1 where we have created all the tables necessary // *******

CREATE TABLE Doctor (
    aadhar_id CHAR(12) PRIMARY KEY,
    name TEXT NOT NULL,
    specialty TEXT,
    experience_years INT CHECK (experience_years >= 0)
);

CREATE TABLE Patient (
    aadhar_id CHAR(12) PRIMARY KEY,
    name TEXT NOT NULL,
    address TEXT,
    age INT CHECK (age > 0),
    primary_doctor CHAR(12) NOT NULL,
    FOREIGN KEY (primary_doctor)
        REFERENCES Doctor(aadhar_id)
);

CREATE TABLE PharmaCompany (
    name TEXT PRIMARY KEY,
    phone TEXT NOT NULL
);

CREATE TABLE Drug (
    company_name TEXT,
    trade_name TEXT,
    formula TEXT NOT NULL,
    PRIMARY KEY (company_name, trade_name),
    FOREIGN KEY (company_name)
        REFERENCES PharmaCompany(name)
        ON DELETE CASCADE
);

CREATE TABLE Pharmacy (
    pharmacy_id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    address TEXT,
    phone TEXT
);

CREATE TABLE PharmacyDrug (
    pharmacy_id INT,
    company_name TEXT,
    trade_name TEXT,
    price NUMERIC(10,2) CHECK (price > 0),
    stock INT CHECK (stock >= 0),
    PRIMARY KEY (pharmacy_id, company_name, trade_name),
    FOREIGN KEY (pharmacy_id)
        REFERENCES Pharmacy(pharmacy_id),
    FOREIGN KEY (company_name, trade_name)
        REFERENCES Drug(company_name, trade_name)
);

******// This is Phase 2 where we have defined all those tables that have some dependency on the above already defined tables // *****

CREATE TABLE Prescription (
    prescription_id SERIAL PRIMARY KEY,
    doctor_id CHAR(12),
    patient_id CHAR(12),
    prescription_date DATE,
    UNIQUE (doctor_id, patient_id, prescription_date),
    FOREIGN KEY (doctor_id)
        REFERENCES Doctor(aadhar_id),
    FOREIGN KEY (patient_id)
        REFERENCES Patient(aadhar_id)
);

CREATE TABLE PrescriptionDrug (
    prescription_id INT,
    company_name TEXT,
    trade_name TEXT,
    quantity INT CHECK (quantity > 0),
    PRIMARY KEY (prescription_id, company_name, trade_name),
    FOREIGN KEY (prescription_id)
        REFERENCES Prescription(prescription_id),
    FOREIGN KEY (company_name, trade_name)
        REFERENCES Drug(company_name, trade_name)
);

CREATE TABLE Contract (
    contract_id SERIAL PRIMARY KEY,
    pharmacy_id INT,
    company_name TEXT,
    start_date DATE,
    end_date DATE,
    content TEXT,
    supervisor TEXT,
    FOREIGN KEY (pharmacy_id)
        REFERENCES Pharmacy(pharmacy_id),
    FOREIGN KEY (company_name)
        REFERENCES PharmaCompany(name)
);

*****// This is Phase 3 where we create all the stored procedures // *****

CREATE OR REPLACE PROCEDURE add_doctor(
    d_aadhar CHAR(12),
    d_name TEXT,
    d_specialty TEXT,
    d_exp INT
)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO Doctor
    VALUES (d_aadhar, d_name, d_specialty, d_exp);
END;
$$;
-----------------------------------------------------------
CREATE OR REPLACE PROCEDURE add_patient(
    p_aadhar CHAR(12),
    p_name TEXT,
    p_address TEXT,
    p_age INT,
    p_doctor CHAR(12)
)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO Patient
    VALUES (p_aadhar, p_name, p_address, p_age, p_doctor);
END;
$$;
--------------------------------------------------------------------
CREATE OR REPLACE PROCEDURE add_prescription(
    d_id CHAR(12),
    p_id CHAR(12),
    p_date DATE
)
LANGUAGE plpgsql
AS $$
BEGIN
    DELETE FROM Prescription
    WHERE doctor_id = d_id AND patient_id = p_id;

    INSERT INTO Prescription(doctor_id, patient_id, prescription_date)
    VALUES (d_id, p_id, p_date);
END;
$$;

*****// This is Phase 4, where we create all the functions // *****

CREATE OR REPLACE FUNCTION prescription_report(
    p_aadhar CHAR(12),
    from_date DATE,
    to_date DATE
)
RETURNS TABLE (
    doctor_id CHAR(12),
    prescription_date DATE,
    drug TEXT,
    quantity INT
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT pr.doctor_id,
           pr.prescription_date,
           pd.trade_name,
           pd.quantity
    FROM Prescription pr
    JOIN PrescriptionDrug pd
         ON pr.prescription_id = pd.prescription_id
    WHERE pr.patient_id = p_aadhar
      AND pr.prescription_date BETWEEN from_date AND to_date;
END;
$$;

******* ------------------------------------------------------- ******************

CREATE OR REPLACE FUNCTION prescription_details(
    p_aadhar CHAR(12),
    p_date DATE
)
RETURNS TABLE (
    doctor_id CHAR(12),
    drug TEXT,
    quantity INT
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT pr.doctor_id,
           pd.trade_name,
           pd.quantity
    FROM Prescription pr
    JOIN PrescriptionDrug pd
         ON pr.prescription_id = pd.prescription_id
    WHERE pr.patient_id = p_aadhar
      AND pr.prescription_date = p_date;
END;
$$;
--------------------------------------------------------
CREATE OR REPLACE FUNCTION drugs_by_company(
    cname TEXT
)
RETURNS TABLE (
    trade_name TEXT,
    formula TEXT
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT trade_name, formula
    FROM Drug
    WHERE company_name = cname;
END;
$$;
----------------------------------------------------------
CREATE OR REPLACE FUNCTION pharmacy_stock(
    pid INT
)
RETURNS TABLE (
    drug TEXT,
    stock INT,
    price NUMERIC
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT trade_name, stock, price
    FROM PharmacyDrug
    WHERE pharmacy_id = pid;
END;
$$;
--------------------------------------------------------------
CREATE OR REPLACE FUNCTION pharmacy_company_contacts()
RETURNS TABLE (
    pharmacy_name TEXT,
    pharmacy_phone TEXT,
    company_name TEXT,
    company_phone TEXT
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT ph.name,
           ph.phone,
           pc.name,
           pc.phone
    FROM Contract c
    JOIN Pharmacy ph ON c.pharmacy_id = ph.pharmacy_id
    JOIN PharmaCompany pc ON c.company_name = pc.name;
END;
$$;
--------------------------------------------------------------------
CREATE OR REPLACE FUNCTION patients_of_doctor(
    d_aadhar CHAR(12)
)
RETURNS TABLE (
    patient_name TEXT,
    patient_age INT
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT name, age
    FROM Patient
    WHERE primary_doctor = d_aadhar;
END;
$$;

********// In this Phase we create 2 triggers based on what as given in the assignment // *************

******************TRIGGER-1 ( TO ENFORCE >= 10 DRUGS PER PHARMCY)*****************************

CREATE OR REPLACE FUNCTION check_min_10_drugs()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    drug_count INT;
BEGIN
    SELECT COUNT(*)
    INTO drug_count
    FROM PharmacyDrug
    WHERE pharmacy_id = NEW.pharmacy_id;

    IF drug_count < 10 THEN
        RAISE EXCEPTION
        'A pharmacy must sell at least 10 drugs. Current count: %',
        drug_count;
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_min_10_drugs
AFTER INSERT OR DELETE
ON PharmacyDrug
FOR EACH ROW
EXECUTE FUNCTION check_min_10_drugs();

----------------------------------------------------------------------------------------
**********************TRIGGER-2 (Every doctor must have at least one patient)****************************8

CREATE OR REPLACE FUNCTION check_doctor_has_patient()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    patient_count INT;
BEGIN
    SELECT COUNT(*)
    INTO patient_count
    FROM Patient
    WHERE primary_doctor = OLD.primary_doctor;

    IF patient_count <= 1 THEN
        RAISE EXCEPTION
        'Doctor % must have at least one patient',
        OLD.primary_doctor;
    END IF;

    RETURN OLD;
END;
$$;

CREATE TRIGGER trg_doctor_min_patient
BEFORE DELETE
ON Patient
FOR EACH ROW
EXECUTE FUNCTION check_doctor_has_patient();





import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parents[1]))

from app.db.session import SessionLocal
from app.models.medicine import Medicine
from app.core.enums import MedicineCategory


MEDICINES = [
    {
        "medicine_code": "MED001",
        "name": "Paracetamol 500mg",
        "generic_name": "Paracetamol",
        "category": MedicineCategory.ANALGESIC,
        "manufacturer": "Sun Pharma",
        "dosage_form": "Tablet",
        "strength": "500 mg",
        "unit": "Tablet",
        "requires_prescription": False,
    },
    {
        "medicine_code": "MED002",
        "name": "Ibuprofen 400mg",
        "generic_name": "Ibuprofen",
        "category": MedicineCategory.ANALGESIC,
        "manufacturer": "Cipla",
        "dosage_form": "Tablet",
        "strength": "400 mg",
        "unit": "Tablet",
        "requires_prescription": False,
    },
    {
        "medicine_code": "MED003",
        "name": "Amoxicillin 500mg",
        "generic_name": "Amoxicillin",
        "category": MedicineCategory.ANTIBIOTIC,
        "manufacturer": "Mankind",
        "dosage_form": "Capsule",
        "strength": "500 mg",
        "unit": "Capsule",
        "requires_prescription": True,
    },
    {
        "medicine_code": "MED004",
        "name": "Azithromycin 500mg",
        "generic_name": "Azithromycin",
        "category": MedicineCategory.ANTIBIOTIC,
        "manufacturer": "Dr. Reddy's",
        "dosage_form": "Tablet",
        "strength": "500 mg",
        "unit": "Tablet",
        "requires_prescription": True,
    },
    {
        "medicine_code": "MED005",
        "name": "ORS Powder",
        "generic_name": "Oral Rehydration Salts",
        "category": MedicineCategory.OTHER,
        "manufacturer": "WHO",
        "dosage_form": "Powder",
        "strength": "20.5 g",
        "unit": "Packet",
        "requires_prescription": False,
    },
    {
        "medicine_code": "MED006",
        "name": "Normal Saline",
        "generic_name": "Sodium Chloride",
        "category": MedicineCategory.IV_FLUID,
        "manufacturer": "Baxter",
        "dosage_form": "IV Fluid",
        "strength": "500 ml",
        "unit": "Bottle",
        "requires_prescription": True,
    },
    {
        "medicine_code": "MED007",
        "name": "Dextrose 5%",
        "generic_name": "Dextrose",
        "category": MedicineCategory.IV_FLUID,
        "manufacturer": "Baxter",
        "dosage_form": "IV Fluid",
        "strength": "500 ml",
        "unit": "Bottle",
        "requires_prescription": True,
    },
    {
        "medicine_code": "MED008",
        "name": "TT Vaccine",
        "generic_name": "Tetanus Toxoid",
        "category": MedicineCategory.VACCINE,
        "manufacturer": "Serum Institute",
        "dosage_form": "Injection",
        "strength": "0.5 ml",
        "unit": "Vial",
        "requires_prescription": True,
    },
    {
        "medicine_code": "MED009",
        "name": "Rabies Vaccine",
        "generic_name": "Rabies Vaccine",
        "category": MedicineCategory.VACCINE,
        "manufacturer": "Bharat Biotech",
        "dosage_form": "Injection",
        "strength": "1 ml",
        "unit": "Vial",
        "requires_prescription": True,
    },
    {
        "medicine_code": "MED010",
        "name": "Adrenaline Injection",
        "generic_name": "Epinephrine",
        "category": MedicineCategory.EMERGENCY,
        "manufacturer": "Neon",
        "dosage_form": "Injection",
        "strength": "1 mg/ml",
        "unit": "Ampoule",
        "requires_prescription": True,
    },
]

def seed():
    db = SessionLocal()

    try:
        existing_codes = {
            m.medicine_code
            for m in db.query(Medicine).all()
        }

        inserted = 0

        for medicine in MEDICINES:

            if medicine["medicine_code"] in existing_codes:
                continue

            db.add(
                Medicine(
                    **medicine,
                    is_active=True,
                )
            )

            inserted += 1

        db.commit()

        print(f"Inserted {inserted} medicines.")

    finally:
        db.close()


if __name__ == "__main__":
    seed()
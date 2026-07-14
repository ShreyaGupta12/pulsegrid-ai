print("Seed script started")
import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parents[1]))
from faker import Faker
import random

from app.db.session import SessionLocal
from app.models.health_center import HealthCenter
from app.core.enums import HealthCenterType

fake = Faker("en_IN")

CENTERS = [
    ("HC001", "PHC Banar", HealthCenterType.PHC, "Jodhpur", 20),
    ("HC002", "PHC Bilara", HealthCenterType.PHC, "Jodhpur", 20),
    ("HC003", "PHC Bhopalgarh", HealthCenterType.PHC, "Jodhpur", 20),
    ("HC004", "PHC Shergarh", HealthCenterType.PHC, "Jodhpur", 18),
    ("HC005", "CHC Osian", HealthCenterType.CHC, "Jodhpur", 60),
    ("HC006", "CHC Phalodi", HealthCenterType.CHC, "Jodhpur", 75),
    ("HC007", "CHC Pipar City", HealthCenterType.CHC, "Jodhpur", 70),
    ("HC008", "District Hospital Jodhpur", HealthCenterType.DISTRICT_HOSPITAL, "Jodhpur", 350),

    ("HC009", "PHC Pokaran", HealthCenterType.PHC, "Jaisalmer", 20),
    ("HC010", "CHC Ramgarh", HealthCenterType.CHC, "Jaisalmer", 65),
    ("HC011", "District Hospital Jaisalmer", HealthCenterType.DISTRICT_HOSPITAL, "Jaisalmer", 220),

    ("HC012", "PHC Nagaur", HealthCenterType.PHC, "Nagaur", 20),
    ("HC013", "CHC Didwana", HealthCenterType.CHC, "Nagaur", 70),
    ("HC014", "District Hospital Nagaur", HealthCenterType.DISTRICT_HOSPITAL, "Nagaur", 250),

    ("HC015", "PHC Pali", HealthCenterType.PHC, "Pali", 20),
    ("HC016", "CHC Sojat", HealthCenterType.CHC, "Pali", 70),
    ("HC017", "District Hospital Pali", HealthCenterType.DISTRICT_HOSPITAL, "Pali", 250),

    ("HC018", "PHC Barmer", HealthCenterType.PHC, "Barmer", 20),
    ("HC019", "CHC Balotra", HealthCenterType.CHC, "Barmer", 75),
    ("HC020", "District Hospital Barmer", HealthCenterType.DISTRICT_HOSPITAL, "Barmer", 280),

    ("HC021", "PHC Sirohi", HealthCenterType.PHC, "Sirohi", 18),
    ("HC022", "CHC Abu Road", HealthCenterType.CHC, "Sirohi", 70),
    ("HC023", "District Hospital Sirohi", HealthCenterType.DISTRICT_HOSPITAL, "Sirohi", 230),

    ("HC024", "PHC Jalore", HealthCenterType.PHC, "Jalore", 20),
    ("HC025", "District Hospital Jalore", HealthCenterType.DISTRICT_HOSPITAL, "Jalore", 250),
]

def seed():
    print("Inside seed()")

    db = SessionLocal()

    try:
        print("Connected to database")
        existing = {
            c.center_code
            for c in db.query(HealthCenter).all()
        }

        inserted = 0

        for code, name, center_type, district, beds in CENTERS:
            print(code)
            if code in existing:
                continue

            center = HealthCenter(
                center_code=code,
                name=name,
                type=center_type,
                address=fake.street_address(),
                district=district,
                state="Rajasthan",
                pincode=fake.postcode(),
                latitude=float(fake.latitude()),
                longitude=float(fake.longitude()),
                phone_number=fake.phone_number(),
                email=f"{code.lower()}@pulsegrid.in",
                total_beds=beds,
                doctor_capacity=random.randint(3, 25),
                pharmacy_capacity=random.randint(100, 500),
                is_active=True,
            )

            db.add(center)
            inserted += 1
        print("About to commit")
        db.commit()
        print("Commit complete")

        print(f"Inserted {inserted} health centers.")

    finally:
        db.close()

if __name__ == "__main__":
    seed()
import random
import sys
from datetime import date, timedelta
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parents[1]))

from faker import Faker

from app.db.session import SessionLocal
from app.models.health_center import HealthCenter
from app.models.patient_visit import PatientVisit
from app.core.enums import Department
from app.core.enums import PatientGender

fake = Faker("en_IN")

TOTAL_VISITS = 5000

DOCTORS = {
    Department.GENERAL: [
        "Dr. Sharma",
        "Dr. Mehta",
        "Dr. Singh",
    ],
    Department.PEDIATRICS: [
        "Dr. Verma",
        "Dr. Jain",
    ],
    Department.GYNECOLOGY: [
        "Dr. Gupta",
        "Dr. Choudhary",
    ],
    Department.ORTHOPEDICS: [
        "Dr. Rathore",
        "Dr. Khan",
    ],
    Department.CARDIOLOGY: [
        "Dr. Kulkarni",
    ],
    Department.DERMATOLOGY: [
        "Dr. Patel",
    ],
    Department.ENT: [
        "Dr. Joshi",
    ],
    Department.OPHTHALMOLOGY: [
        "Dr. Bansal",
    ],
    Department.DENTAL: [
        "Dr. Saini",
    ],
    Department.EMERGENCY: [
        "Dr. Emergency",
    ],
}

DIAGNOSES = {
    Department.GENERAL: [
        "Fever",
        "Viral Infection",
        "Hypertension",
        "Diabetes Follow-up",
    ],
    Department.PEDIATRICS: [
        "Cold",
        "Fever",
        "Diarrhea",
        "Malnutrition",
    ],
    Department.GYNECOLOGY: [
        "Pregnancy Checkup",
        "Anemia",
        "PCOS",
    ],
    Department.ORTHOPEDICS: [
        "Fracture",
        "Back Pain",
        "Joint Pain",
    ],
    Department.CARDIOLOGY: [
        "Chest Pain",
        "Hypertension",
        "Arrhythmia",
    ],
    Department.DERMATOLOGY: [
        "Skin Allergy",
        "Eczema",
        "Fungal Infection",
    ],
    Department.ENT: [
        "Ear Infection",
        "Sore Throat",
        "Sinusitis",
    ],
    Department.OPHTHALMOLOGY: [
        "Cataract",
        "Conjunctivitis",
        "Eye Checkup",
    ],
    Department.DENTAL: [
        "Tooth Pain",
        "Dental Caries",
        "Gum Infection",
    ],
    Department.EMERGENCY: [
        "Road Accident",
        "Snake Bite",
        "Trauma",
        "Heart Attack",
    ],
}

DEPARTMENT_WEIGHTS = {
    Department.GENERAL: 35,
    Department.PEDIATRICS: 15,
    Department.GYNECOLOGY: 12,
    Department.ORTHOPEDICS: 10,
    Department.CARDIOLOGY: 5,
    Department.DERMATOLOGY: 5,
    Department.ENT: 6,
    Department.OPHTHALMOLOGY: 5,
    Department.DENTAL: 4,
    Department.EMERGENCY: 3,
}

def random_department():

    return random.choices(
        population=list(DEPARTMENT_WEIGHTS.keys()),
        weights=list(DEPARTMENT_WEIGHTS.values()),
        k=1,
    )[0]
def random_gender():

    return random.choices(
        population=[
            PatientGender.MALE,
            PatientGender.FEMALE,
            PatientGender.OTHER,
        ],
        weights=[
            49,
            49,
            2,
        ],
        k=1,
    )[0]

def random_age():

    r = random.random()

    if r < 0.18:
        return random.randint(1, 12)

    elif r < 0.30:
        return random.randint(13, 18)

    elif r < 0.75:
        return random.randint(19, 50)

    else:
        return random.randint(51, 90)


def random_visit_date():

    return (
        date.today()
        - timedelta(
            days=random.randint(0, 180)
        )
    )

def seed():

    db = SessionLocal()

    try:

        centers = db.query(HealthCenter).all()

        if not centers:
            print("No health centers found.")
            return

        inserted = 0

        for _ in range(TOTAL_VISITS):

            center = random.choice(centers)

            department = random_department()

            diagnosis = random.choice(
                DIAGNOSES[department]
            )

            doctor = random.choice(
                DOCTORS[department]
            )

            visit = PatientVisit(

                health_center_id=center.id,

                patient_age=random_age(),

                patient_gender=random_gender(),

                visit_date=random_visit_date(),

                department=department,

                diagnosis=diagnosis,

                symptoms=fake.sentence(nb_words=5),

                prescribed_medicines=fake.word(),

                doctor_name=doctor,

                consultation_time_minutes=random.randint(
                    5,
                    45,
                ),

                follow_up_required=random.random() < 0.25,

                is_emergency=(
                    department == Department.EMERGENCY
                    or random.random() < 0.04
                ),
            )

            db.add(visit)

            inserted += 1

        db.commit()

        print(
            f"Inserted {inserted} patient visits."
        )

    finally:

        db.close()

if __name__ == "__main__":
    seed()


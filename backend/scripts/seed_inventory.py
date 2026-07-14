import random
import sys
from datetime import date, timedelta, datetime
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parents[1]))

from faker import Faker

from app.db.session import SessionLocal
from app.models.health_center import HealthCenter
from app.models.medicine import Medicine
from app.models.medicine_inventory import MedicineInventory
from app.core.enums import InventoryStatus

fake = Faker("en_IN")
def generate_stock():

    r = random.random()

    if r < 0.08:
        return 0

    elif r < 0.20:
        return random.randint(1, 20)

    elif r < 0.85:
        return random.randint(40, 250)

    else:
        return random.randint(250, 600)

def inventory_status(stock, minimum):

    if stock == 0:
        return InventoryStatus.OUT_OF_STOCK

    if stock <= minimum:
        return InventoryStatus.LOW

    return InventoryStatus.NORMAL

def generate_expiry():

    r = random.random()

    if r < 0.05:
        return date.today() - timedelta(days=random.randint(1, 60))

    elif r < 0.15:
        return date.today() + timedelta(days=random.randint(1, 30))

    return date.today() + timedelta(days=random.randint(90, 900))

def seed():

    db = SessionLocal()

    try:

        health_centers = db.query(HealthCenter).all()
        medicines = db.query(Medicine).all()

        existing = {
            (
                item.health_center_id,
                item.medicine_id,
            )
            for item in db.query(MedicineInventory).all()
        }

        inserted = 0

        for center in health_centers:

            for medicine in medicines:

                key = (
                    center.id,
                    medicine.id,
                )

                if key in existing:
                    continue

                minimum_stock = random.randint(20, 60)

                maximum_stock = random.randint(300, 700)

                reorder_level = int(minimum_stock * 1.5)

                stock = generate_stock()

                status = inventory_status(
                    stock,
                    minimum_stock,
                )

                expiry = generate_expiry()

                if expiry < date.today():
                    status = InventoryStatus.EXPIRED

                inventory = MedicineInventory(

                    health_center_id=center.id,
                    medicine_id=medicine.id,

                    current_stock=stock,
                    minimum_stock=minimum_stock,
                    maximum_stock=maximum_stock,
                    reorder_level=reorder_level,

                    unit_cost=round(
                        random.uniform(5, 450),
                        2,
                    ),

                    batch_number=f"BATCH-{random.randint(10000,99999)}",

                    expiry_date=expiry,

                    last_restocked=datetime.utcnow()
                    - timedelta(
                        days=random.randint(1, 120)
                    ),

                    status=status,

                    is_active=True,
                )

                db.add(inventory)

                inserted += 1

        db.commit()

        print(f"Inserted {inserted} inventory records.")

    finally:

        db.close()

if __name__ == "__main__":
    seed()

from enum import Enum


class HealthCenterType(str, Enum):
    PHC = "PHC"
    CHC = "CHC"
    DISTRICT_HOSPITAL = "DISTRICT_HOSPITAL"
    MEDICAL_COLLEGE = "MEDICAL_COLLEGE"


class MedicineCategory(str, Enum):
    ANTIBIOTIC = "ANTIBIOTIC"
    ANALGESIC = "ANALGESIC"
    ANTIVIRAL = "ANTIVIRAL"
    VACCINE = "VACCINE"
    IV_FLUID = "IV_FLUID"
    EMERGENCY = "EMERGENCY"
    OTHER = "OTHER"


class InventoryStatus(str, Enum):
    NORMAL = "NORMAL"
    LOW = "LOW"
    OUT_OF_STOCK = "OUT_OF_STOCK"
    EXPIRED = "EXPIRED"

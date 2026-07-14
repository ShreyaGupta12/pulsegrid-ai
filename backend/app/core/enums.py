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

class PatientGender(str, Enum):
    MALE = "MALE"
    FEMALE = "FEMALE"
    OTHER = "OTHER"


class Department(str, Enum):
    GENERAL = "GENERAL"
    PEDIATRICS = "PEDIATRICS"
    GYNECOLOGY = "GYNECOLOGY"
    ORTHOPEDICS = "ORTHOPEDICS"
    CARDIOLOGY = "CARDIOLOGY"
    DERMATOLOGY = "DERMATOLOGY"
    ENT = "ENT"
    OPHTHALMOLOGY = "OPHTHALMOLOGY"
    DENTAL = "DENTAL"
    EMERGENCY = "EMERGENCY"

class AttendanceStatus(str, Enum):
    PRESENT = "PRESENT"
    ABSENT = "ABSENT"
    ON_LEAVE = "ON_LEAVE"
    LATE = "LATE"
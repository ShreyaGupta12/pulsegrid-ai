class SupervisorRouter:
    def route(self, query: str):
        normalized = query.casefold()
        if any(word in normalized for word in ("bed", "occupancy", "capacity")):
            return "beds"
        if any(
            word in normalized
            for word in ("doctor", "attendance", "physician", "staff")
        ):
            return "doctors"
        if any(
            word in normalized
            for word in ("patient", "visit", "footfall", "department")
        ):
            return "patients"
        return "inventory"


router = SupervisorRouter()

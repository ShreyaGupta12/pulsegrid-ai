from agents.supervisor.router import router

queries = [
    "PHC-14 has only 2 days of insulin",
    "Bed occupancy reached 98%",
    "Doctor absent today",
    "Patient queue exceeds 200"
]

for q in queries:
    print(q)
    print(router.route(q))
    print("-" * 40)

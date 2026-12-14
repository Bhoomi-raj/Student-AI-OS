from sqlalchemy import inspect

from app.database.session import engine


inspector = inspect(engine)

tables = [
    "assignments",
    "exams",
    "goals",
    "reminders",
    "semesters",
    "study_plans",
    "study_plan_items",
    "study_sessions",
    "tasks",
]

for table in tables:

    print("\n" + "=" * 60)
    print(f"TABLE: {table}")
    print("=" * 60)

    print("\nINDEXES:")

    for index in inspector.get_indexes(table):
        print(
            index["name"],
            "| Columns:", index["column_names"],
            "| Unique:", index["unique"]
        )

    print("\nCOLUMN DEFAULTS:")

    for column in inspector.get_columns(table):
        print(
            column["name"],
            "| Type:", column["type"],
            "| Default:", column["default"],
            "| Nullable:", column["nullable"]
        )

engine.dispose()
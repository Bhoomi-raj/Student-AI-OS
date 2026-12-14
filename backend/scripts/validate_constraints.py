
import app.models
from decimal import Decimal, InvalidOperation
from sqlalchemy import Numeric
from sqlalchemy import inspect, UniqueConstraint
from app.database.base import Base
from app.database.session import engine

def normalize_default(value, column_type):

    if value is None:
        return None

    value = str(value).strip()

    # Remove surrounding parentheses
    while value.startswith("(") and value.endswith(")"):
        value = value[1:-1].strip()

    # Remove surrounding quotes
    if len(value) >= 2:
        if value[0] == value[-1] and value[0] in ("'", '"'):
            value = value[1:-1]

    # Normalize decimal values
    if isinstance(column_type, Numeric):
        try:
            return Decimal(value).normalize()
        except InvalidOperation:
            pass

    return value
def validate_constraints():

    inspector = inspect(engine)

    issues = []
    review_items = []

    print("=" * 60)
    print("STUDENT AI OS - CONSTRAINT VALIDATION")
    print("=" * 60)

    for table_name, table in Base.metadata.tables.items():

        print(f"\nChecking: {table_name}")

        table_issues = []

        # 1. UNIQUE constraints

        db_unique = {
            tuple(item["column_names"])
            for item in inspector.get_unique_constraints(table_name)
        }

        db_unique.update(
            tuple(item["column_names"])
            for item in inspector.get_indexes(table_name)
            if item.get("unique")
        )

        orm_unique = {
            tuple(column.name for column in constraint.columns)
            for constraint in table.constraints
            if isinstance(constraint, UniqueConstraint)
        }

        orm_unique.update(
            tuple(column.name for column in index.columns)
            for index in table.indexes
            if index.unique
        )

        for columns in orm_unique - db_unique:
            table_issues.append(
                f"Missing database UNIQUE constraint: {columns}"
            )

        for columns in db_unique - orm_unique:
            review_items.append(
                f"{table_name}: Additional database UNIQUE {columns}"
            )

        # 2. CHECK constraints

        db_checks = inspector.get_check_constraints(table_name)

        orm_checks = [
            constraint
            for constraint in table.constraints
            if constraint.__class__.__name__ == "CheckConstraint"
        ]

        print(f"  DB CHECK constraints: {len(db_checks)}")
        print(f"  ORM CHECK constraints: {len(orm_checks)}")

        if len(db_checks) != len(orm_checks):
            review_items.append(
                f"{table_name}: CHECK constraint count differs"
            )

        # 3. Indexes

        db_indexes = {
            tuple(index["column_names"])
            for index in inspector.get_indexes(table_name)
        }

        orm_indexes = {
            tuple(column.name for column in index.columns)
            for index in table.indexes
        }

        for columns in orm_indexes - db_indexes:
            review_items.append(
                f"{table_name}: ORM index not found in DB {columns}"
            )

        # 4. Server defaults and auto-increment

        db_columns = {
            column["name"]: column
            for column in inspector.get_columns(table_name)
        }

        for column in table.columns:

            db_column = db_columns.get(column.name)

            if db_column is None:
                continue

            db_default = db_column.get("default")
            orm_default = column.server_default

            if orm_default is not None and db_default is None:
                review_items.append(
                    f"{table_name}.{column.name}: "
                    "ORM server default missing in DB"
                )

            if orm_default is None and db_default is not None:
                review_items.append(
                    f"{table_name}.{column.name}: "
                    f"Additional DB default {db_default}"
                )

            if orm_default is not None and db_default is not None:

                orm_value = normalize_default(
                    orm_default.arg,
                    column.type
                )

                db_value = normalize_default(
                    db_default,
                    column.type
)

                if orm_value != db_value:
                    review_items.append(
                        f"{table_name}.{column.name}: "
                        f"Default comparison "
                        f"DB={db_value}, ORM={orm_value}"
                    )

            if column.autoincrement is True:

                if not db_column.get("autoincrement", False):
                    table_issues.append(
                        f"{column.name}: AUTO_INCREMENT missing"
                    )

        if table_issues:

            for issue in table_issues:
                print(f"  [ISSUE] {issue}")
                issues.append(f"{table_name}: {issue}")

        else:
            print("  [PASS] No definite issues found")

    print("\n" + "=" * 60)
    print("FINAL CONSTRAINT REPORT")
    print("=" * 60)

    print(f"Tables checked: {len(Base.metadata.tables)}")
    print(f"Definite issues: {len(issues)}")
    print(f"Manual review items: {len(review_items)}")

    if issues:

        print("\nISSUES:")

        for index, issue in enumerate(issues, 1):
            print(f"{index}. {issue}")

    if review_items:

        print("\nMANUAL REVIEW:")

        for index, item in enumerate(review_items, 1):
            print(f"{index}. {item}")

    if not issues and not review_items:
        print("\nCONSTRAINT VALIDATION PASSED")

    elif not issues:
        print("\nNO DEFINITE ISSUES - MANUAL REVIEW REQUIRED")

    else:
        print("\nCONSTRAINT VALIDATION FAILED")

    return not issues and not review_items


if __name__ == "__main__":

    success = validate_constraints()

    raise SystemExit(0 if success else 1)

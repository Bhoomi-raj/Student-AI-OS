
import app.models

from sqlalchemy import inspect
from sqlalchemy.orm import configure_mappers

from app.database.base import Base
from app.database.session import engine


def validate_schema():

    configure_mappers()

    inspector = inspect(engine)

    all_database_tables = set(inspector.get_table_names())

    ignored_tables = {"alembic_version"}

    database_tables = all_database_tables - ignored_tables

    orm_tables = set(Base.metadata.tables.keys())

    issues = []

    print("=" * 60)
    print("STUDENT AI OS - DATABASE SCHEMA VALIDATION")
    print("=" * 60)

    print(f"Database tables: {len(database_tables)}")
    print(f"ORM models: {len(orm_tables)}")

    # 1. Validate tables

    missing_tables = orm_tables - database_tables
    extra_tables = database_tables - orm_tables

    for table in sorted(missing_tables):
        issues.append(f"Missing database table: {table}")

    for table in sorted(extra_tables):
        issues.append(f"Missing ORM model: {table}")

    # 2. Validate individual tables

    for table_name in sorted(database_tables & orm_tables):

        print(f"\nChecking: {table_name}")

        table_issues = []

        orm_table = Base.metadata.tables[table_name]

        database_columns = {
            column["name"]: column
            for column in inspector.get_columns(table_name)
        }

        orm_columns = {
            column.name: column
            for column in orm_table.columns
        }

        # Missing columns

        for column in orm_columns.keys() - database_columns.keys():
            table_issues.append(
                f"Missing database column: {column}"
            )

        for column in database_columns.keys() - orm_columns.keys():
            table_issues.append(
                f"Missing ORM column: {column}"
            )

        # 3. Validate column types and nullability

        for name in database_columns.keys() & orm_columns.keys():

            db_column = database_columns[name]
            orm_column = orm_columns[name]

            db_type = str(
                db_column["type"].compile(dialect=engine.dialect)
            ).upper()

            orm_type = str(
                orm_column.type.compile(dialect=engine.dialect)
            ).upper()

            # MySQL represents BOOLEAN as TINYINT(1)

            if db_type == "TINYINT(1)" and orm_type in {
                "BOOLEAN", "BOOL"
            }:
                db_type = orm_type
                        # MySQL treats NUMERIC and DECIMAL as equivalent

            db_type = db_type.replace("NUMERIC(", "DECIMAL(")
            orm_type = orm_type.replace("NUMERIC(", "DECIMAL(")
            if db_type != orm_type:
                table_issues.append(
                    f"{name}: type mismatch "
                    f"(DB={db_type}, ORM={orm_type})"
                )

            if db_column["nullable"] != orm_column.nullable:
                table_issues.append(
                    f"{name}: nullable mismatch "
                    f"(DB={db_column['nullable']}, "
                    f"ORM={orm_column.nullable})"
                )

        # 4. Validate primary keys

        db_primary_keys = set(
            inspector.get_pk_constraint(table_name)
            .get("constrained_columns", [])
        )

        orm_primary_keys = {
            column.name
            for column in orm_table.primary_key.columns
        }

        if db_primary_keys != orm_primary_keys:
            table_issues.append(
                f"Primary key mismatch: "
                f"DB={db_primary_keys}, ORM={orm_primary_keys}"
            )

        # 5. Validate foreign keys

        db_foreign_keys = set()

        for fk in inspector.get_foreign_keys(table_name):

            db_foreign_keys.add((
                tuple(fk["constrained_columns"]),
                fk["referred_table"],
                tuple(fk["referred_columns"]),
                (fk.get("options", {}).get("ondelete")
                 or "RESTRICT").upper()
            ))

        orm_foreign_keys = set()

        for fk in orm_table.foreign_key_constraints:

            orm_foreign_keys.add((
                tuple(element.parent.name for element in fk.elements),
                fk.referred_table.name,
                tuple(element.column.name for element in fk.elements),
                (fk.ondelete or "RESTRICT").upper()
            ))

        if db_foreign_keys != orm_foreign_keys:

            table_issues.append(
                f"Foreign key mismatch: "
                f"DB={db_foreign_keys}, ORM={orm_foreign_keys}"
            )

        # Table result

        if table_issues:

            for issue in table_issues:
                print(f"  [ISSUE] {issue}")
                issues.append(f"{table_name}: {issue}")

        else:
            print("  [PASS] Checked properties match")

    # Final report

    print("\n" + "=" * 60)
    print("FINAL VALIDATION REPORT")
    print("=" * 60)

    print(f"Database tables: {len(database_tables)}")
    print(f"ORM models: {len(orm_tables)}")
    print(f"Total issues: {len(issues)}")

    if issues:

        print("\nSCHEMA VALIDATION FAILED\n")

        for index, issue in enumerate(issues, start=1):
            print(f"{index}. {issue}")

        return False

    print("\nSCHEMA VALIDATION PASSED")

    return True


if __name__ == "__main__":

    success = validate_schema()

    raise SystemExit(0 if success else 1)


from alembic import command
from alembic.config import Config
from alembic.script import ScriptDirectory
from alembic.migration import MigrationContext

from sqlalchemy import create_engine, inspect, text

from app.core.config import settings
from app.database.base import Base

import app.models


INITIAL_SCHEMA_REVISION = "ef80248af89e"


def initialize_database():

    # Prevent accidental execution against the local database.
    if settings.APP_ENV != "production":
        raise RuntimeError(
            "Database initialization requires production environment."
        )

    if not settings.DB_HOST.endswith(".railway.internal"):
        raise RuntimeError(
            "Initialization requires a Railway private database host."
        )

    if settings.DB_NAME != "railway":
        raise RuntimeError(
            "Unexpected database name."
        )

    engine = create_engine(
        settings.MIGRATION_DATABASE_URL,
        pool_pre_ping=True
    )

    alembic_config = Config("alembic.ini")

    try:

        with engine.connect() as connection:

            database_name = connection.execute(
                text("SELECT DATABASE()")
            ).scalar_one()

            if database_name != settings.DB_NAME:
                raise RuntimeError("Database name mismatch.")

            existing_tables = set(
                inspect(connection).get_table_names()
            )

            expected_tables = set(Base.metadata.tables.keys())

            print(f"Connected to database: {database_name}")
            print(f"Registered models: {len(expected_tables)}")

            if not expected_tables:
                raise RuntimeError("No database models registered.")

            if existing_tables:

                migration_context = MigrationContext.configure(
                    connection
                )

                current_heads = migration_context.get_current_heads()

                known_revisions = {
                    revision.revision
                    for revision in ScriptDirectory
                    .from_config(alembic_config)
                    .walk_revisions()
                }

                if (
                    len(current_heads) != 1
                    or current_heads[0] not in known_revisions
                ):
                    raise RuntimeError(
                        "Database is not empty and has no valid "
                        "migration revision. Manual inspection required."
                    )

                if (
                    current_heads[0] == INITIAL_SCHEMA_REVISION
                    and not expected_tables.issubset(existing_tables)
                ):
                    raise RuntimeError(
                        "Existing database schema is incomplete."
                    )

                print("Existing managed database detected.")

            else:

                script = ScriptDirectory.from_config(alembic_config)

                if script.get_current_head() != INITIAL_SCHEMA_REVISION:
                    raise RuntimeError(
                        "Bootstrap revision needs to be reviewed."
                    )

                print("Empty database detected.")
                print("Creating database tables...")

                Base.metadata.create_all(bind=connection)

                connection.commit()

                created_tables = set(
                    inspect(connection).get_table_names()
                )

                missing_tables = expected_tables - created_tables

                if missing_tables:
                    raise RuntimeError(
                        f"Missing tables: {sorted(missing_tables)}"
                    )

                print(f"Created {len(expected_tables)} tables.")

        if not existing_tables:

            command.stamp(
                alembic_config,
                INITIAL_SCHEMA_REVISION
            )

            print("Initial migration revision recorded.")

        command.upgrade(alembic_config, "head")

        print("Database initialization successful.")

    finally:
        engine.dispose()


if __name__ == "__main__":
    initialize_database()

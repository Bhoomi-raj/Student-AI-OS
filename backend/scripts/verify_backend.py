
import sys

from collections import Counter

from sqlalchemy import inspect, text

from app.main import app

from app.core.config import settings

from app.database.base import Base

from app.database.session import engine

import app.models


results = []


def report(name, passed, details=""):

    results.append(passed)

    status = "PASS" if passed else "FAIL"

    print(f"[{status}] {name}")

    if details:
        print(f"       {details}")


# ==========================================
# APPLICATION CONFIGURATION
# ==========================================

def verify_configuration():

    report(
        "Application configuration",
        bool(settings.APP_NAME),
        settings.APP_NAME
    )

    report(
        "JWT configuration",
        len(settings.JWT_SECRET_KEY) >= 32,
        "JWT secret must contain at least 32 characters"
    )

    report(
        "Database configuration",
        settings.DB_NAME == "student_ai_os_v2",
        settings.DB_NAME
    )

    report(
        "CORS configuration",
        bool(settings.CORS_ORIGINS)
    )

    print(
        "       Rate limiting:",
        settings.RATE_LIMIT_ENABLED
    )

    print(
        "       LLM enabled:",
        settings.LLM_ENABLED
    )


# ==========================================
# DATABASE CONNECTION
# ==========================================

def verify_database():

    try:

        with engine.connect() as connection:

            value = connection.execute(
                text("SELECT 1")
            ).scalar()

            database = connection.execute(
                text("SELECT DATABASE()")
            ).scalar()

        report(
            "Database connectivity",
            value == 1,
            database
        )

    except Exception as exc:

        report(
            "Database connectivity",
            False,
            type(exc).__name__
        )


# ==========================================
# DATABASE TABLES
# ==========================================

def verify_tables():

    try:

        inspector = inspect(engine)

        database_tables = set(
            inspector.get_table_names()
        )

        model_tables = set(
            Base.metadata.tables.keys()
        )

        missing_tables = (
            model_tables - database_tables
        )

        unexpected_tables = (
            database_tables
            - model_tables
            - {"alembic_version"}
        )

        report(
            "ORM table synchronization",
            not missing_tables,
            f"ORM tables: {len(model_tables)} | "
            f"Database tables: {len(database_tables)}"
        )

        print(
            "       Missing tables:",
            sorted(missing_tables)
        )

        print(
            "       Unexpected tables:",
            sorted(unexpected_tables)
        )

        report(
            "Alembic version table",
            "alembic_version" in database_tables
        )

    except Exception as exc:

        report(
            "Database table verification",
            False,
            type(exc).__name__
        )


# ==========================================
# API ENDPOINTS
# ==========================================

def verify_endpoints():

    paths = app.openapi()["paths"]

    required_endpoints = {

        "/api/v1/auth/login": "post",

        "/api/v1/auth/register": "post",

        "/api/v1/tasks": "get",

        "/api/v1/goals": "get",

        "/api/v1/reminders": "get",

        "/api/v1/study-sessions": "get",

        "/api/v1/study-plans": "get",

        "/api/v1/career-goals": "get",

        "/api/v1/student-skills": "get",

        "/api/v1/roadmaps": "get",

        "/api/v1/projects": "get",

        "/api/v1/resources": "get",

        "/api/v1/career/dashboard": "get",

        "/api/v1/ai/conversations": "get",

        "/api/v1/ai/recommendations": "get",

        "/api/v1/ai/chat": "post",

        "/api/v1/ai/chat/availability": "get",

        "/api/v1/dashboard": "get"
    }

    for path, method in required_endpoints.items():

        exists = (
            path in paths
            and method in paths[path]
        )

        report(
            f"{method.upper()} {path}",
            exists
        )

    methods = Counter()

    for operations in paths.values():

        for method in operations:

            if method in {
                "get",
                "post",
                "put",
                "patch",
                "delete",
                "head",
                "options"
            }:

                methods[method.upper()] += 1

    print("\nAPI STATISTICS")

    print("-" * 50)

    print("Total paths:", len(paths))

    print(
        "Total operations:",
        sum(methods.values())
    )

    for method, count in methods.items():

        print(f"{method}: {count}")


# ==========================================
# MIDDLEWARE VERIFICATION
# ==========================================

def verify_middleware():

    registered = {

        item.cls.__name__

        for item in app.user_middleware
    }

    required = {

        "RequestLoggingMiddleware",

        "SecurityHeadersMiddleware",

        "CORSMiddleware"
    }

    if settings.RATE_LIMIT_ENABLED:

        required.add("RateLimitMiddleware")

    for name in sorted(required):

        report(
            name,
            name in registered
        )


# ==========================================
# MAIN VERIFICATION
# ==========================================

def main():

    print("=" * 60)

    print("STUDENT AI OS - BACKEND VERIFICATION")

    print("=" * 60)

    verify_configuration()

    verify_database()

    verify_tables()

    verify_endpoints()

    verify_middleware()

    passed = sum(results)

    failed = len(results) - passed

    print("\n" + "=" * 60)

    print("VERIFICATION SUMMARY")

    print("Total checks:", len(results))

    print("Passed:", passed)

    print("Failed:", failed)

    print("=" * 60)

    if failed:

        print(
            "Backend requires further verification."
        )

        sys.exit(1)

    print(
        "All automated verification checks passed."
    )


if __name__ == "__main__":

    main()

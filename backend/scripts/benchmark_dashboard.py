
import argparse
import time
import statistics

from sqlalchemy import event

from app.database.session import (
    engine,
    SessionLocal
)

from app.services.dashboard_service import (
    get_student_dashboard
)


def benchmark_dashboard(
    user_id: int,
    iterations: int = 10
):

    query_count = 0

    query_times = []

    execution_times = []

    query_counts = []


    def before_cursor_execute(
        conn,
        cursor,
        statement,
        parameters,
        context,
        executemany
    ):

        context._benchmark_start = (
            time.perf_counter()
        )


    def after_cursor_execute(
        conn,
        cursor,
        statement,
        parameters,
        context,
        executemany
    ):

        nonlocal query_count

        query_count += 1

        duration = (
            time.perf_counter()
            - context._benchmark_start
        ) * 1000

        query_times.append(duration)


    # Warm up database connection

    with SessionLocal() as db:

        get_student_dashboard(
            db=db,
            user_id=user_id
        )


    event.listen(
        engine,
        "before_cursor_execute",
        before_cursor_execute
    )

    event.listen(
        engine,
        "after_cursor_execute",
        after_cursor_execute
    )

    try:

        for index in range(iterations):

            query_count = 0

            start = time.perf_counter()

            with SessionLocal() as db:

                get_student_dashboard(
                    db=db,
                    user_id=user_id
                )

            duration = (
                time.perf_counter() - start
            ) * 1000

            execution_times.append(duration)

            query_counts.append(query_count)

            print(
                f"Run {index + 1}: "
                f"{duration:.2f} ms | "
                f"{query_count} queries"
            )

    finally:

        event.remove(
            engine,
            "before_cursor_execute",
            before_cursor_execute
        )

        event.remove(
            engine,
            "after_cursor_execute",
            after_cursor_execute
        )

    print("\nBENCHMARK SUMMARY")

    print("-" * 50)

    print(
        "Average execution time:",
        round(
            statistics.mean(execution_times),
            2
        ),
        "ms"
    )

    print(
        "Median execution time:",
        round(
            statistics.median(execution_times),
            2
        ),
        "ms"
    )

    print(
        "Minimum execution time:",
        round(min(execution_times), 2),
        "ms"
    )

    print(
        "Maximum execution time:",
        round(max(execution_times), 2),
        "ms"
    )

    print(
        "Average SQL queries:",
        round(statistics.mean(query_counts), 2)
    )

    print(
        "Average SQL execution time:",
        round(
            statistics.mean(query_times),
            2
        ) if query_times else 0,
        "ms"
    )


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--user-id",
        type=int,
        required=True
    )

    parser.add_argument(
        "--iterations",
        type=int,
        default=10
    )

    args = parser.parse_args()

    if args.user_id <= 0:
        parser.error("User ID must be positive")

    if not 1 <= args.iterations <= 100:
        parser.error(
            "Iterations must be between 1 and 100"
        )

    benchmark_dashboard(
        user_id=args.user_id,
        iterations=args.iterations
    )

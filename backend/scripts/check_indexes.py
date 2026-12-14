
from sqlalchemy import text

from app.database.session import engine


def check_indexes():

    query = text("""
        SELECT
            table_name,
            index_name,
            non_unique,
            GROUP_CONCAT(
                column_name
                ORDER BY seq_in_index
                SEPARATOR ', '
            ) AS indexed_columns
        FROM information_schema.statistics
        WHERE table_schema = DATABASE()
        GROUP BY
            table_name,
            index_name,
            non_unique
        ORDER BY
            table_name,
            index_name
    """)

    with engine.connect() as connection:

        rows = connection.execute(
            query
        ).mappings().all()

    current_table = None

    for row in rows:

        if current_table != row["table_name"]:

            current_table = row["table_name"]

            print(f"\nTABLE: {current_table}")
            print("-" * 60)

        index_type = (
            "UNIQUE"
            if row["non_unique"] == 0
            else "INDEX"
        )

        print(
            f'{row["index_name"]:<35}'
            f'{index_type:<10}'
            f'{row["indexed_columns"]}'
        )

    print("\nTotal indexes:", len(rows))


if __name__ == "__main__":

    check_indexes()

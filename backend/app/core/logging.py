
import logging
import sys


def configure_logging():

    logger = logging.getLogger(
        "student_ai_os"
    )

    logger.setLevel(logging.INFO)

    logger.propagate = False

    if logger.handlers:
        return

    handler = logging.StreamHandler(
        sys.stdout
    )

    formatter = logging.Formatter(

        fmt=(
            "%(asctime)s | "
            "%(levelname)s | "
            "%(name)s | "
            "%(message)s"
        ),

        datefmt="%Y-%m-%d %H:%M:%S"
    )

    handler.setFormatter(formatter)

    logger.addHandler(handler)

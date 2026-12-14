from decimal import Decimal


# Illustrative grading policy.
# Replace with university-specific rules.

GRADE_SCALE = (
    (90, "O", 10),
    (80, "A+", 9),
    (70, "A", 8),
    (60, "B+", 7),
    (50, "B", 6),
    (45, "C", 5),
    (40, "P", 4),
    (0, "F", 0)
)


def calculate_percentage(
    obtained_marks,
    total_marks
):

    obtained = Decimal(str(obtained_marks))
    total = Decimal(str(total_marks))

    if total <= 0:
        return None

    if obtained < 0 or obtained > total:
        raise ValueError("Invalid obtained marks")

    return float(
        obtained / total * 100
    )


def calculate_grade(percentage):

    if percentage is None:
        return None

    if not 0 <= percentage <= 100:
        raise ValueError("Invalid percentage")

    for minimum, grade, points in GRADE_SCALE:

        if percentage >= minimum:

            return {
                "grade": grade,
                "grade_point": points
            }

    return None


def calculate_sgpa(subjects):

    if not subjects:
        return None

    weighted_points = Decimal("0")
    total_credits = Decimal("0")

    for subject in subjects:

        credits = Decimal(
            str(subject["credits"])
        )

        grade_point = subject.get("grade_point")

        if credits < 0:
            raise ValueError("Invalid credits")

        if credits == 0:
            continue

        if grade_point is None:
            return None

        points = Decimal(str(grade_point))

        if not 0 <= points <= 10:
            raise ValueError("Invalid grade point")

        weighted_points += credits * points
        total_credits += credits

    if total_credits == 0:
        return None

    return round(
        float(weighted_points / total_credits),
        2
    )


def calculate_cgpa(semesters):

    if not semesters:
        return None

    weighted_sgpa = Decimal("0")
    total_credits = Decimal("0")

    for semester in semesters:

        sgpa = semester.get("sgpa")

        credits = Decimal(
            str(semester["credits"])
        )

        if credits < 0:
            raise ValueError("Invalid credits")

        if credits == 0:
            continue

        if sgpa is None:
            return None

        points = Decimal(str(sgpa))

        if not 0 <= points <= 10:
            raise ValueError("Invalid SGPA")

        weighted_sgpa += points * credits
        total_credits += credits

    if total_credits == 0:
        return None

    return round(
        float(weighted_sgpa / total_credits),
        2
    )
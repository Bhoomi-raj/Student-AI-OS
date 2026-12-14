import math


def analyze_attendance(
    attended: int,
    total: int,
    target: float = 75,
):

    if not 0 < target < 100:
        raise ValueError("Invalid attendance target")

    if attended < 0 or total < attended:
        raise ValueError("Invalid attendance records")

    if total == 0:
        return {
            "attendance_percentage": None,
            "risk_level": "unknown",
            "classes_required": 0,
            "safe_absences": 0,
        }

    percentage = attended / total * 100

    target_ratio = target / 100

    required = max(
        0,
        math.ceil(
            (target_ratio * total - attended)
            / (1 - target_ratio)
        ),
    )

    safe_absences = max(
        0,
        math.floor(
            attended / target_ratio - total
        ),
    )

    if percentage < target - 15:
        risk = "critical"

    elif percentage < target:
        risk = "high"

    elif percentage < target + 10:
        risk = "medium"

    else:
        risk = "low"

    return {
        "attendance_percentage": round(
            percentage, 2
        ),
        "target_percentage": target,
        "risk_level": risk,
        "classes_required": required,
        "safe_absences": safe_absences,
    }
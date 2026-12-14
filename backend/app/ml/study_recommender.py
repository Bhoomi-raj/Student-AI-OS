def calculate_subject_priority(
    marks_percentage=None,
    attendance_percentage=None,
    days_until_exam=None,
    pending_assignments=0,
):

    factors = []

    if marks_percentage is not None:

        weakness = max(
            0,
            min(100, 100 - marks_percentage),
        )

        factors.append((weakness, 0.40))

    if attendance_percentage is not None:

        attendance_risk = max(
            0,
            min(100, 100 - attendance_percentage),
        )

        factors.append((attendance_risk, 0.20))

    if days_until_exam is not None:

        urgency = max(
            0,
            100 - max(0, days_until_exam) * 7,
        )

        factors.append((urgency, 0.30))

    workload = min(
        100,
        max(0, pending_assignments) * 25,
    )

    factors.append((workload, 0.10))

    score = sum(
        value * weight
        for value, weight in factors
    ) / sum(
        weight for _, weight in factors
    )

    return round(score, 2)


def recommend_study(subjects):

    recommendations = []

    for subject in subjects:

        score = calculate_subject_priority(
            marks_percentage=subject.get(
                "marks_percentage"
            ),
            attendance_percentage=subject.get(
                "attendance_percentage"
            ),
            days_until_exam=subject.get(
                "days_until_exam"
            ),
            pending_assignments=subject.get(
                "pending_assignments", 0
            ),
        )

        if score >= 70:
            priority = "critical"
            minutes = 120

        elif score >= 50:
            priority = "high"
            minutes = 90

        elif score >= 30:
            priority = "medium"
            minutes = 60

        else:
            priority = "low"
            minutes = 30

        recommendations.append({
            "subject_id": subject["subject_id"],
            "subject_name": subject["subject_name"],
            "priority_score": score,
            "priority": priority,
            "recommended_minutes": minutes,
        })

    return sorted(
        recommendations,
        key=lambda item: item["priority_score"],
        reverse=True,
    )

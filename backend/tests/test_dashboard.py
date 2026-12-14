
from datetime import date, datetime, time, timezone

import pytest

from app.schemas.dashboard import (
    DashboardProfile,
    AcademicDashboardSummary,
    ProductivityDashboardSummary,
    CareerDashboardSummary,
    AIDashboardSummary
)

from app.services.dashboard_service import (
    percentage,
    normalize_deadline,
    build_dashboard_alerts
)


BASE = "/api/v1/dashboard"


# ==========================================
# PERCENTAGE CALCULATION
# ==========================================

@pytest.mark.parametrize(
    "numerator,denominator,expected",
    [
        (0, 0, 0.0),
        (0, 100, 0.0),
        (50, 100, 50.0),
        (100, 100, 100.0),
        (1, 3, 33.33),
        (3, 4, 75.0),
        (120, 100, 120.0)
    ]
)
def test_percentage(
    numerator,
    denominator,
    expected
):

    assert percentage(
        numerator,
        denominator
    ) == expected


# ==========================================
# DEADLINE NORMALIZATION
# ==========================================

def test_normalize_date():

    value = date(2026, 12, 20)

    result = normalize_deadline(value)

    assert result == datetime.combine(
        value,
        time.max
    )


def test_normalize_datetime():

    value = datetime(
        2026, 12, 20, 10, 30
    )

    assert normalize_deadline(value) == value


def test_normalize_timezone():

    value = datetime(
        2026, 12, 20, 10, 30,
        tzinfo=timezone.utc
    )

    result = normalize_deadline(value)

    assert result.tzinfo is None

    assert result == datetime(
        2026, 12, 20, 10, 30
    )


# ==========================================
# DEFAULT SCHEMAS
# ==========================================

def test_default_profile():

    result = DashboardProfile(
        user_id=1
    )

    assert result.user_id == 1
    assert result.full_name is None


def test_default_academic_summary():

    result = AcademicDashboardSummary()

    assert result.total_subjects == 0
    assert result.attendance_percentage is None
    assert result.average_exam_percentage is None


def test_default_productivity_summary():

    result = ProductivityDashboardSummary()

    assert result.total_tasks == 0
    assert result.today_study_minutes == 0


def test_default_career_summary():

    result = CareerDashboardSummary()

    assert result.total_skills == 0
    assert result.career_readiness_score is None

    assert result.career_readiness_level == (
        "insufficient_data"
    )


def test_default_ai_summary():

    result = AIDashboardSummary()

    assert result.total_conversations == 0
    assert result.pending_recommendations == 0
    assert result.ai_available is False


# ==========================================
# ALERT HELPERS
# ==========================================

def create_alerts(
    academic=None,
    productivity=None,
    career=None,
    ai=None
):

    return build_dashboard_alerts(

        academic=(
            academic or AcademicDashboardSummary()
        ),

        productivity=(
            productivity or ProductivityDashboardSummary()
        ),

        career=(
            career or CareerDashboardSummary()
        ),

        ai=(
            ai or AIDashboardSummary()
        )
    )


# ==========================================
# DASHBOARD ALERTS
# ==========================================

def test_no_alerts():

    assert create_alerts() == []


def test_attendance_alert():

    alerts = create_alerts(
        academic=AcademicDashboardSummary(
            subjects_at_risk=2
        )
    )

    assert len(alerts) == 1

    assert alerts[0].priority == "critical"

    assert alerts[0].category == "academic"


def test_upcoming_exam_alert():

    alerts = create_alerts(
        academic=AcademicDashboardSummary(
            upcoming_exams=3
        )
    )

    assert len(alerts) == 1

    assert alerts[0].priority == "high"


def test_overdue_task_alert():

    alerts = create_alerts(
        productivity=ProductivityDashboardSummary(
            overdue_tasks=4
        )
    )

    assert len(alerts) == 1

    assert alerts[0].category == "productivity"


def test_skill_gap_alert():

    alerts = create_alerts(
        career=CareerDashboardSummary(
            target_skills=5,
            completed_target_skills=2
        )
    )

    assert len(alerts) == 1

    assert alerts[0].category == "career"

    assert alerts[0].priority == "medium"


def test_completed_target_skills_no_alert():

    alerts = create_alerts(
        career=CareerDashboardSummary(
            target_skills=5,
            completed_target_skills=5
        )
    )

    assert alerts == []


def test_critical_ai_alert():

    alerts = create_alerts(
        ai=AIDashboardSummary(
            critical_recommendations=2
        )
    )

    assert len(alerts) == 1

    assert alerts[0].priority == "critical"

    assert alerts[0].category == "ai"


def test_alert_priority_order():

    alerts = create_alerts(

        academic=AcademicDashboardSummary(
            subjects_at_risk=1,
            upcoming_exams=2
        ),

        productivity=ProductivityDashboardSummary(
            overdue_tasks=3
        ),

        career=CareerDashboardSummary(
            target_skills=5,
            completed_target_skills=2
        ),

        ai=AIDashboardSummary(
            critical_recommendations=1
        )
    )

    assert len(alerts) == 5

    assert [
        item.priority for item in alerts
    ] == [
        "critical",
        "critical",
        "high",
        "high",
        "medium"
    ]


# ==========================================
# AUTHENTICATION
# ==========================================

def test_dashboard_requires_authentication(
    client
):

    response = client.get(BASE)

    assert response.status_code == 401


# ==========================================
# DASHBOARD API
# ==========================================

def test_dashboard_success(
    client,
    auth_headers
):

    response = client.get(
        BASE,
        headers=auth_headers
    )

    assert response.status_code == 200


def test_dashboard_response_structure(
    client,
    auth_headers
):

    response = client.get(
        BASE,
        headers=auth_headers
    )

    assert response.status_code == 200

    data = response.json()

    expected_fields = {

        "profile",
        "academic",
        "productivity",
        "career",
        "ai",
        "alerts",
        "upcoming_deadlines",
        "overdue_deadlines",
        "generated_at"
    }

    assert expected_fields.issubset(
        data.keys()
    )


def test_dashboard_profile_ownership(
    client,
    auth_headers,
    test_user
):

    response = client.get(
        BASE,
        headers=auth_headers
    )

    assert response.status_code == 200

    assert response.json()["profile"]["user_id"] == (
        test_user.user_id
    )


def test_dashboard_second_user(
    client,
    second_auth_headers,
    second_user
):

    response = client.get(
        BASE,
        headers=second_auth_headers
    )

    assert response.status_code == 200

    assert response.json()["profile"]["user_id"] == (
        second_user.user_id
    )


# ==========================================
# QUERY VALIDATION
# ==========================================

@pytest.mark.parametrize(
    "days",
    [0, -1, 366, 1000, "invalid"]
)
def test_invalid_upcoming_days(
    client,
    auth_headers,
    days
):

    response = client.get(
        f"{BASE}?upcoming_days={days}",
        headers=auth_headers
    )

    assert response.status_code == 422


@pytest.mark.parametrize(
    "days",
    [1, 7, 30, 90, 365]
)
def test_valid_upcoming_days(
    client,
    auth_headers,
    days
):

    response = client.get(
        f"{BASE}?upcoming_days={days}",
        headers=auth_headers
    )

    assert response.status_code == 200


# ==========================================
# DASHBOARD DATA PRIVACY
# ==========================================

def test_dashboard_no_sensitive_fields(
    client,
    auth_headers
):

    response = client.get(
        BASE,
        headers=auth_headers
    )

    assert response.status_code == 200

    def collect_keys(value):

        keys = set()

        if isinstance(value, dict):

            keys.update(value.keys())

            for item in value.values():
                keys.update(collect_keys(item))

        elif isinstance(value, list):

            for item in value:
                keys.update(collect_keys(item))

        return keys

    forbidden_fields = {
        "password",
        "password_hash",
        "access_token",
        "refresh_token",
        "api_key",
        "llm_api_key",
        "message_metadata"
    }

    assert forbidden_fields.isdisjoint(
        collect_keys(response.json())
    )


# ==========================================
# DASHBOARD SYNCHRONIZATION
# ==========================================

def test_dashboard_task_synchronization(
    client,
    auth_headers
):

    before = client.get(
        BASE,
        headers=auth_headers
    )

    assert before.status_code == 200

    initial_count = before.json()[
        "productivity"
    ]["total_tasks"]

    response = client.post(
        "/api/v1/tasks",
        headers=auth_headers,
        json={
            "title": "Dashboard Test Task",
            "category": "academic",
            "priority": "high"
        }
    )

    assert response.status_code == 201

    after = client.get(
        BASE,
        headers=auth_headers
    )

    assert after.status_code == 200

    assert after.json()[
        "productivity"
    ]["total_tasks"] == initial_count + 1


def test_dashboard_project_synchronization(
    client,
    auth_headers
):

    before = client.get(
        BASE,
        headers=auth_headers
    )

    assert before.status_code == 200

    initial_count = before.json()[
        "career"
    ]["total_projects"]

    response = client.post(
        "/api/v1/projects",
        headers=auth_headers,
        json={
            "title": "Dashboard Test Project",
            "project_type": "personal"
        }
    )

    assert response.status_code == 201

    after = client.get(
        BASE,
        headers=auth_headers
    )

    assert after.status_code == 200

    assert after.json()[
        "career"
    ]["total_projects"] == initial_count + 1


def test_dashboard_conversation_synchronization(
    client,
    auth_headers
):

    before = client.get(
        BASE,
        headers=auth_headers
    )

    assert before.status_code == 200

    initial_count = before.json()[
        "ai"
    ]["total_conversations"]

    response = client.post(
        "/api/v1/ai/conversations",
        headers=auth_headers,
        json={
            "title": "Dashboard Test Conversation"
        }
    )

    assert response.status_code == 201

    after = client.get(
        BASE,
        headers=auth_headers
    )

    assert after.status_code == 200

    assert after.json()[
        "ai"
    ]["total_conversations"] == initial_count + 1


# ==========================================
# CROSS USER DATA ISOLATION
# ==========================================

def test_dashboard_data_isolation(
    client,
    auth_headers,
    second_auth_headers
):

    before = client.get(
        BASE,
        headers=second_auth_headers
    )

    assert before.status_code == 200

    initial_count = before.json()[
        "productivity"
    ]["total_tasks"]

    response = client.post(
        "/api/v1/tasks",
        headers=auth_headers,
        json={
            "title": "Private Student Task",
            "category": "academic",
            "priority": "medium"
        }
    )

    assert response.status_code == 201

    after = client.get(
        BASE,
        headers=second_auth_headers
    )

    assert after.status_code == 200

    assert after.json()[
        "productivity"
    ]["total_tasks"] == initial_count

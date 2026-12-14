from datetime import datetime, timedelta, date

import pytest


BASE_URL = "/api/v1/productivity"
TASKS_URL = "/api/v1/tasks"
SESSIONS_URL = "/api/v1/study-sessions"
GOALS_URL = "/api/v1/goals"
REMINDERS_URL = "/api/v1/reminders"
PLANS_URL = "/api/v1/study-plans"


# ==========================================
# Helper Functions
# ==========================================

def create_record(client, headers, url, payload):

    response = client.post(
        url,
        headers=headers,
        json=payload,
    )

    assert response.status_code == 201, response.text

    return response.json()


def get_analytics(client, headers):

    response = client.get(
        f"{BASE_URL}/analytics",
        headers=headers,
    )

    assert response.status_code == 200, response.text

    return response.json()


# ==========================================
# Fixtures
# ==========================================

@pytest.fixture
def analytics_tasks(client, auth_headers):

    records = []

    for status in [
        "pending",
        "in_progress",
        "completed",
        "cancelled",
    ]:

        task = create_record(
            client,
            auth_headers,
            TASKS_URL,
            {
                "title": f"Analytics Task {status}",
                "category": "academic",
                "priority": "high",
                "status": status,
                "estimated_minutes": 60,
            },
        )

        records.append(task)

    return records


@pytest.fixture
def analytics_sessions(client, auth_headers):

    start = datetime.combine(
        date.today(),
        datetime.min.time(),
    )

    records = []

    for index, duration in enumerate([60, 90, 30]):

        start_time = start + timedelta(hours=index * 2)

        end_time = start_time + timedelta(
            minutes=duration
        )

        session = create_record(
            client,
            auth_headers,
            SESSIONS_URL,
            {
                "title": f"Analytics Session {index}",
                "category": "academic",
                "session_type": "normal",
                "start_time": start_time.isoformat(),
                "end_time": end_time.isoformat(),
                "break_minutes": 0,
                "focus_rating": 4,
                "status": "completed",
            },
        )

        records.append(session)

    return records


@pytest.fixture
def analytics_goals(client, auth_headers):

    records = []

    for index, progress in enumerate([0, 50, 100]):

        goal = create_record(
            client,
            auth_headers,
            GOALS_URL,
            {
                "title": f"Analytics Goal {index}",
                "category": "dsa",
                "goal_type": "short_term",
                "period": "monthly",
                "target_value": 100,
                "current_value": progress,
                "unit": "problems",
                "start_date": date.today().isoformat(),
                "target_date": (
                    date.today() + timedelta(days=30)
                ).isoformat(),
                "priority": "high",
            },
        )

        records.append(goal)

    return records


@pytest.fixture
def analytics_reminders(client, auth_headers):

    records = []

    for index in range(3):

        reminder = create_record(
            client,
            auth_headers,
            REMINDERS_URL,
            {
                "title": f"Analytics Reminder {index}",
                "reminder_type": "academic",
                "reminder_time": (
                    datetime.now() + timedelta(days=1)
                ).isoformat(),
                "priority": "medium",
                "notification_type": "in_app",
            },
        )

        records.append(reminder)

    for reminder, status in zip(
        records[1:],
        ["completed", "cancelled"],
    ):

        response = client.patch(
            f"{REMINDERS_URL}/{reminder['reminder_id']}/status",
            headers=auth_headers,
            json={"status": status},
        )

        assert response.status_code == 200, response.text

    return records


@pytest.fixture
def analytics_plan(client, auth_headers):

    today = date.today().isoformat()

    return create_record(
        client,
        auth_headers,
        PLANS_URL,
        {
            "title": "Analytics Study Plan",
            "category": "mixed",
            "plan_type": "daily",
            "start_date": today,
            "end_date": today,
            "target_study_minutes": 120,
            "generated_by": "manual",
            "items": [
                {
                    "title": "Practice DSA",
                    "scheduled_date": today,
                    "start_time": "09:00:00",
                    "end_time": "10:00:00",
                    "block_type": "study",
                    "category": "dsa",
                    "priority": "high",
                },
                {
                    "title": "Break",
                    "scheduled_date": today,
                    "start_time": "10:00:00",
                    "end_time": "10:15:00",
                    "block_type": "break",
                    "priority": "low",
                },
                {
                    "title": "Revise DBMS",
                    "scheduled_date": today,
                    "start_time": "10:15:00",
                    "end_time": "11:15:00",
                    "block_type": "study",
                    "category": "academic",
                    "priority": "medium",
                },
            ],
        },
    )


# ==========================================
# 1. Endpoint Availability
# ==========================================

@pytest.mark.parametrize(
    "endpoint",
    ["overview", "analytics", "insights"],
)
def test_productivity_endpoints(
    client,
    auth_headers,
    endpoint,
):

    response = client.get(
        f"{BASE_URL}/{endpoint}",
        headers=auth_headers,
    )

    assert response.status_code == 200, response.text


# ==========================================
# 2. Empty User Analytics
# ==========================================

def test_empty_user_analytics(client, auth_headers):

    data = get_analytics(client, auth_headers)

    assert data["tasks"]["total_tasks"] == 0
    assert data["study"]["total_sessions"] == 0
    assert data["study"]["total_study_minutes"] == 0
    assert data["goals"]["total_goals"] == 0
    assert data["reminders"]["total_reminders"] == 0
    assert data["study_plans"]["total_plans"] == 0


# ==========================================
# 3. Overview Response Structure
# ==========================================

def test_overview_structure(client, auth_headers):

    response = client.get(
        f"{BASE_URL}/overview",
        headers=auth_headers,
    )

    assert response.status_code == 200

    data = response.json()

    required_fields = [
        "tasks",
        "study_sessions",
        "goals",
        "reminders",
        "study_plans",
        "analytics",
    ]

    for field in required_fields:
        assert field in data


# ==========================================
# 4. Analytics Response Structure
# ==========================================

def test_analytics_structure(client, auth_headers):

    data = get_analytics(client, auth_headers)

    required_fields = [
        "tasks",
        "study",
        "goals",
        "reminders",
        "study_plans",
        "weekly_activity",
        "monthly_activity",
        "category_activity",
        "insights",
    ]

    for field in required_fields:
        assert field in data


# ==========================================
# 5. Task Statistics
# ==========================================

def test_task_statistics(
    client,
    auth_headers,
    analytics_tasks,
):

    data = get_analytics(client, auth_headers)["tasks"]

    assert data["total_tasks"] == 4
    assert data["pending_tasks"] == 1
    assert data["in_progress_tasks"] == 1
    assert data["completed_tasks"] == 1
    assert data["cancelled_tasks"] == 1


# ==========================================
# 6. Task Completion Percentage
# ==========================================

def test_task_completion_percentage(
    client,
    auth_headers,
    analytics_tasks,
):

    data = get_analytics(client, auth_headers)["tasks"]

    # Cancelled tasks are excluded.
    expected = 1 / 3 * 100

    assert float(
        data["completion_percentage"]
    ) == pytest.approx(expected, abs=0.01)


# ==========================================
# 7. Overdue Tasks
# ==========================================

def test_overdue_tasks(client, auth_headers):

    create_record(
        client,
        auth_headers,
        TASKS_URL,
        {
            "title": "Overdue Task",
            "category": "academic",
            "priority": "high",
            "status": "pending",
            "deadline": (
                datetime.now() - timedelta(days=1)
            ).isoformat(),
        },
    )

    data = get_analytics(client, auth_headers)["tasks"]

    assert data["overdue_tasks"] == 1


# ==========================================
# 8. Study Session Statistics
# ==========================================

def test_study_session_statistics(
    client,
    auth_headers,
    analytics_sessions,
):

    data = get_analytics(client, auth_headers)["study"]

    assert data["total_sessions"] == 3
    assert data["completed_sessions"] == 3
    assert data["total_study_minutes"] == 180


# ==========================================
# 9. Daily Study Minutes
# ==========================================

def test_today_study_minutes(
    client,
    auth_headers,
    analytics_sessions,
):

    data = get_analytics(client, auth_headers)["study"]

    assert data["today_study_minutes"] == 180


# ==========================================
# 10. Average Study Duration
# ==========================================

def test_average_study_duration(
    client,
    auth_headers,
    analytics_sessions,
):

    data = get_analytics(client, auth_headers)["study"]

    assert float(data["average_session_minutes"]) == 60


# ==========================================
# 11. Average Focus Rating
# ==========================================

def test_average_focus_rating(
    client,
    auth_headers,
    analytics_sessions,
):

    data = get_analytics(client, auth_headers)["study"]

    assert float(data["average_focus_rating"]) == 4


# ==========================================
# 12. Study Duration Excludes Breaks
# ==========================================

def test_study_duration_excludes_breaks(
    client,
    auth_headers,
):

    end = datetime.now()
    start = end - timedelta(minutes=90)

    create_record(
        client,
        auth_headers,
        SESSIONS_URL,
        {
            "title": "Session With Break",
            "category": "academic",
            "session_type": "normal",
            "start_time": start.isoformat(),
            "end_time": end.isoformat(),
            "break_minutes": 15,
            "status": "completed",
        },
    )

    data = get_analytics(client, auth_headers)["study"]

    assert data["total_study_minutes"] == 75


# ==========================================
# 13. Ongoing Sessions Excluded From Duration
# ==========================================

def test_ongoing_session_excluded(
    client,
    auth_headers,
):

    create_record(
        client,
        auth_headers,
        SESSIONS_URL,
        {
            "title": "Ongoing Session",
            "category": "academic",
            "session_type": "normal",
            "start_time": datetime.now().isoformat(),
            "status": "ongoing",
        },
    )

    data = get_analytics(client, auth_headers)["study"]

    assert data["total_sessions"] == 1
    assert data["completed_sessions"] == 0
    assert data["total_study_minutes"] == 0


# ==========================================
# 14. Weekly Activity
# ==========================================

def test_weekly_activity(
    client,
    auth_headers,
    analytics_sessions,
):

    data = get_analytics(client, auth_headers)

    activity = data["weekly_activity"]

    assert len(activity) == 7

    assert sum(
        day["study_minutes"] for day in activity
    ) == 180


# ==========================================
# 15. Monthly Activity
# ==========================================

def test_monthly_activity(
    client,
    auth_headers,
    analytics_sessions,
):

    data = get_analytics(client, auth_headers)

    activity = data["monthly_activity"]

    assert len(activity) == 30

    assert sum(
        day["study_minutes"] for day in activity
    ) == 180


# ==========================================
# 16. Category Activity
# ==========================================

def test_category_activity(
    client,
    auth_headers,
    analytics_sessions,
):

    data = get_analytics(client, auth_headers)

    academic = next(
        item
        for item in data["category_activity"]
        if item["category"] == "academic"
    )

    assert academic["study_minutes"] == 180
    assert academic["total_sessions"] == 3


# ==========================================
# 17. Study Streak
# ==========================================

def test_study_streak(client, auth_headers):

    for offset in range(3):

        study_date = date.today() - timedelta(
            days=offset
        )

        start = datetime.combine(
            study_date,
            datetime.min.time(),
        )

        create_record(
            client,
            auth_headers,
            SESSIONS_URL,
            {
                "title": f"Streak Session {offset}",
                "category": "academic",
                "session_type": "normal",
                "start_time": start.isoformat(),
                "end_time": (
                    start + timedelta(minutes=30)
                ).isoformat(),
                "status": "completed",
            },
        )

    data = get_analytics(client, auth_headers)["study"]

    assert data["current_streak"] == 3
    assert data["longest_streak"] == 3


# ==========================================
# 18. Goal Statistics
# ==========================================

def test_goal_statistics(
    client,
    auth_headers,
    analytics_goals,
):

    data = get_analytics(client, auth_headers)["goals"]

    assert data["total_goals"] == 3
    assert data["completed_goals"] == 1


# ==========================================
# 19. Average Goal Progress
# ==========================================

def test_average_goal_progress(
    client,
    auth_headers,
    analytics_goals,
):

    data = get_analytics(client, auth_headers)["goals"]

    assert float(data["average_progress"]) == 50


# ==========================================
# 20. Reminder Statistics
# ==========================================

def test_reminder_statistics(
    client,
    auth_headers,
    analytics_reminders,
):

    data = get_analytics(client, auth_headers)["reminders"]

    assert data["total_reminders"] == 3
    assert data["pending_reminders"] == 1
    assert data["completed_reminders"] == 1
    assert data["cancelled_reminders"] == 1


# ==========================================
# 21. Study Plan Statistics
# ==========================================

def test_study_plan_statistics(
    client,
    auth_headers,
    analytics_plan,
):

    data = get_analytics(
        client,
        auth_headers,
    )["study_plans"]

    assert data["total_plans"] == 1
    assert data["completed_items"] == 0


# ==========================================
# 22. Study Plan Completion Percentage
# ==========================================

def test_study_plan_completion_percentage(
    client,
    auth_headers,
    analytics_plan,
):

    study_item = next(
        item
        for item in analytics_plan["items"]
        if item["block_type"] == "study"
    )

    response = client.patch(
        f"{PLANS_URL}/items/{study_item['item_id']}/status",
        headers=auth_headers,
        json={"status": "completed"},
    )

    assert response.status_code == 200, response.text

    data = get_analytics(
        client,
        auth_headers,
    )["study_plans"]

    assert data["completed_items"] == 1

    # One of two study blocks completed.
    # Break blocks must not affect the percentage.
    assert float(data["completion_percentage"]) == 50


# ==========================================
# 23. Insight Structure
# ==========================================

def test_insight_structure(client, auth_headers):

    data = get_analytics(client, auth_headers)

    assert isinstance(data["insights"], list)

    for insight in data["insights"]:

        assert "title" in insight
        assert "message" in insight
        assert "category" in insight
        assert "priority" in insight

        assert insight["priority"] in [
            "low",
            "medium",
            "high",
        ]


# ==========================================
# 24. Analytics Reflect Updated Tasks
# ==========================================

def test_analytics_after_task_update(
    client,
    auth_headers,
):

    task = create_record(
        client,
        auth_headers,
        TASKS_URL,
        {
            "title": "Complete Analytics Task",
            "category": "academic",
            "status": "pending",
            "priority": "medium",
        },
    )

    response = client.patch(
        f"{TASKS_URL}/{task['task_id']}/status",
        headers=auth_headers,
        json={"status": "completed"},
    )

    assert response.status_code == 200

    data = get_analytics(client, auth_headers)["tasks"]

    assert data["pending_tasks"] == 0
    assert data["completed_tasks"] == 1

    assert float(data["completion_percentage"]) == 100


# ==========================================
# 25. Analytics Reflect Deleted Tasks
# ==========================================

def test_analytics_after_task_deletion(
    client,
    auth_headers,
):

    task = create_record(
        client,
        auth_headers,
        TASKS_URL,
        {
            "title": "Delete Analytics Task",
            "category": "academic",
            "priority": "medium",
        },
    )

    response = client.delete(
        f"{TASKS_URL}/{task['task_id']}",
        headers=auth_headers,
    )

    assert response.status_code in (200, 204)

    data = get_analytics(client, auth_headers)["tasks"]

    assert data["total_tasks"] == 0


# ==========================================
# 26. Overview Data Consistency
# ==========================================

def test_overview_data_consistency(
    client,
    auth_headers,
    analytics_tasks,
    analytics_sessions,
):

    response = client.get(
        f"{BASE_URL}/overview",
        headers=auth_headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert len(data["tasks"]) == 4
    assert len(data["study_sessions"]) == 3

    assert data["analytics"]["tasks"]["total_tasks"] == 4

    assert (
        data["analytics"]["study"]["total_study_minutes"]
        == 180
    )


# ==========================================
# 27. User Analytics Isolation
# ==========================================

def test_analytics_user_isolation(
    client,
    auth_headers,
    second_auth_headers,
    analytics_tasks,
    analytics_sessions,
    analytics_goals,
    analytics_reminders,
    analytics_plan,
):

    data = get_analytics(
        client,
        second_auth_headers,
    )

    assert data["tasks"]["total_tasks"] == 0
    assert data["study"]["total_sessions"] == 0
    assert data["goals"]["total_goals"] == 0
    assert data["reminders"]["total_reminders"] == 0
    assert data["study_plans"]["total_plans"] == 0


# ==========================================
# 28. Overview User Isolation
# ==========================================

def test_overview_user_isolation(
    client,
    second_auth_headers,
    analytics_tasks,
    analytics_sessions,
):

    response = client.get(
        f"{BASE_URL}/overview",
        headers=second_auth_headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert data["tasks"] == []
    assert data["study_sessions"] == []


# ==========================================
# 29. Authentication Required
# ==========================================

@pytest.mark.parametrize(
    "endpoint",
    ["overview", "analytics", "insights"],
)
def test_analytics_requires_authentication(
    client,
    endpoint,
):

    response = client.get(
        f"{BASE_URL}/{endpoint}"
    )

    assert response.status_code == 401
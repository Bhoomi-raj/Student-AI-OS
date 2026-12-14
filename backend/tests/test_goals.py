from datetime import date, timedelta
from decimal import Decimal

import pytest

from app.models.productivity import Goal


BASE_URL = "/api/v1/goals"


# ==========================================
# Reusable Fixtures
# ==========================================

@pytest.fixture
def goal_payload():

    return {
        "title": "Solve 100 DSA Problems",
        "description": "Improve problem solving",
        "category": "dsa",
        "goal_type": "short_term",
        "period": "monthly",
        "target_value": 100,
        "current_value": 20,
        "unit": "problems",
        "start_date": date.today().isoformat(),
        "target_date": (
            date.today() + timedelta(days=30)
        ).isoformat(),
        "priority": "high",
        "status": "in_progress",
    }


@pytest.fixture
def created_goal(
    client,
    auth_headers,
    goal_payload,
):

    response = client.post(
        BASE_URL,
        headers=auth_headers,
        json=goal_payload,
    )

    assert response.status_code == 201, response.text

    return response.json()


# ==========================================
# 1. Create Goal
# ==========================================

def test_create_goal(
    client,
    auth_headers,
    goal_payload,
    test_user,
    db_session,
):

    response = client.post(
        BASE_URL,
        headers=auth_headers,
        json=goal_payload,
    )

    assert response.status_code == 201, response.text

    data = response.json()

    assert data["title"] == goal_payload["title"]
    assert data["category"] == "dsa"
    assert data["period"] == "monthly"
    assert float(data["target_value"]) == 100
    assert float(data["current_value"]) == 20
    assert float(data["progress_percentage"]) == 20
    assert data["status"] == "in_progress"

    goal = db_session.get(
        Goal,
        data["goal_id"],
    )

    assert goal is not None
    assert goal.user_id == test_user.user_id


# ==========================================
# 2. Get All Goals
# ==========================================

def test_get_goals(
    client,
    auth_headers,
    created_goal,
):

    response = client.get(
        BASE_URL,
        headers=auth_headers,
    )

    assert response.status_code == 200

    assert any(
        goal["goal_id"] == created_goal["goal_id"]
        for goal in response.json()
    )


# ==========================================
# 3. Get Single Goal
# ==========================================

def test_get_goal_by_id(
    client,
    auth_headers,
    created_goal,
):

    goal_id = created_goal["goal_id"]

    response = client.get(
        f"{BASE_URL}/{goal_id}",
        headers=auth_headers,
    )

    assert response.status_code == 200
    assert response.json()["goal_id"] == goal_id


# ==========================================
# 4. Update Goal
# ==========================================

def test_update_goal(
    client,
    auth_headers,
    created_goal,
):

    goal_id = created_goal["goal_id"]

    response = client.patch(
        f"{BASE_URL}/{goal_id}",
        headers=auth_headers,
        json={
            "title": "Solve 200 DSA Problems",
            "target_value": 200,
        },
    )

    assert response.status_code == 200, response.text

    data = response.json()

    assert data["title"] == "Solve 200 DSA Problems"
    assert float(data["target_value"]) == 200
    assert float(data["current_value"]) == 20
    assert float(data["progress_percentage"]) == 10


# ==========================================
# 5. Update Current Value
# ==========================================

def test_update_goal_current_value(
    client,
    auth_headers,
    created_goal,
):

    goal_id = created_goal["goal_id"]

    response = client.patch(
        f"{BASE_URL}/{goal_id}",
        headers=auth_headers,
        json={"current_value": 75},
    )

    assert response.status_code == 200, response.text

    data = response.json()

    assert float(data["current_value"]) == 75
    assert float(data["progress_percentage"]) == 75
    assert data["status"] == "in_progress"


# ==========================================
# 6. Update Percentage Progress
# ==========================================

def test_update_goal_percentage(
    client,
    auth_headers,
    created_goal,
):

    goal_id = created_goal["goal_id"]

    response = client.patch(
        f"{BASE_URL}/{goal_id}/progress",
        headers=auth_headers,
        json={"progress_percentage": 60},
    )

    assert response.status_code == 200, response.text

    data = response.json()

    assert float(data["progress_percentage"]) == 60
    assert float(data["current_value"]) == 60


# ==========================================
# 7. Automatic Goal Completion
# ==========================================

def test_automatic_goal_completion(
    client,
    auth_headers,
    created_goal,
):

    goal_id = created_goal["goal_id"]

    response = client.patch(
        f"{BASE_URL}/{goal_id}",
        headers=auth_headers,
        json={"current_value": 100},
    )

    assert response.status_code == 200, response.text

    data = response.json()

    assert float(data["progress_percentage"]) == 100
    assert data["status"] == "completed"
    assert data["completed_at"] is not None


# ==========================================
# 8. Exceed Goal Target
# ==========================================

def test_exceed_goal_target(
    client,
    auth_headers,
    created_goal,
):

    goal_id = created_goal["goal_id"]

    response = client.patch(
        f"{BASE_URL}/{goal_id}",
        headers=auth_headers,
        json={"current_value": 120},
    )

    assert response.status_code == 200, response.text

    data = response.json()

    assert float(data["current_value"]) == 120
    assert float(data["progress_percentage"]) == 100
    assert data["status"] == "completed"


# ==========================================
# 9. Reopen Completed Goal
# ==========================================

def test_reopen_completed_goal(
    client,
    auth_headers,
    created_goal,
):

    goal_id = created_goal["goal_id"]

    completed = client.patch(
        f"{BASE_URL}/{goal_id}",
        headers=auth_headers,
        json={"current_value": 100},
    )

    assert completed.status_code == 200

    response = client.patch(
        f"{BASE_URL}/{goal_id}",
        headers=auth_headers,
        json={
            "current_value": 50,
            "status": "in_progress",
        },
    )

    assert response.status_code == 200, response.text

    data = response.json()

    assert data["status"] == "in_progress"
    assert float(data["progress_percentage"]) == 50
    assert data["completed_at"] is None


# ==========================================
# 10. Reset Goal Progress
# ==========================================

def test_reset_goal_progress(
    client,
    auth_headers,
    created_goal,
):

    goal_id = created_goal["goal_id"]

    response = client.patch(
        f"{BASE_URL}/{goal_id}",
        headers=auth_headers,
        json={"status": "pending"},
    )

    assert response.status_code == 200, response.text

    data = response.json()

    assert data["status"] == "pending"
    assert float(data["current_value"]) == 0
    assert float(data["progress_percentage"]) == 0


# ==========================================
# 11. Cancel Goal
# ==========================================

def test_cancel_goal(
    client,
    auth_headers,
    created_goal,
):

    goal_id = created_goal["goal_id"]

    response = client.patch(
        f"{BASE_URL}/{goal_id}",
        headers=auth_headers,
        json={"status": "cancelled"},
    )

    assert response.status_code == 200, response.text
    assert response.json()["status"] == "cancelled"


# ==========================================
# 12. Cancelled Goal Progress Protection
# ==========================================

def test_cancelled_goal_progress_protection(
    client,
    auth_headers,
    created_goal,
):

    goal_id = created_goal["goal_id"]

    cancelled = client.patch(
        f"{BASE_URL}/{goal_id}",
        headers=auth_headers,
        json={"status": "cancelled"},
    )

    assert cancelled.status_code == 200

    response = client.patch(
        f"{BASE_URL}/{goal_id}/progress",
        headers=auth_headers,
        json={"progress_percentage": 80},
    )

    assert response.status_code == 409


# ==========================================
# 13. Decimal Progress Calculation
# ==========================================

def test_decimal_progress_calculation(
    client,
    auth_headers,
    goal_payload,
):

    payload = {
        **goal_payload,
        "target_value": 3,
        "current_value": 1,
    }

    response = client.post(
        BASE_URL,
        headers=auth_headers,
        json=payload,
    )

    assert response.status_code == 201, response.text

    progress = Decimal(
        str(response.json()["progress_percentage"])
    )

    assert progress == Decimal("33.33")


# ==========================================
# 14. Delete Goal
# ==========================================

def test_delete_goal(
    client,
    auth_headers,
    created_goal,
):

    goal_id = created_goal["goal_id"]

    response = client.delete(
        f"{BASE_URL}/{goal_id}",
        headers=auth_headers,
    )

    assert response.status_code in (200, 204)

    response = client.get(
        f"{BASE_URL}/{goal_id}",
        headers=auth_headers,
    )

    assert response.status_code == 404


# ==========================================
# 15. Invalid Goal Payloads
# ==========================================

@pytest.mark.parametrize(
    "invalid_fields",
    [
        {"title": ""},
        {"category": "invalid"},
        {"goal_type": "invalid"},
        {"period": "invalid"},
        {"target_value": 0},
        {"target_value": -100},
        {"current_value": -10},
        {"unit": ""},
        {"priority": "invalid"},
        {"status": "invalid"},
    ],
)
def test_invalid_goal_payload(
    client,
    auth_headers,
    goal_payload,
    invalid_fields,
):

    payload = {
        **goal_payload,
        **invalid_fields,
    }

    response = client.post(
        BASE_URL,
        headers=auth_headers,
        json=payload,
    )

    assert response.status_code == 422


# ==========================================
# 16. Invalid Goal Date Range
# ==========================================

def test_invalid_goal_date_range(
    client,
    auth_headers,
    goal_payload,
):

    goal_payload["target_date"] = (
        date.today() - timedelta(days=1)
    ).isoformat()

    response = client.post(
        BASE_URL,
        headers=auth_headers,
        json=goal_payload,
    )

    assert response.status_code == 422


# ==========================================
# 17. Invalid Progress Percentage
# ==========================================

@pytest.mark.parametrize(
    "percentage",
    [-1, 101],
)
def test_invalid_goal_percentage(
    client,
    auth_headers,
    created_goal,
    percentage,
):

    goal_id = created_goal["goal_id"]

    response = client.patch(
        f"{BASE_URL}/{goal_id}/progress",
        headers=auth_headers,
        json={"progress_percentage": percentage},
    )

    assert response.status_code == 422


# ==========================================
# 18. Authentication Required
# ==========================================

def test_goals_require_authentication(client):

    response = client.get(BASE_URL)

    assert response.status_code == 401


# ==========================================
# 19. User Goal List Isolation
# ==========================================

def test_goal_list_isolation(
    client,
    second_auth_headers,
    created_goal,
):

    response = client.get(
        BASE_URL,
        headers=second_auth_headers,
    )

    assert response.status_code == 200

    assert all(
        goal["goal_id"] != created_goal["goal_id"]
        for goal in response.json()
    )


# ==========================================
# 20. Goal Ownership Protection
# ==========================================

@pytest.mark.parametrize(
    "method",
    ["GET", "PATCH", "DELETE"],
)
def test_goal_ownership(
    client,
    second_auth_headers,
    created_goal,
    method,
):

    goal_id = created_goal["goal_id"]

    kwargs = {
        "headers": second_auth_headers
    }

    if method == "PATCH":
        kwargs["json"] = {
            "title": "Unauthorized Update"
        }

    response = client.request(
        method,
        f"{BASE_URL}/{goal_id}",
        **kwargs,
    )

    assert response.status_code == 404


# ==========================================
# 21. Unauthorized Progress Update
# ==========================================

def test_unauthorized_goal_progress_update(
    client,
    second_auth_headers,
    created_goal,
):

    goal_id = created_goal["goal_id"]

    response = client.patch(
        f"{BASE_URL}/{goal_id}/progress",
        headers=second_auth_headers,
        json={"progress_percentage": 100},
    )

    assert response.status_code == 404
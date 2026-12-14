from datetime import date, timedelta

import pytest

from app.models.productivity import StudyPlan


BASE_URL = "/api/v1/study-plans"


# ==========================================
# Fixtures
# ==========================================

@pytest.fixture
def plan_payload():

    today = date.today().isoformat()

    return {
        "title": "Daily Study Plan",
        "description": "DSA and DBMS preparation",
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
                "priority": "high",
                "block_type": "study",
                "category": "dsa",
            },
            {
                "title": "Short Break",
                "scheduled_date": today,
                "start_time": "10:00:00",
                "end_time": "10:15:00",
                "priority": "low",
                "block_type": "break",
            },
            {
                "title": "Revise DBMS",
                "scheduled_date": today,
                "start_time": "10:15:00",
                "end_time": "11:15:00",
                "priority": "medium",
                "block_type": "study",
                "category": "academic",
            },
        ],
    }


@pytest.fixture
def created_plan(
    client,
    auth_headers,
    plan_payload,
):

    response = client.post(
        BASE_URL,
        headers=auth_headers,
        json=plan_payload,
    )

    assert response.status_code == 201, response.text

    return response.json()


# ==========================================
# 1. Create Study Plan
# ==========================================

def test_create_study_plan(
    client,
    auth_headers,
    plan_payload,
    db_session,
    test_user,
):

    response = client.post(
        BASE_URL,
        headers=auth_headers,
        json=plan_payload,
    )

    assert response.status_code == 201, response.text

    data = response.json()

    assert data["title"] == plan_payload["title"]
    assert data["plan_type"] == "daily"
    assert data["target_study_minutes"] == 120
    assert len(data["items"]) == 3

    plan = db_session.get(
        StudyPlan,
        data["plan_id"],
    )

    assert plan is not None
    assert plan.user_id == test_user.user_id


# ==========================================
# 2. Get All Plans
# ==========================================

def test_get_study_plans(
    client,
    auth_headers,
    created_plan,
):

    response = client.get(
        BASE_URL,
        headers=auth_headers,
    )

    assert response.status_code == 200

    assert any(
        plan["plan_id"] == created_plan["plan_id"]
        for plan in response.json()
    )


# ==========================================
# 3. Get Single Plan
# ==========================================

def test_get_study_plan_by_id(
    client,
    auth_headers,
    created_plan,
):

    plan_id = created_plan["plan_id"]

    response = client.get(
        f"{BASE_URL}/{plan_id}",
        headers=auth_headers,
    )

    assert response.status_code == 200
    assert response.json()["plan_id"] == plan_id


# ==========================================
# 4. Update Study Plan
# ==========================================

def test_update_study_plan(
    client,
    auth_headers,
    created_plan,
):

    plan_id = created_plan["plan_id"]

    response = client.patch(
        f"{BASE_URL}/{plan_id}",
        headers=auth_headers,
        json={
            "title": "Updated Study Plan",
            "target_study_minutes": 180,
        },
    )

    assert response.status_code == 200, response.text

    data = response.json()

    assert data["title"] == "Updated Study Plan"
    assert data["target_study_minutes"] == 180


# ==========================================
# 5. Activate Study Plan
# ==========================================

def test_activate_study_plan(
    client,
    auth_headers,
    created_plan,
):

    plan_id = created_plan["plan_id"]

    response = client.patch(
        f"{BASE_URL}/{plan_id}/status",
        headers=auth_headers,
        json={"status": "active"},
    )

    assert response.status_code == 200, response.text
    assert response.json()["status"] == "active"


# ==========================================
# 6. Prevent Duplicate Daily Plans
# ==========================================

def test_duplicate_daily_plan(
    client,
    auth_headers,
    plan_payload,
    created_plan,
):

    response = client.post(
        BASE_URL,
        headers=auth_headers,
        json=plan_payload,
    )

    assert response.status_code == 409


# ==========================================
# 7. Get Study Plan Items
# ==========================================

def test_get_study_plan_items(
    client,
    auth_headers,
    created_plan,
):

    plan_id = created_plan["plan_id"]

    response = client.get(
        f"{BASE_URL}/{plan_id}/items",
        headers=auth_headers,
    )

    assert response.status_code == 200
    assert len(response.json()) == 3


# ==========================================
# 8. Add Study Block
# ==========================================

def test_add_study_plan_item(
    client,
    auth_headers,
    created_plan,
):

    plan_id = created_plan["plan_id"]

    response = client.post(
        f"{BASE_URL}/{plan_id}/items",
        headers=auth_headers,
        json={
            "title": "Study Computer Networks",
            "scheduled_date": date.today().isoformat(),
            "start_time": "12:00:00",
            "end_time": "13:00:00",
            "priority": "medium",
            "block_type": "study",
            "category": "academic",
        },
    )

    assert response.status_code == 201, response.text

    assert response.json()["title"] == (
        "Study Computer Networks"
    )


# ==========================================
# 9. Update Study Block
# ==========================================

def test_update_study_plan_item(
    client,
    auth_headers,
    created_plan,
):

    item_id = created_plan["items"][0]["item_id"]

    response = client.patch(
        f"{BASE_URL}/items/{item_id}",
        headers=auth_headers,
        json={
            "title": "Practice Graph Algorithms",
            "priority": "medium",
        },
    )

    assert response.status_code == 200, response.text

    assert response.json()["title"] == (
        "Practice Graph Algorithms"
    )


# ==========================================
# 10. Complete Study Block
# ==========================================

def test_complete_study_plan_item(
    client,
    auth_headers,
    created_plan,
):

    item_id = created_plan["items"][0]["item_id"]

    response = client.patch(
        f"{BASE_URL}/items/{item_id}/status",
        headers=auth_headers,
        json={"status": "completed"},
    )

    assert response.status_code == 200, response.text

    data = response.json()

    assert data["status"] == "completed"
    assert data["completed_at"] is not None


# ==========================================
# 11. Reopen Study Block
# ==========================================

def test_reopen_study_plan_item(
    client,
    auth_headers,
    created_plan,
):

    item_id = created_plan["items"][0]["item_id"]

    completed = client.patch(
        f"{BASE_URL}/items/{item_id}/status",
        headers=auth_headers,
        json={"status": "completed"},
    )

    assert completed.status_code == 200

    response = client.patch(
        f"{BASE_URL}/items/{item_id}/status",
        headers=auth_headers,
        json={"status": "pending"},
    )

    assert response.status_code == 200, response.text
    assert response.json()["status"] == "pending"
    assert response.json()["completed_at"] is None


# ==========================================
# 12. Skip Study Block
# ==========================================

def test_skip_study_plan_item(
    client,
    auth_headers,
    created_plan,
):

    item_id = created_plan["items"][0]["item_id"]

    response = client.patch(
        f"{BASE_URL}/items/{item_id}/status",
        headers=auth_headers,
        json={"status": "skipped"},
    )

    assert response.status_code == 200, response.text
    assert response.json()["status"] == "skipped"


# ==========================================
# 13. Automatic Plan Completion
# ==========================================

def test_automatic_plan_completion(
    client,
    auth_headers,
    created_plan,
):

    plan_id = created_plan["plan_id"]

    for item in created_plan["items"]:

        if item["block_type"] != "study":
            continue

        response = client.patch(
            f"{BASE_URL}/items/{item['item_id']}/status",
            headers=auth_headers,
            json={"status": "completed"},
        )

        assert response.status_code == 200, response.text

    response = client.get(
        f"{BASE_URL}/{plan_id}",
        headers=auth_headers,
    )

    assert response.status_code == 200
    assert response.json()["status"] == "completed"


# ==========================================
# 14. Reopen Completed Plan
# ==========================================

def test_reopen_completed_plan(
    client,
    auth_headers,
    created_plan,
):

    plan_id = created_plan["plan_id"]

    study_items = [
        item for item in created_plan["items"]
        if item["block_type"] == "study"
    ]

    for item in study_items:

        response = client.patch(
            f"{BASE_URL}/items/{item['item_id']}/status",
            headers=auth_headers,
            json={"status": "completed"},
        )

        assert response.status_code == 200

    item_id = study_items[0]["item_id"]

    response = client.patch(
        f"{BASE_URL}/items/{item_id}/status",
        headers=auth_headers,
        json={"status": "pending"},
    )

    assert response.status_code == 200, response.text

    response = client.get(
        f"{BASE_URL}/{plan_id}",
        headers=auth_headers,
    )

    assert response.status_code == 200
    assert response.json()["status"] == "active"


# ==========================================
# 15. Prevent Premature Completion
# ==========================================

def test_prevent_premature_plan_completion(
    client,
    auth_headers,
    created_plan,
):

    plan_id = created_plan["plan_id"]

    response = client.patch(
        f"{BASE_URL}/{plan_id}/status",
        headers=auth_headers,
        json={"status": "completed"},
    )

    assert response.status_code == 409


# ==========================================
# 16. Prevent Completing Break Blocks
# ==========================================

def test_cannot_complete_break_block(
    client,
    auth_headers,
    created_plan,
):

    break_item = next(
        item for item in created_plan["items"]
        if item["block_type"] == "break"
    )

    item_id = break_item["item_id"]

    response = client.patch(
        f"{BASE_URL}/items/{item_id}/status",
        headers=auth_headers,
        json={"status": "completed"},
    )

    assert response.status_code == 422, response.text


# ==========================================
# 17. Prevent Overlapping Study Blocks
# ==========================================

def test_prevent_overlapping_blocks(
    client,
    auth_headers,
    created_plan,
):

    plan_id = created_plan["plan_id"]

    response = client.post(
        f"{BASE_URL}/{plan_id}/items",
        headers=auth_headers,
        json={
            "title": "Conflicting Study Block",
            "scheduled_date": date.today().isoformat(),
            "start_time": "09:30:00",
            "end_time": "10:30:00",
            "priority": "high",
            "block_type": "study",
            "category": "academic",
        },
    )

    assert response.status_code == 409


# ==========================================
# 18. Reject Item Outside Plan Dates
# ==========================================

def test_item_outside_plan_dates(
    client,
    auth_headers,
    created_plan,
):

    plan_id = created_plan["plan_id"]

    tomorrow = (
        date.today() + timedelta(days=1)
    ).isoformat()

    response = client.post(
        f"{BASE_URL}/{plan_id}/items",
        headers=auth_headers,
        json={
            "title": "Outside Plan",
            "scheduled_date": tomorrow,
            "start_time": "12:00:00",
            "end_time": "13:00:00",
            "priority": "medium",
            "block_type": "study",
        },
    )

    assert response.status_code == 422


# ==========================================
# 19. Invalid Study Block Time
# ==========================================

def test_invalid_study_block_time(
    client,
    auth_headers,
    created_plan,
):

    plan_id = created_plan["plan_id"]

    response = client.post(
        f"{BASE_URL}/{plan_id}/items",
        headers=auth_headers,
        json={
            "title": "Invalid Time Block",
            "scheduled_date": date.today().isoformat(),
            "start_time": "14:00:00",
            "end_time": "13:00:00",
            "priority": "medium",
            "block_type": "study",
        },
    )

    assert response.status_code == 422


# ==========================================
# 20. Delete Study Block
# ==========================================

def test_delete_study_plan_item(
    client,
    auth_headers,
    created_plan,
):

    plan_id = created_plan["plan_id"]
    item_id = created_plan["items"][0]["item_id"]

    response = client.delete(
        f"{BASE_URL}/items/{item_id}",
        headers=auth_headers,
    )

    assert response.status_code in (200, 204)

    response = client.get(
        f"{BASE_URL}/{plan_id}/items",
        headers=auth_headers,
    )

    assert response.status_code == 200

    assert all(
        item["item_id"] != item_id
        for item in response.json()
    )


# ==========================================
# 21. Cancel Study Plan
# ==========================================

def test_cancel_study_plan(
    client,
    auth_headers,
    created_plan,
):

    plan_id = created_plan["plan_id"]

    response = client.patch(
        f"{BASE_URL}/{plan_id}/status",
        headers=auth_headers,
        json={"status": "cancelled"},
    )

    assert response.status_code == 200, response.text
    assert response.json()["status"] == "cancelled"


# ==========================================
# 22. Protect Cancelled Plans
# ==========================================

def test_cannot_complete_cancelled_plan_item(
    client,
    auth_headers,
    created_plan,
):

    plan_id = created_plan["plan_id"]
    item_id = created_plan["items"][0]["item_id"]

    cancelled = client.patch(
        f"{BASE_URL}/{plan_id}/status",
        headers=auth_headers,
        json={"status": "cancelled"},
    )

    assert cancelled.status_code == 200

    response = client.patch(
        f"{BASE_URL}/items/{item_id}/status",
        headers=auth_headers,
        json={"status": "completed"},
    )

    assert response.status_code == 409


# ==========================================
# 23. Delete Study Plan
# ==========================================

def test_delete_study_plan(
    client,
    auth_headers,
    created_plan,
):

    plan_id = created_plan["plan_id"]

    response = client.delete(
        f"{BASE_URL}/{plan_id}",
        headers=auth_headers,
    )

    assert response.status_code in (200, 204)

    response = client.get(
        f"{BASE_URL}/{plan_id}",
        headers=auth_headers,
    )

    assert response.status_code == 404


# ==========================================
# 24. Invalid Plan Payloads
# ==========================================

@pytest.mark.parametrize(
    "invalid_fields",
    [
        {"title": ""},
        {"category": "invalid"},
        {"plan_type": "invalid"},
        {"target_study_minutes": 0},
        {"target_study_minutes": -100},
        {"generated_by": "invalid"},
    ],
)
def test_invalid_study_plan_payload(
    client,
    auth_headers,
    plan_payload,
    invalid_fields,
):

    payload = {
        **plan_payload,
        **invalid_fields,
    }

    response = client.post(
        BASE_URL,
        headers=auth_headers,
        json=payload,
    )

    assert response.status_code == 422


# ==========================================
# 25. Invalid Plan Date Range
# ==========================================

def test_invalid_plan_date_range(
    client,
    auth_headers,
    plan_payload,
):

    plan_payload["end_date"] = (
        date.today() - timedelta(days=1)
    ).isoformat()

    response = client.post(
        BASE_URL,
        headers=auth_headers,
        json=plan_payload,
    )

    assert response.status_code == 422


# ==========================================
# 26. Authentication Required
# ==========================================

def test_study_plans_require_authentication(client):

    response = client.get(BASE_URL)

    assert response.status_code == 401


# ==========================================
# 27. User Plan Isolation
# ==========================================

def test_study_plan_list_isolation(
    client,
    second_auth_headers,
    created_plan,
):

    response = client.get(
        BASE_URL,
        headers=second_auth_headers,
    )

    assert response.status_code == 200

    assert all(
        plan["plan_id"] != created_plan["plan_id"]
        for plan in response.json()
    )


# ==========================================
# 28. Plan Ownership Protection
# ==========================================

@pytest.mark.parametrize(
    "method",
    ["GET", "PATCH", "DELETE"],
)
def test_study_plan_ownership(
    client,
    second_auth_headers,
    created_plan,
    method,
):

    plan_id = created_plan["plan_id"]

    kwargs = {
        "headers": second_auth_headers
    }

    if method == "PATCH":
        kwargs["json"] = {
            "title": "Unauthorized Plan"
        }

    response = client.request(
        method,
        f"{BASE_URL}/{plan_id}",
        **kwargs,
    )

    assert response.status_code == 404


# ==========================================
# 29. Unauthorized Item Update
# ==========================================

def test_unauthorized_item_update(
    client,
    second_auth_headers,
    created_plan,
):

    item_id = created_plan["items"][0]["item_id"]

    response = client.patch(
        f"{BASE_URL}/items/{item_id}",
        headers=second_auth_headers,
        json={"title": "Unauthorized Item"},
    )

    assert response.status_code == 404


# ==========================================
# 30. Unauthorized Item Completion
# ==========================================

def test_unauthorized_item_completion(
    client,
    second_auth_headers,
    created_plan,
):

    item_id = created_plan["items"][0]["item_id"]

    response = client.patch(
        f"{BASE_URL}/items/{item_id}/status",
        headers=second_auth_headers,
        json={"status": "completed"},
    )

    assert response.status_code == 404


# ==========================================
# 31. Unauthorized Item Deletion
# ==========================================

def test_unauthorized_item_deletion(
    client,
    second_auth_headers,
    created_plan,
):

    item_id = created_plan["items"][0]["item_id"]

    response = client.delete(
        f"{BASE_URL}/items/{item_id}",
        headers=second_auth_headers,
    )

    assert response.status_code == 404
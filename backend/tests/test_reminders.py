from datetime import datetime, timedelta

import pytest

from app.models.productivity import Reminder


BASE_URL = "/api/v1/reminders"


# ==========================================
# Reusable Fixtures
# ==========================================

@pytest.fixture
def reminder_payload():

    reminder_time = (
        datetime.now() + timedelta(days=1)
    ).replace(second=0, microsecond=0)

    return {
        "title": "Revise Operating Systems",
        "description": "Prepare for upcoming exam",
        "reminder_type": "academic",
        "reminder_time": reminder_time.isoformat(),
        "priority": "high",
        "notification_type": "in_app",
    }
@pytest.fixture
def created_reminder(
    client,
    auth_headers,
    reminder_payload,
):

    response = client.post(
        BASE_URL,
        headers=auth_headers,
        json=reminder_payload,
    )

    assert response.status_code == 201, response.text

    return response.json()


# ==========================================
# 1. Create Reminder
# ==========================================

def test_create_reminder(
    client,
    auth_headers,
    reminder_payload,
    db_session,
    test_user,
):

    response = client.post(
        BASE_URL,
        headers=auth_headers,
        json=reminder_payload,
    )

    assert response.status_code == 201, response.text

    data = response.json()

    assert data["title"] == reminder_payload["title"]
    assert data["reminder_type"] == "academic"
    assert data["priority"] == "high"
    assert data["status"] == "pending"
    assert data["snooze_count"] == 0
    assert data["completed_at"] is None

    reminder = db_session.get(
        Reminder,
        data["reminder_id"],
    )

    assert reminder is not None
    assert reminder.user_id == test_user.user_id


# ==========================================
# 2. Get All Reminders
# ==========================================

def test_get_reminders(
    client,
    auth_headers,
    created_reminder,
):

    response = client.get(
        BASE_URL,
        headers=auth_headers,
    )

    assert response.status_code == 200

    assert any(
        reminder["reminder_id"]
        == created_reminder["reminder_id"]
        for reminder in response.json()
    )


# ==========================================
# 3. Get Single Reminder
# ==========================================

def test_get_reminder_by_id(
    client,
    auth_headers,
    created_reminder,
):

    reminder_id = created_reminder["reminder_id"]

    response = client.get(
        f"{BASE_URL}/{reminder_id}",
        headers=auth_headers,
    )

    assert response.status_code == 200
    assert response.json()["reminder_id"] == reminder_id


# ==========================================
# 4. Update Reminder
# ==========================================

def test_update_reminder(
    client,
    auth_headers,
    created_reminder,
):

    reminder_id = created_reminder["reminder_id"]

    response = client.patch(
        f"{BASE_URL}/{reminder_id}",
        headers=auth_headers,
        json={
            "title": "Revise DBMS",
            "priority": "medium",
            "reminder_type": "dsa",
        },
    )

    assert response.status_code == 200, response.text

    data = response.json()

    assert data["title"] == "Revise DBMS"
    assert data["priority"] == "medium"
    assert data["reminder_type"] == "dsa"


# ==========================================
# 5. Reschedule Reminder
# ==========================================

def test_reschedule_reminder(
    client,
    auth_headers,
    created_reminder,
):

    reminder_id = created_reminder["reminder_id"]

    new_time = (
        datetime.now() + timedelta(days=3)
    ).replace(second=0, microsecond=0)

    response = client.patch(
        f"{BASE_URL}/{reminder_id}",
        headers=auth_headers,
        json={
            "reminder_time": new_time.isoformat()
        },
    )

    assert response.status_code == 200, response.text

    data = response.json()

    assert datetime.fromisoformat(
        data["reminder_time"]
    ) == new_time

    assert data["status"] == "pending"


# ==========================================
# 6. Complete Reminder
# ==========================================

def test_complete_reminder(
    client,
    auth_headers,
    created_reminder,
):

    reminder_id = created_reminder["reminder_id"]

    response = client.patch(
        f"{BASE_URL}/{reminder_id}/status",
        headers=auth_headers,
        json={"status": "completed"},
    )

    assert response.status_code == 200, response.text

    data = response.json()

    assert data["status"] == "completed"
    assert data["completed_at"] is not None


# ==========================================
# 7. Reopen Completed Reminder
# ==========================================

def test_reopen_reminder(
    client,
    auth_headers,
    created_reminder,
):

    reminder_id = created_reminder["reminder_id"]

    completed = client.patch(
        f"{BASE_URL}/{reminder_id}/status",
        headers=auth_headers,
        json={"status": "completed"},
    )

    assert completed.status_code == 200

    response = client.patch(
        f"{BASE_URL}/{reminder_id}/status",
        headers=auth_headers,
        json={"status": "pending"},
    )

    assert response.status_code == 200, response.text

    data = response.json()

    assert data["status"] == "pending"
    assert data["completed_at"] is None


# ==========================================
# 8. Cancel Reminder
# ==========================================

def test_cancel_reminder(
    client,
    auth_headers,
    created_reminder,
):

    reminder_id = created_reminder["reminder_id"]

    response = client.patch(
        f"{BASE_URL}/{reminder_id}/status",
        headers=auth_headers,
        json={"status": "cancelled"},
    )

    assert response.status_code == 200, response.text
    assert response.json()["status"] == "cancelled"


# ==========================================
# 9. Snooze Reminder
# ==========================================

def test_snooze_reminder(
    client,
    auth_headers,
    created_reminder,
):

    reminder_id = created_reminder["reminder_id"]

    original_time = datetime.fromisoformat(
        created_reminder["reminder_time"]
    )

    response = client.post(
        f"{BASE_URL}/{reminder_id}/snooze",
        headers=auth_headers,
        json={"minutes": 15},
    )

    assert response.status_code == 200, response.text

    data = response.json()

    new_time = datetime.fromisoformat(
        data["reminder_time"]
    )

    assert new_time == (
        original_time + timedelta(minutes=15)
    )

    assert data["snooze_count"] == 1
    assert data["status"] == "pending"


# ==========================================
# 10. Multiple Snoozes
# ==========================================

def test_multiple_snoozes(
    client,
    auth_headers,
    created_reminder,
):

    reminder_id = created_reminder["reminder_id"]

    original_time = datetime.fromisoformat(
        created_reminder["reminder_time"]
    )

    for minutes in [5, 10, 15]:

        response = client.post(
            f"{BASE_URL}/{reminder_id}/snooze",
            headers=auth_headers,
            json={"minutes": minutes},
        )

        assert response.status_code == 200, response.text

    data = response.json()

    assert data["snooze_count"] == 3

    assert datetime.fromisoformat(
        data["reminder_time"]
    ) == original_time + timedelta(minutes=30)


# ==========================================
# 11. Prevent Snoozing Closed Reminders
# ==========================================

@pytest.mark.parametrize(
    "status",
    ["completed", "cancelled"],
)
def test_cannot_snooze_closed_reminder(
    client,
    auth_headers,
    created_reminder,
    status,
):

    reminder_id = created_reminder["reminder_id"]

    updated = client.patch(
        f"{BASE_URL}/{reminder_id}/status",
        headers=auth_headers,
        json={"status": status},
    )

    assert updated.status_code == 200

    response = client.post(
        f"{BASE_URL}/{reminder_id}/snooze",
        headers=auth_headers,
        json={"minutes": 10},
    )

    assert response.status_code == 409


# ==========================================
# 12. Invalid Snooze Duration
# ==========================================

@pytest.mark.parametrize(
    "minutes",
    [0, -10, 1441],
)
def test_invalid_snooze_duration(
    client,
    auth_headers,
    created_reminder,
    minutes,
):

    reminder_id = created_reminder["reminder_id"]

    response = client.post(
        f"{BASE_URL}/{reminder_id}/snooze",
        headers=auth_headers,
        json={"minutes": minutes},
    )

    assert response.status_code == 422


# ==========================================
# 13. Create Due Reminder Fixture
# ==========================================

@pytest.fixture
def due_reminder(
    db_session,
    test_user,
):

    reminder = Reminder(
        user_id=test_user.user_id,
        title="Due Reminder",
        description="Reminder ready for delivery",
        reminder_type="academic",
        priority="high",
        reminder_time=(
            datetime.now() - timedelta(minutes=10)
        ),
        notification_type="in_app",
        status="pending",
    )

    db_session.add(reminder)
    db_session.commit()
    db_session.refresh(reminder)

    return reminder


# ==========================================
# 14. Get Due Reminders
# ==========================================

def test_get_due_reminders(
    client,
    auth_headers,
    due_reminder,
    created_reminder,
):

    response = client.get(
        f"{BASE_URL}/due",
        headers=auth_headers,
    )

    assert response.status_code == 200, response.text

    ids = [
        reminder["reminder_id"]
        for reminder in response.json()
    ]

    assert due_reminder.reminder_id in ids

    assert created_reminder["reminder_id"] not in ids


# ==========================================
# 15. Mark Due Reminder as Sent
# ==========================================

def test_mark_due_reminder_sent(
    client,
    auth_headers,
    due_reminder,
):

    response = client.patch(
        f"{BASE_URL}/{due_reminder.reminder_id}/status",
        headers=auth_headers,
        json={"status": "sent"},
    )

    assert response.status_code == 200, response.text

    data = response.json()

    assert data["status"] == "sent"
    assert data["sent_at"] is not None

    due_response = client.get(
        f"{BASE_URL}/due",
        headers=auth_headers,
    )

    assert due_response.status_code == 200

    assert all(
        reminder["reminder_id"]
        != due_reminder.reminder_id
        for reminder in due_response.json()
    )


# ==========================================
# 16. Snooze Overdue Reminder
# ==========================================

def test_snooze_overdue_reminder(
    client,
    auth_headers,
    due_reminder,
):

    before = datetime.now()

    response = client.post(
        f"{BASE_URL}/{due_reminder.reminder_id}/snooze",
        headers=auth_headers,
        json={"minutes": 15},
    )

    assert response.status_code == 200, response.text

    data = response.json()

    new_time = datetime.fromisoformat(
        data["reminder_time"]
    )

    assert new_time >= before + timedelta(minutes=15)
    assert data["snooze_count"] == 1
    assert data["status"] == "pending"


# ==========================================
# 17. Delete Reminder
# ==========================================

def test_delete_reminder(
    client,
    auth_headers,
    created_reminder,
):

    reminder_id = created_reminder["reminder_id"]

    response = client.delete(
        f"{BASE_URL}/{reminder_id}",
        headers=auth_headers,
    )

    assert response.status_code in (200, 204)

    response = client.get(
        f"{BASE_URL}/{reminder_id}",
        headers=auth_headers,
    )

    assert response.status_code == 404


# ==========================================
# 18. Invalid Reminder Payloads
# ==========================================

@pytest.mark.parametrize(
    "invalid_fields",
    [
        {"title": ""},
        {"reminder_type": "invalid"},
        {"priority": "invalid"},
        {"notification_type": "invalid"},
        {"status": "invalid"},
        {"reminder_time": "invalid"},
        {"reminder_time": None},
    ],
)
def test_invalid_reminder_payload(
    client,
    auth_headers,
    reminder_payload,
    invalid_fields,
):

    payload = {
        **reminder_payload,
        **invalid_fields,
    }

    response = client.post(
        BASE_URL,
        headers=auth_headers,
        json=payload,
    )

    assert response.status_code == 422


# ==========================================
# 19. Reject Past Reminder Time
# ==========================================

def test_reject_past_reminder(
    client,
    auth_headers,
    reminder_payload,
):

    reminder_payload["reminder_time"] = (
        datetime.now() - timedelta(days=1)
    ).isoformat()

    response = client.post(
        BASE_URL,
        headers=auth_headers,
        json=reminder_payload,
    )

    assert response.status_code == 422


# ==========================================
# 20. Authentication Required
# ==========================================

def test_reminders_require_authentication(client):

    response = client.get(BASE_URL)

    assert response.status_code == 401


# ==========================================
# 21. Reminder List Isolation
# ==========================================

def test_reminder_list_isolation(
    client,
    second_auth_headers,
    created_reminder,
):

    response = client.get(
        BASE_URL,
        headers=second_auth_headers,
    )

    assert response.status_code == 200

    assert all(
        reminder["reminder_id"]
        != created_reminder["reminder_id"]
        for reminder in response.json()
    )


# ==========================================
# 22. Due Reminder Isolation
# ==========================================

def test_due_reminder_isolation(
    client,
    second_auth_headers,
    due_reminder,
):

    response = client.get(
        f"{BASE_URL}/due",
        headers=second_auth_headers,
    )

    assert response.status_code == 200

    assert all(
        reminder["reminder_id"]
        != due_reminder.reminder_id
        for reminder in response.json()
    )


# ==========================================
# 23. Reminder Ownership Protection
# ==========================================

@pytest.mark.parametrize(
    "method",
    ["GET", "PATCH", "DELETE"],
)
def test_reminder_ownership(
    client,
    second_auth_headers,
    created_reminder,
    method,
):

    reminder_id = created_reminder["reminder_id"]

    kwargs = {
        "headers": second_auth_headers
    }

    if method == "PATCH":

        kwargs["json"] = {
            "title": "Unauthorized Update"
        }

    response = client.request(
        method,
        f"{BASE_URL}/{reminder_id}",
        **kwargs,
    )

    assert response.status_code == 404


# ==========================================
# 24. Unauthorized Snooze
# ==========================================

def test_unauthorized_snooze(
    client,
    second_auth_headers,
    created_reminder,
):

    reminder_id = created_reminder["reminder_id"]

    response = client.post(
        f"{BASE_URL}/{reminder_id}/snooze",
        headers=second_auth_headers,
        json={"minutes": 15},
    )

    assert response.status_code == 404


# ==========================================
# 25. Unauthorized Status Update
# ==========================================

def test_unauthorized_reminder_status_update(
    client,
    second_auth_headers,
    created_reminder,
):

    reminder_id = created_reminder["reminder_id"]

    response = client.patch(
        f"{BASE_URL}/{reminder_id}/status",
        headers=second_auth_headers,
        json={"status": "completed"},
    )

    assert response.status_code == 404
from datetime import datetime, timedelta
from uuid import uuid4

import pytest

from sqlalchemy import select, func

from app.models.productivity import StudySession


BASE_URL = "/api/v1/study-sessions"


# ==========================================
# Reusable Fixtures
# ==========================================

@pytest.fixture
def session_payload():

    end_time = datetime.now().replace(microsecond=0)
    start_time = end_time - timedelta(minutes=60)

    return {
        "title": "Study Operating Systems",
        "category": "academic",
        "session_type": "normal",
        "start_time": start_time.isoformat(),
        "end_time": end_time.isoformat(),
        "break_minutes": 10,
        "focus_rating": 4,
        "status": "completed",
        "notes": "Completed process management",
    }


@pytest.fixture
def created_session(
    client,
    auth_headers,
    session_payload,
):

    response = client.post(
        BASE_URL,
        json=session_payload,
        headers=auth_headers,
    )

    assert response.status_code == 201, response.text

    return response.json()


# ==========================================
# 1. Create Manual Study Session
# ==========================================

def test_create_study_session(
    client,
    auth_headers,
    session_payload,
    db_session,
    test_user,
):

    response = client.post(
        BASE_URL,
        json=session_payload,
        headers=auth_headers,
    )

    assert response.status_code == 201, response.text

    data = response.json()

    assert data["title"] == session_payload["title"]
    assert data["status"] == "completed"
    assert data["duration_minutes"] == 50
    assert data["focus_rating"] == 4

    session = db_session.get(
        StudySession,
        data["session_id"],
    )

    assert session is not None
    assert session.user_id == test_user.user_id


# ==========================================
# 2. Get Study Sessions
# ==========================================

def test_get_study_sessions(
    client,
    auth_headers,
    created_session,
):

    response = client.get(
        BASE_URL,
        headers=auth_headers,
    )

    assert response.status_code == 200

    assert any(
        session["session_id"]
        == created_session["session_id"]
        for session in response.json()
    )


# ==========================================
# 3. Get Single Study Session
# ==========================================

def test_get_study_session_by_id(
    client,
    auth_headers,
    created_session,
):

    session_id = created_session["session_id"]

    response = client.get(
        f"{BASE_URL}/{session_id}",
        headers=auth_headers,
    )

    assert response.status_code == 200
    assert response.json()["session_id"] == session_id


# ==========================================
# 4. Update Study Session
# ==========================================

def test_update_study_session(
    client,
    auth_headers,
    created_session,
):

    session_id = created_session["session_id"]

    response = client.patch(
        f"{BASE_URL}/{session_id}",
        headers=auth_headers,
        json={
            "title": "Study Computer Networks",
            "focus_rating": 5,
            "break_minutes": 15,
        },
    )

    assert response.status_code == 200, response.text

    data = response.json()

    assert data["title"] == "Study Computer Networks"
    assert data["focus_rating"] == 5
    assert data["duration_minutes"] == 45


# ==========================================
# 5. Delete Study Session
# ==========================================

def test_delete_study_session(
    client,
    auth_headers,
    created_session,
):

    session_id = created_session["session_id"]

    response = client.delete(
        f"{BASE_URL}/{session_id}",
        headers=auth_headers,
    )

    assert response.status_code in (200, 204)

    response = client.get(
        f"{BASE_URL}/{session_id}",
        headers=auth_headers,
    )

    assert response.status_code == 404


# ==========================================
# 6. Start Ongoing Session
# ==========================================

def test_start_ongoing_session(
    client,
    auth_headers,
):

    response = client.post(
        BASE_URL,
        headers=auth_headers,
        json={
            "title": "DSA Practice",
            "category": "dsa",
            "session_type": "normal",
            "start_time": datetime.now().isoformat(),
            "status": "ongoing",
        },
    )

    assert response.status_code == 201, response.text

    data = response.json()

    assert data["status"] == "ongoing"
    assert data["end_time"] is None


# ==========================================
# 7. Get Ongoing Session
# ==========================================

def test_get_ongoing_session(
    client,
    auth_headers,
):

    created = client.post(
        BASE_URL,
        headers=auth_headers,
        json={
            "title": "Backend Development",
            "category": "skills",
            "session_type": "normal",
            "start_time": datetime.now().isoformat(),
            "status": "ongoing",
        },
    )

    assert created.status_code == 201, created.text

    response = client.get(
        f"{BASE_URL}/ongoing",
        headers=auth_headers,
    )

    assert response.status_code == 200

    assert (
        response.json()["session_id"]
        == created.json()["session_id"]
    )


# ==========================================
# 8. Complete Ongoing Session
# ==========================================

def test_complete_ongoing_session(
    client,
    auth_headers,
):

    end_time = datetime.now().replace(microsecond=0)
    start_time = end_time - timedelta(minutes=45)

    created = client.post(
        BASE_URL,
        headers=auth_headers,
        json={
            "title": "DBMS Revision",
            "category": "academic",
            "session_type": "normal",
            "start_time": start_time.isoformat(),
            "status": "ongoing",
        },
    )

    assert created.status_code == 201, created.text

    session_id = created.json()["session_id"]

    response = client.post(
        f"{BASE_URL}/{session_id}/complete",
        headers=auth_headers,
        json={
            "end_time": end_time.isoformat(),
            "break_minutes": 5,
            "focus_rating": 4,
        },
    )

    assert response.status_code == 200, response.text

    data = response.json()

    assert data["status"] == "completed"
    assert data["duration_minutes"] == 40
    assert data["end_time"] is not None


# ==========================================
# 9. Cancel Ongoing Session
# ==========================================

def test_cancel_ongoing_session(
    client,
    auth_headers,
):

    created = client.post(
        BASE_URL,
        headers=auth_headers,
        json={
            "title": "Practice Python",
            "category": "skills",
            "session_type": "normal",
            "start_time": (
                datetime.now() - timedelta(minutes=10)
            ).isoformat(),
            "status": "ongoing",
        },
    )

    assert created.status_code == 201, created.text

    session_id = created.json()["session_id"]

    response = client.post(
        f"{BASE_URL}/{session_id}/cancel",
        headers=auth_headers,
    )

    assert response.status_code == 200, response.text
    assert response.json()["status"] == "cancelled"


# ==========================================
# 10. Prevent Multiple Ongoing Sessions
# ==========================================

def test_prevent_multiple_ongoing_sessions(
    client,
    auth_headers,
):

    payload = {
        "title": "Study Session",
        "category": "academic",
        "session_type": "normal",
        "start_time": datetime.now().isoformat(),
        "status": "ongoing",
    }

    first = client.post(
        BASE_URL,
        headers=auth_headers,
        json=payload,
    )

    assert first.status_code == 201, first.text

    second = client.post(
        BASE_URL,
        headers=auth_headers,
        json=payload,
    )

    assert second.status_code == 409


# ==========================================
# 11. Create Pomodoro Session
# ==========================================

def test_create_pomodoro_session(
    client,
    auth_headers,
):

    end_time = datetime.now().replace(microsecond=0)
    start_time = end_time - timedelta(minutes=25)

    response = client.post(
        BASE_URL,
        headers=auth_headers,
        json={
            "title": "Focus Session",
            "category": "dsa",
            "session_type": "pomodoro",
            "start_time": start_time.isoformat(),
            "end_time": end_time.isoformat(),
            "break_minutes": 0,
            "status": "completed",
            "focus_session_id": str(uuid4()),
        },
    )

    assert response.status_code == 201, response.text

    data = response.json()

    assert data["session_type"] == "pomodoro"
    assert data["duration_minutes"] == 25
    assert data["focus_session_id"] is not None


# ==========================================
# 12. Prevent Duplicate Pomodoro Records
# ==========================================

def test_pomodoro_idempotency(
    client,
    auth_headers,
    db_session,
):

    focus_session_id = str(uuid4())

    end_time = datetime.now().replace(microsecond=0)
    start_time = end_time - timedelta(minutes=25)

    payload = {
        "title": "Focus Session",
        "category": "academic",
        "session_type": "pomodoro",
        "start_time": start_time.isoformat(),
        "end_time": end_time.isoformat(),
        "break_minutes": 0,
        "status": "completed",
        "focus_session_id": focus_session_id,
    }

    first = client.post(
        BASE_URL,
        headers=auth_headers,
        json=payload,
    )

    assert first.status_code == 201, first.text

    second = client.post(
        BASE_URL,
        headers=auth_headers,
        json=payload,
    )

    assert second.status_code in (200, 201), second.text

    assert (
        first.json()["session_id"]
        == second.json()["session_id"]
    )

    count = db_session.scalar(
        select(func.count())
        .select_from(StudySession)
        .where(
            StudySession.focus_session_id
            == focus_session_id
        )
    )

    assert count == 1


# ==========================================
# 13. Invalid Study Session Payloads
# ==========================================

@pytest.mark.parametrize(
    "invalid_fields",
    [
        {"title": ""},
        {"category": "invalid"},
        {"session_type": "invalid"},
        {"focus_rating": 0},
        {"focus_rating": 6},
        {"break_minutes": -5},
        {"break_minutes": 100},
        {"status": "invalid"},
        {"end_time": None},
    ],
)
def test_invalid_study_session(
    client,
    auth_headers,
    session_payload,
    invalid_fields,
):

    payload = {
        **session_payload,
        **invalid_fields,
    }

    response = client.post(
        BASE_URL,
        headers=auth_headers,
        json=payload,
    )

    assert response.status_code == 422


# ==========================================
# 14. Invalid Session Time Range
# ==========================================

def test_invalid_session_time_range(
    client,
    auth_headers,
    session_payload,
):

    session_payload["end_time"] = (
        datetime.fromisoformat(
            session_payload["start_time"]
        ) - timedelta(minutes=10)
    ).isoformat()

    response = client.post(
        BASE_URL,
        headers=auth_headers,
        json=session_payload,
    )

    assert response.status_code == 422


# ==========================================
# 15. Authentication Required
# ==========================================

def test_study_sessions_require_authentication(client):

    response = client.get(BASE_URL)

    assert response.status_code == 401


# ==========================================
# 16. Study Session List Isolation
# ==========================================

def test_study_session_list_isolation(
    client,
    second_auth_headers,
    created_session,
):

    response = client.get(
        BASE_URL,
        headers=second_auth_headers,
    )

    assert response.status_code == 200

    assert all(
        session["session_id"]
        != created_session["session_id"]
        for session in response.json()
    )


# ==========================================
# 17. Prevent Unauthorized Access
# ==========================================

@pytest.mark.parametrize(
    "method",
    ["GET", "PATCH", "DELETE"],
)
def test_study_session_ownership(
    client,
    second_auth_headers,
    created_session,
    method,
):

    session_id = created_session["session_id"]

    kwargs = {
        "headers": second_auth_headers
    }

    if method == "PATCH":
        kwargs["json"] = {
            "title": "Unauthorized Update"
        }

    response = client.request(
        method,
        f"{BASE_URL}/{session_id}",
        **kwargs,
    )

    assert response.status_code == 404


# ==========================================
# 18. Prevent Linking Another User's Task
# ==========================================

def test_cannot_link_another_users_task(
    client,
    auth_headers,
    second_auth_headers,
    session_payload,
):

    task_response = client.post(
        "/api/v1/tasks",
        headers=second_auth_headers,
        json={
            "title": "Private Task",
            "category": "academic",
            "priority": "medium",
            "status": "pending",
            "estimated_minutes": 30,
        },
    )

    assert task_response.status_code == 201

    session_payload["task_id"] = (
        task_response.json()["task_id"]
    )

    response = client.post(
        BASE_URL,
        headers=auth_headers,
        json=session_payload,
    )

    assert response.status_code == 404


# ==========================================
# 19. Filter Study Sessions
# ==========================================

def test_filter_completed_study_sessions(
    client,
    auth_headers,
    created_session,
):

    response = client.get(
        BASE_URL,
        headers=auth_headers,
        params={"session_status": "completed"},
    )

    assert response.status_code == 200

    sessions = response.json()

    assert any(
        session["session_id"]
        == created_session["session_id"]
        for session in sessions
    )

    assert all(
        session["status"] == "completed"
        for session in sessions
    )
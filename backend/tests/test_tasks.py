import pytest

from sqlalchemy import select

from app.models.productivity import Task


BASE_URL = "/api/v1/tasks"


# ==========================================
# Reusable Task Payload
# ==========================================

@pytest.fixture
def task_payload():

    return {
        "title": "Practice DSA",
        "description": "Solve graph problems",
        "category": "dsa",
        "priority": "high",
        "status": "pending",
        "estimated_minutes": 60,
    }


@pytest.fixture
def created_task(
    client,
    auth_headers,
    task_payload,
):

    response = client.post(
        BASE_URL,
        json=task_payload,
        headers=auth_headers,
    )

    assert response.status_code == 201, response.text

    return response.json()


# ==========================================
# 1. Create Task
# ==========================================

def test_create_task(
    client,
    auth_headers,
    task_payload,
    test_user,
    db_session,
):

    response = client.post(
        BASE_URL,
        json=task_payload,
        headers=auth_headers,
    )

    assert response.status_code == 201, response.text

    data = response.json()

    assert data["title"] == "Practice DSA"
    assert data["category"] == "dsa"
    assert data["priority"] == "high"
    assert data["status"] == "pending"
    assert data["estimated_minutes"] == 60

    task = db_session.scalar(
        select(Task).where(
            Task.task_id == data["task_id"]
        )
    )

    assert task is not None
    assert task.user_id == test_user.user_id


# ==========================================
# 2. Get All Tasks
# ==========================================

def test_get_tasks(
    client,
    auth_headers,
    created_task,
):

    response = client.get(
        BASE_URL,
        headers=auth_headers,
    )

    assert response.status_code == 200

    tasks = response.json()

    assert isinstance(tasks, list)

    assert any(
        task["task_id"] == created_task["task_id"]
        for task in tasks
    )


# ==========================================
# 3. Get Single Task
# ==========================================

def test_get_task_by_id(
    client,
    auth_headers,
    created_task,
):

    task_id = created_task["task_id"]

    response = client.get(
        f"{BASE_URL}/{task_id}",
        headers=auth_headers,
    )

    assert response.status_code == 200

    assert response.json()["task_id"] == task_id


# ==========================================
# 4. Update Task
# ==========================================

def test_update_task(
    client,
    auth_headers,
    created_task,
):

    task_id = created_task["task_id"]

    response = client.patch(
        f"{BASE_URL}/{task_id}",
        headers=auth_headers,
        json={
            "title": "Practice Dynamic Programming",
            "estimated_minutes": 90,
            "priority": "urgent",
        },
    )

    assert response.status_code == 200, response.text

    data = response.json()

    assert data["title"] == "Practice Dynamic Programming"
    assert data["estimated_minutes"] == 90
    assert data["priority"] == "urgent"


# ==========================================
# 5. Complete Task
# ==========================================

def test_complete_task(
    client,
    auth_headers,
    created_task,
):

    task_id = created_task["task_id"]

    response = client.patch(
        f"{BASE_URL}/{task_id}/status",
        headers=auth_headers,
        json={"status": "completed"},
    )

    assert response.status_code == 200, response.text

    data = response.json()

    assert data["status"] == "completed"
    assert data["completed_at"] is not None


# ==========================================
# 6. Reopen Task
# ==========================================

def test_reopen_task(
    client,
    auth_headers,
    created_task,
):

    task_id = created_task["task_id"]

    completed = client.patch(
        f"{BASE_URL}/{task_id}/status",
        headers=auth_headers,
        json={"status": "completed"},
    )

    assert completed.status_code == 200

    response = client.patch(
        f"{BASE_URL}/{task_id}/status",
        headers=auth_headers,
        json={"status": "pending"},
    )

    assert response.status_code == 200

    data = response.json()

    assert data["status"] == "pending"
    assert data["completed_at"] is None


# ==========================================
# 7. Delete Task
# ==========================================

def test_delete_task(
    client,
    auth_headers,
    created_task,
):

    task_id = created_task["task_id"]

    response = client.delete(
        f"{BASE_URL}/{task_id}",
        headers=auth_headers,
    )

    assert response.status_code in (200, 204)

    response = client.get(
        f"{BASE_URL}/{task_id}",
        headers=auth_headers,
    )

    assert response.status_code == 404


# ==========================================
# 8. Invalid Task Payloads
# ==========================================

@pytest.mark.parametrize(
    "invalid_fields",
    [
        {"title": ""},
        {"category": "invalid_category"},
        {"priority": "invalid_priority"},
        {"status": "invalid_status"},
        {"estimated_minutes": -10},
        {"estimated_minutes": 0},
    ],
)
def test_invalid_task_payload(
    client,
    auth_headers,
    task_payload,
    invalid_fields,
):

    payload = {
        **task_payload,
        **invalid_fields,
    }

    response = client.post(
        BASE_URL,
        headers=auth_headers,
        json=payload,
    )

    assert response.status_code == 422


# ==========================================
# 9. Authentication Required
# ==========================================

def test_tasks_require_authentication(client):

    response = client.get(BASE_URL)

    assert response.status_code == 401


# ==========================================
# 10. User Data Isolation
# ==========================================

def test_task_list_isolation(
    client,
    second_auth_headers,
    created_task,
):

    response = client.get(
        BASE_URL,
        headers=second_auth_headers,
    )

    assert response.status_code == 200

    assert all(
        task["task_id"] != created_task["task_id"]
        for task in response.json()
    )


# ==========================================
# 11. Prevent Unauthorized Reading
# ==========================================

def test_cannot_read_another_users_task(
    client,
    second_auth_headers,
    created_task,
):

    task_id = created_task["task_id"]

    response = client.get(
        f"{BASE_URL}/{task_id}",
        headers=second_auth_headers,
    )

    assert response.status_code == 404


# ==========================================
# 12. Prevent Unauthorized Updates
# ==========================================

def test_cannot_update_another_users_task(
    client,
    second_auth_headers,
    created_task,
):

    task_id = created_task["task_id"]

    response = client.patch(
        f"{BASE_URL}/{task_id}",
        headers=second_auth_headers,
        json={"title": "Unauthorized update"},
    )

    assert response.status_code == 404


# ==========================================
# 13. Prevent Unauthorized Deletion
# ==========================================

def test_cannot_delete_another_users_task(
    client,
    second_auth_headers,
    created_task,
):

    task_id = created_task["task_id"]

    response = client.delete(
        f"{BASE_URL}/{task_id}",
        headers=second_auth_headers,
    )

    assert response.status_code == 404


# ==========================================
# 14. Task Filtering
# ==========================================

def test_filter_tasks_by_status(
    client,
    auth_headers,
    created_task,
):

    response = client.get(
        BASE_URL,
        headers=auth_headers,
        params={"status": "pending"},
    )

    assert response.status_code == 200

    tasks = response.json()

    assert any(
        task["task_id"] == created_task["task_id"]
        for task in tasks
    )

    assert all(
        task["status"] == "pending"
        for task in tasks
    )
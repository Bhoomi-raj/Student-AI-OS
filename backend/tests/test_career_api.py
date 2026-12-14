import pytest

from uuid import uuid4

from app.models.user import User
from app.models.career import CareerGoal
# ==========================================
# CAREER ANALYTICS ENDPOINTS
# ==========================================

CAREER_ANALYTICS_ENDPOINTS = [
    "/api/v1/career/dashboard",
    "/api/v1/career/analytics/goals",
    "/api/v1/career/analytics/skills",
    "/api/v1/career/analytics/roadmaps",
    "/api/v1/career/analytics/projects",
    "/api/v1/career/analytics/resources",
    "/api/v1/career/deadlines",
    "/api/v1/career/skill-gap",
    "/api/v1/career/readiness"
]


@pytest.mark.parametrize(
    "endpoint",
    CAREER_ANALYTICS_ENDPOINTS
)
def test_career_analytics_authenticated(
    client,
    auth_headers,
    endpoint
):

    response = client.get(
        endpoint,
        headers=auth_headers
    )

    assert response.status_code == 200

    assert isinstance(
        response.json(),
        dict
    )


@pytest.mark.parametrize(
    "endpoint",
    CAREER_ANALYTICS_ENDPOINTS
)
def test_career_analytics_unauthenticated(
    client,
    endpoint
):

    response = client.get(endpoint)

    assert response.status_code == 401

# ==========================================
# DEADLINE QUERY VALIDATION
# ==========================================

@pytest.mark.parametrize(
    "endpoint",
    [
        "/api/v1/career/dashboard",
        "/api/v1/career/deadlines"
    ]
)
@pytest.mark.parametrize(
    "days",
    [-1, 0, 366, 1000, "invalid"]
)
def test_invalid_upcoming_days(
    client,
    auth_headers,
    endpoint,
    days
):

    response = client.get(
        endpoint,
        params={"upcoming_days": days},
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
        "/api/v1/career/deadlines",
        params={"upcoming_days": days},
        headers=auth_headers
    )

    assert response.status_code == 200

# ==========================================
# CAREER GOAL CRUD TESTS
# ==========================================

CAREER_GOALS_URL = "/api/v1/career-goals"


def make_goal_payload(**kwargs):

    data = {
        "title": "Software Engineering Internship",
        "description": "Prepare for technical interviews",
        "target_role": "Software Engineer",
        "employment_type": "internship",
        "priority": "high"
    }

    data.update(kwargs)

    return data


def create_test_goal(client, auth_headers):

    response = client.post(
        CAREER_GOALS_URL,
        json=make_goal_payload(),
        headers=auth_headers
    )

    assert response.status_code == 201

    return response.json()


def test_create_career_goal(
    client,
    auth_headers
):

    goal = create_test_goal(
        client,
        auth_headers
    )

    assert goal["career_goal_id"] > 0
    assert goal["status"] == "pending"
    assert goal["employment_type"] == "internship"


def test_get_career_goals(
    client,
    auth_headers
):

    goal = create_test_goal(
        client,
        auth_headers
    )

    response = client.get(
        CAREER_GOALS_URL,
        headers=auth_headers
    )

    assert response.status_code == 200

    assert any(
        item["career_goal_id"] == goal["career_goal_id"]
        for item in response.json()
    )


def test_get_career_goal_by_id(
    client,
    auth_headers
):

    goal = create_test_goal(
        client,
        auth_headers
    )

    goal_id = goal["career_goal_id"]

    response = client.get(
        f"{CAREER_GOALS_URL}/{goal_id}",
        headers=auth_headers
    )

    assert response.status_code == 200
    assert response.json()["career_goal_id"] == goal_id


def test_update_career_goal(
    client,
    auth_headers
):

    goal = create_test_goal(
        client,
        auth_headers
    )

    goal_id = goal["career_goal_id"]

    response = client.patch(
        f"{CAREER_GOALS_URL}/{goal_id}",
        json={"title": "Updated Internship Goal"},
        headers=auth_headers
    )

    assert response.status_code == 200

    assert response.json()["title"] == (
        "Updated Internship Goal"
    )


def test_update_career_goal_status(
    client,
    auth_headers
):

    goal = create_test_goal(
        client,
        auth_headers
    )

    goal_id = goal["career_goal_id"]

    response = client.patch(
        f"{CAREER_GOALS_URL}/{goal_id}/status",
        json={"status": "in_progress"},
        headers=auth_headers
    )

    assert response.status_code == 200
    assert response.json()["status"] == "in_progress"


def test_delete_career_goal(
    client,
    auth_headers
):

    goal = create_test_goal(
        client,
        auth_headers
    )

    goal_id = goal["career_goal_id"]

    response = client.delete(
        f"{CAREER_GOALS_URL}/{goal_id}",
        headers=auth_headers
    )

    assert response.status_code == 200

    response = client.get(
        f"{CAREER_GOALS_URL}/{goal_id}",
        headers=auth_headers
    )

    assert response.status_code == 404
# ==========================================
# CAREER GOAL VALIDATION
# ==========================================

@pytest.mark.parametrize(
    "invalid_data",
    [
        {"title": ""},
        {"employment_type": "invalid"},
        {"priority": "urgent"},
        {"expected_annual_salary": -50000},
        {"expected_monthly_stipend": -1000},
        {"target_date": "invalid-date"}
    ]
)
def test_invalid_career_goal(
    client,
    auth_headers,
    invalid_data
):

    response = client.post(
        CAREER_GOALS_URL,
        json=make_goal_payload(**invalid_data),
        headers=auth_headers
    )

    assert response.status_code == 422

# ==========================================
# PROJECT API TESTS
# ==========================================

PROJECTS_URL = "/api/v1/projects"


def create_test_project(client, auth_headers):

    response = client.post(
        PROJECTS_URL,
        json={
            "title": "Student AI OS",
            "description": "Intelligent student platform",
            "project_type": "personal",
            "technology_stack": [
                "Python",
                "FastAPI",
                "MySQL",
                "React"
            ],
            "is_portfolio_project": True
        },
        headers=auth_headers
    )

    assert response.status_code == 201

    return response.json()


def test_create_project(client, auth_headers):

    project = create_test_project(
        client,
        auth_headers
    )

    assert project["project_id"] > 0
    assert project["status"] == "planned"


def test_get_projects(client, auth_headers):

    project = create_test_project(
        client,
        auth_headers
    )

    response = client.get(
        PROJECTS_URL,
        headers=auth_headers
    )

    assert response.status_code == 200

    assert any(
        item["project_id"] == project["project_id"]
        for item in response.json()
    )


def test_update_project_progress(
    client,
    auth_headers
):

    project = create_test_project(
        client,
        auth_headers
    )

    project_id = project["project_id"]

    response = client.patch(
        f"{PROJECTS_URL}/{project_id}/progress",
        json={"progress_percentage": 50},
        headers=auth_headers
    )

    assert response.status_code == 200

    data = response.json()

    assert float(data["progress_percentage"]) == 50
    assert data["status"] == "in_progress"


def test_complete_project(
    client,
    auth_headers
):

    project = create_test_project(
        client,
        auth_headers
    )

    project_id = project["project_id"]

    response = client.patch(
        f"{PROJECTS_URL}/{project_id}/progress",
        json={"progress_percentage": 100},
        headers=auth_headers
    )

    assert response.status_code == 200

    data = response.json()

    assert data["status"] == "completed"
    assert data["completed_at"] is not None


def test_delete_project(client, auth_headers):

    project = create_test_project(
        client,
        auth_headers
    )

    project_id = project["project_id"]

    response = client.delete(
        f"{PROJECTS_URL}/{project_id}",
        headers=auth_headers
    )

    assert response.status_code == 200

    response = client.get(
        f"{PROJECTS_URL}/{project_id}",
        headers=auth_headers
    )

    assert response.status_code == 404

# ==========================================
# RESOURCE API TESTS
# ==========================================

RESOURCES_URL = "/api/v1/resources"


def create_test_resource(client, auth_headers):

    response = client.post(
        RESOURCES_URL,
        json={
            "title": "FastAPI Documentation",
            "resource_type": "documentation",
            "resource_url": "https://fastapi.tiangolo.com/",
            "difficulty_level": "all_levels",
            "is_free": True
        },
        headers=auth_headers
    )

    assert response.status_code == 201

    return response.json()


def test_create_resource(client, auth_headers):

    resource = create_test_resource(
        client,
        auth_headers
    )

    assert resource["resource_id"] > 0
    assert resource["status"] == "not_started"


def test_resource_progress(client, auth_headers):

    resource = create_test_resource(
        client,
        auth_headers
    )

    resource_id = resource["resource_id"]

    response = client.patch(
        f"{RESOURCES_URL}/{resource_id}/progress",
        json={"progress_percentage": 60},
        headers=auth_headers
    )

    assert response.status_code == 200
    assert response.json()["status"] == "in_progress"


def test_complete_resource(client, auth_headers):

    resource = create_test_resource(
        client,
        auth_headers
    )

    resource_id = resource["resource_id"]

    response = client.patch(
        f"{RESOURCES_URL}/{resource_id}/progress",
        json={"progress_percentage": 100},
        headers=auth_headers
    )

    assert response.status_code == 200
    assert response.json()["status"] == "completed"


def test_bookmark_resource(client, auth_headers):

    resource = create_test_resource(
        client,
        auth_headers
    )

    resource_id = resource["resource_id"]

    response = client.patch(
        f"{RESOURCES_URL}/{resource_id}/bookmark",
        json={"is_bookmarked": True},
        headers=auth_headers
    )

    assert response.status_code == 200
    assert response.json()["is_bookmarked"] is True


def test_delete_resource(client, auth_headers):

    resource = create_test_resource(
        client,
        auth_headers
    )

    resource_id = resource["resource_id"]

    response = client.delete(
        f"{RESOURCES_URL}/{resource_id}",
        headers=auth_headers
    )

    assert response.status_code == 200

    response = client.get(
        f"{RESOURCES_URL}/{resource_id}",
        headers=auth_headers
    )

    assert response.status_code == 404

# ==========================================
# USER OWNERSHIP TESTS
# ==========================================

@pytest.fixture
def another_user_goal(db_session, second_user):

    goal = CareerGoal(
        user_id=second_user.user_id,
        title="Private Career Goal",
        target_role="Software Engineer",
        employment_type="internship",
        priority="high",
        status="pending"
    )

    db_session.add(goal)
    db_session.flush()

    return goal  


def test_cannot_read_another_users_goal(
    client,
    auth_headers,
    another_user_goal
):

    response = client.get(
        f"{CAREER_GOALS_URL}/{another_user_goal.career_goal_id}",
        headers=auth_headers
    )

    assert response.status_code == 404


def test_cannot_update_another_users_goal(
    client,
    auth_headers,
    another_user_goal
):

    response = client.patch(
        f"{CAREER_GOALS_URL}/{another_user_goal.career_goal_id}",
        json={"title": "Unauthorized update"},
        headers=auth_headers
    )

    assert response.status_code == 404


def test_cannot_delete_another_users_goal(
    client,
    auth_headers,
    another_user_goal
):

    response = client.delete(
        f"{CAREER_GOALS_URL}/{another_user_goal.career_goal_id}",
        headers=auth_headers
    )

    assert response.status_code == 404


def test_private_goal_not_in_list(
    client,
    auth_headers,
    another_user_goal
):

    response = client.get(
        CAREER_GOALS_URL,
        headers=auth_headers
    )

    assert response.status_code == 200

    goal_ids = {
        item["career_goal_id"]
        for item in response.json()
    }

    assert another_user_goal.career_goal_id not in goal_ids


def test_private_goal_not_in_analytics(
    client,
    auth_headers,
    another_user_goal
):

    response = client.get(
        "/api/v1/career/analytics/goals",
        headers=auth_headers
    )

    assert response.status_code == 200
    assert response.json()["total_goals"] == 0

# ==========================================
# DASHBOARD SYNCHRONIZATION
# ==========================================

def test_dashboard_response_structure(
    client,
    auth_headers
):

    response = client.get(
        "/api/v1/career/dashboard",
        headers=auth_headers
    )

    assert response.status_code == 200

    required_fields = {
        "user_id",
        "career_goals",
        "skills",
        "roadmaps",
        "projects",
        "resources",
        "readiness",
        "upcoming_deadlines",
        "overdue_deadlines",
        "generated_at"
    }

    assert required_fields.issubset(
        response.json().keys()
    )


def test_dashboard_updates_after_goal_creation(
    client,
    auth_headers
):

    before = client.get(
        "/api/v1/career/dashboard",
        headers=auth_headers
    )

    assert before.status_code == 200

    previous_count = before.json()[
        "career_goals"
    ]["total_goals"]

    create_test_goal(client, auth_headers)

    after = client.get(
        "/api/v1/career/dashboard",
        headers=auth_headers
    )

    assert after.status_code == 200

    assert after.json()["career_goals"]["total_goals"] == (
        previous_count + 1
    )


def test_dashboard_updates_after_project_completion(
    client,
    auth_headers
):

    project = create_test_project(
        client,
        auth_headers
    )

    before = client.get(
        "/api/v1/career/dashboard",
        headers=auth_headers
    )

    assert before.status_code == 200

    previous_count = before.json()[
        "projects"
    ]["completed_projects"]

    response = client.patch(
        f"{PROJECTS_URL}/{project['project_id']}/progress",
        json={"progress_percentage": 100},
        headers=auth_headers
    )

    assert response.status_code == 200

    after = client.get(
        "/api/v1/career/dashboard",
        headers=auth_headers
    )

    assert after.status_code == 200

    assert after.json()["projects"]["completed_projects"] == (
        previous_count + 1
    )


import pytest

from sqlalchemy import select, func

from app.models.productivity import ProductivitySettings


BASE_URL = "/api/v1/productivity/settings"


DEFAULT_SETTINGS = {
    "daily_study_goal": 360,
    "weekly_study_goal": 1800,
    "focus_duration": 25,
    "short_break_duration": 5,
    "long_break_duration": 15,
    "sessions_before_long_break": 4,
}


UPDATED_SETTINGS = {
    "daily_study_goal": 480,
    "weekly_study_goal": 2400,
    "focus_duration": 50,
    "short_break_duration": 10,
    "long_break_duration": 30,
    "sessions_before_long_break": 3,
}


# ==========================================
# 1. Get Default Settings
# ==========================================

def test_get_default_settings(
    client,
    auth_headers,
):

    response = client.get(
        BASE_URL,
        headers=auth_headers,
    )

    assert response.status_code == 200, response.text

    data = response.json()

    for key, value in DEFAULT_SETTINGS.items():
        assert data[key] == value


# ==========================================
# 2. Settings Created In Database
# ==========================================

def test_settings_created_in_database(
    client,
    auth_headers,
    db_session,
    test_user,
):

    response = client.get(
        BASE_URL,
        headers=auth_headers,
    )

    assert response.status_code == 200

    settings = db_session.scalar(
        select(ProductivitySettings).where(
            ProductivitySettings.user_id
            == test_user.user_id
        )
    )

    assert settings is not None
    assert settings.daily_study_goal == 360
    assert settings.focus_duration == 25


# ==========================================
# 3. Prevent Duplicate Settings
# ==========================================

def test_prevent_duplicate_settings(
    client,
    auth_headers,
    db_session,
    test_user,
):

    for _ in range(3):

        response = client.get(
            BASE_URL,
            headers=auth_headers,
        )

        assert response.status_code == 200

    count = db_session.scalar(
        select(func.count())
        .select_from(ProductivitySettings)
        .where(
            ProductivitySettings.user_id
            == test_user.user_id
        )
    )

    assert count == 1


# ==========================================
# 4. Update All Settings
# ==========================================

def test_update_all_settings(
    client,
    auth_headers,
):

    response = client.patch(
        BASE_URL,
        headers=auth_headers,
        json=UPDATED_SETTINGS,
    )

    assert response.status_code == 200, response.text

    data = response.json()

    for key, value in UPDATED_SETTINGS.items():
        assert data[key] == value


# ==========================================
# 5. Partial Settings Update
# ==========================================

def test_partial_settings_update(
    client,
    auth_headers,
):

    response = client.patch(
        BASE_URL,
        headers=auth_headers,
        json={
            "focus_duration": 45,
        },
    )

    assert response.status_code == 200, response.text

    data = response.json()

    assert data["focus_duration"] == 45

    for key, value in DEFAULT_SETTINGS.items():

        if key != "focus_duration":
            assert data[key] == value


# ==========================================
# 6. Settings Persistence
# ==========================================

def test_settings_persistence(
    client,
    auth_headers,
):

    updated = client.patch(
        BASE_URL,
        headers=auth_headers,
        json=UPDATED_SETTINGS,
    )

    assert updated.status_code == 200

    response = client.get(
        BASE_URL,
        headers=auth_headers,
    )

    assert response.status_code == 200

    for key, value in UPDATED_SETTINGS.items():
        assert response.json()[key] == value


# ==========================================
# 7. Reset Settings
# ==========================================

def test_reset_settings(
    client,
    auth_headers,
):

    updated = client.patch(
        BASE_URL,
        headers=auth_headers,
        json=UPDATED_SETTINGS,
    )

    assert updated.status_code == 200

    response = client.post(
        f"{BASE_URL}/reset",
        headers=auth_headers,
    )

    assert response.status_code == 200, response.text

    for key, value in DEFAULT_SETTINGS.items():
        assert response.json()[key] == value


# ==========================================
# 8. Reset Persistence
# ==========================================

def test_reset_settings_persistence(
    client,
    auth_headers,
):

    updated = client.patch(
        BASE_URL,
        headers=auth_headers,
        json=UPDATED_SETTINGS,
    )

    assert updated.status_code == 200

    reset = client.post(
        f"{BASE_URL}/reset",
        headers=auth_headers,
    )

    assert reset.status_code == 200

    response = client.get(
        BASE_URL,
        headers=auth_headers,
    )

    assert response.status_code == 200

    for key, value in DEFAULT_SETTINGS.items():
        assert response.json()[key] == value


# ==========================================
# 9. Invalid Settings Values
# ==========================================

@pytest.mark.parametrize(
    "field,value",
    [
        ("daily_study_goal", 0),
        ("daily_study_goal", 1441),

        ("weekly_study_goal", 0),
        ("weekly_study_goal", 10081),

        ("focus_duration", 0),
        ("focus_duration", 121),

        ("short_break_duration", 0),
        ("short_break_duration", 61),

        ("long_break_duration", 0),
        ("long_break_duration", 121),

        ("sessions_before_long_break", 0),
        ("sessions_before_long_break", 11),
    ],
)
def test_invalid_settings_values(
    client,
    auth_headers,
    field,
    value,
):

    response = client.patch(
        BASE_URL,
        headers=auth_headers,
        json={
            field: value,
        },
    )

    assert response.status_code == 422, response.text


# ==========================================
# 10. Reject Unknown Fields
# ==========================================

def test_reject_unknown_settings_fields(
    client,
    auth_headers,
):

    response = client.patch(
        BASE_URL,
        headers=auth_headers,
        json={
            "unknown_setting": 100,
        },
    )

    assert response.status_code == 422


# ==========================================
# 11. Reject Invalid Data Type
# ==========================================

def test_invalid_settings_data_type(
    client,
    auth_headers,
):

    response = client.patch(
        BASE_URL,
        headers=auth_headers,
        json={
            "focus_duration": "invalid",
        },
    )

    assert response.status_code == 422


# ==========================================
# 12. Valid Boundary Values
# ==========================================

@pytest.mark.parametrize(
    "field,value",
    [
        ("daily_study_goal", 1),
        ("daily_study_goal", 1440),

        ("weekly_study_goal", 1),
        ("weekly_study_goal", 10080),

        ("focus_duration", 1),
        ("focus_duration", 120),

        ("short_break_duration", 1),
        ("short_break_duration", 60),

        ("long_break_duration", 1),
        ("long_break_duration", 120),

        ("sessions_before_long_break", 1),
        ("sessions_before_long_break", 10),
    ],
)
def test_valid_boundary_values(
    client,
    auth_headers,
    field,
    value,
):

    response = client.patch(
        BASE_URL,
        headers=auth_headers,
        json={
            field: value,
        },
    )

    assert response.status_code == 200, response.text
    assert response.json()[field] == value


# ==========================================
# 13. Authentication Required
# ==========================================

@pytest.mark.parametrize(
    "method,path",
    [
        ("GET", BASE_URL),
        ("PATCH", BASE_URL),
        ("POST", f"{BASE_URL}/reset"),
    ],
)
def test_settings_require_authentication(
    client,
    method,
    path,
):

    kwargs = {}

    if method == "PATCH":
        kwargs["json"] = {
            "focus_duration": 45,
        }

    response = client.request(
        method,
        path,
        **kwargs,
    )

    assert response.status_code == 401


# ==========================================
# 14. User Settings Isolation
# ==========================================

def test_user_settings_isolation(
    client,
    auth_headers,
    second_auth_headers,
):

    updated = client.patch(
        BASE_URL,
        headers=auth_headers,
        json=UPDATED_SETTINGS,
    )

    assert updated.status_code == 200

    response = client.get(
        BASE_URL,
        headers=second_auth_headers,
    )

    assert response.status_code == 200

    for key, value in DEFAULT_SETTINGS.items():
        assert response.json()[key] == value


# ==========================================
# 15. Reset Isolation
# ==========================================

def test_reset_settings_isolation(
    client,
    auth_headers,
    second_auth_headers,
):

    first = client.patch(
        BASE_URL,
        headers=auth_headers,
        json=UPDATED_SETTINGS,
    )

    assert first.status_code == 200

    second = client.patch(
        BASE_URL,
        headers=second_auth_headers,
        json={
            "focus_duration": 60,
        },
    )

    assert second.status_code == 200

    reset = client.post(
        f"{BASE_URL}/reset",
        headers=second_auth_headers,
    )

    assert reset.status_code == 200

    response = client.get(
        BASE_URL,
        headers=auth_headers,
    )

    assert response.status_code == 200

    for key, value in UPDATED_SETTINGS.items():
        assert response.json()[key] == value


# ==========================================
# 16. Prevent User ID Manipulation
# ==========================================

def test_cannot_change_settings_owner(
    client,
    auth_headers,
    second_user,
):

    response = client.patch(
        BASE_URL,
        headers=auth_headers,
        json={
            "user_id": second_user.user_id,
            "focus_duration": 60,
        },
    )

    assert response.status_code == 422


# ==========================================
# 17. Invalid Update Preserves Settings
# ==========================================

def test_invalid_update_preserves_settings(
    client,
    auth_headers,
):

    updated = client.patch(
        BASE_URL,
        headers=auth_headers,
        json=UPDATED_SETTINGS,
    )

    assert updated.status_code == 200

    invalid = client.patch(
        BASE_URL,
        headers=auth_headers,
        json={
            "focus_duration": -10,
            "daily_study_goal": 600,
        },
    )

    assert invalid.status_code == 422

    response = client.get(
        BASE_URL,
        headers=auth_headers,
    )

    assert response.status_code == 200

    for key, value in UPDATED_SETTINGS.items():
        assert response.json()[key] == value
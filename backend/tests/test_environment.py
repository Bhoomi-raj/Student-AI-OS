from sqlalchemy import text


def test_database_isolation(db_session):

    database_name = db_session.execute(
        text("SELECT DATABASE()")
    ).scalar_one()

    assert database_name == "student_ai_os_test"


def test_database_connection(db_session):

    result = db_session.execute(
        text("SELECT 1")
    ).scalar_one()

    assert result == 1


def test_fastapi_health(client):

    response = client.get("/health")

    assert response.status_code == 200


def test_openapi_available(client):

    response = client.get("/openapi.json")

    assert response.status_code == 200

    assert "paths" in response.json()
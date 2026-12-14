from pathlib import Path

import pytest
from uuid import uuid4

from app.core.security import create_access_token
from app.models.user import User
from dotenv import dotenv_values
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.engine import URL
from sqlalchemy.orm import sessionmaker

import app.models

from app.main import app
from app.database.base import Base
from app.database.session import get_db


# ==========================================
# Test Database Configuration
# ==========================================

BACKEND_DIR = Path(__file__).resolve().parents[1]

TEST_ENV_PATH = BACKEND_DIR / ".env.test"

if not TEST_ENV_PATH.exists():
    raise RuntimeError(".env.test file is missing")

config = dotenv_values(TEST_ENV_PATH)

TEST_DB_NAME = config.get("TEST_DB_NAME")

if TEST_DB_NAME != "student_ai_os_test":
    raise RuntimeError(
        "Unsafe test database configuration"
    )

if config.get("TEST_DB_USER") != "student_ai_test":
    raise RuntimeError(
        "Dedicated test database user required"
    )


TEST_DATABASE_URL = URL.create(
    drivername="mysql+pymysql",
    username=config["TEST_DB_USER"],
    password=config["TEST_DB_PASSWORD"],
    host=config.get("TEST_DB_HOST", "localhost"),
    port=int(config.get("TEST_DB_PORT", 3306)),
    database=TEST_DB_NAME,
    query={"charset": "utf8mb4"},
)


test_engine = create_engine(
    TEST_DATABASE_URL,
    pool_pre_ping=True,
    echo=False,
)


# ==========================================
# Database Setup
# ==========================================

@pytest.fixture(scope="session", autouse=True)
def setup_test_database():

    with test_engine.connect() as connection:
        database_name = connection.execute(
            text("SELECT DATABASE()")
        ).scalar_one()

        if database_name != "student_ai_os_test":
            raise RuntimeError(
                "Connected to an unsafe database"
            )

    Base.metadata.create_all(bind=test_engine)

    yield

    test_engine.dispose()


# ==========================================
# Database Session Fixture
# ==========================================

@pytest.fixture
def db_session(setup_test_database):

    connection = test_engine.connect()

    transaction = connection.begin()

    TestingSessionLocal = sessionmaker(
        bind=connection,
        autoflush=False,
        expire_on_commit=False,
        join_transaction_mode="create_savepoint",
    )

    session = TestingSessionLocal()

    try:
        yield session

    finally:
        session.close()

        if transaction.is_active:
            transaction.rollback()

        connection.close()


# ==========================================
# FastAPI Test Client Fixture
# ==========================================

@pytest.fixture
def client(db_session):

    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = (
        override_get_db
    )

    try:
        with TestClient(app) as test_client:
            yield test_client

    finally:
        app.dependency_overrides.pop(
            get_db, None
        )


@pytest.fixture
def user_factory(db_session):

    def create_user():

        user = User(
            email=f"test_{uuid4().hex}@example.com",
            password_hash="unused_test_password_hash",
            is_active=True,
        )

        db_session.add(user)
        db_session.commit()
        db_session.refresh(user)

        return user

    return create_user
@pytest.fixture
def test_user(user_factory):

    return user_factory()
@pytest.fixture
def second_user(user_factory):

    return user_factory()
@pytest.fixture
def auth_headers(test_user):

    token = create_access_token(
        user_id=test_user.user_id
    )

    return {
        "Authorization": f"Bearer {token}"
    }


@pytest.fixture
def second_auth_headers(second_user):

    token = create_access_token(
        user_id=second_user.user_id
    )

    return {
        "Authorization": f"Bearer {token}"
    }
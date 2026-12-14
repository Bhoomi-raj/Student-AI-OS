from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.user import User, StudentProfile


def get_user_by_email(
    db: Session,
    email: str
) -> User | None:

    statement = (
        select(User)
        .options(selectinload(User.profile))
        .where(User.email == email.lower())
    )

    return db.scalar(statement)


def get_user_by_id(
    db: Session,
    user_id: int
) -> User | None:

    statement = (
        select(User)
        .options(selectinload(User.profile))
        .where(User.user_id == user_id)
    )

    return db.scalar(statement)


def create_user(
    db: Session,
    email: str,
    password_hash: str,
    full_name: str,
    college_name: str,
    degree: str,
    branch: str,
    current_semester: int,
    graduation_year: int
) -> User:

    user = User(
        email=email.lower(),
        password_hash=password_hash,
        is_active=True
    )

    user.profile = StudentProfile(
        full_name=full_name,
        college_name=college_name,
        degree=degree,
        branch=branch,
        current_semester=current_semester,
        graduation_year=graduation_year
    )

    db.add(user)
    db.flush()

    return user


def get_student_profile(
    db: Session,
    user_id: int
) -> StudentProfile | None:

    statement = select(StudentProfile).where(
        StudentProfile.user_id == user_id
    )

    return db.scalar(statement)


def update_student_profile(
    db: Session,
    profile: StudentProfile,
    updates: dict
) -> StudentProfile:

    allowed_fields = {
        "full_name",
        "college_name",
        "degree",
        "branch",
        "current_semester",
        "graduation_year"
    }

    for field, value in updates.items():

        if field in allowed_fields and value is not None:
            setattr(profile, field, value)

    db.flush()

    return profile
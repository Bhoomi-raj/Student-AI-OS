from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.productivity import (
    Task,
    Goal,
    Reminder,
    StudySession,
    StudyPlan,
    StudyPlanItem,
    ProductivitySettings
)


# ==========================================
# 1. TASK OPERATIONS
# ==========================================

def get_tasks(
    db: Session,
    user_id: int,
    status: str | None = None,
    category: str | None = None,
    priority: str | None = None
):

    statement = select(Task).where(
        Task.user_id == user_id
    )

    if status is not None:
        statement = statement.where(
            Task.status == status
        )

    if category is not None:
        statement = statement.where(
            Task.category == category
        )

    if priority is not None:
        statement = statement.where(
            Task.priority == priority
        )

    statement = statement.order_by(
        Task.created_at.desc()
    )

    return list(db.scalars(statement).all())


def get_task_by_id(
    db: Session,
    task_id: int,
    user_id: int
):

    statement = select(Task).where(
        Task.task_id == task_id,
        Task.user_id == user_id
    )

    return db.scalar(statement)


def create_task(
    db: Session,
    user_id: int,
    data: dict
):

    task = Task(
        user_id=user_id,
        **data
    )

    db.add(task)
    db.flush()

    return task


# ==========================================
# 2. GOAL OPERATIONS
# ==========================================

def get_goals(
    db: Session,
    user_id: int,
    status: str | None = None,
    category: str | None = None,
    goal_type: str | None = None
):

    statement = select(Goal).where(
        Goal.user_id == user_id
    )

    if status is not None:
        statement = statement.where(
            Goal.status == status
        )

    if category is not None:
        statement = statement.where(
            Goal.category == category
        )

    if goal_type is not None:
        statement = statement.where(
            Goal.goal_type == goal_type
        )

    statement = statement.order_by(
        Goal.created_at.desc()
    )

    return list(db.scalars(statement).all())


def get_goal_by_id(
    db: Session,
    goal_id: int,
    user_id: int
):

    statement = select(Goal).where(
        Goal.goal_id == goal_id,
        Goal.user_id == user_id
    )

    return db.scalar(statement)


def create_goal(
    db: Session,
    user_id: int,
    data: dict
):

    goal = Goal(
        user_id=user_id,
        **data
    )

    db.add(goal)
    db.flush()

    return goal


# ==========================================
# 3. REMINDER OPERATIONS
# ==========================================

def get_reminders(
    db: Session,
    user_id: int,
    status: str | None = None,
    reminder_type: str | None = None
):

    statement = select(Reminder).where(
        Reminder.user_id == user_id
    )

    if status is not None:
        statement = statement.where(
            Reminder.status == status
        )

    if reminder_type is not None:
        statement = statement.where(
            Reminder.reminder_type == reminder_type
        )

    statement = statement.order_by(
        Reminder.reminder_time.asc()
    )

    return list(db.scalars(statement).all())


def get_reminder_by_id(
    db: Session,
    reminder_id: int,
    user_id: int
):

    statement = select(Reminder).where(
        Reminder.reminder_id == reminder_id,
        Reminder.user_id == user_id
    )

    return db.scalar(statement)


def create_reminder(
    db: Session,
    user_id: int,
    data: dict
):

    reminder = Reminder(
        user_id=user_id,
        **data
    )

    db.add(reminder)
    db.flush()

    return reminder


def get_due_reminders(
    db: Session,
    user_id: int,
    current_time
):

    statement = (
        select(Reminder)
        .where(
            Reminder.user_id == user_id,
            Reminder.status == "pending",
            Reminder.reminder_time <= current_time
        )
        .order_by(Reminder.reminder_time)
    )

    return list(db.scalars(statement).all())


# ==========================================
# 4. STUDY SESSION OPERATIONS
# ==========================================

def get_study_sessions(
    db: Session,
    user_id: int,
    category: str | None = None,
    session_type: str | None = None,
    status: str | None = None,
    start_date=None,
    end_date=None
):

    statement = select(StudySession).where(
        StudySession.user_id == user_id
    )

    if category is not None:
        statement = statement.where(
            StudySession.category == category
        )

    if session_type is not None:
        statement = statement.where(
            StudySession.session_type == session_type
        )

    if status is not None:
        statement = statement.where(
            StudySession.status == status
        )

    if start_date is not None:
        statement = statement.where(
            StudySession.start_time >= start_date
        )

    if end_date is not None:
        statement = statement.where(
            StudySession.start_time < end_date
        )

    statement = statement.order_by(
        StudySession.start_time.desc()
    )

    return list(db.scalars(statement).all())


def get_study_session_by_id(
    db: Session,
    session_id: int,
    user_id: int
):

    statement = select(StudySession).where(
        StudySession.session_id == session_id,
        StudySession.user_id == user_id
    )

    return db.scalar(statement)


def get_ongoing_session(
    db: Session,
    user_id: int
):

    statement = (
        select(StudySession)
        .where(
            StudySession.user_id == user_id,
            StudySession.status == "ongoing"
        )
        .order_by(StudySession.start_time.desc())
        .limit(1)
    )

    return db.scalar(statement)


def create_study_session(
    db: Session,
    user_id: int,
    data: dict
):

    session = StudySession(
        user_id=user_id,
        **data
    )

    db.add(session)
    db.flush()

    return session


# ==========================================
# 5. STUDY PLAN OPERATIONS
# ==========================================

def get_study_plans(
    db: Session,
    user_id: int,
    status: str | None = None,
    plan_type: str | None = None
):

    statement = (
        select(StudyPlan)
        .options(
            selectinload(StudyPlan.items)
        )
        .where(
            StudyPlan.user_id == user_id
        )
    )

    if status is not None:
        statement = statement.where(
            StudyPlan.status == status
        )

    if plan_type is not None:
        statement = statement.where(
            StudyPlan.plan_type == plan_type
        )

    statement = statement.order_by(
        StudyPlan.start_date.desc()
    )

    return list(db.scalars(statement).all())


def get_study_plan_by_id(
    db: Session,
    plan_id: int,
    user_id: int
):

    statement = (
        select(StudyPlan)
        .options(
            selectinload(StudyPlan.items)
        )
        .where(
            StudyPlan.plan_id == plan_id,
            StudyPlan.user_id == user_id
        )
    )

    return db.scalar(statement)


def create_study_plan(
    db: Session,
    user_id: int,
    data: dict
):

    plan = StudyPlan(
        user_id=user_id,
        **data
    )

    db.add(plan)
    db.flush()

    return plan


# ==========================================
# 6. STUDY PLAN ITEM OPERATIONS
# ==========================================

def get_study_plan_items(
    db: Session,
    plan_id: int,
    user_id: int
):

    statement = (
        select(StudyPlanItem)
        .join(StudyPlan)
        .where(
            StudyPlanItem.plan_id == plan_id,
            StudyPlan.user_id == user_id
        )
        .order_by(
            StudyPlanItem.scheduled_date,
            StudyPlanItem.start_time
        )
    )

    return list(db.scalars(statement).all())


def get_study_plan_item_by_id(
    db: Session,
    item_id: int,
    user_id: int
):

    statement = (
        select(StudyPlanItem)
        .join(StudyPlan)
        .where(
            StudyPlanItem.item_id == item_id,
            StudyPlan.user_id == user_id
        )
    )

    return db.scalar(statement)


def create_study_plan_item(
    db: Session,
    plan: StudyPlan,
    data: dict
):

    item = StudyPlanItem(
        study_plan=plan,
        **data
    )

    db.add(item)
    db.flush()

    return item


def find_study_plan_item_conflict(
    db: Session,
    plan_id: int,
    user_id: int,
    scheduled_date,
    start_time,
    end_time,
    exclude_id: int | None = None
):

    statement = (
        select(StudyPlanItem)
        .join(StudyPlan)
        .where(
            StudyPlanItem.plan_id == plan_id,
            StudyPlan.user_id == user_id,
            StudyPlanItem.scheduled_date == scheduled_date,
            StudyPlanItem.start_time < end_time,
            StudyPlanItem.end_time > start_time,
            StudyPlanItem.status != "cancelled"
        )
    )

    if exclude_id is not None:

        statement = statement.where(
            StudyPlanItem.item_id != exclude_id
        )

    return db.scalar(statement.limit(1))


# ==========================================
# 7. COMMON DATABASE OPERATIONS
# ==========================================

def update_record(
    db: Session,
    record,
    updates: dict
):

    for field, value in updates.items():

        setattr(record, field, value)

    db.flush()

    return record


def delete_record(
    db: Session,
    record
):

    db.delete(record)
    db.flush()


# ==========================================
# 8. FOCUS SESSION OPERATIONS
# ==========================================

def get_focus_session_by_id(
    db: Session,
    user_id: int,
    focus_session_id: str
):

    statement = select(StudySession).where(
        StudySession.user_id == user_id,
        StudySession.focus_session_id == focus_session_id
    )

    return db.scalar(statement)
# ==========================================
# 9. PRODUCTIVITY SETTINGS OPERATIONS
# ==========================================

def get_productivity_settings(
    db: Session,
    user_id: int
):

    statement = select(ProductivitySettings).where(
        ProductivitySettings.user_id == user_id
    )

    return db.scalar(statement)


def create_productivity_settings(
    db: Session,
    user_id: int,
    data: dict | None = None
):

    settings = ProductivitySettings(
        user_id=user_id,
        **(data or {})
    )

    db.add(settings)
    db.flush()
    db.refresh(settings)

    return settings
# ==========================================
# 10. DAILY STUDY PLAN LOOKUP
# ==========================================

def get_daily_study_plan(
    db: Session,
    user_id: int,
    plan_date
):

    statement = select(StudyPlan).options(
        selectinload(StudyPlan.items)
    ).where(
        StudyPlan.user_id == user_id,
        StudyPlan.plan_type == "daily",
        StudyPlan.start_date == plan_date,
        StudyPlan.status != "cancelled"
    ).order_by(
        StudyPlan.plan_id.desc()
    )

    return db.scalar(statement.limit(1))    
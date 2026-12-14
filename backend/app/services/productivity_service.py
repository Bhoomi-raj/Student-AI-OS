from datetime import datetime, timedelta
from app.schemas.reminder import ReminderSnooze
from typing import Callable
from uuid import UUID
from fastapi import HTTPException
from pydantic import ValidationError
from decimal import Decimal, ROUND_HALF_UP
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.repositories import productivity_repository as repository

from app.schemas.task import (
    TaskCreate,
    TaskUpdate,
    TaskResponse
)


# ==========================================
# COMMON SERVICE UTILITIES
# ==========================================

from app.schemas.reminder import ReminderStatusUpdate, ReminderSnooze

def execute_transaction(
    db: Session,
    operation: Callable
):

    try:

        result = operation()

        db.commit()

        return result

    except HTTPException:

        db.rollback()
        raise

    except ValidationError as exc:

        db.rollback()

        raise HTTPException(
            status_code=422,
            detail=exc.errors(
                include_context=False,
                include_input=False,
                include_url=False
            )
        ) from exc

    except IntegrityError as exc:

        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Database constraint violation"
        ) from exc

    except SQLAlchemyError as exc:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Database operation failed"
        ) from exc

    except Exception:

        db.rollback()
        raise


def reject_null_fields(
    updates: dict,
    required_fields: set
):

    for field in required_fields:

        if field in updates and updates[field] is None:

            raise HTTPException(
                status_code=422,
                detail=f"{field} cannot be null"
            )


def validate_local_datetime(
    value: datetime | None,
    field_name: str
):

    if value is not None and value.tzinfo is not None:

        raise HTTPException(
            status_code=422,
            detail=f"{field_name} must be a local datetime"
        )


# ==========================================
# TASK MANAGEMENT
# ==========================================

def require_task(
    db: Session,
    user_id: int,
    task_id: int
):

    task = repository.get_task_by_id(
        db,
        task_id,
        user_id
    )

    if task is None:

        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    return task


def list_tasks(
    db: Session,
    user_id: int,
    status: str | None = None,
    category: str | None = None,
    priority: str | None = None
):

    tasks = repository.get_tasks(
        db,
        user_id,
        status=status,
        category=category,
        priority=priority
    )

    return [
        TaskResponse.model_validate(task)
        for task in tasks
    ]


def get_task(
    db: Session,
    user_id: int,
    task_id: int
):

    task = require_task(
        db,
        user_id,
        task_id
    )

    return TaskResponse.model_validate(task)


def create_task(
    db: Session,
    user_id: int,
    data: TaskCreate
):

    def operation():

        payload = data.model_dump()

        validate_local_datetime(
            payload.get("deadline"),
            "deadline"
        )

        payload["completed_at"] = (
            datetime.now()
            if payload["status"] == "completed"
            else None
        )

        task = repository.create_task(
            db,
            user_id,
            payload
        )

        db.refresh(task)

        return TaskResponse.model_validate(task)

    return execute_transaction(
        db,
        operation
    )


def update_task(
    db: Session,
    user_id: int,
    task_id: int,
    data: TaskUpdate
):

    def operation():

        task = require_task(
            db,
            user_id,
            task_id
        )

        updates = data.model_dump(
            exclude_unset=True
        )

        reject_null_fields(
            updates,
            {
                "title",
                "category",
                "priority",
                "status"
            }
        )

        if "deadline" in updates:

            validate_local_datetime(
                updates["deadline"],
                "deadline"
            )

        if "status" in updates:

            new_status = updates["status"]

            if new_status == "completed":

                updates["completed_at"] = (
                    task.completed_at
                    or datetime.now()
                )

            else:

                updates["completed_at"] = None

        if updates:

            task = repository.update_record(
                db,
                task,
                updates
            )

            db.refresh(task)

        return TaskResponse.model_validate(task)

    return execute_transaction(
        db,
        operation
    )


def update_task_status(
    db: Session,
    user_id: int,
    task_id: int,
    status: str
):

    return update_task(
        db,
        user_id,
        task_id,
        TaskUpdate(status=status)
    )


def delete_task(
    db: Session,
    user_id: int,
    task_id: int
):

    def operation():

        task = require_task(
            db,
            user_id,
            task_id
        )

        repository.delete_record(
            db,
            task
        )

    return execute_transaction(
        db,
        operation
    )
from app.schemas.study_session import (
    StudySessionBase,
    StudySessionCreate,
    StudySessionUpdate,
    StudySessionComplete,
    StudySessionResponse
)


# ==========================================
# STUDY SESSION MANAGEMENT
# ==========================================

def require_study_session(
    db: Session,
    user_id: int,
    session_id: int
):

    session = repository.get_study_session_by_id(
        db,
        session_id,
        user_id
    )

    if session is None:

        raise HTTPException(
            status_code=404,
            detail="Study session not found"
        )

    return session


def calculate_session_duration(session):

    if session.end_time is None:
        return 0

    duration = int(
        (
            session.end_time - session.start_time
        ).total_seconds() / 60
    )

    return max(
        0,
        duration - session.break_minutes
    )


def study_session_response(session):

    response = StudySessionResponse.model_validate(
        session
    )

    return response.model_copy(
        update={
            "duration_minutes":
                calculate_session_duration(session)
        }
    )


def list_study_sessions(
    db: Session,
    user_id: int,
    category: str | None = None,
    session_type: str | None = None,
    status: str | None = None,
    start_date=None,
    end_date=None
):

    sessions = repository.get_study_sessions(
        db,
        user_id,
        category=category,
        session_type=session_type,
        status=status,
        start_date=start_date,
        end_date=end_date
    )

    return [
        study_session_response(session)
        for session in sessions
    ]


def get_study_session(
    db: Session,
    user_id: int,
    session_id: int
):

    session = require_study_session(
        db,
        user_id,
        session_id
    )

    return study_session_response(session)


def get_ongoing_study_session(
    db: Session,
    user_id: int
):

    session = repository.get_ongoing_session(
        db,
        user_id
    )

    if session is None:
        return None

    return study_session_response(session)


def ensure_no_ongoing_session(
    db: Session,
    user_id: int,
    exclude_id: int | None = None
):

    sessions = repository.get_study_sessions(
        db,
        user_id,
        status="ongoing"
    )

    for session in sessions:

        if session.session_id != exclude_id:

            raise HTTPException(
                status_code=409,
                detail="An ongoing study session already exists"
            )


def create_study_session(
    db: Session,
    user_id: int,
    data: StudySessionCreate
):

    focus_id = data.focus_session_id

    if focus_id is not None:

        try:
            focus_id = str(UUID(focus_id))

        except ValueError:

            raise HTTPException(
                status_code=422,
                detail="Invalid focus session ID"
            )

        if (
            data.session_type != "pomodoro"
            or data.status != "completed"
        ):

            raise HTTPException(
                status_code=422,
                detail="Focus sessions must be completed pomodoro sessions"
            )

    def operation():

        payload = data.model_dump()

        payload["focus_session_id"] = focus_id

        # Prevent duplicate focus sessions

        if focus_id is not None:

            existing_session = (
                repository.get_focus_session_by_id(
                    db,
                    user_id,
                    focus_id
                )
            )

            if existing_session is not None:

                return study_session_response(
                    existing_session
                )

        # Validate linked task ownership

        if payload.get("task_id") is not None:

            require_task(
                db,
                user_id,
                payload["task_id"]
            )

        # Validate ongoing session

        if payload["status"] == "ongoing":

            if payload["end_time"] is not None:

                raise HTTPException(
                    status_code=422,
                    detail="Ongoing sessions cannot have an end time"
                )

            ensure_no_ongoing_session(
                db,
                user_id
            )

        session = repository.create_study_session(
            db,
            user_id,
            payload
        )

        db.refresh(session)

        return study_session_response(session)

    try:

        return execute_transaction(
            db,
            operation
        )

    except HTTPException as exc:

        # Handle concurrent duplicate requests

        if exc.status_code == 409 and focus_id:

            existing_session = (
                repository.get_focus_session_by_id(
                    db,
                    user_id,
                    focus_id
                )
            )

            if existing_session is not None:

                return study_session_response(
                    existing_session
                )

        raise

def update_study_session(
    db: Session,
    user_id: int,
    session_id: int,
    data: StudySessionUpdate
):

    def operation():

        session = require_study_session(
            db,
            user_id,
            session_id
        )

        updates = data.model_dump(
            exclude_unset=True
        )
        # Validate linked task ownership

        if (
            "task_id" in updates
            and updates["task_id"] is not None
        ):

            require_task(
                db,
                user_id,
                updates["task_id"]
            )
        reject_null_fields(
            updates,
            {
                "title",
                "category",
                "session_type",
                "start_time",
                "break_minutes",
                "status"
            }
        )

        current_data = (
            StudySessionBase
            .model_validate(
                session,
                from_attributes=True
            )
            .model_dump()
        )

        current_data.update(updates)

        validated = StudySessionBase.model_validate(
            current_data
        )

        if validated.status == "ongoing":

            if validated.end_time is not None:

                raise HTTPException(
                    status_code=422,
                    detail="Ongoing sessions cannot have an end time"
                )

            ensure_no_ongoing_session(
                db,
                user_id,
                exclude_id=session_id
            )

        if updates:

            session = repository.update_record(
                db,
                session,
                updates
            )

            db.refresh(session)

        return study_session_response(session)

    return execute_transaction(
        db,
        operation
    )


def complete_study_session(
    db: Session,
    user_id: int,
    session_id: int,
    data: StudySessionComplete
):

    session = require_study_session(
        db,
        user_id,
        session_id
    )

    if session.status == "completed":

        return study_session_response(session)

    if session.status == "cancelled":

        raise HTTPException(
            status_code=409,
            detail="Cancelled session cannot be completed"
        )

    updates = data.model_dump(
        exclude_unset=True
    )

    updates["status"] = "completed"

    return update_study_session(
        db,
        user_id,
        session_id,
        StudySessionUpdate(**updates)
    )


def cancel_study_session(
    db: Session,
    user_id: int,
    session_id: int
):

    session = require_study_session(
        db,
        user_id,
        session_id
    )

    if session.status == "completed":

        raise HTTPException(
            status_code=409,
            detail="Completed session cannot be cancelled"
        )

    return update_study_session(
        db,
        user_id,
        session_id,
        StudySessionUpdate(
            status="cancelled"
        )
    )


def delete_study_session(
    db: Session,
    user_id: int,
    session_id: int
):

    def operation():

        session = require_study_session(
            db,
            user_id,
            session_id
        )

        repository.delete_record(
            db,
            session
        )

    return execute_transaction(
        db,
        operation
    )
from decimal import Decimal

from app.schemas.goal import (
    GoalBase,
    GoalCreate,
    GoalUpdate,
    GoalResponse
)


# ==========================================
# GOAL MANAGEMENT
# ==========================================

def require_goal(
    db: Session,
    user_id: int,
    goal_id: int
):

    goal = repository.get_goal_by_id(
        db,
        goal_id,
        user_id
    )

    if goal is None:

        raise HTTPException(
            status_code=404,
            detail="Goal not found"
        )

    return goal

def calculate_goal_progress(current_value, target_value):

    current = Decimal(str(current_value))
    target = Decimal(str(target_value))

    if target <= 0:
        raise HTTPException(
            status_code=422,
            detail="Target value must be greater than zero"
        )

    if current < 0:
        raise HTTPException(
            status_code=422,
            detail="Current value cannot be negative"
        )

    percentage = min(
        (current / target) * Decimal("100"),
        Decimal("100")
    )

    return percentage.quantize(
        Decimal("0.01"),
        rounding=ROUND_HALF_UP
    )
def synchronize_goal_values(payload, existing_goal=None):
    target = payload.get("target_value", existing_goal.target_value if existing_goal else Decimal("100"))
    current = payload.get("current_value", existing_goal.current_value if existing_goal else Decimal("0"))
    if target is None or current is None or ("progress_percentage" in payload and payload["progress_percentage"] is None):
        raise HTTPException(status_code=422, detail="Goal values cannot be null")
    target, current = Decimal(str(target)), Decimal(str(current))
    if "progress_percentage" in payload and "current_value" not in payload:
        current = (target * Decimal(str(payload["progress_percentage"])) / 100).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    payload.update(target_value=target, current_value=current, progress_percentage=calculate_goal_progress(current, target))
    return payload


def normalize_goal_status(progress, status):
    if status == "cancelled":
        return "cancelled"
    if progress >= 100:
        return "completed"
    return "in_progress" if progress > 0 else "pending"


def list_goals(
    db: Session,
    user_id: int,
    status: str | None = None,
    category: str | None = None,
    goal_type: str | None = None
):

    goals = repository.get_goals(
        db,
        user_id,
        status=status,
        category=category,
        goal_type=goal_type
    )

    return [
        GoalResponse.model_validate(goal)
        for goal in goals
    ]


def get_goal(
    db: Session,
    user_id: int,
    goal_id: int
):

    goal = require_goal(
        db,
        user_id,
        goal_id
    )

    return GoalResponse.model_validate(goal)


def create_goal(
    db: Session,
    user_id: int,
    data: GoalCreate
):

    def operation():

        payload = data.model_dump()
        # Preserve compatibility with percentage-based clients

        if "current_value" not in data.model_fields_set:

            payload.pop("current_value", None)

        payload = synchronize_goal_values(payload)
        if payload["status"] == "completed":

            payload["progress_percentage"] = Decimal("100")
            payload["current_value"] = max(payload["current_value"], payload["target_value"])

        payload["status"] = normalize_goal_status(
            payload["progress_percentage"],
            payload["status"]
        )

        payload["completed_at"] = (
            datetime.now()
            if payload["status"] == "completed"
            else None
        )

        goal = repository.create_goal(
            db,
            user_id,
            payload
        )

        db.refresh(goal)

        return GoalResponse.model_validate(goal)

    return execute_transaction(
        db,
        operation
    )


def update_goal(
    db: Session,
    user_id: int,
    goal_id: int,
    data: GoalUpdate
):

    def operation():

        goal = require_goal(
            db,
            user_id,
            goal_id
        )

        updates = data.model_dump(
            exclude_unset=True
        )
        updates = synchronize_goal_values(
            updates,
            existing_goal=goal
        )
        reject_null_fields(
            updates,
            {
                "title",
                "category",
                "goal_type",
                "period",
                "unit",
                "start_date",
                "progress_percentage",
                "priority",
                "status"
            }
        )

        if not updates:
            return GoalResponse.model_validate(goal)

        current_data = GoalBase.model_validate(
            goal,
            from_attributes=True
        ).model_dump()

        current_data.update(updates)

        if updates.get("status") == "completed":

            current_data["progress_percentage"] = Decimal("100")
            current_data["current_value"] = max(current_data["current_value"], current_data["target_value"])

        elif updates.get("status") == "pending":

            current_data["progress_percentage"] = Decimal("0")
            current_data["current_value"] = Decimal("0")

        validated = GoalBase.model_validate(
            current_data
        )

        payload = validated.model_dump()

        payload["status"] = normalize_goal_status(
            payload["progress_percentage"],
            payload["status"]
        )

        if payload["status"] == "completed":

            payload["completed_at"] = (
                goal.completed_at
                or datetime.now()
            )

        else:

            payload["completed_at"] = None

        goal = repository.update_record(
            db,
            goal,
            payload
        )

        db.refresh(goal)

        return GoalResponse.model_validate(goal)

    return execute_transaction(
        db,
        operation
    )


def update_goal_progress(
    db: Session,
    user_id: int,
    goal_id: int,
    progress_percentage: Decimal
):

    goal = require_goal(
        db,
        user_id,
        goal_id
    )

    if goal.status == "cancelled":

        raise HTTPException(
            status_code=409,
            detail="Reopen cancelled goal before updating progress"
        )

    return update_goal(
        db,
        user_id,
        goal_id,
        GoalUpdate(
            progress_percentage=progress_percentage
        )
    )


def delete_goal(
    db: Session,
    user_id: int,
    goal_id: int
):

    def operation():

        goal = require_goal(
            db,
            user_id,
            goal_id
        )

        repository.delete_record(
            db,
            goal
        )

    return execute_transaction(
        db,
        operation
    )   
from app.schemas.reminder import (
    ReminderCreate,
    ReminderUpdate,
    ReminderResponse
)


# ==========================================
# REMINDER MANAGEMENT
# ==========================================

def require_reminder(
    db: Session,
    user_id: int,
    reminder_id: int
):

    reminder = repository.get_reminder_by_id(
        db,
        reminder_id,
        user_id
    )

    if reminder is None:

        raise HTTPException(
            status_code=404,
            detail="Reminder not found"
        )

    return reminder


def list_reminders(
    db: Session,
    user_id: int,
    status: str | None = None,
    reminder_type: str | None = None
):

    reminders = repository.get_reminders(
        db,
        user_id,
        status=status,
        reminder_type=reminder_type
    )

    return [
        ReminderResponse.model_validate(reminder)
        for reminder in reminders
    ]


def get_reminder(
    db: Session,
    user_id: int,
    reminder_id: int
):

    reminder = require_reminder(
        db,
        user_id,
        reminder_id
    )

    return ReminderResponse.model_validate(reminder)


def list_due_reminders(
    db: Session,
    user_id: int
):

    reminders = repository.get_due_reminders(
        db,
        user_id,
        datetime.now()
    )

    return [
        ReminderResponse.model_validate(reminder)
        for reminder in reminders
    ]


def create_reminder(
    db: Session,
    user_id: int,
    data: ReminderCreate
):

    def operation():

        payload = data.model_dump()

        validate_local_datetime(
            payload["reminder_time"],
            "reminder_time"
        )

        if payload["reminder_time"] <= datetime.now():

            raise HTTPException(
                status_code=422,
                detail="Reminder time must be in the future"
            )

        if payload["notification_type"] != "in_app":

            raise HTTPException(
                status_code=422,
                detail="Only in-app reminders are currently supported"
            )

        payload["status"] = "pending"
        payload["sent_at"] = None

        reminder = repository.create_reminder(
            db,
            user_id,
            payload
        )

        db.refresh(reminder)

        return ReminderResponse.model_validate(
            reminder
        )

    return execute_transaction(
        db,
        operation
    )


def update_reminder(
    db: Session,
    user_id: int,
    reminder_id: int,
    data: ReminderUpdate
):

    def operation():

        reminder = require_reminder(
            db,
            user_id,
            reminder_id
        )

        updates = data.model_dump(
            exclude_unset=True
        )

        reject_null_fields(
            updates,
            {
                "title",
                "reminder_type",
                "reminder_time",
                "notification_type",
                "priority"
            }
        )

        if "notification_type" in updates:

            if updates["notification_type"] != "in_app":

                raise HTTPException(
                    status_code=422,
                    detail="Only in-app reminders are currently supported"
                )

        if "reminder_time" in updates:

            validate_local_datetime(
                updates["reminder_time"],
                "reminder_time"
            )

            if updates["reminder_time"] <= datetime.now():

                raise HTTPException(
                    status_code=422,
                    detail="Reminder time must be in the future"
                )

            # Rescheduling reactivates the reminder.

            updates["status"] = "pending"
            updates["sent_at"] = None
            updates["completed_at"] = None

        if updates:

            reminder = repository.update_record(
                db,
                reminder,
                updates
            )

            db.refresh(reminder)

        return ReminderResponse.model_validate(
            reminder
        )

    return execute_transaction(
        db,
        operation
    )


def update_reminder_status(db: Session, user_id: int, reminder_id: int, status: str | ReminderStatusUpdate | None = None, *, data: ReminderStatusUpdate | None = None):
    if data is not None:
        status = data
    # Accept the existing endpoint's string argument and the newer schema argument.
    status = status.status if isinstance(status, ReminderStatusUpdate) else status
    def operation():
        reminder = require_reminder(db, user_id, reminder_id)
        now = datetime.now()
        if status not in {"pending", "sent", "cancelled", "completed"}:
            raise HTTPException(status_code=422, detail="Invalid reminder status")
        if status == reminder.status:
            return ReminderResponse.model_validate(reminder)
        updates = {"status": status, "completed_at": None}
        if status == "completed":
            updates["completed_at"] = now
        elif status == "sent":
            if reminder.status in {"cancelled", "completed"}:
                raise HTTPException(status_code=409, detail="Reopen reminder first")
            if reminder.reminder_time > now:
                raise HTTPException(status_code=422, detail="Reminder is not due yet")
            updates["sent_at"] = now
        else:
            updates["sent_at"] = None
        reminder = repository.update_record(db, reminder, updates)
        db.refresh(reminder)
        return ReminderResponse.model_validate(reminder)
    return execute_transaction(db, operation)


def snooze_reminder(db: Session, user_id: int, reminder_id: int, data: ReminderSnooze):
    def operation():
        reminder = require_reminder(db, user_id, reminder_id)
        if reminder.status in {"completed", "cancelled"}:
            raise HTTPException(status_code=409, detail="Cannot snooze a completed or cancelled reminder")
        new_time = max(datetime.now(), reminder.reminder_time) + timedelta(minutes=data.minutes)
        if new_time.second or new_time.microsecond:
            new_time = new_time.replace(second=0, microsecond=0) + timedelta(minutes=1)
        updates = {"reminder_time": new_time, "status": "pending", "sent_at": None, "completed_at": None, "snooze_count": reminder.snooze_count + 1}
        reminder = repository.update_record(db, reminder, updates)
        db.refresh(reminder)
        return ReminderResponse.model_validate(reminder)
    return execute_transaction(db, operation)


def delete_reminder(
    db: Session,
    user_id: int,
    reminder_id: int
):

    def operation():

        reminder = require_reminder(
            db,
            user_id,
            reminder_id
        )

        repository.delete_record(
            db,
            reminder
        )

    return execute_transaction(
        db,
        operation
    )
from app.schemas.study_plan import (
    StudyPlanBase,
    StudyPlanCreate,
    StudyPlanUpdate,
    StudyPlanResponse,
    StudyPlanItemBase,
    StudyPlanItemCreate,
    StudyPlanItemUpdate,
    StudyPlanItemResponse
)


# ==========================================
# STUDY PLAN MANAGEMENT
# ==========================================

def require_study_plan(
    db: Session,
    user_id: int,
    plan_id: int
):

    plan = repository.get_study_plan_by_id(
        db,
        plan_id,
        user_id
    )

    if plan is None:
        raise HTTPException(
            status_code=404,
            detail="Study plan not found"
        )

    return plan


def require_study_plan_item(
    db: Session,
    user_id: int,
    item_id: int
):

    item = repository.get_study_plan_item_by_id(
        db,
        item_id,
        user_id
    )

    if item is None:
        raise HTTPException(
            status_code=404,
            detail="Study plan item not found"
        )

    return item


def ensure_plan_editable(plan):

    if plan.status in {"completed", "cancelled"}:

        raise HTTPException(
            status_code=409,
            detail="Reopen the study plan before editing"
        )


def study_plan_response(plan):

    response = StudyPlanResponse.model_validate(plan)

    items = sorted(
        response.items,
        key=lambda item: (
            item.scheduled_date,
            item.start_time
        )
    )

    return response.model_copy(
        update={"items": items}
    )


def validate_plan_item(
    db: Session,
    user_id: int,
    plan,
    data,
    exclude_id: int | None = None
):

    if not (
        plan.start_date
        <= data.scheduled_date
        <= plan.end_date
    ):

        raise HTTPException(
            status_code=422,
            detail="Scheduled date is outside study plan dates"
        )

    if data.status == "cancelled":
        return

    conflict = repository.find_study_plan_item_conflict(
        db,
        plan.plan_id,
        user_id,
        data.scheduled_date,
        data.start_time,
        data.end_time,
        exclude_id=exclude_id
    )

    if conflict is not None:

        raise HTTPException(
            status_code=409,
            detail=f"Schedule conflicts with {conflict.title}"
        )


def list_study_plans(
    db: Session,
    user_id: int,
    status: str | None = None,
    plan_type: str | None = None
):

    plans = repository.get_study_plans(
        db,
        user_id,
        status=status,
        plan_type=plan_type
    )

    return [
        study_plan_response(plan)
        for plan in plans
    ]


def get_study_plan(
    db: Session,
    user_id: int,
    plan_id: int
):

    plan = require_study_plan(
        db,
        user_id,
        plan_id
    )

    return study_plan_response(plan)


def create_study_plan(
    db: Session,
    user_id: int,
    data: StudyPlanCreate
):

    def operation():

        payload = data.model_dump(
            exclude={"items"}
        )
        if payload["plan_type"] == "daily":

            if payload["start_date"] != payload["end_date"]:
                raise HTTPException(
                    status_code=422,
                    detail="Daily plans must cover exactly one date"
                )

            existing_plan = repository.get_daily_study_plan(
                db,
                user_id,
                payload["start_date"]
            )

            if existing_plan is not None:
                raise HTTPException(
                    status_code=409,
                    detail="A study plan already exists for this date"
                )
        if payload["status"] == "completed":

            if any(
                item.status not in {
                    "completed",
                    "skipped",
                    "cancelled"
                }
                for item in data.items
            ):
                raise HTTPException(
                    status_code=422,
                    detail="Completed plan contains unfinished items"
                )

        plan = repository.create_study_plan(
            db,
            user_id,
            payload
        )

        for item_data in data.items:

            validate_plan_item(
                db,
                user_id,
                plan,
                item_data
            )

            item_payload = item_data.model_dump()

            item_payload["completed_at"] = (
                datetime.now()
                if item_data.status == "completed"
                else None
            )

            repository.create_study_plan_item(
                db,
                plan,
                item_payload
            )

        db.refresh(plan)

        return study_plan_response(plan)

    return execute_transaction(
        db,
        operation
    )


def update_study_plan(
    db: Session,
    user_id: int,
    plan_id: int,
    data: StudyPlanUpdate
):

    def operation():

        plan = require_study_plan(
            db,
            user_id,
            plan_id
        )

        updates = data.model_dump(
            exclude_unset=True
        )

        reject_null_fields(
            updates,
            {
                "title",
                "category",
                "plan_type",
                "start_date",
                "end_date",
                "target_study_minutes",
                "status"
            }
        )

        if not updates:
            return study_plan_response(plan)

        if (
            plan.status in {"completed", "cancelled"}
            and set(updates) != {"status"}
        ):
            ensure_plan_editable(plan)

        current_data = StudyPlanBase.model_validate(
            plan,
            from_attributes=True
        ).model_dump()

        current_data.update(updates)

        validated = StudyPlanBase.model_validate(
            current_data
        )

        for item in plan.items:

            if not (
                validated.start_date
                <= item.scheduled_date
                <= validated.end_date
            ):

                raise HTTPException(
                    status_code=422,
                    detail="New plan dates exclude existing items"
                )

        if validated.status == "completed":

            unfinished_items = [
                item
                for item in plan.items
                if item.status in {
                    "pending",
                    "in_progress"
                }
            ]

            if unfinished_items:

                raise HTTPException(
                    status_code=409,
                    detail="Complete or skip unfinished items first"
                )

        plan = repository.update_record(
            db,
            plan,
            validated.model_dump()
        )

        db.refresh(plan)

        return study_plan_response(plan)

    return execute_transaction(
        db,
        operation
    )


def update_study_plan_status(
    db: Session,
    user_id: int,
    plan_id: int,
    status: str
):

    return update_study_plan(
        db,
        user_id,
        plan_id,
        StudyPlanUpdate(status=status)
    )


def delete_study_plan(
    db: Session,
    user_id: int,
    plan_id: int
):

    def operation():

        plan = require_study_plan(
            db,
            user_id,
            plan_id
        )

        repository.delete_record(
            db,
            plan
        )

    return execute_transaction(
        db,
        operation
    )


# ==========================================
# STUDY PLAN ITEM MANAGEMENT
# ==========================================

def list_study_plan_items(
    db: Session,
    user_id: int,
    plan_id: int
):

    require_study_plan(
        db,
        user_id,
        plan_id
    )

    items = repository.get_study_plan_items(
        db,
        plan_id,
        user_id
    )

    return [
        StudyPlanItemResponse.model_validate(item)
        for item in items
    ]


def create_study_plan_item(
    db: Session,
    user_id: int,
    plan_id: int,
    data: StudyPlanItemCreate
):

    def operation():

        plan = require_study_plan(
            db,
            user_id,
            plan_id
        )

        ensure_plan_editable(plan)

        validate_plan_item(
            db,
            user_id,
            plan,
            data
        )

        payload = data.model_dump()

        payload["completed_at"] = (
            datetime.now()
            if data.status == "completed"
            else None
        )

        item = repository.create_study_plan_item(
            db,
            plan,
            payload
        )

        db.refresh(item)

        return StudyPlanItemResponse.model_validate(
            item
        )

    return execute_transaction(
        db,
        operation
    )


def update_study_plan_item(
    db: Session,
    user_id: int,
    item_id: int,
    data: StudyPlanItemUpdate
):

    def operation():

        item = require_study_plan_item(
            db,
            user_id,
            item_id
        )

        plan = require_study_plan(
            db,
            user_id,
            item.plan_id
        )

        ensure_plan_editable(plan)

        updates = data.model_dump(
            exclude_unset=True
        )

        reject_null_fields(
            updates,
            {
                "title",
                "scheduled_date",
                "start_time",
                "end_time",
                "priority",
                "status"
            }
        )

        if not updates:

            return StudyPlanItemResponse.model_validate(
                item
            )

        current_data = StudyPlanItemBase.model_validate(
            item,
            from_attributes=True
        ).model_dump()

        current_data.update(updates)

        validated = StudyPlanItemBase.model_validate(
            current_data
        )

        validate_plan_item(
            db,
            user_id,
            plan,
            validated,
            exclude_id=item_id
        )

        payload = validated.model_dump()

        payload["completed_at"] = (
            item.completed_at or datetime.now()
            if validated.status == "completed"
            else None
        )

        item = repository.update_record(
            db,
            item,
            payload
        )

        db.refresh(item)

        return StudyPlanItemResponse.model_validate(
            item
        )

    return execute_transaction(
        db,
        operation
    )


def update_study_plan_item_status(
    db: Session,
    user_id: int,
    item_id: int,
    status: str
):

    validated = StudyPlanItemUpdate(
        status=status
    )

    def operation():

        item = require_study_plan_item(
            db,
            user_id,
            item_id
        )

        plan = require_study_plan(
            db,
            user_id,
            item.plan_id
        )

        if plan.status == "cancelled":
            raise HTTPException(
                status_code=409,
                detail="Cancelled plan cannot be updated"
            )

        if item.block_type == "break":
            raise HTTPException(
                status_code=422,
                detail="Break blocks do not require completion"
            )

        updates = {
            "status": validated.status,
            "completed_at": (
                item.completed_at or datetime.now()
                if validated.status == "completed"
                else None
            )
        }

        item = repository.update_record(
            db,
            item,
            updates
        )

        db.refresh(item)

        synchronize_study_plan_status(
            db,
            plan
        )

        return StudyPlanItemResponse.model_validate(
            item
        )

    return execute_transaction(
        db,
        operation
    )


def delete_study_plan_item(
    db: Session,
    user_id: int,
    item_id: int
):

    def operation():

        item = require_study_plan_item(
            db,
            user_id,
            item_id
        )

        plan = require_study_plan(
            db,
            user_id,
            item.plan_id
        )

        ensure_plan_editable(plan)

        repository.delete_record(
            db,
            item
        )

    return execute_transaction(
        db,
        operation
    )
def synchronize_study_plan_status(
    db: Session,
    plan
):

    if plan.status == "cancelled":
        return plan

    study_items = [
        item
        for item in plan.items
        if item.block_type == "study"
        and item.status != "cancelled"
    ]

    if not study_items:
        return plan

    all_completed = all(
        item.status in {"completed", "skipped"}
        for item in study_items
    )

    if all_completed:
        new_status = "completed"

    elif plan.status == "completed":
        new_status = "active"

    elif plan.start_date > datetime.now().date():
        new_status = "upcoming"

    else:
        new_status = "active"

    if plan.status != new_status:

        plan = repository.update_record(
            db,
            plan,
            {"status": new_status}
        )

    return plan
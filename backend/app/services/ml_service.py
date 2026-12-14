from datetime import date

from sqlalchemy import text
from sqlalchemy.orm import Session

from app.ml.performance_predictor import predict_performance
from app.ml.attendance_analyzer import analyze_attendance
from app.ml.study_recommender import recommend_study


def get_subjects(db: Session, user_id: int):

    query = text("""
        select
            s.subject_id,
            s.subject_name
        from subjects s
        join semesters sem
            on s.semester_id = sem.semester_id
        where sem.user_id = :user_id
        and sem.status = 'ongoing'
        order by s.subject_id
    """)

    return db.execute(
        query,
        {"user_id": user_id},
    ).mappings().all()


def get_subject_marks(
    db: Session,
    user_id: int,
    subject_id: int,
):

    query = text("""
        select
            m.marks_obtained * 100.0
            / nullif(e.total_marks, 0) as percentage

        from marks m

        join exams e
            on m.exam_id = e.exam_id

        join subjects s
            on e.subject_id = s.subject_id

        join semesters sem
            on s.semester_id = sem.semester_id

        where sem.user_id = :user_id
        and s.subject_id = :subject_id
        and e.total_marks > 0
        and m.marks_obtained >= 0
        and m.marks_obtained <= e.total_marks

        order by e.exam_date, e.exam_id
    """)

    rows = db.execute(
        query,
        {
            "user_id": user_id,
            "subject_id": subject_id,
        },
    ).mappings().all()

    return [
        float(row["percentage"])
        for row in rows
    ]


def get_subject_attendance(
    db: Session,
    user_id: int,
    subject_id: int,
):

    query = text("""
        select
            count(*) as total,

            coalesce(
                sum(
                    case
                        when a.status = 'present'
                        then 1
                        else 0
                    end
                ), 0
            ) as attended

        from attendance a

        join subjects s
            on a.subject_id = s.subject_id

        join semesters sem
            on s.semester_id = sem.semester_id

        where sem.user_id = :user_id
        and s.subject_id = :subject_id
        and a.status in ('present', 'absent')
    """)

    row = db.execute(
        query,
        {
            "user_id": user_id,
            "subject_id": subject_id,
        },
    ).mappings().one()

    return analyze_attendance(
        attended=int(row["attended"]),
        total=int(row["total"]),
    )


def get_subject_workload(
    db: Session,
    user_id: int,
    subject_id: int,
):

    exam_query = text("""
        select min(e.exam_date)

        from exams e

        join subjects s
            on e.subject_id = s.subject_id

        join semesters sem
            on s.semester_id = sem.semester_id

        where sem.user_id = :user_id
        and s.subject_id = :subject_id
        and e.exam_date >= current_date()
    """)

    assignment_query = text("""
        select count(*)

        from assignments a

        join subjects s
            on a.subject_id = s.subject_id

        join semesters sem
            on s.semester_id = sem.semester_id

        where sem.user_id = :user_id
        and s.subject_id = :subject_id
        and a.status = 'pending'
    """)

    params = {
        "user_id": user_id,
        "subject_id": subject_id,
    }

    next_exam = db.execute(
        exam_query,
        params,
    ).scalar()

    pending_assignments = db.execute(
        assignment_query,
        params,
    ).scalar()

    return {
        "days_until_exam": (
            max(0, (next_exam - date.today()).days)
            if next_exam else None
        ),

        "pending_assignments": int(
            pending_assignments or 0
        ),
    }


def get_ml_insights(
    db: Session,
    user_id: int,
):

    subjects = get_subjects(db, user_id)

    predictions = []
    attendance_risks = []
    study_inputs = []

    for subject in subjects:

        subject_id = subject["subject_id"]

        identity = {
            "subject_id": subject_id,
            "subject_name": subject["subject_name"],
        }

        marks = get_subject_marks(
            db,
            user_id,
            subject_id,
        )

        prediction = predict_performance(marks)

        attendance = get_subject_attendance(
            db,
            user_id,
            subject_id,
        )

        workload = get_subject_workload(
            db,
            user_id,
            subject_id,
        )

        predictions.append({
            **identity,
            **prediction,
        })

        attendance_risks.append({
            **identity,
            **attendance,
        })

        study_inputs.append({
            **identity,

            "marks_percentage":
                prediction["historical_average"],

            "attendance_percentage":
                attendance["attendance_percentage"],

            **workload,
        })

    return {
        "total_subjects": len(subjects),

        "performance_predictions": predictions,

        "attendance_risks": attendance_risks,

        "study_recommendations":
            recommend_study(study_inputs),
    }
from datetime import date, datetime, timedelta
from decimal import Decimal
from types import SimpleNamespace

import pytest

from app.services import career_analytics_service as service


TODAY = date(2026, 12, 14)
NOW = datetime(2026, 12, 14, 10, 0)


def make_goal(**kwargs):

    data = {
        "career_goal_id": 1,
        "title": "Software Engineering Internship",
        "status": "pending",
        "employment_type": "internship",
        "priority": "high",
        "target_date": TODAY + timedelta(days=10)
    }

    data.update(kwargs)

    return SimpleNamespace(**data)


def make_skill(**kwargs):

    data = {
        "student_skill_id": 1,
        "skill_id": 1,
        "skill": SimpleNamespace(
            skill_name="Python",
            category="programming"
        ),
        "proficiency_level": "intermediate",
        "progress_percentage": Decimal("50"),
        "status": "learning",
        "confidence_rating": 3,
        "is_target_skill": True,
        "last_practiced_at": NOW
    }

    data.update(kwargs)

    return SimpleNamespace(**data)


def make_step(**kwargs):

    data = {
        "step_id": 1,
        "title": "Learn Python",
        "status": "pending",
        "priority": "medium",
        "target_date": TODAY + timedelta(days=5),
        "estimated_hours": Decimal("10")
    }

    data.update(kwargs)

    return SimpleNamespace(**data)


def make_roadmap(**kwargs):

    data = {
        "roadmap_id": 1,
        "title": "Backend Development",
        "status": "in_progress",
        "target_date": TODAY + timedelta(days=20),
        "steps": []
    }

    data.update(kwargs)

    return SimpleNamespace(**data)


def make_project(**kwargs):

    data = {
        "project_id": 1,
        "title": "Student AI OS",
        "status": "in_progress",
        "progress_percentage": Decimal("50"),
        "is_portfolio_project": True,
        "target_date": TODAY + timedelta(days=10),
        "github_url": None,
        "deployment_url": None,
        "documentation_url": None
    }

    data.update(kwargs)

    return SimpleNamespace(**data)


def make_resource(**kwargs):

    data = {
        "resource_id": 1,
        "status": "in_progress",
        "progress_percentage": Decimal("50"),
        "is_free": True,
        "is_bookmarked": False,
        "estimated_hours": Decimal("10")
    }

    data.update(kwargs)

    return SimpleNamespace(**data)

# ==========================================
# UTILITY FUNCTION TESTS
# ==========================================

@pytest.mark.parametrize(
    "numerator, denominator, expected",
    [
        (5, 10, 50.0),
        (3, 4, 75.0),
        (1, 3, 33.33),
        (0, 10, 0.0),
        (0, 0, 0.0)
    ]
)
def test_calculate_percentage(
    numerator,
    denominator,
    expected
):

    assert service.calculate_percentage(
        numerator,
        denominator
    ) == expected


@pytest.mark.parametrize(
    "values, expected",
    [
        ([10, 20, 30], 20.0),
        ([100], 100.0),
        ([], 0.0)
    ]
)
def test_calculate_average(values, expected):

    assert service.calculate_average(
        values
    ) == expected


def test_is_overdue():

    assert service.is_overdue(
        TODAY - timedelta(days=1),
        TODAY
    )

    assert not service.is_overdue(
        TODAY,
        TODAY
    )

    assert not service.is_overdue(
        None,
        TODAY
    )


def test_is_upcoming():

    assert service.is_upcoming(
        TODAY,
        TODAY
    )

    assert service.is_upcoming(
        TODAY + timedelta(days=30),
        TODAY
    )

    assert not service.is_upcoming(
        TODAY + timedelta(days=31),
        TODAY
    )

# ==========================================
# CAREER GOAL STATISTICS TESTS
# ==========================================

def test_empty_career_goal_statistics():

    result = service.calculate_career_goal_statistics(
        [],
        TODAY
    )

    assert result.total_goals == 0
    assert result.achievement_percentage == 0


def test_career_goal_status_counts():

    goals = [
        make_goal(status="pending"),
        make_goal(status="in_progress"),
        make_goal(status="achieved"),
        make_goal(status="cancelled")
    ]

    result = service.calculate_career_goal_statistics(
        goals,
        TODAY
    )

    assert result.total_goals == 4
    assert result.pending_goals == 1
    assert result.in_progress_goals == 1
    assert result.achieved_goals == 1
    assert result.cancelled_goals == 1


def test_cancelled_goals_excluded():

    goals = [
        make_goal(status="achieved"),
        make_goal(status="cancelled")
    ]

    result = service.calculate_career_goal_statistics(
        goals,
        TODAY
    )

    assert result.achievement_percentage == 100


def test_overdue_career_goals():

    goals = [
        make_goal(
            status="pending",
            target_date=TODAY - timedelta(days=2)
        ),
        make_goal(
            status="achieved",
            target_date=TODAY - timedelta(days=2)
        )
    ]

    result = service.calculate_career_goal_statistics(
        goals,
        TODAY
    )

    assert result.overdue_goals == 1


def test_upcoming_career_goals():

    goals = [
        make_goal(
            target_date=TODAY + timedelta(days=10)
        ),
        make_goal(
            target_date=TODAY + timedelta(days=40)
        )
    ]

    result = service.calculate_career_goal_statistics(
        goals,
        TODAY
    )

    assert result.upcoming_goals == 1

# ==========================================
# STUDENT SKILL STATISTICS TESTS
# ==========================================

def test_empty_skill_statistics():

    result = service.calculate_student_skill_statistics([])

    assert result.total_skills == 0
    assert result.average_progress == 0
    assert result.average_confidence is None


def test_skill_average_progress():

    skills = [
        make_skill(progress_percentage=Decimal("40")),
        make_skill(progress_percentage=Decimal("80"))
    ]

    result = service.calculate_student_skill_statistics(
        skills
    )

    assert result.average_progress == 60


def test_target_skill_completion():

    skills = [
        make_skill(
            status="completed",
            progress_percentage=Decimal("100")
        ),
        make_skill(status="learning"),
        make_skill(is_target_skill=False)
    ]

    result = service.calculate_student_skill_statistics(
        skills
    )

    assert result.target_skills == 2
    assert result.completed_target_skills == 1
    assert result.target_skill_completion_percentage == 50


def test_average_confidence():

    skills = [
        make_skill(confidence_rating=2),
        make_skill(confidence_rating=4),
        make_skill(confidence_rating=None)
    ]

    result = service.calculate_student_skill_statistics(
        skills
    )

    assert result.average_confidence == 3


def test_skill_category_breakdown():

    skills = [
        make_skill(),
        make_skill(
            skill=SimpleNamespace(
                skill_name="FastAPI",
                category="backend"
            )
        )
    ]

    result = service.calculate_student_skill_statistics(
        skills
    )

    assert len(result.category_breakdown) == 2

    categories = {
        item.category
        for item in result.category_breakdown
    }

    assert categories == {"programming", "backend"}

# ==========================================
# ROADMAP STATISTICS TESTS
# ==========================================

def test_empty_roadmap_statistics():

    result = service.calculate_roadmap_statistics(
        [],
        TODAY
    )

    assert result.total_roadmaps == 0
    assert result.total_steps == 0
    assert result.completion_percentage == 0


def test_roadmap_completion_and_resolution():

    roadmaps = [
        make_roadmap(
            steps=[
                make_step(status="completed"),
                make_step(status="skipped"),
                make_step(status="pending"),
                make_step(status="in_progress")
            ]
        )
    ]

    result = service.calculate_roadmap_statistics(
        roadmaps,
        TODAY
    )

    assert result.total_steps == 4
    assert result.completed_steps == 1
    assert result.skipped_steps == 1
    assert result.completion_percentage == 25
    assert result.resolved_percentage == 50


def test_cancelled_roadmap_steps_excluded():

    roadmaps = [
        make_roadmap(
            status="cancelled",
            steps=[make_step()]
        )
    ]

    result = service.calculate_roadmap_statistics(
        roadmaps,
        TODAY
    )

    assert result.cancelled_roadmaps == 1
    assert result.total_steps == 0


def test_roadmap_estimated_hours():

    roadmaps = [
        make_roadmap(
            steps=[
                make_step(
                    status="completed",
                    estimated_hours=Decimal("10")
                ),
                make_step(
                    estimated_hours=Decimal("20")
                ),
                make_step(
                    estimated_hours=None
                )
            ]
        )
    ]

    result = service.calculate_roadmap_statistics(
        roadmaps,
        TODAY
    )

    assert result.total_estimated_hours == Decimal("30")
    assert result.completed_estimated_hours == Decimal("10")


def test_overdue_roadmap_steps():

    roadmaps = [
        make_roadmap(
            steps=[
                make_step(
                    status="pending",
                    target_date=TODAY - timedelta(days=1)
                ),
                make_step(
                    status="completed",
                    target_date=TODAY - timedelta(days=1)
                )
            ]
        )
    ]

    result = service.calculate_roadmap_statistics(
        roadmaps,
        TODAY
    )

    assert result.overdue_steps == 1

# ==========================================
# PROJECT STATISTICS TESTS
# ==========================================

def test_empty_project_statistics():

    result = service.calculate_project_statistics(
        [],
        TODAY
    )

    assert result.total_projects == 0
    assert result.average_progress == 0


def test_project_completion_percentage():

    projects = [
        make_project(
            status="completed",
            progress_percentage=Decimal("100")
        ),
        make_project(),
        make_project(status="cancelled")
    ]

    result = service.calculate_project_statistics(
        projects,
        TODAY
    )

    assert result.completion_percentage == 50
    assert result.average_progress == 75


def test_portfolio_project_statistics():

    projects = [
        make_project(
            status="completed",
            progress_percentage=Decimal("100"),
            is_portfolio_project=True
        ),
        make_project(is_portfolio_project=True),
        make_project(is_portfolio_project=False)
    ]

    result = service.calculate_project_statistics(
        projects,
        TODAY
    )

    assert result.portfolio_projects == 2
    assert result.completed_portfolio_projects == 1


def test_project_link_statistics():

    projects = [
        make_project(
            github_url="https://github.com/example/project",
            deployment_url="https://example.com",
            documentation_url="https://example.com/docs"
        )
    ]

    result = service.calculate_project_statistics(
        projects,
        TODAY
    )

    assert result.projects_with_github == 1
    assert result.deployed_projects == 1
    assert result.documented_projects == 1


def test_on_hold_project_overdue():

    projects = [
        make_project(
            status="on_hold",
            target_date=TODAY - timedelta(days=1)
        )
    ]

    result = service.calculate_project_statistics(
        projects,
        TODAY
    )

    assert result.overdue_projects == 1

# ==========================================
# RESOURCE STATISTICS TESTS
# ==========================================

def test_empty_resource_statistics():

    result = service.calculate_resource_statistics([])

    assert result.total_resources == 0
    assert result.completion_percentage == 0


def test_resource_completion():

    resources = [
        make_resource(
            status="completed",
            progress_percentage=Decimal("100")
        ),
        make_resource()
    ]

    result = service.calculate_resource_statistics(
        resources
    )

    assert result.completed_resources == 1
    assert result.completion_percentage == 50
    assert result.average_progress == 75


def test_free_paid_resources():

    resources = [
        make_resource(is_free=True),
        make_resource(is_free=False)
    ]

    result = service.calculate_resource_statistics(
        resources
    )

    assert result.free_resources == 1
    assert result.paid_resources == 1


def test_bookmarked_resources():

    resources = [
        make_resource(is_bookmarked=True),
        make_resource(is_bookmarked=False)
    ]

    result = service.calculate_resource_statistics(
        resources
    )

    assert result.bookmarked_resources == 1


def test_resource_estimated_hours():

    resources = [
        make_resource(
            status="completed",
            progress_percentage=Decimal("100"),
            estimated_hours=Decimal("10")
        ),
        make_resource(
            estimated_hours=Decimal("20")
        ),
        make_resource(
            estimated_hours=None
        )
    ]

    result = service.calculate_resource_statistics(
        resources
    )

    assert result.total_estimated_hours == Decimal("30")
    assert result.completed_estimated_hours == Decimal("10")

# ==========================================
# CAREER DEADLINE TESTS
# ==========================================

def test_empty_deadlines():

    result = service.calculate_career_deadlines(
        [],
        [],
        [],
        TODAY
    )

    assert result == []


def test_deadline_days_remaining():

    deadline = service.build_career_deadline(
        entity_id=1,
        entity_type="project",
        title="Test Project",
        deadline=TODAY + timedelta(days=5),
        status="in_progress",
        today=TODAY
    )

    assert deadline.days_remaining == 5
    assert deadline.is_overdue is False


def test_overdue_deadline():

    deadline = service.build_career_deadline(
        entity_id=1,
        entity_type="project",
        title="Test Project",
        deadline=TODAY - timedelta(days=5),
        status="in_progress",
        today=TODAY
    )

    assert deadline.days_remaining == -5
    assert deadline.is_overdue is True


def test_completed_entities_excluded():

    result = service.calculate_career_deadlines(
        [make_goal(status="achieved")],
        [make_roadmap(status="completed")],
        [make_project(status="completed")],
        TODAY
    )

    assert result == []


def test_deadline_sorting():

    goals = [
        make_goal(
            career_goal_id=1,
            priority="low",
            target_date=TODAY
        ),
        make_goal(
            career_goal_id=2,
            priority="high",
            target_date=TODAY
        )
    ]

    result = service.calculate_career_deadlines(
        goals,
        [],
        [],
        TODAY
    )

    assert result[0].entity_id == 2
    assert result[1].entity_id == 1


def test_deadline_classification():

    goals = [
        make_goal(
            career_goal_id=1,
            target_date=TODAY - timedelta(days=1)
        ),
        make_goal(
            career_goal_id=2,
            target_date=TODAY
        ),
        make_goal(
            career_goal_id=3,
            target_date=TODAY + timedelta(days=30)
        ),
        make_goal(
            career_goal_id=4,
            target_date=TODAY + timedelta(days=31)
        )
    ]

    deadlines = service.calculate_career_deadlines(
        goals,
        [],
        [],
        TODAY
    )

    result = service.classify_career_deadlines(
        deadlines,
        upcoming_days=30
    )

    assert len(result["overdue_deadlines"]) == 1
    assert len(result["upcoming_deadlines"]) == 2


def test_cancelled_roadmap_deadlines_excluded():

    roadmaps = [
        make_roadmap(
            status="cancelled",
            steps=[make_step()]
        )
    ]

    result = service.calculate_career_deadlines(
        [],
        roadmaps,
        [],
        TODAY
    )

    assert result == []


# ==========================================
# SKILL GAP ANALYSIS TESTS
# ==========================================

@pytest.mark.parametrize(
    "progress, expected",
    [
        (0, 100),
        (20, 80),
        (50, 50),
        (75, 25),
        (100, 0)
    ]
)
def test_skill_gap_calculation(progress, expected):

    assert service.calculate_skill_gap(
        progress
    ) == expected


@pytest.mark.parametrize(
    "gap, expected",
    [
        (100, "critical"),
        (75, "critical"),
        (74, "high"),
        (50, "high"),
        (49, "medium"),
        (25, "medium"),
        (24, "low"),
        (0, "low")
    ]
)
def test_skill_gap_priority(gap, expected):

    assert service.calculate_skill_gap_priority(
        gap,
        "learning"
    ) == expected


def test_revision_priority():

    result = service.calculate_skill_gap_priority(
        0,
        "needs_revision"
    )

    assert result == "high"


def test_low_confidence_priority():

    result = service.calculate_skill_gap_priority(
        10,
        "learning",
        confidence_rating=2
    )

    assert result == "high"


def test_inactive_skill_priority():

    result = service.calculate_skill_gap_priority(
        0,
        "completed",
        days_since_practice=30
    )

    assert result == "high"


def test_days_since_practice():

    result = service.calculate_days_since_practice(
        NOW - timedelta(days=15),
        NOW
    )

    assert result == 15


def test_missing_practice_date():

    assert service.calculate_days_since_practice(
        None,
        NOW
    ) is None


def test_empty_skill_gap_analysis():

    result = service.calculate_skill_gap_analysis(
        [],
        NOW
    )

    assert result.total_target_skills == 0
    assert result.average_gap_percentage == 0
    assert result.gaps == []


def test_non_target_skills_excluded():

    skills = [
        make_skill(is_target_skill=True),
        make_skill(is_target_skill=False)
    ]

    result = service.calculate_skill_gap_analysis(
        skills,
        NOW
    )

    assert result.total_target_skills == 1


def test_critical_skill_gap():

    skills = [
        make_skill(
            progress_percentage=Decimal("10")
        )
    ]

    result = service.calculate_skill_gap_analysis(
        skills,
        NOW
    )

    assert result.critical_gaps == 1
    assert result.average_gap_percentage == 90


def test_skill_gap_sorting():

    skills = [
        make_skill(
            student_skill_id=1,
            progress_percentage=Decimal("80")
        ),
        make_skill(
            student_skill_id=2,
            progress_percentage=Decimal("10")
        )
    ]

    result = service.calculate_skill_gap_analysis(
        skills,
        NOW
    )

    assert result.gaps[0].student_skill_id == 2


def test_completed_skill_needing_revision():

    skills = [
        make_skill(
            status="needs_revision",
            progress_percentage=Decimal("100")
        )
    ]

    result = service.calculate_skill_gap_analysis(
        skills,
        NOW
    )

    assert result.skills_needing_revision == 1
    assert result.skills_with_gap == 0
    assert len(result.gaps) == 1
    assert result.gaps[0].priority == "high"

# ==========================================
# CAREER READINESS TESTS
# ==========================================

@pytest.mark.parametrize(
    "score, expected",
    [
        (None, "insufficient_data"),
        (0, "beginner"),
        (29, "beginner"),
        (30, "developing"),
        (50, "intermediate"),
        (65, "advanced"),
        (80, "strong"),
        (100, "strong")
    ]
)
def test_readiness_levels(score, expected):

    assert service.determine_readiness_level(
        score
    ) == expected


def test_empty_readiness():

    result = service.calculate_career_readiness(
        [], [], [], [], []
    )

    assert result.readiness_score is None
    assert result.data_coverage_percentage == 0
    assert result.readiness_level == "insufficient_data"
    assert len(result.components) == 5


def test_insufficient_data_coverage():

    result = service.calculate_career_readiness(
        [make_skill()],
        [],
        [],
        [],
        []
    )

    assert result.data_coverage_percentage == 35
    assert result.readiness_score is None


def test_partial_data_coverage():

    result = service.calculate_career_readiness(
        [make_skill()],
        [make_project()],
        [],
        [],
        []
    )

    assert result.data_coverage_percentage == 60
    assert result.readiness_score is not None


def test_full_data_coverage():

    result = service.calculate_career_readiness(
        [make_skill()],
        [make_project()],
        [make_roadmap(steps=[make_step()])],
        [make_goal()],
        [make_resource()]
    )

    assert result.data_coverage_percentage == 100
    assert 0 <= result.readiness_score <= 100


def test_perfect_readiness():

    result = service.calculate_career_readiness(

        [
            make_skill(
                status="completed",
                progress_percentage=Decimal("100"),
                confidence_rating=5
            )
        ],

        [
            make_project(
                status="completed",
                progress_percentage=Decimal("100")
            )
        ],

        [
            make_roadmap(
                status="completed",
                steps=[
                    make_step(status="completed")
                ]
            )
        ],

        [
            make_goal(status="achieved")
        ],

        [
            make_resource(
                status="completed",
                progress_percentage=Decimal("100")
            )
        ]
    )

    assert result.readiness_score == 100
    assert result.readiness_level == "strong"
    assert result.data_coverage_percentage == 100


def test_readiness_weights():

    assert sum(
        service.CAREER_READINESS_WEIGHTS.values()
    ) == 100


def test_missing_confidence_not_penalized():

    score, has_data = service.calculate_skill_readiness(
        [
            make_skill(
                status="completed",
                progress_percentage=Decimal("100"),
                confidence_rating=None
            )
        ]
    )

    assert has_data is True
    assert score == 100


def test_cancelled_projects_no_data():

    score, has_data = service.calculate_project_readiness(
        [
            make_project(status="cancelled")
        ]
    )

    assert score == 0
    assert has_data is False


def test_readiness_component_weight():

    result = service.build_readiness_component(
        "skills",
        80,
        True
    )

    assert result.weight == 35
    assert result.weighted_score == 28


def test_missing_data_insights():

    result = service.calculate_career_readiness(
        [], [], [], [], []
    )

    assert len(result.improvement_areas) == 5
    assert result.strengths == []


from sqlalchemy import select, or_
from sqlalchemy.orm import Session, selectinload

from app.models.career import (
    CareerGoal,
    Skill,
    StudentSkill,
    Roadmap,
    RoadmapStep,
    Project,
    Resource
)


# ==========================================
# 1. CAREER GOAL REPOSITORY
# ==========================================

def create_career_goal(
    db: Session,
    user_id: int,
    data: dict
):

    career_goal = CareerGoal(
        user_id=user_id,
        **data
    )

    db.add(career_goal)
    db.flush()
    db.refresh(career_goal)

    return career_goal


def get_career_goals(
    db: Session,
    user_id: int,
    status: str | None = None,
    employment_type: str | None = None,
    priority: str | None = None
):

    stmt = select(CareerGoal).where(
        CareerGoal.user_id == user_id
    )

    if status is not None:

        stmt = stmt.where(
            CareerGoal.status == status
        )

    if employment_type is not None:

        stmt = stmt.where(
            CareerGoal.employment_type == employment_type
        )

    if priority is not None:

        stmt = stmt.where(
            CareerGoal.priority == priority
        )

    stmt = stmt.order_by(
        CareerGoal.created_at.desc(),
        CareerGoal.career_goal_id.desc()
    )

    return db.scalars(stmt).all()


def get_career_goal_by_id(
    db: Session,
    user_id: int,
    career_goal_id: int
):

    stmt = select(CareerGoal).where(
        CareerGoal.career_goal_id == career_goal_id,
        CareerGoal.user_id == user_id
    )

    return db.scalars(stmt).one_or_none()


def update_career_goal(
    db: Session,
    career_goal: CareerGoal,
    data: dict
):

    for field, value in data.items():

        setattr(career_goal, field, value)

    db.flush()
    db.refresh(career_goal)

    return career_goal


def delete_career_goal(
    db: Session,
    career_goal: CareerGoal
):

    db.delete(career_goal)
    db.flush()

# ==========================================
# 2. SKILL CATALOGUE REPOSITORY
# ==========================================

def get_skills(
    db: Session,
    category: str | None = None,
    search: str | None = None,
    active_only: bool = True
):

    stmt = select(Skill)

    if active_only:

        stmt = stmt.where(
            Skill.is_active.is_(True)
        )

    if category is not None:

        stmt = stmt.where(
            Skill.category == category
        )

    if search and search.strip():

        keyword = search.strip()

        stmt = stmt.where(
            or_(
                Skill.skill_name.contains(
                    keyword,
                    autoescape=True
                ),
                Skill.description.contains(
                    keyword,
                    autoescape=True
                )
            )
        )

    stmt = stmt.order_by(
        Skill.skill_name.asc()
    )

    return db.scalars(stmt).all()


def get_skill_by_id(
    db: Session,
    skill_id: int,
    active_only: bool = True
):

    stmt = select(Skill).where(
        Skill.skill_id == skill_id
    )

    if active_only:

        stmt = stmt.where(
            Skill.is_active.is_(True)
        )

    return db.scalars(stmt).one_or_none()


def get_skill_by_name(
    db: Session,
    skill_name: str
):

    stmt = select(Skill).where(
        Skill.skill_name == skill_name.strip()
    )

    return db.scalars(stmt).one_or_none()

# ==========================================
# 3. STUDENT SKILL REPOSITORY
# ==========================================

def create_student_skill(
    db: Session,
    user_id: int,
    data: dict
):

    student_skill = StudentSkill(
        user_id=user_id,
        **data
    )

    db.add(student_skill)
    db.flush()
    db.refresh(student_skill)

    return student_skill


def get_student_skills(
    db: Session,
    user_id: int,
    category: str | None = None,
    proficiency_level: str | None = None,
    status: str | None = None,
    is_target_skill: bool | None = None
):

    stmt = (
        select(StudentSkill)
        .options(
            selectinload(StudentSkill.skill)
        )
        .where(
            StudentSkill.user_id == user_id
        )
    )

    if category is not None:

        stmt = stmt.join(
            StudentSkill.skill
        ).where(
            Skill.category == category
        )

    if proficiency_level is not None:

        stmt = stmt.where(
            StudentSkill.proficiency_level
            == proficiency_level
        )

    if status is not None:

        stmt = stmt.where(
            StudentSkill.status == status
        )

    if is_target_skill is not None:

        stmt = stmt.where(
            StudentSkill.is_target_skill
            == is_target_skill
        )

    stmt = stmt.order_by(
        StudentSkill.created_at.desc(),
        StudentSkill.student_skill_id.desc()
    )

    return db.scalars(stmt).all()


def get_student_skill_by_id(
    db: Session,
    user_id: int,
    student_skill_id: int
):

    stmt = (
        select(StudentSkill)
        .options(
            selectinload(StudentSkill.skill)
        )
        .where(
            StudentSkill.student_skill_id
            == student_skill_id,

            StudentSkill.user_id == user_id
        )
    )

    return db.scalars(stmt).one_or_none()


def get_student_skill_by_skill_id(
    db: Session,
    user_id: int,
    skill_id: int
):

    stmt = (
        select(StudentSkill)
        .options(
            selectinload(StudentSkill.skill)
        )
        .where(
            StudentSkill.user_id == user_id,
            StudentSkill.skill_id == skill_id
        )
    )

    return db.scalars(stmt).one_or_none()


def update_student_skill(
    db: Session,
    student_skill: StudentSkill,
    data: dict
):

    for field, value in data.items():

        setattr(student_skill, field, value)

    db.flush()
    db.refresh(student_skill)

    return student_skill


def delete_student_skill(
    db: Session,
    student_skill: StudentSkill
):

    db.delete(student_skill)
    db.flush()

# ==========================================
# 4. ROADMAP REPOSITORY
# ==========================================

def create_roadmap(
    db: Session,
    user_id: int,
    data: dict
):

    roadmap = Roadmap(
        user_id=user_id,
        **data
    )

    db.add(roadmap)
    db.flush()
    db.refresh(roadmap)

    return roadmap


def get_roadmaps(
    db: Session,
    user_id: int,
    career_goal_id: int | None = None,
    difficulty_level: str | None = None,
    status: str | None = None,
    generated_by: str | None = None
):

    stmt = select(Roadmap).where(
        Roadmap.user_id == user_id
    )

    if career_goal_id is not None:

        stmt = stmt.where(
            Roadmap.career_goal_id == career_goal_id
        )

    if difficulty_level is not None:

        stmt = stmt.where(
            Roadmap.difficulty_level == difficulty_level
        )

    if status is not None:

        stmt = stmt.where(
            Roadmap.status == status
        )

    if generated_by is not None:

        stmt = stmt.where(
            Roadmap.generated_by == generated_by
        )

    stmt = stmt.order_by(
        Roadmap.created_at.desc(),
        Roadmap.roadmap_id.desc()
    )

    return db.scalars(stmt).all()


def get_roadmap_by_id(
    db: Session,
    user_id: int,
    roadmap_id: int
):

    stmt = (
        select(Roadmap)
        .options(
            selectinload(Roadmap.steps)
        )
        .where(
            Roadmap.roadmap_id == roadmap_id,
            Roadmap.user_id == user_id
        )
    )

    return db.scalars(stmt).one_or_none()


def update_roadmap(
    db: Session,
    roadmap: Roadmap,
    data: dict
):

    for field, value in data.items():

        setattr(roadmap, field, value)

    db.flush()
    db.refresh(roadmap)

    return roadmap


def delete_roadmap(
    db: Session,
    roadmap: Roadmap
):

    db.delete(roadmap)
    db.flush()

# ==========================================
# 5. ROADMAP STEP REPOSITORY
# ==========================================

def create_roadmap_step(
    db: Session,
    roadmap_id: int,
    data: dict
):

    step = RoadmapStep(
        roadmap_id=roadmap_id,
        **data
    )

    db.add(step)
    db.flush()
    db.refresh(step)

    return step


def get_roadmap_steps(
    db: Session,
    user_id: int,
    roadmap_id: int,
    status: str | None = None
):

    stmt = (
        select(RoadmapStep)
        .join(RoadmapStep.roadmap)
        .where(
            RoadmapStep.roadmap_id == roadmap_id,
            Roadmap.user_id == user_id
        )
    )

    if status is not None:

        stmt = stmt.where(
            RoadmapStep.status == status
        )

    stmt = stmt.order_by(
        RoadmapStep.step_number.asc()
    )

    return db.scalars(stmt).all()


def get_roadmap_step_by_id(
    db: Session,
    user_id: int,
    step_id: int
):

    stmt = (
        select(RoadmapStep)
        .join(RoadmapStep.roadmap)
        .options(
            selectinload(RoadmapStep.roadmap)
        )
        .where(
            RoadmapStep.step_id == step_id,
            Roadmap.user_id == user_id
        )
    )

    return db.scalars(stmt).one_or_none()


def get_roadmap_step_by_number(
    db: Session,
    user_id: int,
    roadmap_id: int,
    step_number: int
):

    stmt = (
        select(RoadmapStep)
        .join(RoadmapStep.roadmap)
        .where(
            RoadmapStep.roadmap_id == roadmap_id,
            RoadmapStep.step_number == step_number,
            Roadmap.user_id == user_id
        )
    )

    return db.scalars(stmt).one_or_none()


def update_roadmap_step(
    db: Session,
    step: RoadmapStep,
    data: dict
):

    for field, value in data.items():

        setattr(step, field, value)

    db.flush()
    db.refresh(step)

    return step


def delete_roadmap_step(
    db: Session,
    step: RoadmapStep
):

    db.delete(step)
    db.flush()

# ==========================================
# 6. PROJECT REPOSITORY
# ==========================================

def create_project(
    db: Session,
    user_id: int,
    data: dict
):

    project = Project(
        user_id=user_id,
        **data
    )

    db.add(project)
    db.flush()
    db.refresh(project)

    return project


def get_projects(
    db: Session,
    user_id: int,
    project_type: str | None = None,
    status: str | None = None,
    is_portfolio_project: bool | None = None,
    search: str | None = None
):

    stmt = select(Project).where(
        Project.user_id == user_id
    )

    if project_type is not None:

        stmt = stmt.where(
            Project.project_type == project_type
        )

    if status is not None:

        stmt = stmt.where(
            Project.status == status
        )

    if is_portfolio_project is not None:

        stmt = stmt.where(
            Project.is_portfolio_project
            == is_portfolio_project
        )

    if search and search.strip():

        keyword = search.strip()

        stmt = stmt.where(
            or_(
                Project.title.contains(
                    keyword,
                    autoescape=True
                ),
                Project.description.contains(
                    keyword,
                    autoescape=True
                )
            )
        )

    stmt = stmt.order_by(
        Project.created_at.desc(),
        Project.project_id.desc()
    )

    return db.scalars(stmt).all()


def get_project_by_id(
    db: Session,
    user_id: int,
    project_id: int
):

    stmt = select(Project).where(
        Project.project_id == project_id,
        Project.user_id == user_id
    )

    return db.scalars(stmt).one_or_none()


def update_project(
    db: Session,
    project: Project,
    data: dict
):

    for field, value in data.items():

        setattr(project, field, value)

    db.flush()
    db.refresh(project)

    return project


def delete_project(
    db: Session,
    project: Project
):

    db.delete(project)
    db.flush()

# ==========================================
# 7. RESOURCE REPOSITORY
# ==========================================

def create_resource(
    db: Session,
    user_id: int,
    data: dict
):

    resource = Resource(
        user_id=user_id,
        **data
    )

    db.add(resource)
    db.flush()
    db.refresh(resource)

    return resource


def get_resources(
    db: Session,
    user_id: int,
    skill_id: int | None = None,
    resource_type: str | None = None,
    difficulty_level: str | None = None,
    status: str | None = None,
    is_free: bool | None = None,
    is_bookmarked: bool | None = None,
    search: str | None = None
):

    stmt = (
        select(Resource)
        .options(
            selectinload(Resource.skill)
        )
        .where(
            Resource.user_id == user_id
        )
    )

    if skill_id is not None:

        stmt = stmt.where(
            Resource.skill_id == skill_id
        )

    if resource_type is not None:

        stmt = stmt.where(
            Resource.resource_type == resource_type
        )

    if difficulty_level is not None:

        stmt = stmt.where(
            Resource.difficulty_level
            == difficulty_level
        )

    if status is not None:

        stmt = stmt.where(
            Resource.status == status
        )

    if is_free is not None:

        stmt = stmt.where(
            Resource.is_free == is_free
        )

    if is_bookmarked is not None:

        stmt = stmt.where(
            Resource.is_bookmarked == is_bookmarked
        )

    if search and search.strip():

        keyword = search.strip()

        stmt = stmt.where(
            or_(
                Resource.title.contains(
                    keyword,
                    autoescape=True
                ),
                Resource.description.contains(
                    keyword,
                    autoescape=True
                )
            )
        )

    stmt = stmt.order_by(
        Resource.is_bookmarked.desc(),
        Resource.created_at.desc(),
        Resource.resource_id.desc()
    )

    return db.scalars(stmt).all()


def get_resource_by_id(
    db: Session,
    user_id: int,
    resource_id: int
):

    stmt = (
        select(Resource)
        .options(
            selectinload(Resource.skill)
        )
        .where(
            Resource.resource_id == resource_id,
            Resource.user_id == user_id
        )
    )

    return db.scalars(stmt).one_or_none()


def update_resource(
    db: Session,
    resource: Resource,
    data: dict
):

    for field, value in data.items():

        setattr(resource, field, value)

    db.flush()
    db.refresh(resource)

    return resource


def delete_resource(
    db: Session,
    resource: Resource
):

    db.delete(resource)
    db.flush()

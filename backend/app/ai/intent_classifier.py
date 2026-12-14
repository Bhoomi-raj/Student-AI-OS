
import re


INTENT_KEYWORDS = {

    "academic": {
        "exam", "exams", "marks", "attendance",
        "subject", "subjects", "assignment",
        "semester", "syllabus", "lecture",
        "cgpa", "sgpa", "college", "grade"
    },

    "career": {
        "internship", "placement", "job",
        "resume", "career", "interview",
        "skills", "roadmap", "portfolio",
        "salary", "faang", "recruitment"
    },

    "productivity": {
        "task", "tasks", "goal", "goals",
        "reminder", "focus", "pomodoro",
        "productivity", "consistency",
        "procrastination", "routine"
    },

    "coding": {
        "code", "coding", "programming",
        "python", "java", "cpp", "dsa",
        "algorithm", "debug", "bug",
        "leetcode", "sql", "fastapi",
        "javascript", "react"
    },

    "study_planning": {
        "schedule", "timetable", "revision",
        "study", "planner", "planning",
        "prioritize", "preparation"
    }
}


INTENT_DOMAINS = {

    "academic": {"academic"},

    "career": {"career"},

    "productivity": {"productivity"},

    "coding": set(),

    "study_planning": {
        "academic",
        "productivity",
        "career"
    },

    "general": set()
}


def tokenize_message(message: str):

    return set(
        re.findall(
            r"\b\w+\b",
            message.lower()
        )
    )


def calculate_intent_scores(message: str):

    tokens = tokenize_message(message)

    return {
        intent: len(tokens.intersection(keywords))
        for intent, keywords in INTENT_KEYWORDS.items()
    }


def classify_intent(
    message: str,
    conversation_type: str = "general"
):

    scores = calculate_intent_scores(message)

    if not any(scores.values()):

        return {
            "intent": conversation_type,
            "matched_keywords": 0,
            "domains": sorted(
                INTENT_DOMAINS.get(
                    conversation_type,
                    set()
                )
            ),
            "scores": scores
        }

    highest_score = max(scores.values())

    matched_intents = [
        intent
        for intent, score in scores.items()
        if score == highest_score
    ]

    if conversation_type in matched_intents:
        intent = conversation_type
    else:
        intent = matched_intents[0]

    domains = set()

    for matched_intent, score in scores.items():

        if score > 0:

            domains.update(
                INTENT_DOMAINS[matched_intent]
            )

    return {
        "intent": intent,
        "matched_keywords": highest_score,
        "domains": sorted(domains),
        "scores": scores
    }

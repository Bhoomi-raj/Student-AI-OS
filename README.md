# STUDIQ — Intelligent Student Operating System

An AI-powered student productivity and academic management platform that brings academics, productivity, career development and intelligent insights into a unified digital workspace.

## Live Demo

**Website:** https://studiq-os.vercel.app

## Overview

STUDIQ helps students organize their academic responsibilities, monitor performance, manage study schedules, track career goals and receive personalized recommendations through an integrated AI assistant.

The platform combines full-stack web development, relational database management, generative AI integration and experimental machine learning predictions.

## Key Features

### Academic Management
- Semester and subject management
- Attendance tracking and risk analysis
- Timetable management
- Examination and marks tracking
- Assignment management
- Study material organization
- Academic performance analytics

### Productivity Management
- Task management and prioritization
- Study session tracking
- Focus timer
- Daily and weekly study targets
- Goal tracking
- Reminders
- Personalized study plans

### Career Development
- Career goal management
- Technical skill tracking
- Project management
- Learning roadmaps
- Career readiness analysis

### AI Assistant
- Context-aware student assistance
- Academic and productivity guidance
- Conversation history
- Personalized recommendations
- External AI processing consent controls

### Intelligent Insights
- Experimental academic performance predictions
- Attendance risk assessment
- Subject-wise study recommendations
- Priority-based study duration suggestions
- Insufficient-data handling

### Unified Dashboard
- Real-time account data retrieval
- Academic and productivity statistics
- Today's timetable
- Upcoming examinations
- Weekly study activity visualization
- AI recommendations and intelligent insights

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | MySQL |
| ORM | SQLAlchemy |
| Database Migrations | Alembic |
| Authentication | JWT |
| API Communication | Axios, REST APIs |
| Visualization | Recharts |
| AI Integration | Groq, OpenAI-compatible API |
| Machine Learning | Python-based performance prediction |
| Frontend Deployment | Vercel |
| Backend Deployment | Railway |
| Version Control | Git, GitHub |

## System Architecture

```text
React Frontend
      |
      | REST APIs / JWT Authentication
      |
FastAPI Backend
      |
      |-- Academic Services
      |-- Productivity Services
      |-- Career Services
      |-- AI Services ------ External LLM Provider
      |-- ML Services
      |
SQLAlchemy ORM
      |
MySQL Database
```

## Project Structure

```text
Student-AI-OS/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── ml/
│   ├── migrations/
│   ├── scripts/
│   └── requirements.txt
│
└── README.md
```

## Local Development

Clone the repository:

```bash
git clone https://github.com/Bhoomi-raj/Student-AI-OS.git
cd Student-AI-OS
```

### Backend Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create a local `.env` file using `.env.example` as a reference.

Configure a local MySQL database, database credentials, JWT secret and optional LLM provider credentials. Initialize the database schema using the project's database setup and migration procedures before starting the server.

```bash
python -m uvicorn app.main:app --reload --port 8001
```

API documentation:

http://127.0.0.1:8001/docs

### Frontend Setup

Open another terminal from the project root:

```bash
cd frontend
npm install
```

Create a `.env` file containing:

```env
VITE_API_BASE_URL=http://127.0.0.1:8001
```

Start the frontend:

```bash
npm run dev
```

## Security Features

- JWT-based authentication
- Password hashing
- User-specific data access
- Environment-based secret management
- Configurable CORS policies
- API rate limiting
- Restricted database application credentials
- Consent controls for external AI processing

## Current Limitations

- Academic predictions are experimental and depend on sufficient historical records.
- AI availability depends on external provider configuration and service limits.
- Some supplementary career tools may use demonstration data.
- Further performance optimization and automated testing are planned.

## Future Improvements

- Improved predictive model evaluation
- Advanced personalized learning recommendations
- Expanded automated test coverage
- Frontend performance optimization
- Calendar integrations

## Author

**Bhoomi Raj**

- GitHub: https://github.com/Bhoomi-raj
- LinkedIn: https://www.linkedin.com/in/bhoomi-raj-aa4912383/
- LeetCode: https://leetcode.com/u/bhoomiraj_2008/

---

STUDIQ — Your intelligent student companion.
# Student AI OS

An AI-powered student operating system that integrates academic management, productivity tracking, career preparation, conversational AI and machine learning into a unified platform.

## Overview

Student AI OS is designed to help students manage their academic responsibilities, organize daily activities, prepare for career opportunities and receive personalized intelligent recommendations through a centralized dashboard.

## Key Features

### Academic OS
- Semester and subject management
- Attendance tracking and analytics
- Examination scheduling
- Marks and performance tracking
- Assignment management
- Study material organization

### Productivity OS
- Task management
- Goal tracking
- Study planning
- Focus timer
- Study session tracking
- Reminders and productivity analytics

### Career OS
- Technical skill tracking
- Project portfolio management
- Career roadmap generation
- Career goal management
- Skill gap analysis
- Career readiness assessment
- Prototype interfaces for DSA tracking, interview preparation and job applications

### AI Assistant
- LLM-powered conversational assistant
- Groq API integration
- Academic and career assistance
- Personalized student context
- Conversation history management
- Markdown response rendering
- Chat regeneration and export
- User-controlled data-sharing permissions

### Machine Learning and Intelligent Analytics
- Academic performance trend prediction using Linear Regression
- Attendance risk classification
- Attendance recovery calculations
- Personalized study recommendations
- Weighted subject priority scoring
- Walk-forward model evaluation using Mean Absolute Error

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, TypeScript, Vite |
| Styling | Tailwind CSS, Lucide React |
| Data Visualization | Recharts |
| Backend | Python, FastAPI |
| Database | MySQL |
| ORM | SQLAlchemy |
| Database Migrations | Alembic |
| Authentication | JWT, Argon2 |
| Machine Learning | Scikit-learn, NumPy, Pandas |
| Artificial Intelligence | Groq API, GPT-OSS 20B |
| API Communication | Axios, REST APIs |
| Testing | Pytest |
| Version Control | Git, GitHub |

## System Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[Axios API Client]
    B --> C[FastAPI Backend]
    C --> D[Authentication and Authorization]
    C --> E[Academic Services]
    C --> F[Productivity Services]
    C --> G[Career Services]
    C --> H[AI Assistant]
    C --> I[ML Engine]
    C --> J[Dashboard Service]
    E --> K[SQLAlchemy]
    F --> K
    G --> K
    H --> K
    I --> K
    J --> K
    K --> L[(MySQL Database)]
    H --> M[Groq LLM API]
```

## Project Structure

```text
Student-AI-OS/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── ai/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── repositories/
│   │   ├── services/
│   │   ├── ml/
│   │   └── main.py
│   ├── alembic/
│   ├── tests/
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   ├── package.json
│   └── .env.example
├── .gitignore
└── README.md
```

## Machine Learning Methodology

### Academic Performance Prediction

A Linear Regression model estimates future academic performance using chronologically ordered historical examination percentages.

- Minimum requirement: five valid examination records per subject
- Input: historical examination percentages
- Output: estimated next examination percentage
- Evaluation: walk-forward validation
- Metric: Mean Absolute Error (MAE)
- Trend classification: improving, stable or declining

Predictions are experimental estimates and should not be interpreted as guaranteed academic outcomes.

### Attendance Risk Analysis

A deterministic statistical engine calculates:

- Current attendance percentage
- Attendance risk level
- Consecutive classes required to reach the attendance target
- Maximum safe future absences

### Personalized Study Recommendations

A weighted scoring algorithm prioritizes subjects using:

| Factor | Weight |
|---|---:|
| Academic performance weakness | 40% |
| Attendance weakness | 20% |
| Examination urgency | 30% |
| Pending assignments | 10% |

Weights are normalized when input data is unavailable.

## Installation and Setup

### Prerequisites

- Python 3.12
- Node.js compatible with the project's Vite version
- npm
- MySQL 8
- Git
- Groq API key for external AI functionality

### Backend Setup

```bash
cd backend

python -m venv .venv
```

Activate the virtual environment on Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
python -m pip install -r requirements.txt
```

Create a local environment configuration from `.env.example`.

Configure the MySQL database credentials, JWT secret and optional LLM settings.

Create the configured MySQL database and application user with appropriate permissions before applying migrations.

```bash
python -m alembic upgrade head
```

Start the backend:

```bash
python -m uvicorn app.main:app --reload --reload-dir app --port 8001
```

### Frontend Setup

Open a separate terminal:

```bash
cd frontend

npm install
```

Create a local `.env` file using `.env.example`.

```env
VITE_API_BASE_URL=http://127.0.0.1:8001
VITE_API_TIMEOUT=15000
```

Start the frontend:

```bash
npm run dev
```

## API Documentation

FastAPI provides interactive API documentation:

- Swagger UI: http://127.0.0.1:8001/docs
- ReDoc: http://127.0.0.1:8001/redoc

## Security and Privacy

- JWT-based authentication
- Password hashing
- User-scoped database operations
- Environment-based secret management
- Request validation
- API rate limiting
- CORS configuration
- User consent before external AI processing
- Optional student context and conversation history sharing

Never commit API keys, database passwords or JWT secrets to version control.

## Testing

Backend:

```bash
python -m pytest -q
```

Use a separate test database before running automated tests.

Frontend production build:

```bash
npm run build
```

## Current Limitations

- Academic predictions require sufficient historical examination records.
- Prediction accuracy requires further validation.
- Attendance analysis and study recommendations use deterministic algorithms.
- External AI functionality depends on provider availability and API limits.
- Some career preparation interfaces currently use prototype or mock data.
- Production deployment and comprehensive end-to-end validation are pending.

## Future Enhancements

- Advanced academic performance prediction
- Adaptive AI-generated study schedules
- Resume analysis and optimization
- Persistent DSA and interview tracking
- Internship recommendation engine
- Mobile application
- Cloud deployment
- Automated notifications

## Author

Bhoomi Raj

B.Tech Computer Science and Engineering

- LinkedIn: https://www.linkedin.com/in/bhoomi-raj-aa4912383/
- LeetCode: https://leetcode.com/u/bhoomiraj_2008/
- GeeksforGeeks: https://www.geeksforgeeks.org/profile/bhoomiraj2008

---

Student AI OS — Learn smarter. Stay organized. Build your future.



## Application Screenshots

### Student Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Academic OS
![Academic](docs/screenshots/academic.png)

### Productivity OS
![Productivity](docs/screenshots/productivity.png)

### Career OS
![Career](docs/screenshots/career.png)

### AI Assistant
![AI Assistant](docs/screenshots/ai-assistant.png)

### Machine Learning Insights
![ML Insights](docs/screenshots/ml-insights.png)
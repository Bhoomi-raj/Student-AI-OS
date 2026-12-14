
function phase(title, milestones) {
  return {
    title,
    milestones: milestones.map(
      ([title, description, resourceUrl]) => ({
        title,
        description,
        resourceUrl,
      })
    ),
  };
}

const programming = phase(
  "Programming Foundations",
  [
    [
      "Programming fundamentals",
      "Master variables, functions, loops and collections.",
      "https://docs.python.org/3/tutorial/",
    ],
    [
      "Git and GitHub",
      "Learn branching, merging and collaboration.",
      "https://git-scm.com/book/en/v2",
    ],
  ]
);

const dsa = phase(
  "Data Structures & Algorithms",
  [
    [
      "Core data structures",
      "Practice arrays, strings, linked lists, stacks and queues.",
      "https://leetcode.com/problemset/",
    ],
    [
      "Advanced problem solving",
      "Practice trees, graphs, dynamic programming and greedy algorithms.",
      "https://cp-algorithms.com/",
    ],
  ]
);

const cs = phase(
  "Computer Science Fundamentals",
  [
    [
      "OOP and databases",
      "Study object-oriented design, SQL and normalization.",
      "https://www.postgresql.org/docs/",
    ],
    [
      "Operating systems and networking",
      "Study processes, memory, concurrency, HTTP and TCP/IP.",
      "https://developer.mozilla.org/en-US/docs/Web/HTTP",
    ],
  ]
);

const frontend = phase(
  "Frontend Development",
  [
    [
      "HTML, CSS and JavaScript",
      "Build responsive and accessible interfaces.",
      "https://developer.mozilla.org/en-US/docs/Learn_web_development",
    ],
    [
      "React development",
      "Learn components, hooks, routing and state management.",
      "https://react.dev/learn",
    ],
  ]
);

const backend = phase(
  "Backend Development",
  [
    [
      "REST API development",
      "Build validated REST APIs with FastAPI.",
      "https://fastapi.tiangolo.com/tutorial/",
    ],
    [
      "Database and authentication",
      "Implement persistence, authentication and authorization.",
      "https://docs.sqlalchemy.org/",
    ],
  ]
);

const mathematics = phase(
  "Mathematics & Statistics",
  [
    [
      "Linear algebra and probability",
      "Understand vectors, matrices and probability distributions.",
      "https://www.khanacademy.org/math",
    ],
    [
      "Statistics and optimization",
      "Study inference, hypothesis testing and gradient descent.",
      "https://www.khanacademy.org/math/statistics-probability",
    ],
  ]
);

const dataAnalysis = phase(
  "Data Analysis",
  [
    [
      "Data cleaning and transformation",
      "Learn NumPy, Pandas and missing-value handling.",
      "https://pandas.pydata.org/docs/",
    ],
    [
      "Exploratory data analysis",
      "Explore distributions, correlations and visualizations.",
      "https://matplotlib.org/stable/tutorials/",
    ],
  ]
);

const machineLearning = phase(
  "Machine Learning",
  [
    [
      "Supervised learning",
      "Implement regression, classification and evaluation.",
      "https://scikit-learn.org/stable/user_guide.html",
    ],
    [
      "Unsupervised learning",
      "Study clustering, dimensionality reduction and validation.",
      "https://scikit-learn.org/stable/user_guide.html",
    ],
  ]
);

const systemDesign = phase(
  "System Design",
  [
    [
      "Low-level design",
      "Learn SOLID principles and common design patterns.",
      "https://refactoring.guru/design-patterns",
    ],
    [
      "High-level design",
      "Study caching, load balancing and scalability.",
      "https://github.com/donnemartin/system-design-primer",
    ],
  ]
);

const deployment = phase(
  "Testing & Deployment",
  [
    [
      "Application testing",
      "Write unit and integration tests.",
      "https://docs.pytest.org/",
    ],
    [
      "Containerization and deployment",
      "Learn Docker and deploy a working application.",
      "https://docs.docker.com/get-started/",
    ],
  ]
);

const projects = phase(
  "Portfolio Projects",
  [
    [
      "Build a substantial project",
      "Solve a real problem with a complete implementation.",
      "",
    ],
    [
      "Document your portfolio",
      "Add a README, architecture, tests and demonstration.",
      "https://docs.github.com/",
    ],
  ]
);

const interviews = phase(
  "Interview & Career Preparation",
  [
    [
      "Resume and interview preparation",
      "Prepare a targeted resume and practice mock interviews.",
      "",
    ],
    [
      "Apply for opportunities",
      "Track relevant internships and job applications.",
      "",
    ],
  ]
);

export const roadmapTemplates = {
  sde: {
    phases: [
      programming,
      dsa,
      cs,
      backend,
      systemDesign,
      interviews,
    ],
    skills: [
      { name: "C++", target: 85 },
      { name: "Data Structures & Algorithms", target: 90 },
      { name: "SQL", target: 80 },
      { name: "Git & GitHub", target: 80 },
      { name: "System Design", target: 75 },
    ],
  },

  ai_ml: {
    phases: [
      programming,
      mathematics,
      dataAnalysis,
      machineLearning,
      phase("Deep Learning", [
        [
          "Neural network fundamentals",
          "Understand forward propagation, loss and backpropagation.",
          "https://pytorch.org/tutorials/",
        ],
        [
          "Model development",
          "Train and evaluate neural network models.",
          "https://pytorch.org/tutorials/",
        ],
      ]),
      deployment,
      projects,
      interviews,
    ],
    skills: [
      { name: "Python", target: 90 },
      { name: "Machine Learning", target: 85 },
      { name: "Statistics", target: 80 },
      { name: "Deep Learning", target: 75 },
      { name: "FastAPI", target: 75 },
    ],
  },

  data_science: {
    phases: [
      programming,
      mathematics,
      dataAnalysis,
      phase("SQL & Data Engineering", [
        [
          "Advanced SQL",
          "Practice joins, CTEs and window functions.",
          "https://www.postgresql.org/docs/",
        ],
        [
          "Data pipelines",
          "Learn extraction, transformation and loading.",
          "",
        ],
      ]),
      machineLearning,
      projects,
      interviews,
    ],
    skills: [
      { name: "Python", target: 90 },
      { name: "SQL", target: 85 },
      { name: "Statistics", target: 90 },
      { name: "Machine Learning", target: 80 },
      { name: "Pandas", target: 85 },
    ],
  },

  frontend: {
    phases: [
      frontend,
      phase("Advanced Frontend", [
        [
          "State management",
          "Learn application state and server-state handling.",
          "https://react.dev/learn",
        ],
        [
          "Accessibility and performance",
          "Optimize rendering and accessible interactions.",
          "https://web.dev/learn/",
        ],
      ]),
      phase("Frontend Testing", [
        [
          "Component testing",
          "Test components and user interactions.",
          "https://testing-library.com/docs/",
        ],
        [
          "End-to-end testing",
          "Test complete user workflows.",
          "https://playwright.dev/docs/intro",
        ],
      ]),
      projects,
      interviews,
    ],
    skills: [
      { name: "HTML", target: 90 },
      { name: "CSS", target: 85 },
      { name: "JavaScript", target: 90 },
      { name: "React", target: 85 },
      { name: "Git & GitHub", target: 80 },
    ],
  },

  backend: {
    phases: [
      programming,
      cs,
      backend,
      phase("Backend Engineering", [
        [
          "Security and validation",
          "Study authentication, authorization and API security.",
          "https://owasp.org/",
        ],
        [
          "Caching and background jobs",
          "Learn Redis, queues and asynchronous processing.",
          "https://redis.io/docs/latest/",
        ],
      ]),
      systemDesign,
      deployment,
      projects,
      interviews,
    ],
    skills: [
      { name: "Python", target: 85 },
      { name: "FastAPI", target: 85 },
      { name: "SQL", target: 85 },
      { name: "Docker", target: 75 },
      { name: "System Design", target: 75 },
    ],
  },

  full_stack: {
    phases: [
      programming,
      frontend,
      backend,
      cs,
      phase("Full Stack Integration", [
        [
          "Connect frontend and backend",
          "Integrate APIs, authentication and error handling.",
          "",
        ],
        [
          "Build complete workflows",
          "Implement secure end-to-end application features.",
          "",
        ],
      ]),
      deployment,
      projects,
      interviews,
    ],
    skills: [
      { name: "JavaScript", target: 85 },
      { name: "React", target: 85 },
      { name: "Python", target: 80 },
      { name: "FastAPI", target: 85 },
      { name: "SQL", target: 80 },
      { name: "Docker", target: 70 },
    ],
  },
};


const questions = [
  // DSA
  {
    category: "dsa",
    difficulty: "easy",
    question: "What is the difference between an array and a linked list?",
    answer:
      "Arrays store elements in contiguous memory and support O(1) indexed access. Linked lists store nodes connected through references and require O(n) traversal for indexed access. Insertion at a known linked-list position can take O(1) time.",
  },
  {
    category: "dsa",
    difficulty: "medium",
    question: "Explain BFS and DFS and their applications.",
    answer:
      "BFS explores vertices level by level using a queue and finds shortest paths in unweighted graphs. DFS explores deeply before backtracking using recursion or a stack. Both take O(V + E) time with adjacency lists.",
  },
  {
    category: "dsa",
    difficulty: "hard",
    question: "How would you implement an LRU cache?",
    answer:
      "Use a hash map for O(1) lookup and a doubly linked list for O(1) insertion, removal and recency updates. Evict the least recently used node when capacity is exceeded.",
  },

  // OOP
  {
    category: "oop",
    difficulty: "easy",
    question: "Explain the four pillars of OOP.",
    answer:
      "Encapsulation bundles data and behavior. Abstraction hides implementation details. Inheritance allows classes to reuse or extend behavior. Polymorphism allows a common interface to represent different implementations.",
  },
  {
    category: "oop",
    difficulty: "medium",
    question: "What is the difference between overloading and overriding?",
    answer:
      "Overloading defines multiple methods with different parameter signatures in languages that support it. Overriding provides a subclass implementation of an inherited method.",
  },
  {
    category: "oop",
    difficulty: "hard",
    question: "Explain the SOLID principles.",
    answer:
      "Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation and Dependency Inversion are principles for designing maintainable, extensible and loosely coupled software.",
  },

  // DBMS
  {
    category: "dbms",
    difficulty: "easy",
    question: "What is a primary key and a foreign key?",
    answer:
      "A primary key uniquely identifies a row. A foreign key references a candidate key in another or the same table and helps enforce referential integrity.",
  },
  {
    category: "dbms",
    difficulty: "medium",
    question: "Explain the ACID properties.",
    answer:
      "Atomicity ensures all-or-nothing transactions. Consistency preserves database constraints. Isolation controls interference between concurrent transactions. Durability ensures committed changes survive failures.",
  },
  {
    category: "dbms",
    difficulty: "hard",
    question: "How does database indexing improve query performance?",
    answer:
      "Indexes maintain auxiliary structures such as B-trees or hash indexes to locate records without scanning every row. They improve suitable reads but consume storage and add write overhead.",
  },

  // Operating Systems
  {
    category: "os",
    difficulty: "easy",
    question: "What is the difference between a process and a thread?",
    answer:
      "A process is a running program with its own address space and resources. Threads are execution units within a process that generally share its address space and resources.",
  },
  {
    category: "os",
    difficulty: "medium",
    question: "What is a deadlock? Explain its necessary conditions.",
    answer:
      "A deadlock occurs when execution units wait indefinitely for resources held by each other. Its four necessary conditions are mutual exclusion, hold and wait, no preemption and circular wait.",
  },
  {
    category: "os",
    difficulty: "hard",
    question: "Explain virtual memory and demand paging.",
    answer:
      "Virtual memory provides processes with virtual address spaces mapped to physical memory. Demand paging loads pages when accessed, potentially triggering page faults when a required page is not resident.",
  },

  // Computer Networks
  {
    category: "cn",
    difficulty: "easy",
    question: "What is the difference between TCP and UDP?",
    answer:
      "TCP provides a reliable, ordered byte stream with connection management. UDP sends independent datagrams without built-in delivery or ordering guarantees and has lower protocol overhead.",
  },
  {
    category: "cn",
    difficulty: "medium",
    question: "What happens when you enter a URL in a browser?",
    answer:
      "The browser resolves the domain through DNS, establishes or reuses a network connection, performs TLS negotiation for HTTPS when needed, sends an HTTP request, receives resources and renders the page.",
  },
  {
    category: "cn",
    difficulty: "hard",
    question: "Explain the TLS handshake.",
    answer:
      "TLS negotiates protocol parameters, authenticates the server using certificates in typical HTTPS connections, establishes shared cryptographic keys and protects subsequent application traffic.",
  },

  // System Design
  {
    category: "system_design",
    difficulty: "easy",
    question: "What is a load balancer?",
    answer:
      "A load balancer distributes incoming traffic among backend instances to improve availability, resource utilization and scalability.",
  },
  {
    category: "system_design",
    difficulty: "medium",
    question: "Explain caching and cache invalidation.",
    answer:
      "Caching stores reusable data in faster storage. Invalidation removes or updates stale entries. Common approaches include TTL, explicit invalidation and write-through caching.",
  },
  {
    category: "system_design",
    difficulty: "hard",
    question: "How would you design a URL shortening service?",
    answer:
      "Define APIs for creating and resolving short URLs, generate unique identifiers, store URL mappings, use caching for popular links and consider collision handling, abuse prevention, expiration and scalability.",
  },

  // HR
  {
    category: "hr",
    difficulty: "easy",
    question: "Tell me about yourself.",
    answer:
      "Introduce your education, relevant technical skills, projects or experience, achievements and career interests. Keep the response relevant to the opportunity.",
  },
  {
    category: "hr",
    difficulty: "medium",
    question: "Describe a challenging situation you faced.",
    answer:
      "Use the STAR framework: Situation, Task, Action and Result. Explain your individual contribution and what you learned using a genuine example.",
  },
  {
    category: "hr",
    difficulty: "medium",
    question: "Why should we hire you?",
    answer:
      "Connect your relevant skills, demonstrated project experience, problem-solving ability and willingness to learn with the requirements of the role.",
  },
];

export const interviewQuestions = questions.map(
  (question, index) => ({
    id: index + 1,
    ...question,
    status: "not_started",
    bookmarked: false,
    notes: "",
  })
);

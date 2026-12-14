
export const dsaPlatforms = [
  { label: "LeetCode", value: "leetcode" },
  { label: "GeeksforGeeks", value: "gfg" },
  { label: "Codeforces", value: "codeforces" },
  { label: "CodeChef", value: "codechef" },
  { label: "HackerRank", value: "hackerrank" },
  { label: "Other", value: "other" },
];

export const dsaDifficulties = [
  { label: "Easy", value: "easy" },
  { label: "Medium", value: "medium" },
  { label: "Hard", value: "hard" },
];

export const dsaStatuses = [
  { label: "Solved", value: "solved" },
  { label: "Attempted", value: "attempted" },
  { label: "Unsolved", value: "unsolved" },
];

export const dsaTopics = [
  "Arrays",
  "Strings",
  "Linked Lists",
  "Stacks",
  "Queues",
  "Hashing",
  "Binary Search",
  "Two Pointers",
  "Sliding Window",
  "Recursion",
  "Backtracking",
  "Trees",
  "Binary Search Trees",
  "Heap",
  "Graphs",
  "Dynamic Programming",
  "Greedy",
  "Bit Manipulation",
  "Trie",
  "Disjoint Set Union",
  "Segment Trees",
  "Mathematics",
  "Other",
];

export const difficultyVariants = {
  easy: "success",
  medium: "warning",
  hard: "danger",
};

export const dsaStatusVariants = {
  solved: "success",
  attempted: "warning",
  unsolved: "neutral",
};

export const initialProblemForm = {
  title: "",
  platform: "leetcode",
  difficulty: "medium",
  topic: "Arrays",
  status: "solved",
  url: "",
  notes: "",
  date: "",
  bookmarked: false,
  needsRevision: false,
};

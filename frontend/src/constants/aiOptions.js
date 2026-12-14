
import {
  Sparkles,
  BookOpen,
  CalendarDays,
  BriefcaseBusiness,
  FileText,
  Brain,
} from "lucide-react";

export const aiModes = [
  {
    id: "general",
    label: "General Assistant",
    description: "Ask general student-related questions",
    icon: Sparkles,
  },
  {
    id: "academic",
    label: "Academic Assistant",
    description: "Understand subjects and concepts",
    icon: BookOpen,
  },
  {
    id: "planner",
    label: "Study Planner",
    description: "Organize your study schedule",
    icon: CalendarDays,
  },
  {
    id: "career",
    label: "Career Mentor",
    description: "Prepare for your future career",
    icon: BriefcaseBusiness,
  },
  {
    id: "summarizer",
    label: "Notes Summarizer",
    description: "Convert notes into key points",
    icon: FileText,
  },
  {
    id: "quiz",
    label: "Quiz Generator",
    description: "Practice and test your knowledge",
    icon: Brain,
  },
];

export const suggestedPrompts = [
  {
    id: 1,
    title: "Explain a concept",
    description: "Understand difficult academic topics",
    prompt: "Explain database normalization with examples.",
    mode: "academic",
    icon: BookOpen,
  },
  {
    id: 2,
    title: "Plan my studies",
    description: "Create a productive study routine",
    prompt: "Help me create a daily study schedule.",
    mode: "planner",
    icon: CalendarDays,
  },
  {
    id: 3,
    title: "Career guidance",
    description: "Prepare for your dream internship",
    prompt: "How should I prepare for a software engineering internship?",
    mode: "career",
    icon: BriefcaseBusiness,
  },
  {
    id: 4,
    title: "Generate a quiz",
    description: "Test your subject knowledge",
    prompt: "Generate a quiz on operating systems.",
    mode: "quiz",
    icon: Brain,
  },
];

export const AI_MAX_MESSAGE_LENGTH = 10000;

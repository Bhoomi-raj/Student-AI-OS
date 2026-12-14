
import { useState } from "react";

import {
  Brain,
  GraduationCap,
  CalendarDays,
  BriefcaseBusiness,
  Sparkles,
  AlertCircle,
  X,
} from "lucide-react";

import useAI from "../../hooks/useAI";

// CHAT COMPONENTS

import AIHeader from "../../components/ai/AIHeader";
import ChatSidebar from "../../components/ai/ChatSidebar";
import ChatWelcome from "../../components/ai/ChatWelcome";
import ChatMessages from "../../components/ai/ChatMessages";
import ChatInput from "../../components/ai/ChatInput";
import ConversationActions from "../../components/ai/ConversationActions";

// INTELLIGENCE COMPONENTS

import StudentContextPanel from "../../components/ai/StudentContextPanel";
import AcademicIntelligence from "../../components/ai/AcademicIntelligence";
import AIStudyPlanner from "../../components/ai/AIStudyPlanner";
import AICareerMentor from "../../components/ai/AICareerMentor";
import AIIntelligenceDashboard from "../../components/ai/AIIntelligenceDashboard";

// REUSABLE UI

import Modal from "../../components/ui/Modal";

// ==========================================
// INTELLIGENCE TOOLS CONFIGURATION
// ==========================================

const intelligenceTools = [
  {
    id: "academic",
    label: "Academic Intelligence",
    description: "Attendance, exams and performance",
    icon: GraduationCap,
    component: AcademicIntelligence,
    modalDescription:
      "Analyze your academic performance and identify areas for improvement.",
  },
  {
    id: "planner",
    label: "AI Study Planner",
    description: "Personalized study schedules",
    icon: CalendarDays,
    component: AIStudyPlanner,
    modalDescription:
      "Generate an intelligent study schedule using your student records.",
  },
  {
    id: "career",
    label: "AI Career Mentor",
    description: "Skills, DSA and career guidance",
    icon: BriefcaseBusiness,
    component: AICareerMentor,
    modalDescription:
      "Analyze your career preparation and receive personalized recommendations.",
  },
  {
    id: "intelligence",
    label: "Intelligence Dashboard",
    description: "Summaries, quizzes and insights",
    icon: Sparkles,
    component: AIIntelligenceDashboard,
    modalDescription:
      "Access notes summarization, quizzes and personalized recommendations.",
  },
  {
    id: "context",
    label: "Student Context",
    description: "Manage AI data permissions",
    icon: Brain,
    component: StudentContextPanel,
    modalDescription:
      "Manage the student information available to your AI Assistant.",
  },
];

// ==========================================
// AI ASSISTANT PAGE
// ==========================================

export default function AIAssistant() {
  const {
    activeConversation,
    messages,
    mode,
    generating,
    pendingConversationId,
    error,
    sendMessage,
    stopGeneration,
    clearError,
  } = useAI();

  // ==========================================
  // LOCAL UI STATES
  // ==========================================

  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const [activeTool, setActiveTool] =
    useState(null);

  // ==========================================
  // DERIVED VALUES
  // ==========================================

  const selectedTool =
    intelligenceTools.find(
      (tool) => tool.id === activeTool
    ) || null;

  const ActiveToolComponent =
    selectedTool?.component;

  const isCurrentConversationGenerating =
    generating &&
    pendingConversationId ===
      activeConversation?.id;

  // ==========================================
  // TOOL HANDLERS
  // ==========================================

  function openTool(toolId) {
    setActiveTool(toolId);
  }

  function closeTool() {
    setActiveTool(null);
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div className="min-w-0 space-y-5">

      {/* PAGE HEADER */}

      <AIHeader
        onToggleSidebar={() =>
          setSidebarOpen(true)
        }
      />

      {/* ======================================
          INTELLIGENCE TOOLS
      ====================================== */}

      <section className="min-w-0 space-y-3">

        <div>
          <h2 className="font-heading text-sm font-semibold text-text-primary">
            Intelligence Tools
          </h2>

          <p className="mt-1 text-xs text-text-secondary">
            Access personalized academic,
            productivity and career intelligence.
          </p>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">

          {intelligenceTools.map((tool) => {
            const Icon = tool.icon;

            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => openTool(tool.id)}
                className="
                  group
                  flex
                  min-h-[88px]
                  min-w-0
                  w-full
                  items-center
                  gap-3
                  rounded-xl
                  border
                  border-border
                  bg-surface
                  p-3
                  text-left
                  shadow-sm
                  transition-all
                  duration-200
                  hover:border-primary/40
                  hover:bg-primary-light/30
                  hover:shadow-md
                  focus-visible:outline-2
                  focus-visible:outline-primary
                  active:scale-[0.98]
                "
              >

                {/* TOOL ICON */}

                <div className="
                  flex
                  h-10
                  w-10
                  shrink-0
                  items-center
                  justify-center
                  rounded-lg
                  bg-primary-light
                  text-primary
                  transition-colors
                  group-hover:bg-primary
                  group-hover:text-white
                ">
                  <Icon size={20} />
                </div>

                {/* TOOL DETAILS */}

                <div className="min-w-0 flex-1">

                  <h3 className="break-words text-sm font-semibold leading-snug text-text-primary">
                    {tool.label}
                  </h3>

                  <p className="mt-1 break-words text-xs leading-snug text-text-secondary">
                    {tool.description}
                  </p>

                </div>

              </button>
            );
          })}

        </div>

      </section>

      {/* ======================================
          CHAT WORKSPACE
      ====================================== */}

      <section className="
        relative
        flex
        h-[calc(100dvh-120px)]
        min-h-[600px]
        min-w-0
        overflow-hidden
        rounded-xl
        border
        border-border
        bg-surface
        shadow-sm
      ">

        {/* DESKTOP CHAT SIDEBAR */}

        <aside className="
          hidden
          h-full
          w-64
          shrink-0
          overflow-hidden
          border-r
          border-border
          lg:block
          xl:w-72
        ">

          <ChatSidebar />

        </aside>

        {/* MOBILE CHAT SIDEBAR */}

        {sidebarOpen && (
          <div className="absolute inset-0 z-40 lg:hidden">

            {/* BACKDROP */}

            <button
              type="button"
              aria-label="Close conversation sidebar"
              onClick={() => setSidebarOpen(false)}
              className="absolute inset-0 bg-black/40"
            />

            {/* SIDEBAR PANEL */}

            <aside className="
              relative
              z-50
              h-full
              w-72
              max-w-[85%]
              overflow-hidden
              border-r
              border-border
              bg-surface
              shadow-xl
            ">

              <ChatSidebar
                onClose={() =>
                  setSidebarOpen(false)
                }
              />

            </aside>

          </div>
        )}

        {/* ======================================
            MAIN CHAT AREA
        ====================================== */}

        <main className="flex min-h-0 min-w-0 flex-1 flex-col">

          {/* CONVERSATION HEADER */}

<div className="
  flex
  shrink-0
  items-center
  justify-between
  gap-3
  border-b
  border-border
  px-4
  py-3
  sm:px-5
">

  {/* CONVERSATION TITLE */}

  <div className="min-w-0 flex-1">

    <h2 className="truncate text-sm font-semibold text-text-primary sm:text-base">

      {activeConversation?.title ||
        "New Conversation"}

    </h2>

    <p className="mt-1 text-xs text-text-secondary">

      {isCurrentConversationGenerating
        ? "Preparing your response..."
        : "Your intelligent student companion"}

    </p>

  </div>

  {/* TOP RIGHT ACTIONS */}

  <div className="flex shrink-0 items-center gap-2">

    <ConversationActions />

  </div>

</div>  

          {/* ======================================
              CHAT MESSAGES / WELCOME SCREEN
          ====================================== */}

          <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">

            {messages.length > 0 ||
            isCurrentConversationGenerating ? (

              <ChatMessages
                messages={messages}
                generating={
                  isCurrentConversationGenerating
                }
                conversationId={
                  activeConversation?.id
                }
              />

            ) : (

              <div className="h-full overflow-y-auto">

                <ChatWelcome
                  mode={mode}
                  onPrompt={sendMessage}
                  disabled={generating}
                />

              </div>

            )}

          </div>

          {/* ======================================
              ERROR MESSAGE
          ====================================== */}

          {error && (

            <div
              role="alert"
              className="
                mx-4
                mb-3
                flex
                shrink-0
                items-start
                gap-3
                rounded-lg
                border
                border-danger/20
                bg-danger-light
                p-3
                text-sm
                text-danger
              "
            >

              <AlertCircle
                size={18}
                className="mt-0.5 shrink-0"
              />

              <p className="min-w-0 flex-1 break-words">

                {error}

              </p>

              <button
                type="button"
                aria-label="Dismiss error"
                onClick={clearError}
                className="shrink-0 rounded p-1 hover:bg-danger/10"
              >

                <X size={16} />

              </button>

            </div>

          )}

          {/* ======================================
              CONVERSATION ACTIONS
          ====================================== */}


          <ChatInput
            key={
              activeConversation?.id ||
              "new-chat"
            }
            onSend={sendMessage}
            onStop={stopGeneration}
            generating={generating}
            mode={mode}
          />

        </main>

      </section>

      {/* ======================================
          UNIFIED INTELLIGENCE MODAL
      ====================================== */}

      <Modal
        open={Boolean(selectedTool)}
        onClose={closeTool}
        title={
          selectedTool?.label ||
          "Intelligence Tools"
        }
        description={
          selectedTool?.modalDescription || ""
        }
      >

        {ActiveToolComponent && (
          <ActiveToolComponent
            key={selectedTool.id}
          />
        )}

      </Modal>

    </div>
  );
}

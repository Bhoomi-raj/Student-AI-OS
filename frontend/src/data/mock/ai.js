
export const aiData = {
  conversations: [
    {
      id: "conversation-1",
      title: "DSA learning plan",
      mode: "career",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),

      messages: [
        {
          id: "message-1",
          role: "user",
          content: "How should I improve my DSA skills?",
          createdAt: new Date().toISOString(),
        },
        {
          id: "message-2",
          role: "assistant",
          content:
            "Here is a structured approach to improve your DSA skills:\n\n" +
            "1. Revise arrays, strings and hashing.\n" +
            "2. Practice trees and graph algorithms.\n" +
            "3. Focus on dynamic programming patterns.\n" +
            "4. Solve problems consistently.\n" +
            "5. Review previously attempted problems.\n\n" +
            "Start with topics where you feel least confident.",
          createdAt: new Date().toISOString(),
        },
      ],
    },
  ],
};

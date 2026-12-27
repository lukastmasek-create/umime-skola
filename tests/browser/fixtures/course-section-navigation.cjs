globalThis.prisma = {
  course: {
    findFirst: async ({ where }) => where.slug === "fixture-disclosure" ? {
      id: "fixture-disclosure", slug: "fixture-disclosure", title: "Test course",
      description: null, subject: "MATEMATIKA", grade: 3, levels: [{ order: 1 }],
      questions: [{ id: "q", prompt: "Fixture sample prompt", options: ["Alpha", "Beta", "Gamma", "Delta"], correctIndex: 2, explanation: "Fixture solution detail" }],
    } : null,
    findMany: async () => [],
  },
  question: { findMany: async () => [{ difficulty: 1, prompt: "Fixture sample prompt", options: ["Alpha", "Beta", "Gamma", "Delta"], correctIndex: 2, answers: [] }] },
};

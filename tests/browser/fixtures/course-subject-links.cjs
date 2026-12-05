const rows = [
  ["MATEMATIKA", "math", 8],
  ["FYZIKA", "physics", 8],
  ["PRIRODOPIS", "biology", 2],
].flatMap(([subject, slug, count]) => Array.from({ length: count }, (_, n) => ({
  id: `${slug}-${n}`, slug: `${slug}-${n}`, title: `Fixture ${slug} ${n}`,
  description: null, subject, section: slug === "math" ? (n < 4 ? "Algebra" : "Geometry") : null, grade: 4,
})));
const match = (row, where) =>
  (!where.grade || row.grade === where.grade) && (!where.subject || row.subject === where.subject)
  && !where.id?.notIn?.includes(row.id);
globalThis.prisma = { course: {
  findMany: async ({ where, take }) => rows.filter((row) => match(row, where)).slice(0, take),
  groupBy: async ({ where }) => [...new Set(rows.map((row) => row.subject))].map((subject) => ({
    subject, _count: { _all: rows.filter((row) => row.subject === subject && match(row, where)).length },
  })),
} };

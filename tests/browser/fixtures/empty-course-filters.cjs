const rows = [
  { id: "fixture-1", title: "Zlomky", slug: "zlomky", description: null, subject: "MATEMATIKA", section: null, grade: 4 },
  { id: "fixture-2", title: "Rovnice", slug: "rovnice", description: null, subject: "MATEMATIKA", section: null, grade: 3 },
  { id: "fixture-3", title: "České zlomky (synthetic)", slug: "cestina-test", description: null, subject: "CESTINA", section: null, grade: 3 },
];
const matches = (where = {}) => where.category === "MATURITA" ? [] : rows.filter(row =>
  (where.subject === undefined || row.subject === where.subject) && (!where.grade || row.grade === where.grade));

globalThis.prisma = { course: {
  findMany: async ({ where } = {}) => {
    if (where?.category === "STREDNI") throw new Error("Synthetic catalogue load failure");
    return matches(where);
  },
  groupBy: async ({ where } = {}) => {
    if (where?.category === "STREDNI") throw new Error("Synthetic catalogue load failure");
    const counts = new Map();
    for (const { subject } of matches(where)) counts.set(subject, (counts.get(subject) ?? 0) + 1);
    return [...counts].map(([subject, count]) => ({ subject, _count: { _all: count } }));
  },
} };

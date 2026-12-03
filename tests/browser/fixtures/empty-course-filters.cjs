const rows = [
  { id: "fixture-1", title: "Zlomky", slug: "zlomky", description: null, subject: "MATEMATIKA", section: null, grade: 4 },
  { id: "fixture-2", title: "Rovnice", slug: "rovnice", description: null, subject: "MATEMATIKA", section: null, grade: 3 },
];
const matches = (where = {}) => rows.filter(row => (!where.subject || row.subject === where.subject) && (!where.grade || row.grade === where.grade));

globalThis.prisma = { course: {
  findMany: async ({ where } = {}) => {
    if (where?.category === "STREDNI") throw new Error("Synthetic catalogue load failure");
    return matches(where);
  },
  groupBy: async ({ where } = {}) => [{ subject: "MATEMATIKA", _count: { _all: matches(where).length } }],
} };

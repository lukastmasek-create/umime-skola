import type { Prisma } from "@prisma/client";

export const INITIAL_COURSES_PER_SUBJECT = 2;
export const LAZY_COURSES_PER_SUBJECT = 4;

export const COURSE_CARD_QUERY = {
  orderBy: [{ subject: "asc" }, { section: "asc" }, { title: "asc" }, { id: "asc" }],
  select: { id: true, title: true, slug: true, description: true, subject: true, section: true, grade: true },
} satisfies Prisma.CourseFindManyArgs;

export type CatalogCourse = Prisma.CourseGetPayload<typeof COURSE_CARD_QUERY>;

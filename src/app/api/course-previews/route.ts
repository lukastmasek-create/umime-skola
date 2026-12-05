import { COURSE_CARD_QUERY, INITIAL_COURSES_PER_SUBJECT, LAZY_COURSES_PER_SUBJECT } from "@/lib/course-catalog-cards";
import { readCourseCatalogState } from "@/lib/course-catalog-state";
import { prisma } from "@/lib/prisma";
import { getCategoryBySlug } from "@/lib/taxonomy";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const category = getCategoryBySlug(params.get("category") ?? "");
  if (!category) return Response.json({ error: "Invalid category" }, { status: 400 });

  const gradeParam = params.get("trida");
  const { subject, grade } = readCourseCatalogState(category.slug, {
    predmet: params.get("predmet") ?? undefined,
    trida: gradeParam ?? undefined,
  });
  const exclude = params.getAll("exclude");
  if (!subject || (gradeParam !== null && grade === undefined)
    || exclude.length !== INITIAL_COURSES_PER_SUBJECT || exclude.some((id) => !id || id.length > 128)) {
    return Response.json({ error: "Invalid course preview filters" }, { status: 400 });
  }

  const courses = await prisma.course.findMany({
    ...COURSE_CARD_QUERY,
    where: { published: true, category: category.value, subject: subject.value, grade, id: { notIn: exclude } },
    take: LAZY_COURSES_PER_SUBJECT,
  });
  return Response.json(courses);
}

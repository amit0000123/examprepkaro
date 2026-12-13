import React, { Suspense } from "react";
import { listCategoriesWithExams, listSubjectsWithTopics, queryMockTests } from "@/lib/queries";
import { ExamDirectoryClient } from "@/components/ExamDirectoryClient";

export const dynamic = "force-dynamic";

export default async function ExamsDirectoryPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const { categories, exams } = listCategoriesWithExams();
  const { subjects, topics } = listSubjectsWithTopics();
  const initialData = queryMockTests({
    q: sp.q,
    category: sp.category,
    exam: sp.exam,
    subject: sp.subject,
    topic: sp.topic,
    testType: sp.testType,
    page: Number(sp.page || "1"),
    limit: 18
  });

  return (
    <Suspense fallback={<div className="p-10 text-center text-sm">Loading examination directory...</div>}>
      <ExamDirectoryClient
        categories={categories}
        exams={exams}
        subjects={subjects}
        topics={topics}
        initialData={{
          items: initialData.items,
          total: initialData.total,
          page: initialData.page,
          totalPages: initialData.totalPages
        }}
      />
    </Suspense>
  );
}

import React from "react";
import { getCurrentUser } from "@/lib/auth";
import { listSubjectsWithTopics } from "@/lib/queries";
import { AiStudioClient } from "@/components/AiStudioClient";

export const dynamic = "force-dynamic";

export default async function AiStudioPage() {
  const user = await getCurrentUser();
  const { subjects, topics } = listSubjectsWithTopics();

  return <AiStudioClient subjects={subjects} topics={topics} isSignedIn={Boolean(user)} />;
}

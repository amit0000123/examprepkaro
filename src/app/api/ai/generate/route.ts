import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { computeQuestionHash, getDb } from "@/lib/db";

function generateParametricQuestion(
  subjectSlug: string,
  topicName: string,
  difficulty: "easy" | "medium" | "hard",
  index: number
) {
  const seed = (Date.now() + index * 37) % 100;
  if (subjectSlug === "mathematics") {
    const base = 200 + (seed % 5) * 100;
    const pct = difficulty === "easy" ? 10 : difficulty === "medium" ? 15 : 25;
    const ans = Math.round(base * (1 + pct / 100));
    const opts = [
      { id: "a", text_en: `Rs. ${ans}`, text_hi: `₹${ans}` },
      { id: "b", text_en: `Rs. ${ans + 20}`, text_hi: `₹${ans + 20}` },
      { id: "c", text_en: `Rs. ${ans - 15}`, text_hi: `₹${ans - 15}` },
      { id: "d", text_en: `Rs. ${ans + 40}`, text_hi: `₹${ans + 40}` }
    ];
    return {
      question_type: "mcq_single",
      question_text_en: `[AI Practice #${index + 1} · ${topicName}] A commodity priced at Rs. ${base} sees a ${pct}% rise. What is the revised price?`,
      question_text_hi: `[AI अभ्यास #${index + 1}] ₹${base} की वस्तु के मूल्य में ${pct}% की वृद्धि होती है। नया मूल्य क्या होगा?`,
      options: opts,
      correct_answer: "a",
      explanation_en: `Revised Price = ${base} × (1 + ${pct}/100) = Rs. ${ans}.`,
      explanation_hi: `नया मूल्य = ${base} × (1 + ${pct}/100) = ₹${ans}।`
    };
  }

  if (subjectSlug === "reasoning") {
    const start = 3 + (seed % 7);
    const diff = difficulty === "easy" ? 4 : difficulty === "medium" ? 7 : 11;
    const seq = [start, start + diff, start + 2 * diff, start + 3 * diff];
    const nextVal = start + 4 * diff;
    return {
      question_type: "numerical",
      question_text_en: `[AI Practice #${index + 1} · ${topicName}] Find the next term in the progression: ${seq.join(", ")}, ?`,
      question_text_hi: `[AI अभ्यास #${index + 1}] श्रृंखला में अगला पद ज्ञात करें: ${seq.join(", ")}, ?`,
      options: [],
      correct_answer: nextVal,
      explanation_en: `Constant difference of +${diff} between consecutive terms: ${seq[3]} + ${diff} = ${nextVal}.`,
      explanation_hi: `प्रत्येक पद में +${diff} का अंतर है: ${seq[3]} + ${diff} = ${nextVal}।`
    };
  }

  if (subjectSlug === "computer") {
    const concepts = [
      {
        q: "Which protocol operates at the Transport Layer to guarantee reliable, ordered delivery of packets?",
        a: "TCP",
        others: ["UDP", "ICMP", "ARP"],
        exp: "TCP (Transmission Control Protocol) provides connection-oriented, reliable, ordered byte-stream delivery."
      },
      {
        q: "In MS Excel, which symbol must always begin a formula calculation?",
        a: "= (Equals sign)",
        others: ["# (Hash)", "@ (At)", "$ (Dollar)"],
        exp: "All Excel formulas begin with '=' so the engine evaluates the expression rather than treating it as text."
      },
      {
        q: "Which cybersecurity control correlates multi-stage attacker actions over time rather than matching single static packets?",
        a: "Temporal Behavioral Correlation",
        others: ["Static Port Blocking", "Single-Packet Signature", "Plaintext Logging"],
        exp: "Correlating port scans, service probes, and auth attempts across time detects slow evolving attacks missed by static signatures."
      }
    ];
    const item = concepts[index % concepts.length];
    return {
      question_type: "mcq_single",
      question_text_en: `[AI Practice #${index + 1} · ${topicName}] ${item.q}`,
      question_text_hi: `[AI अभ्यास #${index + 1} · ${topicName}] ${item.q}`,
      options: [
        { id: "a", text_en: item.a },
        { id: "b", text_en: item.others[0] },
        { id: "c", text_en: item.others[1] },
        { id: "d", text_en: item.others[2] }
      ],
      correct_answer: "a",
      explanation_en: item.exp,
      explanation_hi: item.exp
    };
  }

  // Fallback across GK / English / Hindi / Academic / Placement
  return {
    question_type: "mcq_single",
    question_text_en: `[AI Practice #${index + 1} · ${topicName}] Which study strategy maximizes long-term retention for ${topicName} under negative marking?`,
    question_text_hi: `[AI अभ्यास #${index + 1} · ${topicName}] नेगेटिव मार्किंग वाली परीक्षा में ${topicName} की सटीकता बढ़ाने की सर्वोत्तम रणनीति क्या है?`,
    options: [
      { id: "a", text_en: "Timed retrieval practice paired with error-log revision", text_hi: "समयबद्ध अभ्यास और त्रुटि-समीक्षा" },
      { id: "b", text_en: "Guessing every unattempted question randomly", text_hi: "सभी प्रश्नों पर बिना सोचे तुक्का लगाना" },
      { id: "c", text_en: "Skipping accuracy review after mock tests", text_hi: "मॉक टेस्ट के बाद विश्लेषण छोड़ देना" },
      { id: "d", text_en: "Ignoring topic-wise timing breakdown", text_hi: "टॉपिक-वाइज़ समय का ध्यान न रखना" }
    ],
    correct_answer: "a",
    explanation_en: "Combining timed spaced retrieval with systematic error tagging reduces guesswork penalties and raises net score.",
    explanation_hi: "समयबद्ध अभ्यास और त्रुटि विश्लेषण से नकारात्मक अंक कम होते हैं और शुद्ध स्कोर बढ़ता है।"
  };
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please sign in to use AI Studio." }, { status: 401 });
    }

    const body = (await req.json()) as {
      mode?: "generate_test" | "study_plan" | "explain_question" | "assistant";
      examId?: string;
      subjectId?: string;
      topicId?: string;
      difficulty?: "easy" | "medium" | "hard";
      count?: number;
      questionId?: string;
      prompt?: string;
    };

    const db = getDb();
    const mode = body.mode || "generate_test";

    if (mode === "generate_test") {
      const subject = (
        body.subjectId
          ? db.prepare(`SELECT * FROM subjects WHERE id = ? OR slug = ?`).get(body.subjectId, body.subjectId)
          : db.prepare(`SELECT * FROM subjects LIMIT 1`).get()
      ) as { id: string; slug: string; name_en: string; name_hi: string } | undefined;

      if (!subject) {
        return NextResponse.json({ error: "Subject not found." }, { status: 404 });
      }

      const topic = (
        body.topicId
          ? db.prepare(`SELECT * FROM topics WHERE id = ? OR slug = ?`).get(body.topicId, body.topicId)
          : db.prepare(`SELECT * FROM topics WHERE subject_id = ? LIMIT 1`).get(subject.id)
      ) as { id: string; name_en: string; name_hi: string } | undefined;

      const count = Math.min(10, Math.max(3, Number(body.count || 5)));
      const difficulty = body.difficulty === "easy" || body.difficulty === "hard" ? body.difficulty : "medium";
      const testId = `test-ai-${crypto.randomUUID().slice(0, 8)}`;
      const slug = `ai-practice-${subject.slug}-${Date.now()}`;
      const secId = `sec-${testId}`;

      const insertQ = db.prepare(`
        INSERT OR IGNORE INTO questions (
          id, subject_id, topic_id, exam_id, question_type, difficulty,
          question_text_en, question_text_hi, options_json, correct_answer_json,
          explanation_en, explanation_hi, marks, negative_marks,
          source_type, source_reference, language, version, content_hash, review_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 2, 0.5, 'ai_pending', 'AI Adaptive Practice (Queued for Admin Validation)', 'bilingual', 1, ?, 'pending_review')
      `);

      db.exec("BEGIN;");
      try {
        db.prepare(
          `
          INSERT INTO mock_tests (
            id, exam_id, subject_id, topic_id, slug, title_en, title_hi,
            test_type, difficulty, duration_minutes, total_questions, total_marks,
            marks_per_question, negative_marks, is_premium, is_live,
            instructions_en, instructions_hi, status, created_by
          ) VALUES (?, ?, ?, ?, ?, ?, ?, 'ai_generated', ?, ?, ?, ?, 2, 0.5, 0, 0, ?, ?, 'published', ?)
        `
        ).run(
          testId,
          body.examId || null,
          subject.id,
          topic?.id || null,
          slug,
          `AI Adaptive Mock: ${subject.name_en} (${topic?.name_en || "Mixed"})`,
          `AI अभ्यास मॉक: ${subject.name_hi}`,
          difficulty,
          count * 2,
          count,
          count * 2,
          "AI-generated adaptive practice set. Questions are tagged AI Practice (not official PYQs) and queued for editorial review.",
          "AI द्वारा निर्मित अभ्यास सेट। ये प्रश्न अभ्यास हेतु हैं और संपादकीय समीक्षा के लिए कतारबद्ध हैं।",
          user.id
        );

        db.prepare(
          `INSERT INTO test_sections (id, test_id, name_en, name_hi, sort_order) VALUES (?, ?, ?, ?, 1)`
        ).run(secId, testId, subject.name_en, subject.name_hi);

        const insertTQ = db.prepare(
          `INSERT OR IGNORE INTO test_questions (test_id, question_id, section_id, sort_order) VALUES (?, ?, ?, ?)`
        );

        for (let i = 0; i < count; i++) {
          const gen = generateParametricQuestion(subject.slug, topic?.name_en || subject.name_en, difficulty, i);
          const optsJson = JSON.stringify(gen.options);
          const hash = computeQuestionHash(gen.question_text_en, optsJson);
          const qId = `q-ai-${crypto.randomUUID().slice(0, 10)}`;
          insertQ.run(
            qId,
            subject.id,
            topic?.id || "top-percentage",
            body.examId || null,
            gen.question_type,
            difficulty,
            gen.question_text_en,
            gen.question_text_hi,
            optsJson,
            JSON.stringify(gen.correct_answer),
            gen.explanation_en,
            gen.explanation_hi,
            hash
          );
          const inserted = db.prepare(`SELECT id FROM questions WHERE content_hash = ?`).get(hash) as { id: string };
          insertTQ.run(testId, inserted.id, secId, i + 1);
        }
        db.exec("COMMIT;");
      } catch (e) {
        db.exec("ROLLBACK;");
        throw e;
      }

      return NextResponse.json({ testId, slug, count });
    }

    if (mode === "study_plan") {
      const weakRows = db
        .prepare(
          `
          SELECT t.name_en as topic, s.name_en as subject,
                 COUNT(*) as attempts,
                 SUM(aa.is_correct) as correct
          FROM attempt_answers aa
          JOIN attempts a ON a.id = aa.attempt_id
          JOIN questions q ON q.id = aa.question_id
          JOIN topics t ON t.id = q.topic_id
          JOIN subjects s ON s.id = q.subject_id
          WHERE a.user_id = ? AND aa.status IN ('answered', 'answered_marked')
          GROUP BY t.id
        `
        )
        .all(user.id) as Array<{ topic: string; subject: string; attempts: number; correct: number }>;

      const weakTopics = weakRows
        .map((r) => ({
          topic: r.topic,
          subject: r.subject,
          accuracy: Math.round((r.correct / Math.max(1, r.attempts)) * 100)
        }))
        .sort((a, b) => a.accuracy - b.accuracy)
        .slice(0, 4);

      const focusTopics =
        weakTopics.length > 0
          ? weakTopics
          : [
              { topic: "Profit & Loss", subject: "Mathematics", accuracy: 60 },
              { topic: "Vocabulary", subject: "English", accuracy: 65 },
              { topic: "Seating Arrangement", subject: "Reasoning", accuracy: 70 }
            ];

      const plan = [
        { day: "Day 1–2", focus: focusTopics[0]?.topic || "Quantitative Formulas", task: "Complete 2 timed topic drills + review every negative-marked error." },
        { day: "Day 3–4", focus: focusTopics[1]?.topic || "Verbal & Comprehension", task: "Practice 20 bilingual questions and bookmark high-frequency traps." },
        { day: "Day 5", focus: focusTopics[2]?.topic || "Analytical Puzzles", task: "Run 10-minute Speed Booster drill focusing on under-60s elimination." },
        { day: "Day 6–7", focus: "Full-Length Synthesis", task: "Attempt 1 Grand Mock Test and re-check accuracy delta on weak areas." }
      ];

      db.prepare(
        `INSERT INTO ai_study_plans (id, user_id, target_exam, weak_topics_json, plan_json) VALUES (?, ?, ?, ?, ?)`
      ).run(`plan-${crypto.randomUUID().slice(0, 8)}`, user.id, "Custom Target", JSON.stringify(focusTopics), JSON.stringify(plan));

      return NextResponse.json({ weakTopics: focusTopics, plan });
    }

    if (mode === "explain_question" && body.questionId) {
      const q = db
        .prepare(`SELECT question_text_en, explanation_en, difficulty, source_reference FROM questions WHERE id = ?`)
        .get(body.questionId) as
        | { question_text_en: string; explanation_en: string; difficulty: string; source_reference: string }
        | undefined;
      if (!q) return NextResponse.json({ error: "Question not found" }, { status: 404 });
      return NextResponse.json({
        explanation: `${q.explanation_en}\n\nExam Strategy Tip (${q.difficulty.toUpperCase()}): Verify units/negation keywords before locking your answer; skip if > 75 seconds to protect negative-marking accuracy.`
      });
    }

    // AI Study Assistant Q&A
    const prompt = String(body.prompt || "").trim();
    if (!prompt) {
      return NextResponse.json({ error: "Please enter a question for the AI Study Assistant." }, { status: 400 });
    }

    const stats = db
      .prepare(
        `SELECT COUNT(*) as total, COALESCE(AVG(accuracy_pct), 0) as avg_acc FROM attempts WHERE user_id = ? AND status != 'in_progress'`
      )
      .get(user.id) as { total: number; avg_acc: number };

    const lower = prompt.toLowerCase();
    let reply = `Based on your ${stats.total} submitted attempt(s) (avg accuracy ${Number(stats.avg_acc).toFixed(1)}%): `;
    if (lower.includes("negative") || lower.includes("accuracy") || lower.includes("score")) {
      reply +=
        "With 0.25–0.5 negative marking, only attempt a question when you can eliminate at least 2 options. Reviewing your 'Marked for Review' items during the final 4 minutes typically recovers 6–10% score without extra guesswork.";
    } else if (lower.includes("hindi") || lower.includes("समास") || lower.includes("संधि")) {
      reply +=
        "For Hindi Vyakaran (समास, संधि, विलोम), practice 15-question daily topic drills under Subject-Wise -> Hindi, and toggle the EN/हिं switch inside the CBT engine to verify terminology in both scripts.";
    } else if (lower.includes("ssc") || lower.includes("bank") || lower.includes("upsc") || lower.includes("jee")) {
      reply +=
        "Start with 2 Topic-Wise drills on your lowest-accuracy areas, follow up with a Speed Booster test, and attempt one Weekly/Grand Mock every Sunday to benchmark your percentile.";
    } else {
      reply +=
        "Break your session into 3 blocks: (1) 15-min Weak Topic drill, (2) 25-min Full/Sectional Mock with strict Mark-for-Review triage, and (3) 10-min error-log tagging in your Results Analytics page.";
    }

    return NextResponse.json({ reply });
  } catch (err) {
    console.error("AI Studio error:", err);
    return NextResponse.json({ error: "AI operation failed." }, { status: 500 });
  }
}

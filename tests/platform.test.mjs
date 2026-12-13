import test from "node:test";
import assert from "node:assert/strict";

const BASE = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";

function extractCookie(res) {
  const raw = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  return raw.map((c) => c.split(";")[0]).join("; ");
}

test("1. All public pages render with HTTP 200", async () => {
  const routes = [
    "/",
    "/exams",
    "/exams/ssc-cgl",
    "/exams/up-police-si",
    "/exams/jee-main",
    "/subjects",
    "/subjects/hindi",
    "/tests/test-ssc-cgl-full-1",
    "/leaderboard",
    "/pricing",
    "/ai-studio",
    "/auth"
  ];
  for (const r of routes) {
    const res = await fetch(`${BASE}${r}`);
    assert.equal(res.status, 200, `Expected 200 for ${r}, got ${res.status}`);
  }
});

test("2. Search and scalable 1,050+ mock test filters work", async () => {
  const searchRes = await fetch(`${BASE}/api/search?q=SSC`);
  assert.equal(searchRes.status, 200);
  const searchJson = await searchRes.json();
  assert.ok(searchJson.exams.length > 0, "Expected SSC exam matches");

  const catalogRes = await fetch(`${BASE}/api/tests?limit=18`);
  assert.equal(catalogRes.status, 200);
  const catalogJson = await catalogRes.json();
  assert.ok(catalogJson.total >= 1050, `Expected >= 1050 seeded mock tests, got ${catalogJson.total}`);

  const hindiRes = await fetch(`${BASE}/api/tests?subject=hindi`);
  const hindiJson = await hindiRes.json();
  assert.ok(hindiJson.total > 0, "Expected Hindi subject tests");
});

test("3. Registration, Login, CBT Attempt, Auto/Manual Scoring & Negative Marking", async () => {
  const email = `qa_${Date.now()}@exambloom.in`;
  const regRes = await fetch(`${BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "QA Aspirant", email, password: "Password@123" })
  });
  assert.equal(regRes.status, 201);
  const cookie = extractCookie(regRes);
  assert.ok(cookie.includes("exambloom_session="));

  // Verify student cannot access admin API
  const forbiddenAdmin = await fetch(`${BASE}/api/admin`, { headers: { Cookie: cookie } });
  assert.equal(forbiddenAdmin.status, 403);

  // Start SSC CGL flagship test
  const startRes = await fetch(`${BASE}/api/attempts`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({ testId: "test-ssc-cgl-full-1" })
  });
  assert.equal(startRes.status, 201);
  const { attemptId } = await startRes.json();
  assert.ok(attemptId);

  // Fetch sanitized attempt (ensure correct_answer_json is NOT leaked)
  const getAttRes = await fetch(`${BASE}/api/attempts/${attemptId}`, { headers: { Cookie: cookie } });
  assert.equal(getAttRes.status, 200);
  const attData = await getAttRes.json();
  assert.equal(attData.questions.length, 10);
  assert.equal(attData.questions[0].correct_answer_json, undefined, "Answer key must not leak during exam");

  // Verify student dashboard & attempt UI render cleanly with HTTP 200
  const dashRes = await fetch(`${BASE}/dashboard`, { headers: { Cookie: cookie } });
  assert.equal(dashRes.status, 200, "Dashboard should render HTTP 200");

  const attemptPageRes = await fetch(`${BASE}/tests/test-ssc-cgl-full-1/attempt?attemptId=${attemptId}`, {
    headers: { Cookie: cookie }
  });
  assert.equal(attemptPageRes.status, 200, "CBT Attempt page should render HTTP 200");

  // Save 1 right answer (q-reas-1 = 'a' => +2) and 1 wrong answer (q-reas-2 = 999 => -0.5)
  await fetch(`${BASE}/api/attempts/${attemptId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({ questionId: "q-reas-1", selectedAnswer: "a", status: "answered", timeSpentDelta: 25 })
  });
  await fetch(`${BASE}/api/attempts/${attemptId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({ questionId: "q-reas-2", selectedAnswer: 999, status: "answered", timeSpentDelta: 30 })
  });

  // Submit and check exact negative marking calculation: +2 - 0.5 = 1.5
  const subRes = await fetch(`${BASE}/api/attempts/${attemptId}/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({ autoSubmit: false, timeTakenSeconds: 55 })
  });
  assert.equal(subRes.status, 200);
  const subJson = await subRes.json();
  assert.equal(subJson.correctCount, 1);
  assert.equal(subJson.incorrectCount, 1);
  assert.equal(subJson.unattemptedCount, 8);
  assert.equal(subJson.totalScore, 1.5);

  // Results page renders HTTP 200
  const resultPage = await fetch(`${BASE}/results/${attemptId}`, { headers: { Cookie: cookie } });
  assert.equal(resultPage.status, 200);

  // Test-mode Subscription Checkout with coupon BLOOM20
  const payRes = await fetch(`${BASE}/api/subscriptions/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({ planId: "plan-prem-q", couponCode: "BLOOM20" })
  });
  assert.equal(payRes.status, 200);
  const payJson = await payRes.json();
  assert.equal(payJson.tier, "premium");
  assert.equal(payJson.amountPaid, Math.round(699 * 0.8));
});

test("4. AI Studio & Admin Role-Based Operations", async () => {
  const loginRes = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@exambloom.in", password: "Admin@123" })
  });
  assert.equal(loginRes.status, 200);
  const adminCookie = extractCookie(loginRes);

  // Admin UI & overview accessible
  const adminPageRes = await fetch(`${BASE}/admin`, { headers: { Cookie: adminCookie } });
  assert.equal(adminPageRes.status, 200, "Admin Studio page should render HTTP 200");

  const ovRes = await fetch(`${BASE}/api/admin`, { headers: { Cookie: adminCookie } });
  assert.equal(ovRes.status, 200);
  const ovJson = await ovRes.json();
  assert.ok(ovJson.stats.tests >= 1050);

  // AI Studio generate test + study plan
  const aiGenRes = await fetch(`${BASE}/api/ai/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({ mode: "generate_test", subjectId: "sub-math", difficulty: "medium", count: 3 })
  });
  assert.equal(aiGenRes.status, 200);
  const aiGenJson = await aiGenRes.json();
  assert.ok(aiGenJson.testId);

  // Bulk CSV Import + duplicate check
  const uniqueQ = `QA Integration Test Question ${Date.now()}?|Opt1|Opt2|Opt3|Opt4|a|Verified exp|sub-gk|top-polity|easy`;
  const csvRes1 = await fetch(`${BASE}/api/admin/questions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({ mode: "bulk_csv", csvText: uniqueQ })
  });
  const csv1 = await csvRes1.json();
  assert.equal(csv1.inserted, 1);

  const csvRes2 = await fetch(`${BASE}/api/admin/questions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({ mode: "bulk_csv", csvText: uniqueQ })
  });
  const csv2 = await csvRes2.json();
  assert.equal(csv2.duplicates, 1, "Duplicate question hash must be rejected");
});

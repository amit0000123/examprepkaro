export type UserRole = "student" | "teacher" | "editor" | "admin";
export type Language = "en" | "hi";

export type QuestionType =
  | "mcq_single"
  | "mcq_multi"
  | "numerical"
  | "true_false"
  | "match"
  | "passage"
  | "image";

export type Difficulty = "easy" | "medium" | "hard" | "adaptive";

export type TestType =
  | "full_length"
  | "topic_wise"
  | "chapter_wise"
  | "daily_quiz"
  | "pyq_practice"
  | "live"
  | "weekly"
  | "grand_mock"
  | "speed_test"
  | "ai_generated"
  | "current_affairs";

export type AnswerStatus =
  | "not_visited"
  | "not_answered"
  | "answered"
  | "marked_review"
  | "answered_marked";

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  languagePref: Language;
  points: number;
  streakDays: number;
  subscriptionPlan: string;
  subscriptionExpiresAt: string | null;
}

export interface CategoryRecord {
  id: string;
  slug: string;
  group_name: string;
  name_en: string;
  name_hi: string;
  description: string;
  icon: string;
  sort_order: number;
  exam_count?: number;
  test_count?: number;
}

export interface ExaminationRecord {
  id: string;
  category_id: string;
  slug: string;
  name_en: string;
  name_hi: string;
  code: string;
  conducting_body: string;
  description: string;
  is_featured: number;
  category_name_en?: string;
  category_slug?: string;
  test_count?: number;
}

export interface SubjectRecord {
  id: string;
  slug: string;
  name_en: string;
  name_hi: string;
  description: string;
  icon: string;
  topic_count?: number;
  test_count?: number;
}

export interface TopicRecord {
  id: string;
  subject_id: string;
  slug: string;
  name_en: string;
  name_hi: string;
}

export interface MockTestRecord {
  id: string;
  exam_id: string | null;
  subject_id: string | null;
  topic_id: string | null;
  slug: string;
  title_en: string;
  title_hi: string;
  test_type: TestType;
  difficulty: Difficulty;
  duration_minutes: number;
  total_questions: number;
  total_marks: number;
  marks_per_question: number;
  negative_marks: number;
  is_premium: number;
  is_live: number;
  scheduled_start: string | null;
  scheduled_end: string | null;
  randomize_questions: number;
  randomize_options: number;
  instructions_en: string;
  instructions_hi: string;
  status: string;
  exam_name_en?: string | null;
  exam_slug?: string | null;
  subject_name_en?: string | null;
  topic_name_en?: string | null;
}

export interface QuestionOption {
  id: string;
  text_en: string;
  text_hi?: string;
  match_right?: string;
}

export interface QuestionRecord {
  id: string;
  subject_id: string;
  topic_id: string;
  exam_id: string | null;
  question_type: QuestionType;
  difficulty: "easy" | "medium" | "hard";
  question_text_en: string;
  question_text_hi: string;
  passage_text: string | null;
  image_url: string | null;
  options_json: string;
  correct_answer_json: string;
  explanation_en: string;
  explanation_hi: string;
  marks: number;
  negative_marks: number;
  source_type: "original" | "pyq_verified" | "ai_reviewed" | "ai_pending";
  source_reference: string;
  language: string;
  version: number;
  content_hash: string;
  review_status: "approved" | "pending_review" | "rejected";
}

import type { QuestionOption, QuestionType } from "./types";

export interface SeedQuestion {
  id: string;
  subject_id: string;
  topic_id: string;
  exam_id: string | null;
  question_type: QuestionType;
  difficulty: "easy" | "medium" | "hard";
  question_text_en: string;
  question_text_hi: string;
  passage_text?: string | null;
  image_url?: string | null;
  options: QuestionOption[];
  correct_answer: unknown;
  explanation_en: string;
  explanation_hi: string;
  marks: number;
  negative_marks: number;
}

export const SEED_QUESTIONS: SeedQuestion[] = [
  // REASONING
  {
    id: "q-reas-1",
    subject_id: "sub-reasoning",
    topic_id: "top-coding-decoding",
    exam_id: "ex-ssc-cgl",
    question_type: "mcq_single",
    difficulty: "easy",
    question_text_en: "In a certain code language, BLOOM is written as CMPPN. How is EXAMS written in that code?",
    question_text_hi: "एक निश्चित कूट भाषा में BLOOM को CMPPN लिखा जाता है। उसी कूट भाषा में EXAMS को कैसे लिखा जाएगा?",
    options: [
      { id: "a", text_en: "FYBNT", text_hi: "FYBNT" },
      { id: "b", text_en: "FYCNT", text_hi: "FYCNT" },
      { id: "c", text_en: "FZBNT", text_hi: "FZBNT" },
      { id: "d", text_en: "EYBNT", text_hi: "EYBNT" }
    ],
    correct_answer: "a",
    explanation_en: "Each letter shifts forward by +1 in alphabetical position: B->C, L->M, O->P, O->P, M->N. Applying +1 to EXAMS gives F-Y-B-N-T.",
    explanation_hi: "प्रत्येक अक्षर वर्णमाला में +1 आगे बढ़ता है: E->F, X->Y, A->B, M->N, S->T (FYBNT)।",
    marks: 2,
    negative_marks: 0.5
  },
  {
    id: "q-reas-2",
    subject_id: "sub-reasoning",
    topic_id: "top-number-series",
    exam_id: "ex-ssc-cgl",
    question_type: "numerical",
    difficulty: "medium",
    question_text_en: "Find the missing number in the series: 7, 14, 28, 56, 112, ?",
    question_text_hi: "दी गई श्रृंखला में लुप्त संख्या ज्ञात कीजिए: 7, 14, 28, 56, 112, ?",
    options: [],
    correct_answer: 224,
    explanation_en: "Each term is multiplied by 2: 112 × 2 = 224.",
    explanation_hi: "प्रत्येक पद को 2 से गुणा किया गया है: 112 × 2 = 224।",
    marks: 2,
    negative_marks: 0.5
  },
  {
    id: "q-reas-3",
    subject_id: "sub-reasoning",
    topic_id: "top-analogy",
    exam_id: "ex-ssc-chsl",
    question_type: "mcq_single",
    difficulty: "easy",
    question_text_en: "Thermometer : Temperature :: Barometer : ?",
    question_text_hi: "थर्मामीटर : तापमान :: बैरोमीटर : ?",
    options: [
      { id: "a", text_en: "Humidity", text_hi: "आर्द्रता" },
      { id: "b", text_en: "Atmospheric Pressure", text_hi: "वायुमंडलीय दाब" },
      { id: "c", text_en: "Wind Speed", text_hi: "पवन वेग" },
      { id: "d", text_en: "Altitude", text_hi: "ऊँचाई" }
    ],
    correct_answer: "b",
    explanation_en: "A thermometer measures temperature; a barometer measures atmospheric pressure.",
    explanation_hi: "थर्मामीटर तापमान मापता है, उसी प्रकार बैरोमीटर वायुमंडलीय दाब मापता है।",
    marks: 2,
    negative_marks: 0.5
  },
  {
    id: "q-reas-4",
    subject_id: "sub-reasoning",
    topic_id: "top-blood-relation",
    exam_id: "ex-ibps-po",
    question_type: "mcq_single",
    difficulty: "medium",
    question_text_en: "Pointing to a photograph, Aarav said, 'He is the only son of my grandfather's only daughter.' How is the person in the photograph related to Aarav?",
    question_text_hi: "एक तस्वीर की ओर इशारा करते हुए आरव ने कहा, 'वह मेरे दादाजी की इकलौती बेटी का इकलौता बेटा है।' तस्वीर में दिख रहा व्यक्ति आरव से किस प्रकार संबंधित है?",
    options: [
      { id: "a", text_en: "Brother or Self", text_hi: "भाई या स्वयं" },
      { id: "b", text_en: "Cousin", text_hi: "ममेरा/फुफेरा भाई" },
      { id: "c", text_en: "Uncle", text_hi: "मामा/चाचा" },
      { id: "d", text_en: "Nephew", text_hi: "भतीजा/भांजा" }
    ],
    correct_answer: "b",
    explanation_en: "Aarav's grandfather's only daughter is Aarav's aunt (father's sister, since 'grandfather' in paternal context; her only son is Aarav's cousin).",
    explanation_hi: "दादाजी की इकलौती बेटी आरव की बुआ होंगी और उनका इकलौता बेटा आरव का फुफेरा भाई (Cousin) होगा।",
    marks: 2,
    negative_marks: 0.5
  },
  {
    id: "q-reas-5",
    subject_id: "sub-reasoning",
    topic_id: "top-direction-test",
    exam_id: "ex-rrb-ntpc",
    question_type: "mcq_single",
    difficulty: "easy",
    question_text_en: "Riya walks 12 m North, turns right and walks 5 m. What is the shortest distance between her starting point and ending point?",
    question_text_hi: "रिया 12 मीटर उत्तर की ओर चलती है, फिर दाएँ मुड़कर 5 मीटर चलती है। उसके प्रारंभिक और अंतिम बिंदु के बीच न्यूनतम दूरी क्या है?",
    options: [
      { id: "a", text_en: "17 m", text_hi: "17 मीटर" },
      { id: "b", text_en: "13 m", text_hi: "13 मीटर" },
      { id: "c", text_en: "15 m", text_hi: "15 मीटर" },
      { id: "d", text_en: "11 m", text_hi: "11 मीटर" }
    ],
    correct_answer: "b",
    explanation_en: "By Pythagoras theorem: sqrt(12^2 + 5^2) = sqrt(144 + 25) = sqrt(169) = 13 m.",
    explanation_hi: "पाइथागोरस प्रमेय से: √(12² + 5²) = √(144 + 25) = √169 = 13 मीटर।",
    marks: 2,
    negative_marks: 0.5
  },
  {
    id: "q-reas-6",
    subject_id: "sub-reasoning",
    topic_id: "top-seating-arrangement",
    exam_id: "ex-ibps-po",
    question_type: "passage",
    difficulty: "hard",
    passage_text: "Six friends P, Q, R, S, T, and U sit around a circular table facing the center. P sits second to the right of Q. T sits to the immediate left of Q. S sits opposite to Q. R sits between T and S.",
    question_text_en: "Who sits opposite to T?",
    question_text_hi: "T के ठीक सामने कौन बैठा है?",
    options: [
      { id: "a", text_en: "P", text_hi: "P" },
      { id: "b", text_en: "S", text_hi: "S" },
      { id: "c", text_en: "U", text_hi: "U" },
      { id: "d", text_en: "R", text_hi: "R" }
    ],
    correct_answer: "a",
    explanation_en: "Clockwise order facing the center: Q (1), T (2), R (3), S (4), P (5), U (6). Opposite to T at seat 2 is P at seat 5.",
    explanation_hi: "केंद्र की ओर मुख करके दक्षिणावर्त क्रम: Q, T, R, S, P, U। T के ठीक सामने P बैठा है।",
    marks: 2,
    negative_marks: 0.5
  },
  // MATHEMATICS
  {
    id: "q-math-1",
    subject_id: "sub-math",
    topic_id: "top-percentage",
    exam_id: "ex-ssc-cgl",
    question_type: "mcq_single",
    difficulty: "easy",
    question_text_en: "If the price of sugar increases by 25%, by what percentage should a household reduce its consumption so that expenditure remains unchanged?",
    question_text_hi: "यदि चीनी की कीमत में 25% की वृद्धि होती है, तो किसी परिवार को अपनी खपत में कितने प्रतिशत की कमी करनी चाहिए ताकि व्यय अपरिवर्तित रहे?",
    options: [
      { id: "a", text_en: "25%", text_hi: "25%" },
      { id: "b", text_en: "20%", text_hi: "20%" },
      { id: "c", text_en: "16.67%", text_hi: "16.67%" },
      { id: "d", text_en: "15%", text_hi: "15%" }
    ],
    correct_answer: "b",
    explanation_en: "Reduction % = (25 / (100 + 25)) × 100 = (25 / 125) × 100 = 20%.",
    explanation_hi: "खपत में कमी % = (25 / 125) × 100 = 20%।",
    marks: 2,
    negative_marks: 0.5
  },
  {
    id: "q-math-2",
    subject_id: "sub-math",
    topic_id: "top-profit-loss",
    exam_id: "ex-ssc-cgl",
    question_type: "mcq_single",
    difficulty: "medium",
    question_text_en: "An article is sold for Rs. 960 at a profit of 20%. What was its cost price?",
    question_text_hi: "एक वस्तु को 20% के लाभ पर ₹960 में बेचा जाता है। उसका क्रय मूल्य क्या था?",
    options: [
      { id: "a", text_en: "Rs. 760", text_hi: "₹760" },
      { id: "b", text_en: "Rs. 800", text_hi: "₹800" },
      { id: "c", text_en: "Rs. 820", text_hi: "₹820" },
      { id: "d", text_en: "Rs. 780", text_hi: "₹780" }
    ],
    correct_answer: "b",
    explanation_en: "CP = SP / 1.20 = 960 / 1.20 = Rs. 800.",
    explanation_hi: "क्रय मूल्य = 960 / 1.20 = ₹800।",
    marks: 2,
    negative_marks: 0.5
  },
  {
    id: "q-math-3",
    subject_id: "sub-math",
    topic_id: "top-time-work",
    exam_id: "ex-rrb-ntpc",
    question_type: "numerical",
    difficulty: "medium",
    question_text_en: "A can complete a job in 12 days and B can complete the same job in 24 days. In how many days can A and B together finish the job?",
    question_text_hi: "A एक कार्य को 12 दिनों में और B उसी कार्य को 24 दिनों में पूरा कर सकता है। दोनों मिलकर कार्य को कितने दिनों में पूरा करेंगे?",
    options: [],
    correct_answer: 8,
    explanation_en: "Combined rate = 1/12 + 1/24 = 3/24 = 1/8 job/day, so they take 8 days.",
    explanation_hi: "संयुक्त कार्य दर = 1/12 + 1/24 = 3/24 = 1/8, अतः कुल 8 दिन लगेंगे।",
    marks: 2,
    negative_marks: 0.5
  },
  {
    id: "q-math-4",
    subject_id: "sub-math",
    topic_id: "top-tsd",
    exam_id: "ex-ssc-gd",
    question_type: "mcq_single",
    difficulty: "easy",
    question_text_en: "A train 180 m long is running at 54 km/h. How long will it take to cross an electric pole?",
    question_text_hi: "180 मीटर लंबी एक ट्रेन 54 किमी/घंटा की गति से चल रही है। एक बिजली के खंभे को पार करने में उसे कितना समय लगेगा?",
    options: [
      { id: "a", text_en: "10 seconds", text_hi: "10 सेकंड" },
      { id: "b", text_en: "12 seconds", text_hi: "12 सेकंड" },
      { id: "c", text_en: "15 seconds", text_hi: "15 सेकंड" },
      { id: "d", text_en: "18 seconds", text_hi: "18 सेकंड" }
    ],
    correct_answer: "b",
    explanation_en: "Speed = 54 × (5/18) = 15 m/s. Time = 180 / 15 = 12 seconds.",
    explanation_hi: "चाल = 54 × (5/18) = 15 मी/से। समय = 180 / 15 = 12 सेकंड।",
    marks: 2,
    negative_marks: 0.5
  },
  {
    id: "q-math-5",
    subject_id: "sub-math",
    topic_id: "top-ci",
    exam_id: "ex-ibps-po",
    question_type: "mcq_single",
    difficulty: "medium",
    question_text_en: "Find the compound interest on Rs. 10,000 for 2 years at 10% per annum compounded annually.",
    question_text_hi: "₹10,000 पर 10% वार्षिक दर से 2 वर्षों का चक्रवृद्धि ब्याज ज्ञात कीजिए।",
    options: [
      { id: "a", text_en: "Rs. 2,000", text_hi: "₹2,000" },
      { id: "b", text_en: "Rs. 2,100", text_hi: "₹2,100" },
      { id: "c", text_en: "Rs. 2,200", text_hi: "₹2,200" },
      { id: "d", text_en: "Rs. 1,900", text_hi: "₹1,900" }
    ],
    correct_answer: "b",
    explanation_en: "Amount = 10000 × (1.1)^2 = 12100. CI = 12100 - 10000 = Rs. 2,100.",
    explanation_hi: "मिश्रधन = 10000 × (1.1)² = 12100। चक्रवृद्धि ब्याज = 12100 - 10000 = ₹2,100।",
    marks: 2,
    negative_marks: 0.5
  },
  {
    id: "q-math-6",
    subject_id: "sub-math",
    topic_id: "top-ratio",
    exam_id: "ex-ssc-cgl",
    question_type: "image",
    difficulty: "easy",
    image_url: "/images/diagrams/triangle-abc.svg",
    question_text_en: "In the given right triangle ABC (Angle B = 90°), AB = 9 cm and BC = 12 cm. Find the length of hypotenuse AC (in cm).",
    question_text_hi: "दिए गए समकोण त्रिभुज ABC (कोण B = 90°) में, AB = 9 सेमी और BC = 12 सेमी है। कर्ण AC की लंबाई (सेमी में) ज्ञात कीजिए।",
    options: [
      { id: "a", text_en: "14 cm", text_hi: "14 सेमी" },
      { id: "b", text_en: "15 cm", text_hi: "15 सेमी" },
      { id: "c", text_en: "16 cm", text_hi: "16 सेमी" },
      { id: "d", text_en: "21 cm", text_hi: "21 सेमी" }
    ],
    correct_answer: "b",
    explanation_en: "AC = sqrt(9^2 + 12^2) = sqrt(81 + 144) = sqrt(225) = 15 cm (3-4-5 triplet scaled by 3).",
    explanation_hi: "AC = √(9² + 12²) = √(81 + 144) = √225 = 15 सेमी।",
    marks: 2,
    negative_marks: 0.5
  },
  {
    id: "q-math-7",
    subject_id: "sub-math",
    topic_id: "top-average",
    exam_id: "ex-ibps-po",
    question_type: "image",
    difficulty: "medium",
    image_url: "/images/diagrams/bar-chart.svg",
    question_text_en: "Based on the production bar chart (Jan: 35, Feb: 45, Mar: 55, Apr: 40 thousand units), what is the average monthly production (in thousands)?",
    question_text_hi: "दिए गए उत्पादन बार चार्ट के आधार पर, चारों महीनों का औसत मासिक उत्पादन (हजारों में) क्या है?",
    options: [
      { id: "a", text_en: "42.5", text_hi: "42.5" },
      { id: "b", text_en: "43.75", text_hi: "43.75" },
      { id: "c", text_en: "44.5", text_hi: "44.5" },
      { id: "d", text_en: "45.0", text_hi: "45.0" }
    ],
    correct_answer: "b",
    explanation_en: "Total = 35 + 45 + 55 + 40 = 175 thousand. Average = 175 / 4 = 43.75 thousand.",
    explanation_hi: "कुल उत्पादन = 35 + 45 + 55 + 40 = 175। औसत = 175 / 4 = 43.75 हजार।",
    marks: 2,
    negative_marks: 0.5
  },
  // ENGLISH
  {
    id: "q-eng-1",
    subject_id: "sub-english",
    topic_id: "top-error-detection",
    exam_id: "ex-ssc-cgl",
    question_type: "mcq_single",
    difficulty: "medium",
    question_text_en: "Identify the segment containing a grammatical error: 'Neither the coach nor the players (A) / was informed about (B) / the revised schedule (C) / yesterday morning. (D)'",
    question_text_hi: "व्याकरणिक त्रुटि वाले भाग की पहचान करें: 'Neither the coach nor the players (A) / was informed about (B) / the revised schedule (C) / yesterday morning. (D)'",
    options: [
      { id: "a", text_en: "Segment (A)", text_hi: "भाग (A)" },
      { id: "b", text_en: "Segment (B) — 'was' should be 'were'", text_hi: "भाग (B) — 'was' के स्थान पर 'were'" },
      { id: "c", text_en: "Segment (C)", text_hi: "भाग (C)" },
      { id: "d", text_en: "No error", text_hi: "कोई त्रुटि नहीं" }
    ],
    correct_answer: "b",
    explanation_en: "With 'neither...nor', the verb agrees with the nearer subject ('the players', plural), so 'were informed' is required.",
    explanation_hi: "'Neither...nor' में क्रिया निकटतम कर्ता ('the players' बहुवचन) के अनुसार 'were' होगी।",
    marks: 2,
    negative_marks: 0.5
  },
  {
    id: "q-eng-2",
    subject_id: "sub-english",
    topic_id: "top-vocabulary",
    exam_id: "ex-ielts",
    question_type: "mcq_single",
    difficulty: "easy",
    question_text_en: "Choose the word closest in meaning to 'EPHEMERAL':",
    question_text_hi: "'EPHEMERAL' का सबसे निकटतम समानार्थी शब्द चुनें:",
    options: [
      { id: "a", text_en: "Eternal", text_hi: "शाश्वत" },
      { id: "b", text_en: "Transitory", text_hi: "क्षणिक" },
      { id: "c", text_en: "Rigid", text_hi: "कठोर" },
      { id: "d", text_en: "Abundant", text_hi: "प्रचुर" }
    ],
    correct_answer: "b",
    explanation_en: "Ephemeral means lasting for a very short time — synonymous with transitory.",
    explanation_hi: "Ephemeral का अर्थ अल्पकालिक या क्षणिक (Transitory) होता है।",
    marks: 2,
    negative_marks: 0.5
  },
  {
    id: "q-eng-3",
    subject_id: "sub-english",
    topic_id: "top-rc",
    exam_id: "ex-cat",
    question_type: "passage",
    difficulty: "medium",
    passage_text: "Effective preparation for competitive examinations relies less on memorizing isolated facts and more on spaced retrieval and timed analysis. When learners review errors systematically—tagging whether a mistake came from conceptual gaps, time pressure, or misreading—their accuracy compounds significantly over consecutive mock cycles.",
    question_text_en: "According to the passage, what drives compounding accuracy across consecutive mock tests?",
    question_text_hi: "गद्यांश के अनुसार, लगातार मॉक टेस्ट में सटीकता बढ़ने का मुख्य कारण क्या है?",
    options: [
      { id: "a", text_en: "Memorizing isolated facts daily", text_hi: "प्रतिदिन अलग-अलग तथ्य याद करना" },
      { id: "b", text_en: "Systematic error review and spaced retrieval", text_hi: "त्रुटियों की व्यवस्थित समीक्षा और अंतराल पर अभ्यास" },
      { id: "c", text_en: "Skipping timed practice altogether", text_hi: "समयबद्ध अभ्यास छोड़ देना" },
      { id: "d", text_en: "Attempting only easy questions", text_hi: "केवल सरल प्रश्न हल करना" }
    ],
    correct_answer: "b",
    explanation_en: "The passage explicitly attributes compounding accuracy to spaced retrieval and systematic categorization/review of errors.",
    explanation_hi: "गद्यांश में स्पष्ट है कि त्रुटियों के वर्गीकरण और अंतराल पुनरावृत्ति से सटीकता बढ़ती है।",
    marks: 3,
    negative_marks: 1
  },
  // HINDI (Devanagari)
  {
    id: "q-hin-1",
    subject_id: "sub-hindi",
    topic_id: "top-samas",
    exam_id: "ex-up-police-si",
    question_type: "mcq_single",
    difficulty: "easy",
    question_text_en: "'नीलकमल' शब्द में कौन-सा समास है?",
    question_text_hi: "'नीलकमल' शब्द में कौन-सा समास है?",
    options: [
      { id: "a", text_en: "द्वंद्व समास", text_hi: "द्वंद्व समास" },
      { id: "b", text_en: "कर्मधारय समास", text_hi: "कर्मधारय समास" },
      { id: "c", text_en: "अव्ययीभाव समास", text_hi: "अव्ययीभाव समास" },
      { id: "d", text_en: "द्विगु समास", text_hi: "द्विगु समास" }
    ],
    correct_answer: "b",
    explanation_en: "'नीलकमल' (नीला है जो कमल) में विशेषण-विशेष्य संबंध होने के कारण कर्मधारय समास है।",
    explanation_hi: "'नीलकमल' (नीला है जो कमल) में विशेषण-विशेष्य संबंध होने के कारण कर्मधारय समास है।",
    marks: 2,
    negative_marks: 0.5
  },
  {
    id: "q-hin-2",
    subject_id: "sub-hindi",
    topic_id: "top-sandhi",
    exam_id: "ex-up-police-si",
    question_type: "mcq_single",
    difficulty: "medium",
    question_text_en: "'महोत्सव' शब्द का सही संधि-विच्छेद क्या है?",
    question_text_hi: "'महोत्सव' शब्द का सही संधि-विच्छेद क्या है?",
    options: [
      { id: "a", text_en: "महा + उत्सव", text_hi: "महा + उत्सव" },
      { id: "b", text_en: "महो + उत्सव", text_hi: "महो + उत्सव" },
      { id: "c", text_en: "मह + उत्सव", text_hi: "मह + उत्सव" },
      { id: "d", text_en: "महा + त्सव", text_hi: "महा + त्सव" }
    ],
    correct_answer: "a",
    explanation_en: "महा + उत्सव = महोत्सव (आ + उ = ओ, गुण स्वर संधि)।",
    explanation_hi: "महा + उत्सव = महोत्सव (आ + उ = ओ, गुण स्वर संधि)।",
    marks: 2,
    negative_marks: 0.5
  },
  {
    id: "q-hin-3",
    subject_id: "sub-hindi",
    topic_id: "top-vilom",
    exam_id: "ex-ssc-gd",
    question_type: "mcq_single",
    difficulty: "easy",
    question_text_en: "'जंगम' शब्द का विलोम क्या होगा?",
    question_text_hi: "'जंगम' शब्द का विलोम क्या होगा?",
    options: [
      { id: "a", text_en: "स्थावर", text_hi: "स्थावर" },
      { id: "b", text_en: "चंचल", text_hi: "चंचल" },
      { id: "c", text_en: "सचेत", text_hi: "सचेत" },
      { id: "d", text_en: "अगम", text_hi: "अगम" }
    ],
    correct_answer: "a",
    explanation_en: "'जंगम' (जो चल सके) का सटीक विलोम 'स्थावर' (जो स्थिर रहे) है।",
    explanation_hi: "'जंगम' (जो चल सके) का सटीक विलोम 'स्थावर' (जो स्थिर रहे) है।",
    marks: 2,
    negative_marks: 0.5
  },
  // GENERAL KNOWLEDGE / GS
  {
    id: "q-gk-1",
    subject_id: "sub-gk",
    topic_id: "top-polity",
    exam_id: "ex-upsc-prelims",
    question_type: "mcq_multi",
    difficulty: "medium",
    question_text_en: "Which of the following are Fundamental Rights guaranteed under Part III of the Constitution of India? (Select all that apply)",
    question_text_hi: "निम्नलिखित में से कौन-से भारतीय संविधान के भाग III के अंतर्गत मौलिक अधिकार हैं? (सभी सही विकल्प चुनें)",
    options: [
      { id: "a", text_en: "Right to Equality (Articles 14–18)", text_hi: "समानता का अधिकार (अनुच्छेद 14–18)" },
      { id: "b", text_en: "Right to Constitutional Remedies (Article 32)", text_hi: "संवैधानिक उपचारों का अधिकार (अनुच्छेद 32)" },
      { id: "c", text_en: "Right to Property as a Fundamental Right", text_hi: "मौलिक अधिकार के रूप में संपत्ति का अधिकार" },
      { id: "d", text_en: "Right against Exploitation (Articles 23–24)", text_hi: "शोषण के विरुद्ध अधिकार (अनुच्छेद 23–24)" }
    ],
    correct_answer: ["a", "b", "d"],
    explanation_en: "Right to Property was moved from Part III to Article 300A (a legal right) by the 44th Constitutional Amendment Act, 1978.",
    explanation_hi: "44वें संविधान संशोधन (1978) द्वारा संपत्ति के अधिकार को मौलिक अधिकार से हटाकर अनुच्छेद 300A में विधिक अधिकार बनाया गया।",
    marks: 2,
    negative_marks: 0
  },
  {
    id: "q-gk-2",
    subject_id: "sub-gk",
    topic_id: "top-history",
    exam_id: "ex-upsc-prelims",
    question_type: "match",
    difficulty: "medium",
    question_text_en: "Match the following historical sites/events with their correct associations:",
    question_text_hi: "निम्नलिखित ऐतिहासिक स्थलों/घटनाओं को उनके सही संबंधों से सुमेलित कीजिए:",
    options: [
      { id: "1", text_en: "Lothal", text_hi: "लोथल", match_right: "Dockyard (Indus Valley)" },
      { id: "2", text_en: "Dandi March (1930)", text_hi: "दांडी मार्च (1930)", match_right: "Civil Disobedience" },
      { id: "3", text_en: "Sarnath", text_hi: "सारनाथ", match_right: "First Sermon of Buddha" },
      { id: "4", text_en: "Champaran (1917)", text_hi: "चंपारण (1917)", match_right: "Indigo Satyagraha" }
    ],
    correct_answer: {
      "1": "Dockyard (Indus Valley)",
      "2": "Civil Disobedience",
      "3": "First Sermon of Buddha",
      "4": "Indigo Satyagraha"
    },
    explanation_en: "Lothal had an ancient dockyard; Dandi March launched Civil Disobedience; Buddha delivered his first sermon at Sarnath; Champaran was Gandhi's 1917 Indigo Satyagraha.",
    explanation_hi: "लोथल (गोदीबाड़ा), दांडी मार्च (सविनय अवज्ञा), सारनाथ (प्रथम उपदेश), चंपारण (नील सत्याग्रह)।",
    marks: 4,
    negative_marks: 1
  },
  {
    id: "q-gk-3",
    subject_id: "sub-gk",
    topic_id: "top-geography",
    exam_id: "ex-cds",
    question_type: "true_false",
    difficulty: "easy",
    question_text_en: "True or False: The Tropic of Cancer passes through 8 Indian states including Gujarat, Rajasthan, Madhya Pradesh, and Mizoram.",
    question_text_hi: "सत्य या असत्य: कर्क रेखा भारत के 8 राज्यों से होकर गुजरती है, जिनमें गुजरात, राजस्थान, मध्य प्रदेश और मिज़ोरम शामिल हैं।",
    options: [
      { id: "true", text_en: "True", text_hi: "सत्य (True)" },
      { id: "false", text_en: "False", text_hi: "असत्य (False)" }
    ],
    correct_answer: "true",
    explanation_en: "True — Tropic of Cancer passes through Gujarat, Rajasthan, MP, Chhattisgarh, Jharkhand, West Bengal, Tripura, and Mizoram.",
    explanation_hi: "सत्य — कर्क रेखा गुजरात, राजस्थान, म.प्र., छत्तीसगढ़, झारखंड, प. बंगाल, त्रिपुरा और मिज़ोरम से गुजरती है।",
    marks: 1,
    negative_marks: 0.25
  },
  {
    id: "q-gk-4",
    subject_id: "sub-gk",
    topic_id: "top-current-affairs",
    exam_id: "ex-ibps-po",
    question_type: "mcq_single",
    difficulty: "easy",
    question_text_en: "In Indian monetary policy, which institution chairs the Monetary Policy Committee (MPC) responsible for setting the policy repo rate?",
    question_text_hi: "भारतीय मौद्रिक नीति में रेपो दर तय करने वाली मौद्रिक नीति समिति (MPC) की अध्यक्षता कौन करता है?",
    options: [
      { id: "a", text_en: "Union Finance Secretary", text_hi: "केंद्रीय वित्त सचिव" },
      { id: "b", text_en: "Governor of the Reserve Bank of India", text_hi: "भारतीय रिजर्व बैंक के गवर्नर" },
      { id: "c", text_en: "SEBI Chairperson", text_hi: "सेबी अध्यक्ष" },
      { id: "d", text_en: "NITI Aayog CEO", text_hi: "नीति आयोग सीईओ" }
    ],
    correct_answer: "b",
    explanation_en: "The RBI Governor is the ex-officio Chairperson of the 6-member Monetary Policy Committee.",
    explanation_hi: "भारतीय रिजर्व बैंक के गवर्नर 6-सदस्यीय मौद्रिक नीति समिति (MPC) के पदेन अध्यक्ष होते हैं।",
    marks: 2,
    negative_marks: 0.5
  },
  // COMPUTER & CYBER SECURITY
  {
    id: "q-comp-1",
    subject_id: "sub-computer",
    topic_id: "top-cyber-sec",
    exam_id: "ex-cyber-security",
    question_type: "mcq_single",
    difficulty: "medium",
    question_text_en: "Why do signature-based Intrusion Detection Systems (IDS) struggle against attackers who probe slowly and modify tools?",
    question_text_hi: "सिग्नेचर-आधारित इंट्रूज़न डिटेक्शन सिस्टम (IDS) धीमी जांच और बदले हुए टूल्स वाले हमलावरों को पकड़ने में क्यों कठिनाई महसूस करते हैं?",
    options: [
      { id: "a", text_en: "They rely on static patterns of known attacks and miss new or altered sequences across time", text_hi: "वे ज्ञात हमलों के स्थिर पैटर्न पर निर्भर करते हैं और समय के साथ बदले हुए नए क्रम को नहीं पकड़ पाते" },
      { id: "b", text_en: "They cannot inspect packet headers on TCP ports", text_hi: "वे TCP पोर्ट हेडर नहीं पढ़ सकते" },
      { id: "c", text_en: "They always generate 100% false alarms on every packet", text_hi: "वे हमेशा हर पैकेट पर गलत अलार्म देते हैं" },
      { id: "d", text_en: "They only operate on offline storage disks", text_hi: "वे केवल ऑफलाइन डिस्क पर चलते हैं" }
    ],
    correct_answer: "a",
    explanation_en: "Signature-based IDS matches known indicators well but misses unseen weaknesses, modified tools, and slow multi-stage probing that unfolds over time.",
    explanation_hi: "सिग्नेचर-आधारित IDS ज्ञात पैटर्न पहचानते हैं, परंतु समय के साथ धीमी जांच और बदले हुए टूल्स से चूक जाते हैं।",
    marks: 2,
    negative_marks: 0.5
  },
  {
    id: "q-comp-2",
    subject_id: "sub-computer",
    topic_id: "top-ms-excel",
    exam_id: "ex-ms-excel",
    question_type: "mcq_single",
    difficulty: "easy",
    question_text_en: "In Microsoft Excel, which formula looks up a value in the first column of a range and returns a value in the same row from a specified column?",
    question_text_hi: "MS Excel में कौन-सा फ़ॉर्मूला किसी रेंज के पहले कॉलम में मान खोजकर उसी पंक्ति से निर्दिष्ट कॉलम का मान लौटाता है?",
    options: [
      { id: "a", text_en: "=VLOOKUP()", text_hi: "=VLOOKUP()" },
      { id: "b", text_en: "=CONCAT()", text_hi: "=CONCAT()" },
      { id: "c", text_en: "=COUNTIF()", text_hi: "=COUNTIF()" },
      { id: "d", text_en: "=TRANSPOSE()", text_hi: "=TRANSPOSE()" }
    ],
    correct_answer: "a",
    explanation_en: "VLOOKUP (Vertical Lookup) searches down the first column of a table array and returns a corresponding column value.",
    explanation_hi: "VLOOKUP तालिका के पहले कॉलम में मान खोजता है और उसी पंक्ति का संबंधित मान देता है।",
    marks: 2,
    negative_marks: 0.5
  },
  {
    id: "q-comp-3",
    subject_id: "sub-computer",
    topic_id: "top-networking",
    exam_id: "ex-networking",
    question_type: "numerical",
    difficulty: "easy",
    question_text_en: "What is the standard default TCP port number used by HTTPS?",
    question_text_hi: "HTTPS द्वारा उपयोग किया जाने वाला मानक डिफ़ॉल्ट TCP पोर्ट नंबर क्या है?",
    options: [],
    correct_answer: 443,
    explanation_en: "HTTPS runs over TLS on TCP port 443 (whereas plain HTTP defaults to port 80).",
    explanation_hi: "HTTPS डिफ़ॉल्ट रूप से TCP पोर्ट 443 का उपयोग करता है।",
    marks: 2,
    negative_marks: 0
  },
  // JOB PLACEMENT
  {
    id: "q-plac-1",
    subject_id: "sub-placement",
    topic_id: "top-dsa-core",
    exam_id: "ex-tcs-nqt",
    question_type: "mcq_single",
    difficulty: "easy",
    question_text_en: "What is the worst-case time complexity of searching for an element in a balanced Binary Search Tree (such as an AVL tree) with n nodes?",
    question_text_hi: "n नोड्स वाले संतुलित बाइनरी सर्च ट्री (AVL ट्री) में किसी तत्व को खोजने की वर्स्ट-केस टाइम कॉम्प्लेक्सिटी क्या है?",
    options: [
      { id: "a", text_en: "O(1)", text_hi: "O(1)" },
      { id: "b", text_en: "O(log n)", text_hi: "O(log n)" },
      { id: "c", text_en: "O(n)", text_hi: "O(n)" },
      { id: "d", text_en: "O(n log n)", text_hi: "O(n log n)" }
    ],
    correct_answer: "b",
    explanation_en: "A height-balanced BST maintains height O(log n), guaranteeing O(log n) lookup.",
    explanation_hi: "संतुलित BST की ऊँचाई O(log n) होती है, इसलिए खोज समय O(log n) होता है।",
    marks: 2,
    negative_marks: 0
  },
  {
    id: "q-plac-2",
    subject_id: "sub-placement",
    topic_id: "top-pseudocode",
    exam_id: "ex-infosys",
    question_type: "numerical",
    difficulty: "medium",
    question_text_en: "What will be printed by the pseudocode: x = 3; for i from 1 to 4: x = x + i; print(x)?",
    question_text_hi: "इस स्यूडोकोड का आउटपुट क्या होगा: x = 3; for i from 1 to 4: x = x + i; print(x)?",
    options: [],
    correct_answer: 13,
    explanation_en: "x starts at 3, then adds 1 + 2 + 3 + 4 = 10, giving 3 + 10 = 13.",
    explanation_hi: "x का मान 3 से शुरू होकर 1 + 2 + 3 + 4 = 10 जोड़ने पर 13 हो जाता है।",
    marks: 2,
    negative_marks: 0
  },
  // ACADEMIC COMPETITIVE (JEE / NEET / GATE / CBSE)
  {
    id: "q-acad-1",
    subject_id: "sub-academic-sci",
    topic_id: "top-physics",
    exam_id: "ex-jee-main",
    question_type: "numerical",
    difficulty: "medium",
    question_text_en: "A particle starts from rest with a uniform acceleration of 4 m/s^2. Calculate the distance covered (in meters) in 5 seconds.",
    question_text_hi: "एक कण विराम अवस्था से 4 मी/से² के एकसमान त्वरण से चलता है। 5 सेकंड में तय की गई दूरी (मीटर में) ज्ञात करें।",
    options: [],
    correct_answer: 50,
    explanation_en: "Using s = ut + 1/2 at^2 with u = 0: s = 0.5 × 4 × 25 = 50 m.",
    explanation_hi: "s = ut + ½at² से (u = 0): s = 0.5 × 4 × 25 = 50 मीटर।",
    marks: 4,
    negative_marks: 1
  },
  {
    id: "q-acad-2",
    subject_id: "sub-academic-sci",
    topic_id: "top-biology",
    exam_id: "ex-neet",
    question_type: "mcq_single",
    difficulty: "easy",
    question_text_en: "Which organelle is known as the powerhouse of the eukaryotic cell because it produces most of the cell's ATP?",
    question_text_hi: "किस कोशिकांग को यूकैरियोटिक कोशिका का 'पावरहाउस' कहा जाता है क्योंकि यह अधिकांश ATP का निर्माण करता है?",
    options: [
      { id: "a", text_en: "Golgi apparatus", text_hi: "गॉल्जी काय" },
      { id: "b", text_en: "Mitochondrion", text_hi: "माइटोकॉन्ड्रिया" },
      { id: "c", text_en: "Lysosome", text_hi: "लाइसोसोम" },
      { id: "d", text_en: "Ribosome", text_hi: "राइबोसोम" }
    ],
    correct_answer: "b",
    explanation_en: "Mitochondria carry out oxidative phosphorylation to generate ATP.",
    explanation_hi: "माइटोकॉन्ड्रिया ऑक्सीडेटिव फॉस्फोराइलेशन द्वारा ATP उत्पन्न करता है।",
    marks: 4,
    negative_marks: 1
  },
  {
    id: "q-acad-3",
    subject_id: "sub-academic-sci",
    topic_id: "top-calculus",
    exam_id: "ex-jee-adv",
    question_type: "mcq_multi",
    difficulty: "hard",
    question_text_en: "For f(x) = x^3 - 3x, which of the following statements are true? (Select all that apply)",
    question_text_hi: "f(x) = x³ - 3x के लिए निम्नलिखित में से कौन-से कथन सत्य हैं?",
    options: [
      { id: "a", text_en: "f'(x) = 3x^2 - 3", text_hi: "f'(x) = 3x² - 3" },
      { id: "b", text_en: "Local maximum occurs at x = -1", text_hi: "स्थानीय उच्चिष्ठ x = -1 पर है" },
      { id: "c", text_en: "Local minimum occurs at x = 1", text_hi: "स्थानीय निम्निष्ठ x = 1 पर है" },
      { id: "d", text_en: "f(x) is strictly increasing on (-1, 1)", text_hi: "f(x) अंतराल (-1, 1) में वर्धमान है" }
    ],
    correct_answer: ["a", "b", "c"],
    explanation_en: "f'(x) = 3(x^2 - 1), which is negative on (-1, 1), positive for |x| > 1. Hence local max at x = -1 and local min at x = 1.",
    explanation_hi: "f'(x) = 3(x² - 1) जो (-1, 1) पर ऋणात्मक है; अतः x = -1 पर उच्चिष्ठ और x = 1 पर निम्निष्ठ है।",
    marks: 4,
    negative_marks: 0
  }
];

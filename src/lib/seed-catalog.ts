export interface SeedCategory {
  id: string;
  slug: string;
  group_name: string;
  name_en: string;
  name_hi: string;
  description: string;
  icon: string;
  sort_order: number;
}

export interface SeedExam {
  id: string;
  category_id: string;
  slug: string;
  name_en: string;
  name_hi: string;
  code: string;
  conducting_body: string;
  description: string;
  is_featured: number;
}

export interface SeedSubject {
  id: string;
  slug: string;
  name_en: string;
  name_hi: string;
  description: string;
  icon: string;
  topics: Array<{ id: string; slug: string; name_en: string; name_hi: string }>;
}

export const SEED_CATEGORIES: SeedCategory[] = [
  { id: "cat-police", slug: "police-exams", group_name: "Government Exams", name_en: "Police Exams", name_hi: "पुलिस परीक्षाएं", description: "State Police, CAPF, and Constable recruitment mock test series.", icon: "shield", sort_order: 1 },
  { id: "cat-ssc", slug: "ssc-exams", group_name: "Government Exams", name_en: "SSC Exams", name_hi: "एसएससी परीक्षाएं", description: "Staff Selection Commission Tier-I & Tier-II full mocks and speed drills.", icon: "layers", sort_order: 2 },
  { id: "cat-banking", slug: "banking-exams", group_name: "Government Exams", name_en: "Banking Exams", name_hi: "बैंकिंग परीक्षाएं", description: "IBPS, SBI, RBI & NABARD Prelims and Mains pattern test series.", icon: "landmark", sort_order: 3 },
  { id: "cat-railway", slug: "railway-exams", group_name: "Government Exams", name_en: "Railway Exams", name_hi: "रेलवे परीक्षाएं", description: "RRB CBT-1, CBT-2, Technical JE, and RPF preparation mocks.", icon: "train", sort_order: 4 },
  { id: "cat-teaching", slug: "teaching-exams", group_name: "Government Exams", name_en: "Teaching Exams", name_hi: "शिक्षक भर्ती परीक्षाएं", description: "CTET, State TET, DSSSB, KVS and NVS pedagogy & subject tests.", icon: "graduation", sort_order: 5 },
  { id: "cat-defence", slug: "defence-exams", group_name: "Government Exams", name_en: "Defence Exams", name_hi: "रक्षा परीक्षाएं", description: "NDA, CDS, AFCAT, Agniveer, Navy & Air Force X/Y test series.", icon: "compass", sort_order: 6 },
  { id: "cat-upsc", slug: "upsc-exams", group_name: "Government Exams", name_en: "UPSC Exams", name_hi: "यूपीएससी परीक्षाएं", description: "Civil Services GS, CSAT, CAPF AC, and EPFO enforcement mocks.", icon: "award", sort_order: 7 },
  { id: "cat-state-psc", slug: "state-psc-exams", group_name: "Government Exams", name_en: "State PSC Exams", name_hi: "राज्य पीएससी परीक्षाएं", description: "UPPSC, BPSC, MPPSC, RPSC, UKPSC & HPSC state-specific prelims tests.", icon: "map", sort_order: 8 },
  { id: "cat-computer", slug: "computer-exams", group_name: "Computer & Digital", name_en: "Computer Mock Tests", name_hi: "कंप्यूटर मॉक टेस्ट", description: "Office suite, networking, internet, and cyber security skill tests.", icon: "cpu", sort_order: 9 },
  { id: "cat-aptitude", slug: "aptitude-tests", group_name: "Aptitude & Psychometric", name_en: "Aptitude Tests", name_hi: "योग्यता परीक्षण", description: "IQ, logical reasoning, mental ability, and psychometric evaluations.", icon: "brain", sort_order: 10 },
  { id: "cat-placement", slug: "job-placement-tests", group_name: "Job Placement", name_en: "Job Placement Tests", name_hi: "जॉब प्लेसमेंट टेस्ट", description: "Campus recruitment mock tests for top IT and consulting firms.", icon: "briefcase", sort_order: 11 },
  { id: "cat-language", slug: "language-tests", group_name: "Language Proficiency", name_en: "Language Tests", name_hi: "भाषा दक्षता परीक्षण", description: "English, Hindi proficiency, Spoken English, IELTS, TOEFL & PTE mocks.", icon: "globe", sort_order: 12 },
  { id: "cat-school", slug: "school-examinations", group_name: "Academic Exams", name_en: "School Examinations", name_hi: "स्कूल परीक्षाएं", description: "Class 6–12 CBSE, ICSE, and State Board chapter & board mocks.", icon: "book", sort_order: 13 },
  { id: "cat-comp-acad", slug: "competitive-academic", group_name: "Academic Exams", name_en: "Competitive Academic", name_hi: "प्रतियोगी शैक्षणिक परीक्षाएं", description: "NEET, JEE Main, JEE Advanced, CUET, CAT, and GATE test series.", icon: "atom", sort_order: 14 }
];

export const SEED_EXAMINATIONS: SeedExam[] = [
  // Police Exams
  { id: "ex-up-police-si", category_id: "cat-police", slug: "up-police-si", name_en: "UP Police SI", name_hi: "यूपी पुलिस एसआई", code: "UPSI", conducting_body: "UPPRPB", description: "Sub-Inspector Civil Police full mock series covering Hindi, Law, Reasoning & Quant.", is_featured: 1 },
  { id: "ex-up-police-constable", category_id: "cat-police", slug: "up-police-constable", name_en: "UP Police Constable", name_hi: "यूपी पुलिस कांस्टेबल", code: "UPPC", conducting_body: "UPPRPB", description: "Constable CBT mock series with bilingual EN/HI questions.", is_featured: 0 },
  { id: "ex-delhi-police", category_id: "cat-police", slug: "delhi-police", name_en: "Delhi Police", name_hi: "दिल्ली पुलिस", code: "DP", conducting_body: "SSC", description: "Delhi Police Constable & SI mocks with Computer Awareness.", is_featured: 0 },
  { id: "ex-ssc-gd", category_id: "cat-police", slug: "ssc-gd", name_en: "SSC GD", name_hi: "एसएससी जीडी", code: "GD", conducting_body: "SSC", description: "General Duty Constable 60-minute speed mocks.", is_featured: 1 },
  { id: "ex-crpf", category_id: "cat-police", slug: "crpf", name_en: "CRPF", name_hi: "सीआरपीएफ", code: "CRPF", conducting_body: "CRPF", description: "CRPF Tradesman, HCM & ASI practice series.", is_featured: 0 },
  { id: "ex-bsf", category_id: "cat-police", slug: "bsf", name_en: "BSF", name_hi: "बीएसएफ", code: "BSF", conducting_body: "BSF", description: "Border Security Force RO/RM & Constable mock tests.", is_featured: 0 },
  { id: "ex-cisf", category_id: "cat-police", slug: "cisf", name_en: "CISF", name_hi: "सीआईएसएफ", code: "CISF", conducting_body: "CISF", description: "CISF ASI & Head Constable Ministerial mock tests.", is_featured: 0 },
  { id: "ex-itbp", category_id: "cat-police", slug: "itbp", name_en: "ITBP", name_hi: "आईटीबीपी", code: "ITBP", conducting_body: "ITBP", description: "ITBP Constable & Head Constable preparation series.", is_featured: 0 },
  { id: "ex-ssb", category_id: "cat-police", slug: "ssb", name_en: "SSB", name_hi: "एसएसबी", code: "SSB", conducting_body: "SSB", description: "Sashastra Seema Bal recruitment mock tests.", is_featured: 0 },

  // SSC Exams
  { id: "ex-ssc-cgl", category_id: "cat-ssc", slug: "ssc-cgl", name_en: "SSC CGL", name_hi: "एसएससी सीजीएल", code: "CGL", conducting_body: "SSC", description: "Tier-I and Tier-II full-length mocks with sectional timing and normalization insights.", is_featured: 1 },
  { id: "ex-ssc-chsl", category_id: "cat-ssc", slug: "ssc-chsl", name_en: "SSC CHSL", name_hi: "एसएससी सीएचएसएल", code: "CHSL", conducting_body: "SSC", description: "10+2 Combined Higher Secondary Tier-I & II test series.", is_featured: 1 },
  { id: "ex-ssc-mts", category_id: "cat-ssc", slug: "ssc-mts", name_en: "SSC MTS", name_hi: "एसएससी एमटीएस", code: "MTS", conducting_body: "SSC", description: "Multi-Tasking Staff Session I & II pattern mock tests.", is_featured: 0 },
  { id: "ex-ssc-steno", category_id: "cat-ssc", slug: "ssc-stenographer", name_en: "SSC Stenographer", name_hi: "एसएससी स्टेनोग्राफर", code: "STENO", conducting_body: "SSC", description: "Grade C & D Reasoning, English & GK tests.", is_featured: 0 },
  { id: "ex-ssc-cpo", category_id: "cat-ssc", slug: "ssc-cpo", name_en: "SSC CPO", name_hi: "एसएससी सीपीओ", code: "CPO", conducting_body: "SSC", description: "SI in Delhi Police & CAPF Paper-I & II mock tests.", is_featured: 0 },
  { id: "ex-ssc-je", category_id: "cat-ssc", slug: "ssc-je", name_en: "SSC JE", name_hi: "एसएससी जेई", code: "JE", conducting_body: "SSC", description: "Junior Engineer Reasoning, GA & Engineering Aptitude tests.", is_featured: 0 },

  // Banking Exams
  { id: "ex-ibps-po", category_id: "cat-banking", slug: "ibps-po", name_en: "IBPS PO", name_hi: "आईबीपीएस पीओ", code: "IBPSPO", conducting_body: "IBPS", description: "Prelims & Mains sectional-timed banking mocks with puzzles and DI.", is_featured: 1 },
  { id: "ex-ibps-clerk", category_id: "cat-banking", slug: "ibps-clerk", name_en: "IBPS Clerk", name_hi: "आईबीपीएस क्लर्क", code: "IBPSCLK", conducting_body: "IBPS", description: "High-speed accuracy drills for IBPS Clerical Prelims & Mains.", is_featured: 0 },
  { id: "ex-sbi-po", category_id: "cat-banking", slug: "sbi-po", name_en: "SBI PO", name_hi: "एसबीआई पीओ", code: "SBIPO", conducting_body: "SBI", description: "High-difficulty Probationary Officer mocks with sectional lockouts.", is_featured: 1 },
  { id: "ex-sbi-clerk", category_id: "cat-banking", slug: "sbi-clerk", name_en: "SBI Clerk", name_hi: "एसबीआई क्लर्क", code: "SBICLK", conducting_body: "SBI", description: "Junior Associate Prelims & Mains test series.", is_featured: 0 },
  { id: "ex-rbi-assistant", category_id: "cat-banking", slug: "rbi-assistant", name_en: "RBI Assistant", name_hi: "आरबीआई असिस्टेंट", code: "RBIA", conducting_body: "RBI", description: "High-cutoff speed & accuracy banking mocks.", is_featured: 0 },
  { id: "ex-rbi-grade-b", category_id: "cat-banking", slug: "rbi-grade-b", name_en: "RBI Grade B", name_hi: "आरबीआई ग्रेड बी", code: "RBIGB", conducting_body: "RBI", description: "Phase-I GA, Reasoning, Quant & Phase-II ESI/Finance mocks.", is_featured: 0 },
  { id: "ex-nabard", category_id: "cat-banking", slug: "nabard", name_en: "NABARD", name_hi: "नाबार्ड", code: "NABARD", conducting_body: "NABARD", description: "Grade A & B Agriculture, Rural Development & Aptitude tests.", is_featured: 0 },

  // Railway Exams
  { id: "ex-rrb-ntpc", category_id: "cat-railway", slug: "rrb-ntpc", name_en: "RRB NTPC", name_hi: "आरआरबी एनटीपीसी", code: "NTPC", conducting_body: "RRB", description: "Graduate & Undergraduate CBT-1 & CBT-2 full mock tests.", is_featured: 1 },
  { id: "ex-rrb-group-d", category_id: "cat-railway", slug: "rrb-group-d", name_en: "RRB Group D", name_hi: "आरआरबी ग्रुप डी", code: "GRPD", conducting_body: "RRB", description: "Level-1 Science, Math, Reasoning & GA practice mocks.", is_featured: 0 },
  { id: "ex-rrb-je", category_id: "cat-railway", slug: "rrb-je", name_en: "RRB JE", name_hi: "आरआरबी जेई", code: "RRBJE", conducting_body: "RRB", description: "Railway Junior Engineer CBT-1 & Technical tests.", is_featured: 0 },
  { id: "ex-rpf-constable", category_id: "cat-railway", slug: "rpf-constable", name_en: "RPF Constable", name_hi: "आरपीएफ कांस्टेबल", code: "RPFC", conducting_body: "RPF", description: "Railway Protection Force Constable CBT test series.", is_featured: 0 },
  { id: "ex-rpf-si", category_id: "cat-railway", slug: "rpf-si", name_en: "RPF SI", name_hi: "आरपीएफ एसआई", code: "RPFSI", conducting_body: "RPF", description: "Railway Protection Force Sub-Inspector mocks.", is_featured: 0 },

  // Teaching Exams
  { id: "ex-ctet", category_id: "cat-teaching", slug: "ctet", name_en: "CTET", name_hi: "सीटेट", code: "CTET", conducting_body: "CBSE", description: "Paper I & II Child Development, Pedagogy & Language mocks.", is_featured: 1 },
  { id: "ex-uptet", category_id: "cat-teaching", slug: "uptet", name_en: "UPTET", name_hi: "यूपीटेट", code: "UPTET", conducting_body: "UPBEB", description: "Uttar Pradesh Teacher Eligibility Test Primary & Upper Primary.", is_featured: 0 },
  { id: "ex-reet", category_id: "cat-teaching", slug: "reet", name_en: "REET", name_hi: "रीट", code: "REET", conducting_body: "RBSE", description: "Rajasthan Eligibility Examination for Teachers Level 1 & 2.", is_featured: 0 },
  { id: "ex-dsssb", category_id: "cat-teaching", slug: "dsssb-teacher", name_en: "DSSSB Teacher", name_hi: "डीएसएसएसबी शिक्षक", code: "DSSSB", conducting_body: "DSSSB", description: "PRT, TGT & PGT Part-A & Part-B mock tests.", is_featured: 0 },
  { id: "ex-kvs", category_id: "cat-teaching", slug: "kvs", name_en: "KVS", name_hi: "केवीएस", code: "KVS", conducting_body: "KVS", description: "Kendriya Vidyalaya Sangathan PRT/TGT/PGT tests.", is_featured: 0 },
  { id: "ex-nvs", category_id: "cat-teaching", slug: "nvs", name_en: "NVS", name_hi: "एनवीएस", code: "NVS", conducting_body: "NVS", description: "Navodaya Vidyalaya Samiti Teaching & Non-Teaching tests.", is_featured: 0 },

  // Defence Exams
  { id: "ex-nda", category_id: "cat-defence", slug: "nda", name_en: "NDA", name_hi: "एनडीए", code: "NDA", conducting_body: "UPSC", description: "Mathematics & GAT full-length mock test series.", is_featured: 1 },
  { id: "ex-cds", category_id: "cat-defence", slug: "cds", name_en: "CDS", name_hi: "सीडीएस", code: "CDS", conducting_body: "UPSC", description: "IMA, INA, AFA & OTA English, GK & Elementary Math.", is_featured: 0 },
  { id: "ex-afcat", category_id: "cat-defence", slug: "afcat", name_en: "AFCAT", name_hi: "एफकैट", code: "AFCAT", conducting_body: "IAF", description: "Air Force Common Admission Test Verbal, Numerical & Reasoning.", is_featured: 0 },
  { id: "ex-agniveer", category_id: "cat-defence", slug: "agniveer", name_en: "Agniveer", name_hi: "अग्निवीर", code: "AGNI", conducting_body: "Armed Forces", description: "Agniveer GD, Technical & Clerk CBT test series.", is_featured: 0 },
  { id: "ex-navy-ssr", category_id: "cat-defence", slug: "navy-ssr", name_en: "Navy SSR", name_hi: "नेवी एसएसआर", code: "SSR", conducting_body: "Indian Navy", description: "Senior Secondary Recruit Physics, Math & English mocks.", is_featured: 0 },
  { id: "ex-navy-aa", category_id: "cat-defence", slug: "navy-aa", name_en: "Navy AA", name_hi: "नेवी एए", code: "NAA", conducting_body: "Indian Navy", description: "Artificer Apprentice CBT practice series.", is_featured: 0 },
  { id: "ex-airforce-xy", category_id: "cat-defence", slug: "air-force-xy", name_en: "Air Force X/Y", name_hi: "एयरफोर्स X/Y", code: "AFXY", conducting_body: "CASB", description: "Group X Science & Group Y RAGA mock tests.", is_featured: 0 },

  // UPSC Exams
  { id: "ex-upsc-prelims", category_id: "cat-upsc", slug: "upsc-prelims", name_en: "UPSC Prelims", name_hi: "यूपीएससी प्रारंभिक", code: "CSE-P", conducting_body: "UPSC", description: "GS Paper-I & CSAT Paper-II analytical statement-based mocks.", is_featured: 1 },
  { id: "ex-upsc-mains", category_id: "cat-upsc", slug: "upsc-mains", name_en: "UPSC Mains", name_hi: "यूपीएससी मुख्य", code: "CSE-M", conducting_body: "UPSC", description: "Structured GS I–IV conceptual & analytical evaluation mocks.", is_featured: 0 },
  { id: "ex-capf", category_id: "cat-upsc", slug: "capf", name_en: "CAPF", name_hi: "सीएपीएफ", code: "CAPF", conducting_body: "UPSC", description: "Assistant Commandant Paper-I objective test series.", is_featured: 0 },
  { id: "ex-epfo", category_id: "cat-upsc", slug: "epfo", name_en: "EPFO", name_hi: "ईपीएफओ", code: "EPFO", conducting_body: "UPSC", description: "EO/AO & APFC Labour Laws, Polity & Aptitude mocks.", is_featured: 0 },

  // State PSC Exams
  { id: "ex-uppsc", category_id: "cat-state-psc", slug: "uppsc", name_en: "UPPSC", name_hi: "यूपीपीएससी", code: "UPPCS", conducting_body: "UPPSC", description: "UP PCS Prelims GS + CSAT test series.", is_featured: 1 },
  { id: "ex-bpsc", category_id: "cat-state-psc", slug: "bpsc", name_en: "BPSC", name_hi: "बीपीएससी", code: "BPSC", conducting_body: "BPSC", description: "Bihar Combined Competitive Prelims GS mocks.", is_featured: 0 },
  { id: "ex-mppsc", category_id: "cat-state-psc", slug: "mppsc", name_en: "MPPSC", name_hi: "एमपीपीएससी", code: "MPPSC", conducting_body: "MPPSC", description: "Madhya Pradesh State Service Prelims test series.", is_featured: 0 },
  { id: "ex-rpsc", category_id: "cat-state-psc", slug: "rpsc", name_en: "RPSC", name_hi: "आरपीएससी", code: "RAS", conducting_body: "RPSC", description: "RAS/RTS Prelims GS & Rajasthan GK mocks.", is_featured: 0 },
  { id: "ex-ukpsc", category_id: "cat-state-psc", slug: "ukpsc", name_en: "UKPSC", name_hi: "यूकेपीएससी", code: "UKPSC", conducting_body: "UKPSC", description: "Uttarakhand Combined State Civil Services mocks.", is_featured: 0 },
  { id: "ex-hpsc", category_id: "cat-state-psc", slug: "hpsc", name_en: "HPSC", name_hi: "एचपीएससी", code: "HCS", conducting_body: "HPSC", description: "Haryana Civil Services Prelims test series.", is_featured: 0 },

  // Computer Exams
  { id: "ex-comp-basic", category_id: "cat-computer", slug: "basic-computer", name_en: "Basic Computer", name_hi: "बेसिक कंप्यूटर", code: "COMP-B", conducting_body: "CCC / Govt CBT", description: "Hardware, OS, memory, and shortcuts mock series.", is_featured: 0 },
  { id: "ex-ms-word", category_id: "cat-computer", slug: "ms-word", name_en: "MS Word", name_hi: "एमएस वर्ड", code: "WORD", conducting_body: "Skill Test", description: "Document formatting, mail merge & shortcuts.", is_featured: 0 },
  { id: "ex-ms-excel", category_id: "cat-computer", slug: "ms-excel", name_en: "MS Excel", name_hi: "एमएस एक्सेल", code: "EXCEL", conducting_body: "Skill Test", description: "Formulas, pivot tables, lookup & cell referencing.", is_featured: 1 },
  { id: "ex-powerpoint", category_id: "cat-computer", slug: "powerpoint", name_en: "PowerPoint", name_hi: "पावरपॉइंट", code: "PPT", conducting_body: "Skill Test", description: "Slide master, transitions & presentation shortcuts.", is_featured: 0 },
  { id: "ex-internet", category_id: "cat-computer", slug: "internet", name_en: "Internet", name_hi: "इंटरनेट", code: "NET-WEB", conducting_body: "Digital Literacy", description: "HTTP, DNS, browsers, email protocols & search.", is_featured: 0 },
  { id: "ex-networking", category_id: "cat-computer", slug: "networking", name_en: "Networking", name_hi: "नेटवर्किंग", code: "NET", conducting_body: "CS / IT", description: "OSI model, TCP/IP, routing, ports & topologies.", is_featured: 0 },
  { id: "ex-cyber-security", category_id: "cat-computer", slug: "cyber-security", name_en: "Cyber Security", name_hi: "साइबर सुरक्षा", code: "SEC", conducting_body: "InfoSec", description: "Cryptography, network threats, IDS concepts & OWASP.", is_featured: 0 },

  // Aptitude Tests
  { id: "ex-iq-test", category_id: "cat-aptitude", slug: "iq-test", name_en: "IQ Test", name_hi: "आईक्यू टेस्ट", code: "IQ", conducting_body: "Cognitive Lab", description: "Pattern recognition, spatial & numerical IQ challenges.", is_featured: 0 },
  { id: "ex-logical-reasoning", category_id: "cat-aptitude", slug: "logical-reasoning-test", name_en: "Logical Reasoning Test", name_hi: "तार्किक तर्क परीक्षण", code: "LRT", conducting_body: "Aptitude", description: "Deduction, syllogisms & analytical puzzles.", is_featured: 0 },
  { id: "ex-mental-ability", category_id: "cat-aptitude", slug: "mental-ability-test", name_en: "Mental Ability Test", name_hi: "मानसिक योग्यता परीक्षण", code: "MAT", conducting_body: "NTSE / Aptitude", description: "Series, coding, analogies & visual sequences.", is_featured: 0 },
  { id: "ex-psychometric", category_id: "cat-aptitude", slug: "psychometric-test", name_en: "Psychometric Test", name_hi: "साइकोमेट्रिक टेस्ट", code: "PSY", conducting_body: "Assessment", description: "Situational judgment and behavioral decision scenarios.", is_featured: 0 },

  // Job Placement Tests
  { id: "ex-tcs-nqt", category_id: "cat-placement", slug: "tcs-nqt", name_en: "TCS NQT", name_hi: "टीसीएस एनक्यूटी", code: "NQT", conducting_body: "TCS iON", description: "Foundation Numerical, Verbal, Reasoning & Programming Logic.", is_featured: 1 },
  { id: "ex-wipro-elite", category_id: "cat-placement", slug: "wipro-elite", name_en: "Wipro Elite", name_hi: "विप्रो एलीट", code: "NLTH", conducting_body: "Wipro", description: "Aptitude, Written Communication & Technical MCQs.", is_featured: 0 },
  { id: "ex-infosys", category_id: "cat-placement", slug: "infosys", name_en: "Infosys", name_hi: "इंफोसिस", code: "INFY", conducting_body: "Infosys", description: "Reasoning, Mathematical Ability, Verbal & Pseudocode.", is_featured: 0 },
  { id: "ex-accenture", category_id: "cat-placement", slug: "accenture", name_en: "Accenture", name_hi: "एक्सेंचर", code: "ACCN", conducting_body: "Accenture", description: "Cognitive & Technical Assessment mock suite.", is_featured: 0 },
  { id: "ex-cognizant", category_id: "cat-placement", slug: "cognizant", name_en: "Cognizant", name_hi: "कॉग्निजेंट", code: "CTS", conducting_body: "Cognizant", description: "GenC Quantitative, Logical & Automata Prep.", is_featured: 0 },
  { id: "ex-capgemini", category_id: "cat-placement", slug: "capgemini", name_en: "Capgemini", name_hi: "कैपजेमिनी", code: "CAPG", conducting_body: "Capgemini", description: "Pseudocode, English Communication & Game-based Aptitude.", is_featured: 0 },

  // Language Tests
  { id: "ex-eng-prof", category_id: "cat-language", slug: "english-proficiency", name_en: "English Proficiency", name_hi: "अंग्रेजी दक्षता", code: "ENGP", conducting_body: "Language Lab", description: "Grammar, usage, comprehension & academic vocabulary.", is_featured: 0 },
  { id: "ex-hin-prof", category_id: "cat-language", slug: "hindi-proficiency", name_en: "Hindi Proficiency", name_hi: "हिंदी दक्षता", code: "HINP", conducting_body: "भाषा प्रयोगशाला", description: "व्याकरण, संधि, समास एवं बोधगम्यता परीक्षण।", is_featured: 0 },
  { id: "ex-spoken-eng", category_id: "cat-language", slug: "spoken-english", name_en: "Spoken English", name_hi: "स्पोकन इंग्लिश", code: "SPKE", conducting_body: "Language Lab", description: "Conversational phrasing, idioms & situational usage.", is_featured: 0 },
  { id: "ex-ielts", category_id: "cat-language", slug: "ielts", name_en: "IELTS", name_hi: "आईईएलटीएस", code: "IELTS", conducting_body: "IDP / British Council", description: "Academic Reading, Lexical Resource & Grammar mock sets.", is_featured: 1 },
  { id: "ex-toefl", category_id: "cat-language", slug: "toefl", name_en: "TOEFL", name_hi: "टोफेल", code: "TOEFL", conducting_body: "ETS", description: "iBT Reading comprehension & academic structure drills.", is_featured: 0 },
  { id: "ex-pte", category_id: "cat-language", slug: "pte", name_en: "PTE", name_hi: "पीटीई", code: "PTE", conducting_body: "Pearson", description: "PTE Academic Reading, Fill-in-the-blanks & Summarize practice.", is_featured: 0 },

  // Academic School
  { id: "ex-class-6-12", category_id: "cat-school", slug: "class-6-12", name_en: "Class 6–12", name_hi: "कक्षा 6–12", code: "K12", conducting_body: "NCERT", description: "Foundation Maths, Science & Social Studies chapter tests.", is_featured: 0 },
  { id: "ex-cbse", category_id: "cat-school", slug: "cbse", name_en: "CBSE", name_hi: "सीबीएसई", code: "CBSE", conducting_body: "CBSE", description: "Board sample paper pattern MCQs, case-study & assertion-reason.", is_featured: 1 },
  { id: "ex-icse", category_id: "cat-school", slug: "icse", name_en: "ICSE", name_hi: "आईसीएसई", code: "ICSE", conducting_body: "CISCE", description: "Class 10 & 12 ISC objective & analytical tests.", is_featured: 0 },
  { id: "ex-state-boards", category_id: "cat-school", slug: "state-boards", name_en: "State Boards", name_hi: "राज्य बोर्ड", code: "BOARD", conducting_body: "State Boards", description: "Bilingual Class 10 & 12 board preparation series.", is_featured: 0 },

  // Competitive Academic
  { id: "ex-neet", category_id: "cat-comp-acad", slug: "neet", name_en: "NEET", name_hi: "नीट", code: "NEET", conducting_body: "NTA", description: "Medical UG Physics, Chemistry & Biology (Botany/Zoology) 720-mark mocks.", is_featured: 1 },
  { id: "ex-jee-main", category_id: "cat-comp-acad", slug: "jee-main", name_en: "JEE Main", name_hi: "जेईई मेन", code: "JEEM", conducting_body: "NTA", description: "NTA CBT Physics, Chemistry & Mathematics with numerical value questions.", is_featured: 1 },
  { id: "ex-jee-adv", category_id: "cat-comp-acad", slug: "jee-advanced", name_en: "JEE Advanced", name_hi: "जेईई एडवांस्ड", code: "JEEA", conducting_body: "IITs", description: "Multi-correct, integer-type & paragraph-based IIT entrance mocks.", is_featured: 0 },
  { id: "ex-cuet", category_id: "cat-comp-acad", slug: "cuet", name_en: "CUET", name_hi: "सीयूईटी", code: "CUET", conducting_body: "NTA", description: "Common University Entrance Language, Domain & General Test.", is_featured: 0 },
  { id: "ex-cat", category_id: "cat-comp-acad", slug: "cat", name_en: "CAT", name_hi: "कैट", code: "CAT", conducting_body: "IIMs", description: "VARC, DILR & QA sectional-timed MBA entrance mocks.", is_featured: 1 },
  { id: "ex-gate", category_id: "cat-comp-acad", slug: "gate", name_en: "GATE", name_hi: "गेट", code: "GATE", conducting_body: "IITs / IISc", description: "CS/IT, ECE & General Aptitude with MSQ and NAT questions.", is_featured: 1 }
];

export const SEED_SUBJECTS: SeedSubject[] = [
  {
    id: "sub-reasoning",
    slug: "reasoning",
    name_en: "Reasoning",
    name_hi: "तर्कशक्ति (Reasoning)",
    description: "Verbal, analytical, and logical reasoning drills.",
    icon: "puzzle",
    topics: [
      { id: "top-coding-decoding", slug: "coding-decoding", name_en: "Coding Decoding", name_hi: "कोडिंग-डिकोडिंग" },
      { id: "top-analogy", slug: "analogy", name_en: "Analogy", name_hi: "सादृश्यता" },
      { id: "top-blood-relation", slug: "blood-relation", name_en: "Blood Relation", name_hi: "रक्त संबंध" },
      { id: "top-direction-test", slug: "direction-test", name_en: "Direction Test", name_hi: "दिशा परीक्षण" },
      { id: "top-number-series", slug: "number-series", name_en: "Number Series", name_hi: "संख्या श्रृंखला" },
      { id: "top-puzzle", slug: "puzzle", name_en: "Puzzle", name_hi: "पहेली" },
      { id: "top-seating-arrangement", slug: "seating-arrangement", name_en: "Seating Arrangement", name_hi: "बैठक व्यवस्था" }
    ]
  },
  {
    id: "sub-math",
    slug: "mathematics",
    name_en: "Mathematics",
    name_hi: "गणित (Mathematics)",
    description: "Quantitative aptitude, arithmetic, and geometry speed builders.",
    icon: "calculator",
    topics: [
      { id: "top-percentage", slug: "percentage", name_en: "Percentage", name_hi: "प्रतिशत" },
      { id: "top-profit-loss", slug: "profit-and-loss", name_en: "Profit & Loss", name_hi: "लाभ और हानि" },
      { id: "top-ratio", slug: "ratio", name_en: "Ratio", name_hi: "अनुपात" },
      { id: "top-time-work", slug: "time-and-work", name_en: "Time & Work", name_hi: "समय और कार्य" },
      { id: "top-tsd", slug: "time-speed-distance", name_en: "Time, Speed & Distance", name_hi: "समय, चाल और दूरी" },
      { id: "top-average", slug: "average", name_en: "Average", name_hi: "औसत" },
      { id: "top-si", slug: "simple-interest", name_en: "Simple Interest", name_hi: "साधारण ब्याज" },
      { id: "top-ci", slug: "compound-interest", name_en: "Compound Interest", name_hi: "चक्रवृद्धि ब्याज" }
    ]
  },
  {
    id: "sub-english",
    slug: "english",
    name_en: "English",
    name_hi: "अंग्रेजी (English)",
    description: "Grammar, error spotting, vocabulary, cloze test, and reading comprehension.",
    icon: "book-open",
    topics: [
      { id: "top-grammar", slug: "grammar", name_en: "Grammar", name_hi: "व्याकरण (Grammar)" },
      { id: "top-vocabulary", slug: "vocabulary", name_en: "Vocabulary", name_hi: "शब्दावली" },
      { id: "top-error-detection", slug: "error-detection", name_en: "Error Detection", name_hi: "त्रुटि पहचान" },
      { id: "top-cloze-test", slug: "cloze-test", name_en: "Cloze Test", name_hi: "क्लोज़ टेस्ट" },
      { id: "top-rc", slug: "reading-comprehension", name_en: "Reading Comprehension", name_hi: "अपठित गद्यांश" }
    ]
  },
  {
    id: "sub-hindi",
    slug: "hindi",
    name_en: "Hindi",
    name_hi: "हिंदी",
    description: "हिंदी व्याकरण, समास, संधि, विलोम, पर्यायवाची एवं मुहावरे।",
    icon: "languages",
    topics: [
      { id: "top-vyakaran", slug: "vyakaran", name_en: "व्याकरण (Vyakaran)", name_hi: "व्याकरण" },
      { id: "top-samas", slug: "samas", name_en: "समास (Samas)", name_hi: "समास" },
      { id: "top-sandhi", slug: "sandhi", name_en: "संधि (Sandhi)", name_hi: "संधि" },
      { id: "top-vilom", slug: "vilom", name_en: "विलोम (Vilom)", name_hi: "विलोम" },
      { id: "top-paryayvachi", slug: "paryayvachi", name_en: "पर्यायवाची (Paryayvachi)", name_hi: "पर्यायवाची" },
      { id: "top-muhavare", slug: "muhavare", name_en: "मुहावरे (Muhavare)", name_hi: "मुहावरे" }
    ]
  },
  {
    id: "sub-gk",
    slug: "general-knowledge",
    name_en: "General Knowledge / GS",
    name_hi: "सामान्य ज्ञान / अध्ययन",
    description: "History, Geography, Polity, Economy, General Science, and Current Affairs.",
    icon: "globe",
    topics: [
      { id: "top-history", slug: "history", name_en: "History", name_hi: "इतिहास" },
      { id: "top-geography", slug: "geography", name_en: "Geography", name_hi: "भूगोल" },
      { id: "top-polity", slug: "polity", name_en: "Polity", name_hi: "राजव्यवस्था" },
      { id: "top-economy", slug: "economy", name_en: "Economy", name_hi: "अर्थव्यवस्था" },
      { id: "top-science", slug: "science", name_en: "Science", name_hi: "विज्ञान" },
      { id: "top-current-affairs", slug: "current-affairs", name_en: "Current Affairs", name_hi: "समसामयिकी" }
    ]
  },
  {
    id: "sub-computer",
    slug: "computer",
    name_en: "Computer Awareness",
    name_hi: "कंप्यूटर ज्ञान",
    description: "MS Office, Internet, Networking, OS, and Cyber Security.",
    icon: "cpu",
    topics: [
      { id: "top-basic-comp", slug: "basic-computer", name_en: "Basic Computer", name_hi: "बेसिक कंप्यूटर" },
      { id: "top-ms-word", slug: "ms-word", name_en: "MS Word", name_hi: "एमएस वर्ड" },
      { id: "top-ms-excel", slug: "ms-excel", name_en: "MS Excel", name_hi: "एमएस एक्सेल" },
      { id: "top-powerpoint", slug: "powerpoint", name_en: "PowerPoint", name_hi: "पावरपॉइंट" },
      { id: "top-internet", slug: "internet", name_en: "Internet", name_hi: "इंटरनेट" },
      { id: "top-networking", slug: "networking", name_en: "Networking", name_hi: "नेटवर्किंग" },
      { id: "top-cyber-sec", slug: "cyber-security", name_en: "Cyber Security", name_hi: "साइबर सुरक्षा" }
    ]
  },
  {
    id: "sub-placement",
    slug: "placement-tech",
    name_en: "Placement & Technical",
    name_hi: "प्लेसमेंट एवं तकनीकी",
    description: "Programming logic, pseudocode, data structures, and psychometric judgment.",
    icon: "code",
    topics: [
      { id: "top-pseudocode", slug: "pseudocode-logic", name_en: "Pseudocode & Logic", name_hi: "स्यूडोकोड एवं तर्क" },
      { id: "top-dsa-core", slug: "dsa-fundamentals", name_en: "DSA Fundamentals", name_hi: "डेटा स्ट्रक्चर" },
      { id: "top-psychometric-t", slug: "situational-judgment", name_en: "Situational Judgment", name_hi: "स्थितिजन्य निर्णय" }
    ]
  },
  {
    id: "sub-academic-sci",
    slug: "academic-science",
    name_en: "Physics, Chemistry & Biology",
    name_hi: "भौतिक, रसायन एवं जीव विज्ञान",
    description: "JEE Main, JEE Advanced, NEET & CBSE conceptual problems.",
    icon: "atom",
    topics: [
      { id: "top-physics", slug: "physics", name_en: "Physics", name_hi: "भौतिक विज्ञान" },
      { id: "top-chemistry", slug: "chemistry", name_en: "Chemistry", name_hi: "रसायन विज्ञान" },
      { id: "top-biology", slug: "biology", name_en: "Biology", name_hi: "जीव विज्ञान" },
      { id: "top-calculus", slug: "calculus-algebra", name_en: "Calculus & Algebra", name_hi: "कलन एवं बीजगणित" }
    ]
  }
];

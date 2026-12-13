import type { Language } from "./types";

export const UI_COPY = {
  en: {
    brand: "ExamBloom",
    nav: {
      exams: "Exams",
      subjects: "Subjects",
      dashboard: "Dashboard",
      ai: "AI Studio",
      leaderboard: "Leaderboard",
      pricing: "Pricing",
      admin: "Admin"
    },
    hero: {
      title: "Where Preparation Blooms",
      subtitle:
        "1,050+ mock tests across SSC, Banking, UPSC, Defence, Teaching, Placement & Academic exams—with an authentic CBT engine, AI weak-area analytics, and bilingual support.",
      searchPlaceholder: "Search exams, subjects, topics, or mock tests (e.g. SSC CGL, हिंदी समास, JEE)...",
      ctaPrimary: "Explore Mock Tests",
      ctaSecondary: "Try Live CBT Engine"
    },
    intro: {
      heading: "What is ExamBloom?",
      cta: "Browse 67+ Exams",
      body: "ExamBloom unifies full-length mock tests, topic-wise drills, previous-year pattern sets, live All-India tests, and AI-assisted revision into one calm, distraction-free workspace built for Indian aspirants."
    },
    bento: {
      wideTitle: "1,050+ tests that grow with you",
      wideBody:
        "From UP Police SI and SSC CGL to NEET, JEE, GATE & TCS NQT—practice with real negative marking, sectional timers, and bilingual EN/HI mode.",
      card2Title: "Real CBT, zero clutter",
      card2Body:
        "Question palette, Mark for Review, numerical keypad, passage split-view, and instant auto-submit.",
      card3Title: "100% honest analytics",
      card3Body:
        "Track accuracy, speed per question, weakest topics, and fair rank comparisons without inflated scores."
    },
    actions: {
      eyebrow: "ExamBloom in Action",
      heading: "Built for every stage",
      body: "Explore the four pillars powering your preparation—from realistic exam simulation to AI-verified practice."
    }
  },
  hi: {
    brand: "एग्ज़ामब्लूम",
    nav: {
      exams: "परीक्षाएं",
      subjects: "विषय",
      dashboard: "डैशबोर्ड",
      ai: "AI स्टूडियो",
      leaderboard: "लीडरबोर्ड",
      pricing: "प्लान",
      admin: "एडमिन"
    },
    hero: {
      title: "जहाँ तैयारी खिलती है",
      subtitle:
        "SSC, बैंकिंग, UPSC, डिफेंस, टीचिंग, प्लेसमेंट और JEE/NEET के 1,050+ मॉक टेस्ट—असली CBT इंजन, AI कमजोर-विषय विश्लेषण और द्विभाषी (EN/हिं) सहायता के साथ।",
      searchPlaceholder: "परीक्षा, विषय, टॉपिक या मॉक टेस्ट खोजें (जैसे SSC CGL, समास, IBPS PO)...",
      ctaPrimary: "मॉक टेस्ट देखें",
      ctaSecondary: "लाइव CBT इंजन आज़माएं"
    },
    intro: {
      heading: "ExamBloom क्या है?",
      cta: "67+ परीक्षाएं देखें",
      body: "ExamBloom फुल-लेंथ मॉक टेस्ट, टॉपिक-वाइज़ अभ्यास, लाइव अखिल भारतीय परीक्षाएं और AI-सहायता प्राप्त रिवीज़न को एक शांत, आधुनिक प्लेटफॉर्म पर एकजुट करता है।"
    },
    bento: {
      wideTitle: "1,050+ टेस्ट जो आपकी गति बढ़ाएं",
      wideBody:
        "UP Police SI और SSC CGL से लेकर NEET, JEE, GATE और TCS NQT तक—नेगेटिव मार्किंग, सेक्शनल टाइमर और हिंदी/अंग्रेजी मोड के साथ अभ्यास करें।",
      card2Title: "असली CBT अनुभव",
      card2Body:
        "क्वेश्चन पैलेट, मार्क फॉर रिव्यू, न्यूमेरिकल कीपैड, गद्यांश व्यू और टाइम-एक्सपायर ऑटो-सबमिट।",
      card3Title: "100% सटीक विश्लेषण",
      card3Body:
        "सटीकता, प्रति प्रश्न गति, कमजोर टॉपिक और निष्पक्ष रैंक-पर्सेंटाइल रिपोर्ट देखें।"
    },
    actions: {
      eyebrow: "एक्शन में ExamBloom",
      heading: "हर चरण के लिए निर्मित",
      body: "परीक्षा सिमुलेशन से लेकर AI-सत्यापित अभ्यास तक—अपनी तैयारी के चार मुख्य स्तंभ देखें।"
    }
  }
} as const;

export function getCopy(lang: Language) {
  return UI_COPY[lang] || UI_COPY.en;
}

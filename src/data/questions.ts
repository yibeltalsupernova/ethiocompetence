import type { JobTier } from "./framework";
import { UNIT_QUESTIONS } from "./unit-questions";

export interface LocalizedQuestion {
  q: string;
  options: [string, string, string, string];
  answer: number;
  rationale: string;
}

export interface CompetencyQuestion {
  id: string;
  unitId: string;
  cluster: string;
  tier: JobTier;
  en: LocalizedQuestion;
  am: LocalizedQuestion;
}

export const QUESTION_BANK: CompetencyQuestion[] = [
  {
    id: "q1",
    unitId: "p1-u1",
    cluster: "Foundations",
    tier: "All",
    en: {
      q: "What is the primary purpose of the FDRE Civil Service Behavioral Competency Framework?",
      options: [
        "To replace technical qualifications completely",
        "To establish clear, observable behavioral standards across public institutions",
        "To rank employees based on personal popularity",
        "To apply only to senior political appointees",
      ],
      answer: 1,
      rationale:
        "The framework defines clear, observable behavioral standards across civil service tiers to support fair HR decisions and citizen-centered service delivery.",
    },
    am: {
      q: "የኢ.ፌ.ዲ.ሪ የሲቪል ሰርቪስ የባህርያዊ ብቃት ማዕቀፍ ዋና ዓላማ ምንድን ነው?",
      options: [
        "ሙያዊ ብቃትን ሙሉ በሙሉ መተካት",
        "በመንግስት ተቋማት ግልጽ እና የሚለኩ የባህሪ ደረጃዎችን ማስቀመጥ",
        "ሠራተኞችን በግል ተወዳጅነት መለካት",
        "ለከፍተኛ የፖለቲካ ተሿሚዎች ብቻ መተግበር",
      ],
      answer: 1,
      rationale:
        "ማዕቀፉ በሲቪል ሰርቪስ ውስጥ ፍትሃዊ የሰው ሀብት ውሳኔ እና ዜጋ ተኮር አገልግሎት እንዲኖር የሚረዱ ግልጽ የባህሪ ደረጃዎችን ይወስናል።",
    },
  },
  {
    id: "q2",
    unitId: "c1-u1",
    cluster: "Work (ሥራ)",
    tier: "Professional",
    en: {
      q: "A procurement specialist realizes a close relative owns a bidding company. What is the most ethical action?",
      options: [
        "Score the relative’s bid slightly higher to appear neutral",
        "Declare the conflict of interest immediately and recuse from evaluation",
        "Keep quiet if the relative’s price is competitive",
        "Ask a colleague to sign off without disclosing the relationship",
      ],
      answer: 1,
      rationale:
        "Integrity requires transparent conflict-of-interest disclosure and formal recusal so public procurement remains impartial and credible.",
    },
    am: {
      q: "የግዥ ባለሙያ የቅርብ ዘመዳቸው የጨረታ ተወዳዳሪ ድርጅት ባለቤት መሆኑን አወቁ። ትክክለኛው የሥነ-ምግባር እርምጃ የቱ ነው?",
      options: [
        "ገለልተኛ ለመምሰል የዘመዱን ነጥብ መጨመር",
        "የጥቅም ግጭቱን ወዲያውኑ ማሳወቅ እና ከግምገማ መገለል",
        "ዋጋው ተወዳዳሪ ከሆነ ዝም ማለት",
        "ዝምድናውን ሳይገልጹ ሌላ ባልደረባ እንዲፈርም ማድረግ",
      ],
      answer: 1,
      rationale:
        "ታማኝነት የጥቅም ግጭትን በግልጽ ማሳወቅን እና ከውሳኔ መገለልን ይጠይቃል፤ ይህም የመንግስት ግዥ ፍትሃዊ እና አስተማማኝ እንዲሆን ያደርጋል።",
    },
  },
  {
    id: "q3",
    unitId: "c1-u2",
    cluster: "Work (ሥራ)",
    tier: "Technician",
    en: {
      q: "While recording citizen permit applications, you notice a missing signature on one form during a busy morning. What should you do?",
      options: [
        "Approve it quickly to clear the line and fix it next month",
        "Politely point out the missing signature and help complete it accurately before processing",
        "Reject the applicant rudely in front of others",
        "Ignore the field since other details are filled",
      ],
      answer: 1,
      rationale:
        "Attention to detail prevents downstream errors while maintaining respectful service.",
    },
    am: {
      q: "የፈቃድ ማመልከቻዎችን ሲመዘግቡ በተጨናነቀ ጠዋት በአንድ ቅጽ ላይ ፊርማ መጉደሉን አስተዋሉ። ምን ማድረግ አለብዎት?",
      options: [
        "ወረፋ ለመቀነስ አሁን አልፎ በሚቀጥለው ወር ማስተካከል",
        "ፊርማው እንደጎደለ በትህትና አሳውቆ በትክክል እንዲሞላ ማገዝ",
        "በሌሎች ፊት በሸካራ አነጋገር መመለስ",
        "ሌላው ስለተሞላ ሳያስተውሉ ማለፍ",
      ],
      answer: 1,
      rationale: "ለዝርዝር ትኩረት መስጠት ቀጣይ ስህተቶችን ይከላከላል፤ በትህትና ማስተካከልም የአገልግሎት ጥራትን ይጠብቃል።",
    },
  },
  {
    id: "q4",
    unitId: "c1-u3",
    cluster: "Work (ሥራ)",
    tier: "Leadership",
    en: {
      q: "A key software dependency for a public portal rollout is delayed by two weeks. As a leader, how do you respond?",
      options: [
        "Wait until the launch date and announce failure",
        "Re-sequence parallel tasks, communicate realistic milestones to stakeholders, and deploy manual fallback SOPs",
        "Blame the IT unit publicly in a memo",
        "Cancel all project tracking meetings",
      ],
      answer: 1,
      rationale:
        "Effective planning and leadership re-align schedules, manage expectations transparently, and protect service continuity.",
    },
    am: {
      q: "የሕዝብ አገልግሎት ፖርታል ለማስጀመር የሚያስፈልግ ዋነኛ ሲስተም በሁለት ሳምንት ዘገየ። እንደ ሥራ መሪ ምን ያደርጋሉ?",
      options: [
        "የማስጀመሪያ ቀን እስኪደርስ ጠብቆ ማቋረጥ",
        "ተጓዳኝ ሥራዎችን በድጋሚ ማቀድ፣ ለባለድርሻ አካላት ግልጽ ማሳወቅ እና አማራጭ የአሠራር ሂደት መጠቀም",
        "በደብዳቤ የአይቲ ክፍሉን ብቻ መውቀስ",
        "የክትትል ስብሰባዎችን ማቋረጥ",
      ],
      answer: 1,
      rationale: "ውጤታማ ዕቅድ እና አመራር መርሐ-ግብርን በማስተካከል፣ በግልጽ በማሳወቅ እና አማራጭ በመጠቀም የሥራ ቀጣይነትን ያረጋግጣል።",
    },
  },
  {
    id: "q5",
    unitId: "c1-u4",
    cluster: "Work (ሥራ)",
    tier: "Professional",
    en: {
      q: "Citizen complaints about tax clearance delays tripled in one district. What is the best analytical first step?",
      options: [
        "Add more staff immediately without checking where files stall",
        "Audit process timestamps across stages to pinpoint the exact bottleneck before proposing fixes",
        "Close the complaint desk to reduce logged tickets",
        "Assume citizens do not read instructions",
      ],
      answer: 1,
      rationale:
        "Evidence-based problem solving diagnoses the root bottleneck using data before committing resources.",
    },
    am: {
      q: "በአንድ ወረዳ የግብር ክሊራንስ መዘግየት ቅሬታ በሦስት እጥፍ ጨመረ። እንደ ትንተና የመጀመሪያው ትክክለኛ እርምጃ ምንድን ነው?",
      options: [
        "ፋይል የት እንደሚቆይ ሳይጣራ ወዲያው ሠራተኛ መጨመር",
        "ችግሩ የትኛው ደረጃ ላይ እንደሚፈጠር በመረጃ በመመርመር መፍትሔ ማቅረብ",
        "ቅሬታ እንዳይመዘገብ የቅሬታ መቀበያ መዝጋት",
        "ዜጎች መመሪያ አያነቡም ብሎ መገመት",
      ],
      answer: 1,
      rationale: "በማስረጃ ላይ የተመሠረተ ችግር ፈታኝነት ሀብት ከመመደብ በፊት ዋነኛውን ማነቆ በመረጃ ይለያል።",
    },
  },
  {
    id: "q6",
    unitId: "c1-u5",
    cluster: "Work (ሥራ)",
    tier: "All",
    en: {
      q: 'Under Continuous Improvement (Kaizen), what does eliminating "Muda" (waste) in a service office focus on?',
      options: [
        "Cutting mandatory legal checks",
        "Removing non-value-adding steps, waiting time, and unnecessary motion/paperwork",
        "Reducing employee salaries",
        "Ignoring citizen feedback",
      ],
      answer: 1,
      rationale:
        "Kaizen eliminates waste (Muda) such as unnecessary movement, waiting, and redundant steps while preserving quality and compliance.",
    },
    am: {
      q: "በቀጣይ የአሠራር መሻሻል (ካይዘን) በአገልግሎት መስጫ ብክነትን (ሙዳ) ማስወገድ ምን ላይ ያተኩራል?",
      options: [
        "የግዴታ የሕግ ማረጋገጫዎችን መሰረዝ",
        "እሴት የማይጨምሩ ደረጃዎችን፣ የጥበቃ ጊዜን እና ትርፍ እንቅስቃሴን/ወረቀትን ማስወገድ",
        "የሠራተኛ ደመወዝ መቀነስ",
        "የዜጎችን አስተያየት አለመቀበል",
      ],
      answer: 1,
      rationale:
        "ካይዘን ጥራትን እና ሕጋዊነትን ሳያጓድል የጥበቃ ጊዜን፣ ትርፍ እንቅስቃሴን እና ተደጋጋሚ አሠራሮችን በማስወገድ ብክነትን ይቀንሳል።",
    },
  },
  {
    id: "q7",
    unitId: "c2-u1",
    cluster: "People (ሰው)",
    tier: "Technician",
    en: {
      q: "An elderly citizen arrives without a required supporting document for a pension inquiry. How do you respond?",
      options: [
        'Turn them away with a one-word "Incomplete"',
        "Explain clearly what is needed, check if existing records can assist, and give a checklist for their return",
        "Ask them to pay extra for assistance",
        "Tell them to come back next month without explanation",
      ],
      answer: 1,
      rationale:
        "Citizen-centered service pairs clarity and empathy with practical guidance so citizens are not left confused.",
    },
    am: {
      q: "አንድ አረጋዊ ዜጋ ለጡረታ ጥያቄ የሚያስፈልግ ደጋፊ ሰነድ ሳይዙ መጡ። እንዴት ያስተናግዷቸዋል?",
      options: [
        'በአጭሩ "አልተሟላም" ብለው መመለስ',
        "ምን እንደሚያስፈልግ በግልጽ ማስረዳት፣ ያለ መረጃ የሚረዳ ከሆነ ማየት እና የማስታወሻ ዝርዝር መስጠት",
        "ለእርዳታ ተጨማሪ ክፍያ መጠየቅ",
        "ያለ ማብራሪያ በሚቀጥለው ወር እንዲመጡ መንገር",
      ],
      answer: 1,
      rationale: "ዜጋ ተኮር አገልግሎት ግልጽነትን እና ርኅራኄን በማቀናጀት ዜጋው ግራ ሳይጋባ በቀላሉ እንዲጠናቀቅ ያግዛል።",
    },
  },
  {
    id: "q8",
    unitId: "c2-u2",
    cluster: "People (ሰው)",
    tier: "Professional",
    en: {
      q: "When presenting a technical policy brief to non-technical department directors, what communication approach works best?",
      options: [
        "Use heavy jargon without explaining terms",
        "Structure key decisions, impacts, and risks clearly in plain language before technical details",
        "Read a 25-page raw spreadsheet line by line",
        "Send an ambiguous email with no action items",
      ],
      answer: 1,
      rationale:
        "Effective communication adapts structure and clarity to the audience so decisions can be made accurately.",
    },
    am: {
      q: "ቴክኒካዊ የፖሊሲ ማጠቃለያ ለቴክኒክ ባለሙያ ላልሆኑ የሥራ ክፍል ኃላፊዎች ሲያቀርቡ የተሻለው የግንኙነት ዘዴ የቱ ነው?",
      options: [
        "ቃላቱን ሳያብራሩ ከባድ ቴክኒካዊ ቃላት ብቻ መጠቀም",
        "ዋና ውሳኔዎችን፣ ተጽዕኖዎችን እና ስጋቶችን በግልጽ እና በቀላል ቋንቋ አስቀድሞ ማቅረብ",
        "የ25 ገጽ ጥሬ ሰንጠረዥ መስመር በመስመር ማንበብ",
        "የሚወሰን እርምጃ የሌለው ግልጽ ያልሆነ ኢሜይል መላክ",
      ],
      answer: 1,
      rationale: "ውጤታማ ግንኙነት መልዕክትን ለአድማጭ ግልጽ እና የተዋቀረ በማድረግ ትክክለኛ ውሳኔ እንዲሰጥ ያግዛል።",
    },
  },
  {
    id: "q9",
    unitId: "c2-u3",
    cluster: "People (ሰው)",
    tier: "All",
    en: {
      q: "A teammate falls behind due to an urgent assignment from another directorate. How does strong teamwork show up?",
      options: [
        "Celebrate that your own tasks look faster by comparison",
        "Offer practical help on shared deliverables and coordinate priorities openly",
        "Complain to everyone else about the teammate",
        "Refuse to share templates or notes",
      ],
      answer: 1,
      rationale:
        "Teamwork and collaboration prioritize shared institutional goals over individual comparison.",
    },
    am: {
      q: "አንድ የቡድን አባል ከሌላ ክፍል በመጣ አስቸኳይ ሥራ ምክንያት ወደኋላ ቀረ። ጠንካራ የቡድን ሥራ እንዴት ይገለጻል?",
      options: [
        "የራስን ፍጥነት በማነጻጸር መደሰት",
        "በጋራ ሥራዎች ላይ ተግባራዊ እገዛ ማድረግ እና ቅድሚያዎችን በግልጽ ማቀናጀት",
        "ስለ ባልደረባው ለሌሎች ማማረር",
        "ቅጾችን ወይም ማስታወሻዎችን ሳያካፍሉ መቅረት",
      ],
      answer: 1,
      rationale: "የቡድን ሥራ እና ትብብር ከግል ውድድር ይልቅ ለጋራ የተቋም ግብ ስኬት በቅንጅት መሥራትን ያስቀድማል።",
    },
  },
  {
    id: "q10",
    unitId: "c2-u4",
    cluster: "People (ሰው)",
    tier: "Leadership",
    en: {
      q: "A public training workshop is scheduled in a venue with stairs and no sign-language or accessible materials. What demonstrates inclusiveness?",
      options: [
        "Proceed anyway and let participants manage",
        "Relocate to an accessible venue and provide inclusive formats/support so all participants can engage fully",
        "Limit attendance only to those without mobility needs",
        "Treat accessibility as an optional afterthought",
      ],
      answer: 1,
      rationale:
        "Inclusiveness and equity require proactive removal of physical and communication barriers.",
    },
    am: {
      q: "የሕዝብ ስልጠና ደረጃ ያለው እና ለአካል ጉዳተኞች ተደራሽ ያልሆነ ቦታ ተይዟል። አካታችነትን የሚያሳየው የቱ ነው?",
      options: [
        "እንደተያዘ ማካሄድ እና ተሳታፊዎች ራሳቸው እንዲወጡ መተው",
        "ሁሉም ተሳታፊዎች በሙሉ እንዲሳተፉ ወደ ተደራሽ ቦታ መቀየር እና ተስማሚ ድጋፍ ማዘጋጀት",
        "የእንቅስቃሴ ችግር የሌላቸውን ብቻ መጥራት",
        "ተደራሽነትን እንደ ተጨማሪ ቅንጦት ማየት",
      ],
      answer: 1,
      rationale: "አካታችነት እና ፍትሃዊነት አካላዊ እና የመረጃ እንቅፋቶችን አስቀድሞ በማስወገድ እኩል ተሳትፎን ያረጋግጣል።",
    },
  },
  {
    id: "q11",
    unitId: "c2-u5",
    cluster: "People (ሰው)",
    tier: "Professional",
    en: {
      q: "Two colleagues argue heatedly over report ownership during a review meeting. What is a constructive response?",
      options: [
        "Escalating the argument by taking sides aggressively",
        "Pausing to calm tension, focusing on facts and deliverables, and facilitating a clear division of responsibilities",
        "Walking out and leaving the meeting unresolved",
        "Recording it to mock them later",
      ],
      answer: 1,
      rationale:
        "Emotional intelligence and constructive conflict resolution calm emotions and re-anchor on objective goals.",
    },
    am: {
      q: "በግምገማ ስብሰባ ላይ ሁለት ባልደረቦች በሪፖርት ባለቤትነት ላይ በኃይል ተከራከሩ። ገንቢ ምላሽ የቱ ነው?",
      options: [
        "አንዱን ወገን በመያዝ ክርክሩን ማባባስ",
        "ውጥረቱን በማርገብ በእውነታዎች እና በሥራ ድርሻ ላይ በማተኮር ግልጽ ኃላፊነት ማስቀመጥ",
        "ስብሰባውን አቋርጦ መውጣት",
        "በኋላ ለቀልድ እንዲሆን መቅረጽ",
      ],
      answer: 1,
      rationale: "ስሜታዊ ብልህነት እና ግጭት አፈታት ስሜትን በማረጋጋት ውይይቱን ወደ ተጨባጭ ሥራ እና መፍትሔ ይመልሳል።",
    },
  },
  {
    id: "q12",
    unitId: "c3-u1",
    cluster: "Results (ውጤት)",
    tier: "Professional",
    en: {
      q: "A project has held ten meetings, yet service delivery time has not improved. What does results orientation emphasize?",
      options: [
        "Holding a twelfth meeting to praise attendance",
        "Measuring actual citizen turnaround time and executing concrete actions that move the target metric",
        "Reporting meetings as completed goals",
        "Lowering the target so it looks achieved",
      ],
      answer: 1,
      rationale:
        "Results orientation values measurable outcomes and real impact over activity volume alone.",
    },
    am: {
      q: "አንድ ፕሮጀክት አስር ስብሰባዎችን አካሂዷል፤ ነገር ግን የአገልግሎት ጊዜ አልተሻሻለም። ውጤት ተኮርነት ምን ያጎላል?",
      options: [
        "ተሳትፎን ለማድነቅ ሌላ ስብሰባ መጥራት",
        "እውነተኛ የአገልግሎት ጊዜን መለካት እና ኢላማውን የሚያሳኩ ተግባራትን መፈጸም",
        "ስብሰባዎችን እንደተሳካ ግብ ማቅረብ",
        "የተሳካ ለማስመሰል ኢላማውን ዝቅ ማድረግ",
      ],
      answer: 1,
      rationale: "ውጤት ተኮርነት ከእንቅስቃሴ ብዛት ይልቅ የሚለካ ውጤትን እና እውነተኛ ለውጥን ያስቀድማል።",
    },
  },
  {
    id: "q13",
    unitId: "c3-u2",
    cluster: "Results (ውጤት)",
    tier: "All",
    en: {
      q: "You accidentally sent an outdated draft circular to a sub-office. What demonstrates accountability?",
      options: [
        "Blaming the email server silently",
        "Immediately notifying recipients, sending the verified current circular, and logging a check to prevent recurrence",
        "Hiding the mistake and hoping nobody notices",
        "Waiting to be asked before correcting it",
      ],
      answer: 1,
      rationale:
        "Accountability means owning mistakes promptly, correcting impact, and putting safeguards in place.",
    },
    am: {
      q: "በስህተት ያረጀ ረቂቅ ሰርኩላር ወደ ንዑስ ጽሕፈት ቤት ላኩ። ተጠያቂነትን የሚያሳየው የቱ ነው?",
      options: [
        "በዝምታ በኢሜይል ሲስተም ማሳበብ",
        "ወዲያውኑ ማሳወቅ፣ ትክክለኛውን ሰርኩላር መላክ እና እንዳይደገም የማረጋገጫ ዘዴ መያዝ",
        "ስህተቱን ደብቆ ማንም ሳያውቅ ማለፍ",
        "እስኪጠየቁ መጠበቅ",
      ],
      answer: 1,
      rationale: "ተጠያቂነት ስህተትን በፍጥነት መቀበልን፣ ተጽዕኖውን ማረምን እና ዳግም እንዳይከሰት መከላከልን ያካትታል።",
    },
  },
  {
    id: "q14",
    unitId: "c3-u3",
    cluster: "Results (ውጤት)",
    tier: "Technician",
    en: {
      q: "Before peak Monday morning registration, you notice printer toner is nearly empty and forms are low. What shows initiative?",
      options: [
        "Wait until Monday at 9:30 AM when the printer stops",
        "Restock toner and forms ahead of time so Monday service starts smoothly",
        'Leave a note saying "Not my fault"',
        "Take only enough for one page",
      ],
      answer: 1,
      rationale:
        "Initiative anticipates routine operational needs before they disrupt service delivery.",
    },
    am: {
      q: "የሰኞ ጠዋት የምዝገባ ግፊት ከመጀመሩ በፊት የፕሪንተር ቀለም ማለቁን እና ቅጾች ማነሳቸውን አስተዋሉ። ተነሳሽነትን የሚያሳየው የቱ ነው?",
      options: [
        "ሰኞ ጠዋት ፕሪንተሩ እስኪቆም መጠበቅ",
        "የሰኞ አገልግሎት ያለመቆራረጥ እንዲጀምር አስቀድሞ ማሟላት",
        '"የእኔ ችግር አይደለም" የሚል ማስታወሻ መለጠፍ',
        "ለአንድ ገጽ ብቻ የሚበቃ መውሰድ",
      ],
      answer: 1,
      rationale: "ተነሳሽነት በአገልግሎት ላይ መቋረጥ ከመፍጠሩ በፊት ዕለታዊ ፍላጎቶችን አስቀድሞ ማሟላት ነው።",
    },
  },
  {
    id: "q15",
    unitId: "c3-u4",
    cluster: "Results (ውጤት)",
    tier: "Leadership",
    en: {
      q: "How does strategic leadership connect frontline daily work to institutional vision?",
      options: [
        "By keeping strategy secret from frontline staff",
        "By translating long-term vision into clear unit priorities, empowering staff, and reviewing progress regularly",
        "By focusing only on short-term crises without direction",
        "By avoiding delegation completely",
      ],
      answer: 1,
      rationale:
        "Strategic leadership links vision to daily execution through alignment, empowerment, and review.",
    },
    am: {
      q: "ስትራቴጂካዊ አመራር የዕለታዊ ሥራን ከተቋም ራዕይ ጋር እንዴት ያያይዛል?",
      options: [
        "ስትራቴጂን ለሠራተኛ ሳያሳውቁ በመደበቅ",
        "የረጅም ጊዜ ራዕይን ወደ ግልጽ የክፍል ግብ በመቀየር፣ ሠራተኛን በማብቃት እና በየጊዜው በመገምገም",
        "አቅጣጫ ሳይኖር በአጭር ጊዜ ችግር ብቻ በመወሰን",
        "ሥልጣን እና ኃላፊነትን ፈጽሞ ሳያስተላልፍ",
      ],
      answer: 1,
      rationale: "ስትራቴጂካዊ አመራር ራዕይን በማቀናጀት፣ በማብቃት እና በመከታተል ወደ ተግባር ይለውጣል።",
    },
  },
  {
    id: "q16",
    unitId: "p4-u1",
    cluster: "Assessment",
    tier: "All",
    en: {
      q: "In Behavioral Event / Competency Assessment, why are candidates asked about specific past situations rather than hypothetical opinions?",
      options: [
        "Because past concrete behavior is a stronger predictor of future on-the-job behavior",
        "To trick candidates with unrelated trivia",
        "Because hypothetical answers take too long to write",
        "To avoid using a scoring rubric",
      ],
      answer: 0,
      rationale:
        "Past observable behavior in real situations provides verifiable evidence of how a person actually acts under pressure and standards.",
    },
    am: {
      q: "በባህሪ ብቃት ምዘና ተመዛኞች ከግምታዊ አስተያየት ይልቅ ቀደም ሲል ስለተፈጸሙ ተጨባጭ ሁኔታዎች የሚጠየቁት ለምንድን ነው?",
      options: [
        "ቀደም ሲል የታየ ተጨባጭ ባህሪ የወደፊት የሥራ ባህሪን በተሻለ ስለሚያመላክት",
        "ተመዛኞችን በተናጠል ጥያቄ ለማደናገር",
        "ግምታዊ መልስ ለመጻፍ ጊዜ ስለሚወስድ",
        "የነጥብ መስጫ ላለመጠቀም",
      ],
      answer: 0,
      rationale: "በተጨባጭ ሁኔታ ውስጥ የታየ ባህሪ አንድ ግለሰብ በተግባር እና በጫና ጊዜ እንዴት እንደሚሠራ ተጨባጭ ማስረጃ ይሰጣል።",
    },
  },
  ...UNIT_QUESTIONS,
];

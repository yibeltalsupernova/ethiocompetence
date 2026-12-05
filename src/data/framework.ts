export type LanguagePref = "am" | "en" | "bilingual";
export type ReaderTheme = "light" | "sepia" | "dark";
export type DailyGoalMin = 15 | 30 | 45 | 60;
export type HighlightColor = "hl-yellow" | "hl-green" | "hl-blue" | "hl-pink";
export type JobTier = "Technician" | "Professional" | "Leadership" | "All";
export type ExamQuestionCount = 10 | 20 | 50 | 100 | 200;
export type ExamMode = "practice" | "timed";
export type ActiveTab = "study" | "exam" | "saved" | "profile";

export interface FrameworkParagraph {
  id: string;
  en: string;
  am: string;
}

export interface FrameworkUnit {
  id: string;
  part: string;
  partEn: string;
  partAm: string;
  cluster: string;
  clusterAm: string;
  order: number;
  titleEn: string;
  titleAm: string;
  summaryEn: string;
  summaryAm: string;
  paragraphs: FrameworkParagraph[];
}

export const FRAMEWORK_UNITS: FrameworkUnit[] = [
  {
    id: "p1-u1",
    part: "Part 1 • ክፍል 1",
    partEn: "Introduction & Civil Service Reform Context",
    partAm: "መግቢያ እና የሲቪል ሰርቪስ ማሻሻያ አውድ",
    cluster: "Foundations",
    clusterAm: "መሠረታዊ አውድ",
    order: 1,
    titleEn: "1. Purpose & Legal Mandate of Behavioral Competency",
    titleAm: "1. የባህርያዊ ብቃት ማዕቀፍ ዓላማ እና የሕግ መሠረት",
    summaryEn:
      "Aligning civil servant behaviors with public service delivery standards, meritocracy, and citizen-centered governance.",
    summaryAm:
      "የመንግስት ሠራተኞችን ባህሪ ከውጤታማ አገልግሎት አሰጣጥ፣ ከብቃት ላይ የተመሠረተ አስተዳደር እና ከዜጋ ተኮር አመራር ጋር ማጣጣም።",
    paragraphs: [
      {
        id: "p1-u1-1",
        en: "The FDRE Civil Service Behavioral Competency Framework (Meskerem 2017) establishes observable, measurable behavioral standards expected across federal and regional public institutions.",
        am: "የኢ.ፌ.ዲ.ሪ የሲቪል ሰርቪስ የባህርያዊ ብቃት ማዕቀፍ (መስከረም 2017) በፌዴራል እና በክልል የመንግስት ተቋማት የሚጠበቁ የሚታዩ እና የሚለኩ የባህሪ ደረጃዎችን ያስቀምጣል።",
      },
      {
        id: "p1-u1-2",
        en: "Competency integrates knowledge (what you know), skills (what you can do), and behavioral traits (how you act under pressure, serve citizens, and collaborate).",
        am: "ብቃት ዕውቀትን (የሚያውቁትን)፣ ክህሎትን (መሥራት የሚችሉትን) እና ባህሪያዊ ባሕርያትን (በጫና ጊዜ፣ ዜጎችን ሲያገለግሉ እና በቡድን ሲሠሩ የሚያሳዩትን ተግባር) ያቀናጃል።",
      },
      {
        id: "p1-u1-3",
        en: "Behavioral assessment reduces subjectivity in recruitment, placement, performance appraisal, and leadership development by anchoring decisions in clear indicators.",
        am: "የባህሪ ምዘና በቅጥር፣ በምደባ፣ በአፈጻጸም ግምገማ እና በአመራር ልማት ውስጥ ያለውን አድሏዊነት በግልጽ አመላካቾች በመደገፍ ይቀንሳል።",
      },
    ],
  },
  {
    id: "c1-u1",
    part: "Part 2 & 3 • ክፍል 2 እና 3",
    partEn: "Cluster I: Work (ሥራ) — Execution & Standards",
    partAm: "ጥቅል ምድብ 1፦ ሥራ (Work) — አፈጻጸም እና ጥራት",
    cluster: "Work (ሥራ)",
    clusterAm: "ሥራ (Work)",
    order: 2,
    titleEn: "2. Integrity & Public Ethics (ታማኝነት እና የሥራ ሥነ-ምግባር)",
    titleAm: "2. ታማኝነት እና የመንግስት ሠራተኛ ሥነ-ምግባር",
    summaryEn:
      "Upholding honesty, impartiality, confidentiality, and conflict-of-interest rules even when unsupervised.",
    summaryAm:
      "ክትትል በሌለበትም ሐቀኝነትን፣ አድልዎ የለሽነትን፣ ሚስጥር ጠባቂነትን እና የጥቅም ግጭት መከላከልን ማረጋገጥ።",
    paragraphs: [
      {
        id: "c1-u1-1",
        en: "Public integrity means placing public interest above personal, familial, or financial gain and refusing improper gifts or favors.",
        am: "የሕዝብ ታማኝነት ማለት የሕዝብን ጥቅም ከግል፣ ከቤተሰብ ወይም ከገንዘብ ጥቅም በላይ ማስቀደም እና ተገቢ ያልሆኑ ስጦታዎችን ወይም ጥቅማጥቅሞችን አለመቀበል ነው።",
      },
      {
        id: "c1-u1-2",
        en: "Tier Indicators — Technician: follows record/asset rules accurately; Professional: discloses conflicts of interest and protects sensitive data; Leadership: institutionalizes anti-corruption controls and models ethical courage.",
        am: "የፈርጅ አመላካቾች — ቴክኒሽያን፡ የንብረት እና የመረጃ ሕጎችን በትክክል ይከተላል፤ ፕሮፌሽናል፡ የጥቅም ግጭትን ያሳውቃል፣ ሚስጥራዊ መረጃ ይጠብቃል፤ ሥራ መሪ፡ የሙስና መከላከያ ሥርዓት ያጠናክራል፣ የሥነ-ምግባር አርዓያ ይሆናል።",
      },
    ],
  },
  {
    id: "c1-u2",
    part: "Part 2 & 3 • ክፍል 2 እና 3",
    partEn: "Cluster I: Work (ሥራ)",
    partAm: "ጥቅል ምድብ 1፦ ሥራ (Work)",
    cluster: "Work (ሥራ)",
    clusterAm: "ሥራ (Work)",
    order: 3,
    titleEn: "3. Quality & Attention to Detail (ጥራት እና ለዝርዝር ትኩረት መስጠት)",
    titleAm: "3. የሥራ ጥራት እና ለዝርዝር ጉዳዮች ትኩረት መስጠት",
    summaryEn:
      "Delivering accurate, error-free, and complete outputs aligned with institutional standards and timelines.",
    summaryAm:
      "ከተቋም ደረጃ እና ከጊዜ ገደብ ጋር የተጣጣመ ትክክለኛ፣ ስህተት የሌለበት እና የተሟላ ውጤት ማቅረብ።",
    paragraphs: [
      {
        id: "c1-u2-1",
        en: "Quality in public administration prevents costly rework, legal errors, and citizen frustration during service delivery.",
        am: "በመንግስት አስተዳደር ውስጥ የጥራት ባህል የሥራ መደጋገምን፣ የሕግ ስህተቶችን እና በዜጎች ላይ የሚደርስን እንግልት ይከላከላል።",
      },
      {
        id: "c1-u2-2",
        en: "Tier Indicators — Technician: double-checks routine entries and checklists; Professional: verifies data validity, policy alignment, and SOPs; Leadership: sets quality assurance benchmarks and audit review routines.",
        am: "የፈርጅ አመላካቾች — ቴክኒሽያን፡ ዕለታዊ መዝገቦችን እና ማረጋገጫ ዝርዝሮችን በድጋሚ ያረጋግጣል፤ ፕሮፌሽናል፡ የመረጃ ትክክለኛነትን እና የአሠራር መመሪያን ያረጋግጣል፤ ሥራ መሪ፡ የጥራት ማረጋገጫ ደረጃዎችን እና የፍተሻ ሥርዓት ይቀርጻል።",
      },
    ],
  },
  {
    id: "c1-u3",
    part: "Part 2 & 3 • ክፍል 2 እና 3",
    partEn: "Cluster I: Work (ሥራ)",
    partAm: "ጥቅል ምድብ 1፦ ሥራ (Work)",
    cluster: "Work (ሥራ)",
    clusterAm: "ሥራ (Work)",
    order: 4,
    titleEn: "4. Planning & Time Management (ዕቅድ እና የጊዜ አጠቃቀም)",
    titleAm: "4. ዕቅድ ዝግጅት እና ውጤታማ የጊዜ አጠቃቀም",
    summaryEn:
      "Prioritizing tasks realistically, meeting deadlines, and adjusting plans proactively when bottlenecks arise.",
    summaryAm:
      "ተግባራትን በቅደም ተከተል ማቀድ፣ የጊዜ ገደብ ማክበር እና እንቅፋቶች ሲያጋጥሙ ዕቅድን በፍጥነት ማስተካከል።",
    paragraphs: [
      {
        id: "c1-u3-1",
        en: "Effective planning translates strategic goals into daily actionable milestones with clear resource and time estimates.",
        am: "ውጤታማ ዕቅድ ስትራቴጂካዊ ግቦችን ግልጽ የሀብት እና የጊዜ ግምት ባላቸው ዕለታዊ ተግባራት ይተረጉማል።",
      },
      {
        id: "c1-u3-2",
        en: "Tier Indicators — Technician: manages shift/daily task lists punctually; Professional: builds milestone schedules and early delay alerts; Leadership: aligns departmental plans with national priorities and resource capacities.",
        am: "የፈርጅ አመላካቾች — ቴክኒሽያን፡ ዕለታዊ ሥራዎችን በሰዓት ያከናውናል፤ ፕሮፌሽናል፡ የጊዜ ገደብ መርሐ-ግብር ያዘጋጃል፣ መዘግየትን አስቀድሞ ያሳውቃል፤ ሥራ መሪ፡ የክፍሉን ዕቅድ ከሀገራዊ ቅድሚያዎች እና ከሀብት አቅም ጋር ያጣጥማል።",
      },
    ],
  },
  {
    id: "c1-u4",
    part: "Part 2 & 3 • ክፍል 2 እና 3",
    partEn: "Cluster I: Work (ሥራ)",
    partAm: "ጥቅል ምድብ 1፦ ሥራ (Work)",
    cluster: "Work (ሥራ)",
    clusterAm: "ሥራ (Work)",
    order: 5,
    titleEn: "5. Analytical & Problem-Solving Skills (ትንተና እና ችግር ፈቺነት)",
    titleAm: "5. የመረጃ ትንተና እና ችግር የመፍታት ብቃት",
    summaryEn:
      "Diagnosing root causes using evidence rather than assumptions and proposing practical, sustainable solutions.",
    summaryAm:
      "በግምት ሳይሆን በማስረጃ ላይ ተመሥርቶ የችግሮችን መንስኤ መለየት እና ተግባራዊና ዘላቂ መፍትሔ ማቅረብ።",
    paragraphs: [
      {
        id: "c1-u4-1",
        en: "Root-cause problem solving separates symptoms from underlying systemic bottlenecks before designing interventions.",
        am: "መንስኤን መሠረት ያደረገ ችግር ፈታኝነት መፍትሔ ከመስጠት በፊት ምልክቶችን እና መሠረታዊ የአሠራር ማነቆዎችን ይለያል።",
      },
      {
        id: "c1-u4-2",
        en: "Tier Indicators — Technician: spots operational anomalies and escalates clearly; Professional: analyzes data/evidence and compares solution options; Leadership: resolves complex multi-stakeholder institutional problems.",
        am: "የፈርጅ አመላካቾች — ቴክኒሽያን፡ የአሠራር ጉድለትን አስተውሎ በግልጽ ያሳውቃል፤ ፕሮፌሽናል፡ መረጃን ይተነትናል፣ አማራጮችን ያወዳድራል፤ ሥራ መሪ፡ ውስብስብ እና በርካታ ባለድርሻ አካላትን የሚያካትቱ ችግሮችን ይፈታል።",
      },
    ],
  },
  {
    id: "c1-u5",
    part: "Part 2 & 3 • ክፍል 2 እና 3",
    partEn: "Cluster I: Work (ሥራ)",
    partAm: "ጥቅል ምድብ 1፦ ሥራ (Work)",
    cluster: "Work (ሥራ)",
    clusterAm: "ሥራ (Work)",
    order: 6,
    titleEn: "6. Adaptability & Continuous Improvement / Kaizen (ተለዋዋጭነት እና ቀጣይ መሻሻል / ካይዘን)",
    titleAm: "6. ከለውጥ ጋር መላመድ እና ቀጣይ የአሠራር መሻሻል (ካይዘን)",
    summaryEn:
      "Embracing digital/policy reforms, eliminating waste (Muda), and continuously refining work methods.",
    summaryAm:
      "የዲጂታል እና የፖሊሲ ለውጦችን መቀበል፣ ብክነትን ማስወገድ እና የአሠራር ዘዴዎችን በየጊዜው ማሻሻል።",
    paragraphs: [
      {
        id: "c1-u5-1",
        en: "Continuous improvement (Kaizen) encourages small, everyday refinements that eliminate waste, speed up service, and build agility.",
        am: "ቀጣይ መሻሻል (ካይዘን) ብክነትን የሚያስወግዱ፣ አገልግሎትን የሚያፋጥኑ እና ቅልጥፍናን የሚጨምሩ ዕለታዊ ማሻሻያዎችን ያበረታታል።",
      },
      {
        id: "c1-u5-2",
        en: "Tier Indicators — Technician: adopts new tools and keeps workspace organized (5S); Professional: streamlines workflows and tests process improvements; Leadership: leads organizational change and innovation culture.",
        am: "የፈርጅ አመላካቾች — ቴክኒሽያን፡ አዳዲስ መሣሪያዎችን ይጠቀማል፣ የሥራ ቦታን በ5S ያደራጃል፤ ፕሮፌሽናል፡ የሥራ ሂደትን ያቀላጥፋል፣ ማሻሻያዎችን ይሞክራል፤ ሥራ መሪ፡ የተቋም ለውጥን እና የፈጠራ ባህልን ይመራል።",
      },
    ],
  },
  {
    id: "c2-u1",
    part: "Part 2 & 3 • ክፍል 2 እና 3",
    partEn: "Cluster II: People (ሰው) — Service & Collaboration",
    partAm: "ጥቅል ምድብ 2፦ ሰው (People) — አገልግሎት እና ትብብር",
    cluster: "People (ሰው)",
    clusterAm: "ሰው (People)",
    order: 7,
    titleEn: "7. Citizen & Client Service Orientation (ዜጋ እና ተገልጋይ ተኮር አገልግሎት)",
    titleAm: "7. ለዜጎች እና ለተገልጋዮች ትኩረት የመስጠት ብቃት",
    summaryEn:
      "Serving citizens respectfully, empathetically, and equitably with clear guidance and timely resolution.",
    summaryAm:
      "ዜጎችን በአክብሮት፣ በርኅራኄ እና በፍትሃዊነት በግልጽ መረጃ እና በወቅቱ ማገልገል።",
    paragraphs: [
      {
        id: "c2-u1-1",
        en: "Every citizen deserves courteous, transparent, and non-discriminatory treatment regardless of background or status.",
        am: "እያንዳንዱ ዜጋ ከማንነቱ ወይም ከደረጃው በላይ በአክብሮት፣ በግልጽነት እና ያለምንም አድልዎ የመስተናገድ መብት አለው።",
      },
      {
        id: "c2-u1-2",
        en: "Tier Indicators — Technician: greets citizens warmly and gives clear directions; Professional: resolves service complaints fairly and improves turnaround time; Leadership: designs citizen charters and feedback accountability loops.",
        am: "የፈርጅ አመላካቾች — ቴክኒሽያን፡ ተገልጋዮችን በአክብሮት ይቀበላል፣ ግልጽ መረጃ ይሰጣል፤ ፕሮፌሽናል፡ ቅሬታዎችን በፍትሃዊነት ይፈታል፣ የአገልግሎት ጊዜን ያሳጥራል፤ ሥራ መሪ፡ የተገልጋይ ቻርተር እና የግብረ-መልስ ተጠያቂነት ሥርዓት ይዘረጋል።",
      },
    ],
  },
  {
    id: "c2-u2",
    part: "Part 2 & 3 • ክፍል 2 እና 3",
    partEn: "Cluster II: People (ሰው)",
    partAm: "ጥቅል ምድብ 2፦ ሰው (People)",
    cluster: "People (ሰው)",
    clusterAm: "ሰው (People)",
    order: 8,
    titleEn: "8. Effective Communication (ውጤታማ ግንኙነት)",
    titleAm: "8. ውጤታማ የጽሁፍ እና የቃል ግንኙነት",
    summaryEn:
      "Communicating clearly in Amharic, English, or local working languages, listening actively, and tailoring messages.",
    summaryAm:
      "በአማርኛ፣ በእንግሊዝኛ ወይም በሥራ ቋንቋ በግልጽ መግባባት፣ በትኩረት ማዳመጥ እና መልዕክትን ለአድማጭ ማመጣጠን።",
    paragraphs: [
      {
        id: "c2-u2-1",
        en: "Clear communication bridges policy intent and frontline execution while preventing misunderstandings across teams.",
        am: "ግልጽ ግንኙነት በፖሊሲ ዓላማ እና በዕለታዊ አፈጻጸም መካከል ድልድይ ይሆናል፣ በቡድኖች መካከል የሚፈጠርን አለመግባባትም ይከላከላል።",
      },
      {
        id: "c2-u2-2",
        en: "Tier Indicators — Technician: conveys routine updates accurately and listens patiently; Professional: drafts structured reports/briefs and facilitates clarity; Leadership: articulates vision persuasively across diverse audiences.",
        am: "የፈርጅ አመላካቾች — ቴክኒሽያን፡ ዕለታዊ መረጃን በትክክል ያስተላልፋል፣ በትዕግስት ያዳምጣል፤ ፕሮፌሽናል፡ የተዋቀረ ሪፖርት እና ማብራሪያ ያዘጋጃል፤ ሥራ መሪ፡ ራዕይን ለተለያዩ አካላት በአሳማኝ ሁኔታ ያስረዳል።",
      },
    ],
  },
  {
    id: "c2-u3",
    part: "Part 2 & 3 • ክፍል 2 እና 3",
    partEn: "Cluster II: People (ሰው)",
    partAm: "ጥቅል ምድብ 2፦ ሰው (People)",
    cluster: "People (ሰው)",
    clusterAm: "ሰው (People)",
    order: 9,
    titleEn: "9. Teamwork & Collaboration (የቡድን ሥራ እና ትብብር)",
    titleAm: "9. የቡድን ሥራ እና የተቋማዊ ትብብር",
    summaryEn:
      "Sharing knowledge generously, supporting colleagues, and working across units toward shared public goals.",
    summaryAm:
      "ዕውቀትን በነጻነት ማካፈል፣ ባልደረቦችን መደገፍ እና ለጋራ የሕዝብ ግብ በቅንጅት መሥራት።",
    paragraphs: [
      {
        id: "c2-u3-1",
        en: "Siloed work slows public delivery; collaborative teams pool diverse expertise to solve cross-cutting challenges.",
        am: "ተነጣጥሎ መሥራት የሕዝብ አገልግሎትን ያዘገያል፤ የተቀናጀ ቡድን የተለያዩ ክህሎቶችን በማቀናጀት ችግሮችን በፍጥነት ይፈታል።",
      },
      {
        id: "c2-u3-2",
        en: "Tier Indicators — Technician: cooperates reliably in daily team tasks; Professional: collaborates across departments and shares best practices; Leadership: builds high-trust cross-functional teams.",
        am: "የፈርጅ አመላካቾች — ቴክኒሽያን፡ በዕለታዊ የቡድን ሥራዎች በታማኝነት ይተባበራል፤ ፕሮፌሽናል፡ ከሌሎች ክፍሎች ጋር በቅንጅት ይሠራል፣ ምርጥ ተሞክሮ ያካፍላል፤ ሥራ መሪ፡ መተማመን የሰፈነበት የተቀናጀ የሥራ ባህል ይገነባል።",
      },
    ],
  },
  {
    id: "c2-u4",
    part: "Part 2 & 3 • ክፍል 2 እና 3",
    partEn: "Cluster II: People (ሰው)",
    partAm: "ጥቅል ምድብ 2፦ ሰው (People)",
    cluster: "People (ሰው)",
    clusterAm: "ሰው (People)",
    order: 10,
    titleEn: "10. Inclusiveness, Diversity & Equity (አካታችነት፣ ብዝሃነት እና ፍትሃዊነት)",
    titleAm: "10. አካታችነት፣ ብዝሃነት እና ፍትሃዊ ተሳትፎ",
    summaryEn:
      "Promoting gender equality, disability inclusion, linguistic respect, and fair opportunity across the workforce.",
    summaryAm:
      "የሥርዓተ-ጾታ እኩልነትን፣ የአካል ጉዳተኞች ተሳትፎን፣ የቋንቋ አክብሮትን እና ፍትሃዊ ዕድልን ማረጋገጥ።",
    paragraphs: [
      {
        id: "c2-u4-1",
        en: "Inclusive workplaces ensure accessible facilities, respectful language, and equal voice for women, persons with disabilities, and diverse groups.",
        am: "አካታች የሥራ ቦታ ለሴቶች፣ ለአካል ጉዳተኞች እና ለተለያዩ ማህበራዊ ክፍሎች ተደራሽ አገልግሎት፣ አክብሮት ያለው ቋንቋ እና እኩል ተሳትፎ ያረጋግጣል።",
      },
      {
        id: "c2-u4-2",
        en: "Tier Indicators — Technician: treats all colleagues and visitors with respect and accessibility awareness; Professional: integrates gender and inclusion lenses into work; Leadership: champions inclusive policies and fair representation.",
        am: "የፈርጅ አመላካቾች — ቴክኒሽያን፡ ሁሉንም ባልደረቦች እና ተገልጋዮች በአክብሮት ያስተናግዳል፤ ፕሮፌሽናል፡ የሥርዓተ-ጾታ እና የአካታችነት መርህን በሥራው ያካትታል፤ ሥራ መሪ፡ አካታች ፖሊሲዎችን እና ፍትሃዊ ውክልናን ያረጋግጣል።",
      },
    ],
  },
  {
    id: "c2-u5",
    part: "Part 2 & 3 • ክፍል 2 እና 3",
    partEn: "Cluster II: People (ሰው)",
    partAm: "ጥቅል ምድብ 2፦ ሰው (People)",
    cluster: "People (ሰው)",
    clusterAm: "ሰው (People)",
    order: 11,
    titleEn: "11. Emotional Intelligence & Conflict Resolution (ስሜታዊ ብልህነት እና ግጭት አፈታት)",
    titleAm: "11. ስሜታዊ ብልህነት እና ግጭቶችን በሰላም መፍታት",
    summaryEn:
      "Regulating emotions under stress, reading interpersonal cues, and resolving workplace friction constructively.",
    summaryAm:
      "በውጥረት ጊዜ ስሜትን መቆጣጠር፣ የሰዎችን ስሜት መረዳት እና በሥራ ቦታ የሚፈጠሩ አለመግባባቶችን በሰላም መፍታት።",
    paragraphs: [
      {
        id: "c2-u5-1",
        en: "Emotional self-control prevents reactive escalation during high-pressure public queues or tense team discussions.",
        am: "ስሜትን መቆጣጠር በተጨናነቀ የአገልግሎት ሰዓት ወይም በቡድን ውይይት ወቅት ግጭት እንዳይባባስ ይረዳል።",
      },
      {
        id: "c2-u5-2",
        en: "Tier Indicators — Technician: stays calm during busy periods and seeks supervisor help appropriately; Professional: de-escalates disagreements constructively through active listening; Leadership: mediates complex disputes and fosters psychological safety.",
        am: "የፈርጅ አመላካቾች — ቴክኒሽያን፡ በሥራ ብዛት ጊዜ ራሱን ይቆጣጠራል፣ አስፈላጊ ሲሆን ለኃላፊ ያሳውቃል፤ ፕሮፌሽናል፡ አለመግባባቶችን በማዳመጥ ያረግባል፤ ሥራ መሪ፡ ውስብስብ ግጭቶችን ያስታርቃል፣ ደህንነቱ የተጠበቀ የውይይት ባህል ይፈጥራል።",
      },
    ],
  },
  {
    id: "c3-u1",
    part: "Part 2 & 3 • ክፍል 2 እና 3",
    partEn: "Cluster III: Results (ውጤት) — Impact & Delivery",
    partAm: "ጥቅል ምድብ 3፦ ውጤት (Results) — አፈጻጸም እና ተጽዕኖ",
    cluster: "Results (ውጤት)",
    clusterAm: "ውጤት (Results)",
    order: 12,
    titleEn: "12. Results & Achievement Orientation (ውጤት ተኮርነት እና የስኬት ቁርጠኝነት)",
    titleAm: "12. ውጤት ተኮርነት እና ለስኬት መትጋት",
    summaryEn:
      "Focusing relentlessly on measurable outcomes, overcoming obstacles, and taking ownership of deliverables.",
    summaryAm:
      "በሚለኩ ውጤቶች ላይ ማተኮር፣ እንቅፋቶችን ማለፍ እና የተሰጡ ተግባራትን በባለቤትነት መፈጸም።",
    paragraphs: [
      {
        id: "c3-u1-1",
        en: "Activity alone is not impact; results orientation measures real value delivered to citizens and institutional targets.",
        am: "እንቅስቃሴ ብቻውን ውጤት አይደለም፤ ውጤት ተኮርነት ለዜጎች እና ለተቋም ግብ የተገኘን እውነተኛ ለውጥ ይለካል።",
      },
      {
        id: "c3-u1-2",
        en: "Tier Indicators — Technician: completes assigned tasks thoroughly without excuses; Professional: tracks KPIs and drives initiatives to completion; Leadership: sets ambitious targets and holds teams accountable for outcomes.",
        am: "የፈርጅ አመላካቾች — ቴክኒሽያን፡ የተሰጠውን ሥራ ያለ ሰበብ በጥንቃቄ ያጠናቅቃል፤ ፕሮፌሽናል፡ የአፈጻጸም መለኪያዎችን ይከታተላል፣ ሥራን እስከ መጨረሻ ያደርሳል፤ ሥራ መሪ፡ ከፍተኛ ግብ ያስቀምጣል፣ ቡድኖችን በውጤት ያስጠይቃል።",
      },
    ],
  },
  {
    id: "c3-u2",
    part: "Part 2 & 3 • ክፍል 2 እና 3",
    partEn: "Cluster III: Results (ውጤት)",
    partAm: "ጥቅል ምድብ 3፦ ውጤት (Results)",
    cluster: "Results (ውጤት)",
    clusterAm: "ውጤት (Results)",
    order: 13,
    titleEn: "13. Accountability & Stewardship (ተጠያቂነት እና የሕዝብ ሀብት አደራ)",
    titleAm: "13. ተጠያቂነት እና የሕዝብ ሀብትን በአደራ መምራት",
    summaryEn:
      "Owning decisions and mistakes transparently, using public funds/resources prudently, and honoring commitments.",
    summaryAm:
      "ውሳኔዎችን እና ስህተቶችን በግልጽ መቀበል፣ የሕዝብ ሀብትን በቁጠባ መጠቀም እና ቃል የተገቡ ነገሮችን መፈጸም።",
    paragraphs: [
      {
        id: "c3-u3-1",
        en: "Accountability means answering for actions and outcomes to citizens, oversight bodies, and institutional rules.",
        am: "ተጠያቂነት ማለት ለድርጊት እና ለውጤት ለዜጎች፣ ለተቆጣጣሪ አካላት እና ለሕግ ተገዢ መሆን ነው።",
      },
      {
        id: "c3-u3-2",
        en: "Tier Indicators — Technician: accounts for tools, materials, and daily logs; Professional: documents decisions and owns project variances; Leadership: enforces institutional accountability and fiscal stewardship.",
        am: "የፈርጅ አመላካቾች — ቴክኒሽያን፡ ለመሣሪያዎች፣ ለቁሳቁስ እና ለዕለታዊ መዝገብ ተጠያቂ ይሆናል፤ ፕሮፌሽናል፡ ውሳኔዎችን ይመዘግባል፣ የልዩነት ምክንያትን ይቀበላል፤ ሥራ መሪ፡ የተቋም ተጠያቂነትን እና የበጀት አጠቃቀም ቁጥጥርን ያረጋግጣል።",
      },
    ],
  },
  {
    id: "c3-u3",
    part: "Part 2 & 3 • ክፍል 2 እና 3",
    partEn: "Cluster III: Results (ውጤት)",
    partAm: "ጥቅል ምድብ 3፦ ውጤት (Results)",
    cluster: "Results (ውጤት)",
    clusterAm: "ውጤት (Results)",
    order: 14,
    titleEn: "14. Initiative & Proactiveness (ተነሳሽነት እና አስቀድሞ የመሥራት ብቃት)",
    titleAm: "14. ተነሳሽነት እና ችግር ሳይባባስ መሥራት",
    summaryEn:
      "Anticipating needs, acting before problems escalate, and volunteering constructive improvements.",
    summaryAm:
      "ፍላጎቶችን አስቀድሞ መረዳት፣ ችግር ሳይባባስ እርምጃ መውሰድ እና ጠቃሚ ማሻሻያዎችን በፈቃደኝነት ማቅረብ።",
    paragraphs: [
      {
        id: "c3-u4-1",
        en: "Proactive civil servants spot early signals—such as queue buildup or missing forms—and act before citizens complain.",
        am: "ቀድመው የሚሠሩ የመንግስት ሠራተኞች የወረፋ መጨመርን ወይም የቅጽ እጥረትን አስቀድመው በማስተዋል ቅሬታ ሳይፈጠር መፍትሔ ይሰጣሉ።",
      },
      {
        id: "c3-u4-2",
        en: "Tier Indicators — Technician: fixes minor readiness gaps ahead of schedule; Professional: proposes proactive solutions and prepares contingencies; Leadership: drives forward-looking strategic initiatives.",
        am: "የፈርጅ አመላካቾች — ቴክኒሽያን፡ አነስተኛ የዝግጅት ክፍተቶችን አስቀድሞ ያስተካክላል፤ ፕሮፌሽናል፡ ቀዳሚ መፍትሔ እና አማራጭ እቅድ ያቀርባል፤ ሥራ መሪ፡ ወደፊት የሚያተኩሩ ስትራቴጂካዊ ጅምሮችን ይመራል።",
      },
    ],
  },
  {
    id: "c3-u4",
    part: "Part 2 & 3 • ክፍል 2 እና 3",
    partEn: "Cluster III: Results (ውጤት)",
    partAm: "ጥቅል ምድብ 3፦ ውጤት (Results)",
    cluster: "Results (ውጤት)",
    clusterAm: "ውጤት (Results)",
    order: 15,
    titleEn: "15. Strategic Vision & Leadership Impact (ስትራቴጂካዊ እይታ እና የአመራር ተጽዕኖ)",
    titleAm: "15. ስትራቴጂካዊ እይታ እና የአመራር ውጤታማነት",
    summaryEn:
      "Connecting daily work to long-term institutional vision, mobilizing people, and delivering lasting public value.",
    summaryAm:
      "ዕለታዊ ሥራን ከረጅም ጊዜ የተቋም ራዕይ ጋር ማያያዝ፣ ሠራተኞችን ማነሳሳት እና ዘላቂ የሕዝብ ውጤት ማስገኘት።",
    paragraphs: [
      {
        id: "c3-u5-1",
        en: "Leadership in the civil service is defined by enabling others to perform at their best and sustaining institutional transformation.",
        am: "በሲቪል ሰርቪስ ውስጥ አመራር ሌሎች ከፍተኛ አፈጻጸም እንዲያስመዘግቡ ማብቃት እና የተቋም ለውጥን ማስቀጠል ነው።",
      },
      {
        id: "c3-u5-2",
        en: "Tier Indicators — Technician: understands how their task supports unit goals; Professional: aligns technical work with strategic objectives and mentors peers; Leadership: sets clear direction, empowers teams, and drives measurable reform impact.",
        am: "የፈርጅ አመላካቾች — ቴክኒሽያን፡ ሥራው የክፍሉን ግብ እንዴት እንደሚደግፍ ይረዳል፤ ፕሮፌሽናል፡ ቴክኒካዊ ሥራን ከስትራቴጂክ ግብ ጋር ያጣጥማል፤ ሥራ መሪ፡ ግልጽ አቅጣጫ ያስቀምጣል፣ ቡድንን ያበቃል፣ የለውጥ ውጤት ያመጣል።",
      },
    ],
  },
  {
    id: "p4-u1",
    part: "Part 4 • ክፍል 4",
    partEn: "8 Assessment Principles & Implementation",
    partAm: "8ቱ የምዘና መርሆዎች እና የአተገባበር ሥርዓት",
    cluster: "Assessment",
    clusterAm: "የምዘና መርሆዎች",
    order: 16,
    titleEn: "16. The 8 Behavioral Assessment Principles & STAR/BEI Method",
    titleAm: "16. 8ቱ የባህሪ ምዘና መርሆዎች እና የአተገባበር ሥርዓት",
    summaryEn:
      "Objectivity, validity, reliability, fairness, transparency, confidentiality, tier appropriateness, and continuous calibration.",
    summaryAm:
      "ተጨባጭነት፣ ትክክለኛነት፣ አስተማማኝነት፣ ፍትሃዊነት፣ ግልጽነት፣ ሚስጥራዊነት፣ የፈርጅ ተስማሚነት እና ወጥነት።",
    paragraphs: [
      {
        id: "p4-u1-1",
        en: "Behavioral assessment evaluates past observable actions (Situation, Task, Action, Result) rather than hypothetical wishes or personality stereotypes.",
        am: "የባህሪ ምዘና በግምታዊ ምኞት ወይም በአመለካከት ሳይሆን ቀደም ሲል የተከናወኑ የሚታዩ ተግባራትን (ሁኔታ፣ ተግባር፣ እርምጃ፣ ውጤት) ይገመግማል።",
      },
      {
        id: "p4-u1-2",
        en: "Core principles include fairness and non-discrimination, standardized scoring rubrics, evaluator independence, and protection of candidate privacy.",
        am: "ዋና መርሆዎች ፍትሃዊነት እና አድልዎ አለመኖር፣ ወጥ የነጥብ መስጫ መስፈርት፣ የመዛኞች ነጻነት እና የተመዛኝ ሚስጥር መጠበቅን ያካትታሉ።",
      },
    ],
  },
];
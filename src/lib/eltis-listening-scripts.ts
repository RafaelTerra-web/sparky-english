import { ELTIS_VOICE_CAST, type EltisVoiceRole } from "./eltis-voice-policy.ts";

export type EltisListeningTurn = {
  speaker: string;
  role: EltisVoiceRole;
  voiceName: string;
  language: "en-US";
  text: string;
  intent: string;
  style: string;
  emotion?: string;
  pace: "natural" | "measured" | "deliberate";
};

export type EltisListeningScript = {
  id: string;
  part: "directions" | "math" | "dialogue" | "lecture";
  mode: "single" | "dialogue";
  scene: string;
  speakers: Array<{
    speaker: string;
    role: EltisVoiceRole;
    voiceName: string;
  }>;
  turns: EltisListeningTurn[];
  transcript: string;
};

function turn(
  speaker: string,
  role: EltisVoiceRole,
  text: string,
  intent: string,
  style: string,
  pace: "natural" | "measured" | "deliberate" = "natural",
  emotion?: string,
): EltisListeningTurn {
  return {
    speaker,
    role,
    voiceName: ELTIS_VOICE_CAST[role].voiceName,
    language: "en-US",
    text,
    intent,
    style,
    ...(emotion ? { emotion } : {}),
    pace,
  };
}

function makeScript(
  id: string,
  part: EltisListeningScript["part"],
  scene: string,
  turns: EltisListeningTurn[],
): EltisListeningScript {
  const speakerMap = new Map<string, { speaker: string; role: EltisVoiceRole; voiceName: string }>();
  for (const t of turns) {
    if (!speakerMap.has(t.speaker)) {
      speakerMap.set(t.speaker, { speaker: t.speaker, role: t.role, voiceName: t.voiceName });
    }
  }
  const speakers = Array.from(speakerMap.values());
  return {
    id,
    part,
    mode: speakers.length > 1 ? "dialogue" : "single",
    scene,
    speakers,
    turns,
    transcript: turns.map((t) => t.text).join(" "),
  };
}

export const ELTIS_LISTENING_SCRIPTS: Record<string, EltisListeningScript> = {
  // =========================================================
  // PART 1: CLASSROOM DIRECTIONS (8 stimuli)
  // =========================================================
  "bell-work": makeScript("bell-work", "directions", "Morning warm-up directions in a high school classroom", [
    turn(
      "Teacher",
      "teacher_female",
      "Good morning, everyone. Before you open your textbooks, write two sentences explaining why communities create public parks. Work independently for five minutes. Then compare your answer with the person beside you and underline one reason you both included.",
      "Give sequential warm-up instructions clearly",
      "Warm, clear, didactic American high-school teacher giving morning classroom directions at a natural, measured pace.",
      "measured",
      "welcoming and organized",
    ),
  ]),
  "lab-safety": makeScript("lab-safety", "directions", "Science teacher explaining lab glassware safety protocol", [
    turn(
      "ScienceTeacher",
      "teacher_male",
      "Place your goggles over your eyes before you pick up any equipment. Your partner should check that the glass tube has no cracks. If either of you sees damage, leave the tube on the tray and raise your hand. Do not carry it across the room.",
      "State mandatory safety rules firmly and clearly",
      "Firm, clear, calm American science teacher stating safety procedures with crisp articulation and no melodrama.",
      "measured",
      "attentive and steady",
    ),
  ]),
  "ec-l03-bio-report": makeScript("ec-l03-bio-report", "directions", "AP Biology teacher giving online submission rules", [
    turn(
      "BiologyTeacher",
      "teacher_female",
      "Before uploading your biology lab report tonight, export the document as a PDF rather than a shared link, and include your lab station number in the file name. If you worked with a partner, only one of you should upload the report, provided both full names appear in the top header.",
      "Clarify submission format and partner upload condition",
      "Clear, organized American AP Biology teacher explaining assignment submission instructions at a natural classroom pace.",
      "measured",
      "professional and instructive",
    ),
  ]),
  "ec-l04-library-cart": makeScript("ec-l04-library-cart", "directions", "School librarian explaining archival handling rules", [
    turn(
      "Librarian",
      "teacher_female",
      "When you finish reviewing the historical newspapers in the reference corner, do not return them to the wooden shelves yourself. Place the folders flat on the gray cart beside the printer so our staff can verify the dates and re-file them properly.",
      "Explain library handling rule and reason",
      "Polite, clear, calm American school librarian explaining reference material rules with gentle firmness.",
      "measured",
      "helpful and clear",
    ),
  ]),
  "ec-l05-sub-english": makeScript("ec-l05-sub-english", "directions", "Substitute teacher relaying English class instructions", [
    turn(
      "SubstituteTeacher",
      "teacher_male",
      "Ms. Parker asked you to finish annotating the two short articles in your packet during class. Skip the essay outline on the back page for now; she will model how to structure that paragraph tomorrow. Leave your completed annotations in the blue bin by the door before the bell rings.",
      "Relay classwork tasks and what to skip",
      "Clear, friendly American substitute teacher giving straightforward classroom instructions at a natural pace.",
      "natural",
      "calm and practical",
    ),
  ]),
  "ec-l06-titration-lab": makeScript("ec-l06-titration-lab", "directions", "Chemistry teacher giving lab cleanup steps", [
    turn(
      "ChemistryTeacher",
      "teacher_male",
      "At the end of this titration lab, rinse the glassware with distilled water first, not tap water, because minerals in tap water skew tomorrow's measurements. Then place the beakers upside down on the drying rack, and lower the fume-hood sash until it clicks at the yellow marker.",
      "Give exact lab cleanup sequence and scientific reason",
      "Precise, instructive American chemistry teacher giving step-by-step cleanup instructions with clear emphasis on key conditions.",
      "measured",
      "focused and didactic",
    ),
  ]),
  "ec-study-l01-sensor-backup": makeScript("ec-study-l01-sensor-backup", "directions", "Science teacher explaining data upload and backup exception", [
    turn(
      "Teacher",
      "teacher_female",
      "Before you leave, upload the spreadsheet, but keep the original measurements in your notebook until I return the marked reports. If your sensor failed, upload the spreadsheet anyway and attach a note explaining which readings are missing. Only groups without a backup file should email me separately.",
      "Explain submission steps and exception for groups without backups",
      "Clear, methodical American high-school science teacher giving multi-step end-of-class directions.",
      "measured",
      "instructive and clear",
    ),
  ]),
  "ec-study-l02-permission-slip": makeScript("ec-study-l02-permission-slip", "directions", "School coordinator giving trip permission and pickup instructions", [
    turn(
      "Coordinator",
      "teacher_male",
      "Bring the signed permission slip to the front desk by Thursday unless you submitted the online form. Students traveling with a host family should also confirm their pickup location before Friday. Anyone who changes their location after confirming it must call the office rather than submitting a new form.",
      "State deadlines, online exception, and change procedure",
      "Clear, reassuring American school coordinator announcing field-trip logistics with crisp articulation.",
      "measured",
      "organized and clear",
    ),
  ]),

  // =========================================================
  // PART 2: MATHEMATICAL LANGUAGE (8 stimuli)
  // =========================================================
  "math-ratio": makeScript("math-ratio", "math", "Math teacher reading a fraction and division word problem", [
    turn(
      "MathTeacher",
      "teacher_male",
      "The art club has thirty-six sheets of blue paper. It uses one third of them for posters and divides the remaining sheets equally among four groups. Which expression shows the number of sheets each group receives?",
      "Read a math word problem with clear numeric articulation",
      "Clear, unhurried American math teacher reading a classroom word problem with distinct pronunciation of numbers and operations.",
      "deliberate",
      "calm and didactic",
    ),
  ]),
  "ec-l08-bookstore-discount": makeScript("ec-l08-bookstore-discount", "math", "Algebra teacher reading a discount and sales tax word problem", [
    turn(
      "AlgebraTeacher",
      "teacher_female",
      "A school bookstore sells notebooks for six dollars each and gives a twenty percent discount if a student buys more than three. Elena buys five notebooks, and a five percent sales tax is added after the discount. Which expression gives her total cost in dollars?",
      "Present multi-step percentage math problem clearly",
      "Clear, patient American algebra teacher reading a word problem with deliberate pacing on numbers and conditions.",
      "deliberate",
      "didactic and steady",
    ),
  ]),
  "ec-l09-garden-perimeter": makeScript("ec-l09-garden-perimeter", "math", "Geometry teacher reading a perimeter expression problem", [
    turn(
      "GeometryTeacher",
      "teacher_male",
      "A rectangular community garden has a width of w meters. Its length is four meters greater than twice its width. Which expression represents the perimeter of the garden?",
      "Read algebraic geometry problem with clear variable articulation",
      "Clear, deliberate American geometry teacher articulating variables and mathematical relationships evenly.",
      "deliberate",
      "focused and calm",
    ),
  ]),
  "ec-l10-weighted-average": makeScript("ec-l10-weighted-average", "math", "Statistics teacher reading a weighted grade problem", [
    turn(
      "StatsTeacher",
      "teacher_female",
      "In a biology course, quizzes count for forty percent of the final grade and lab exams count for sixty percent. Jordan scored eighty-five on quizzes and ninety on lab exams. Which calculation yields Jordan's weighted final average?",
      "State weights and scores clearly",
      "Clear, articulate American statistics teacher reading a weighted-average problem at a steady, easy-to-follow pace.",
      "deliberate",
      "instructive",
    ),
  ]),
  "ec-l11-robotics-rental": makeScript("ec-l11-robotics-rental", "math", "Algebra teacher reading a linear equation word problem", [
    turn(
      "AlgebraTeacher",
      "teacher_male",
      "A robotics club rents a workshop space for a flat setup fee of forty-five dollars plus eighteen dollars per hour. If the club's budget for the day is one hundred fifty-three dollars, which equation can be solved to find h, the maximum number of hours they can rent?",
      "Read linear cost problem clearly",
      "Clear, patient American algebra teacher enunciating rates, fixed fees, and variable names cleanly.",
      "deliberate",
      "steady and didactic",
    ),
  ]),
  "ec-l12-saline-ratio": makeScript("ec-l12-saline-ratio", "math", "Chemistry teacher reading a ratio and proportion lab problem", [
    turn(
      "ChemistryTeacher",
      "teacher_female",
      "A standard saline mixture requires three milliliters of salt solution for every twenty-five milliliters of pure water. If a lab bench needs a batch using two hundred milliliters of pure water, how many milliliters of salt solution are required?",
      "Read proportional lab calculation problem",
      "Clear, measured American chemistry teacher articulating units and ratios cleanly.",
      "deliberate",
      "calm and precise",
    ),
  ]),
  "ec-study-l03-museum-voucher": makeScript("ec-study-l03-museum-voucher", "math", "Math teacher reading a voucher and booking-fee expression problem", [
    turn(
      "MathTeacher",
      "teacher_male",
      "The museum charges an eighteen-dollar booking fee plus four dollars per student. A voucher gives the group twenty-five percent off the student tickets, but the booking fee stays the same. If twelve students attend, which expression gives the total cost?",
      "Read cost expression problem with clear distinction between fee and tickets",
      "Clear, deliberate American math teacher reading a multi-part word problem with natural pauses between clauses.",
      "deliberate",
      "didactic",
    ),
  ]),
  "ec-study-l04-seedlings-fraction": makeScript("ec-study-l04-seedlings-fraction", "math", "Math teacher reading a sequential fraction division problem", [
    turn(
      "MathTeacher",
      "teacher_female",
      "The school bought forty-eight seedlings. A quarter of the original shipment went to the greenhouse. Then one third of the seedlings that remained went to the courtyard. The rest were divided equally among four science classes. How many seedlings did each class receive?",
      "Read sequential fraction problem clearly",
      "Clear, patient American math teacher reading a multi-step word problem at a steady, deliberate pace.",
      "deliberate",
      "calm and clear",
    ),
  ]),

  // =========================================================
  // PART 3: SCHOOL DIALOGUES (10 stimuli — true multi-speaker!)
  // =========================================================
  "history-project": makeScript("history-project", "dialogue", "Student asking history teacher Ms. Rivera about presentation rules", [
    turn(
      "Student",
      "student_male",
      "Ms. Rivera, do both partners need to speak during the presentation?",
      "Ask teacher to clarify a presentation requirement",
      "Natural American high-school student asking a polite, curious question to his teacher after class.",
      "natural",
      "curious",
    ),
    turn(
      "MsRivera",
      "teacher_female",
      "Yes, each person should explain one source, but you may decide together who introduces the topic.",
      "Clarify partner speaking requirement",
      "Warm, clear American high-school history teacher answering patiently and directly.",
      "natural",
      "helpful and instructive",
    ),
    turn(
      "Student",
      "student_male",
      "And should our slides include the full paragraphs?",
      "Ask a follow-up question about slide content",
      "Natural American high-school student asking a quick follow-up question with conversational curiosity.",
      "natural",
      "inquisitive",
    ),
    turn(
      "MsRivera",
      "teacher_female",
      "No. Use short quotations and explain the evidence in your own words.",
      "Correct misconception and state slide guideline",
      "Clear, reassuring American high-school teacher giving a concise, firm guideline.",
      "natural",
      "clear and supportive",
    ),
  ]),
  "counselor-schedule": makeScript("counselor-schedule", "dialogue", "School counselor explaining two schedule options to a student", [
    turn(
      "Counselor",
      "teacher_male",
      "I can move your chemistry class to second period, but that would place algebra immediately after lunch. Another option is to keep chemistry where it is and move art to Friday afternoon. Look at both schedules tonight, and email me your choice by ten tomorrow morning.",
      "Explain two schedule trade-offs and deadline",
      "Warm, clear, practical American high-school counselor speaking directly to a student in his office.",
      "natural",
      "helpful and objective",
    ),
  ]),
  "ec-l15-pendulum-lab": makeScript("ec-l15-pendulum-lab", "dialogue", "Two physics lab partners investigating an outlier measurement", [
    turn(
      "Maya",
      "student_female",
      "Liam, look at Trial Four on our pendulum graph—the period jumped by almost two seconds compared to the first three trials. Did we change the string length?",
      "Point out anomalous lab measurement and ask about a variable",
      "Natural American high-school student sounding genuinely puzzled and focused while checking lab data with her partner.",
      "natural",
      "curious and analytical",
    ),
    turn(
      "Liam",
      "student_male",
      "No, I checked the clamp, and it stayed at forty centimeters.",
      "Rule out string length change",
      "Natural American high-school student responding matter-of-factly and clearly.",
      "natural",
      "steady",
    ),
    turn(
      "Maya",
      "student_female",
      "Wait—that was right after the hallway door slammed open during the count.",
      "Realize the external disruption that skewed Trial Four",
      "Natural American high-school student having a sudden realization mid-conversation.",
      "natural",
      "realization",
    ),
    turn(
      "Liam",
      "student_male",
      "Got it. Let's run Trial Four again before calculating our average.",
      "Agree on repeating the disrupted trial",
      "Natural American high-school student sounding decisive and collaborative.",
      "natural",
      "practical",
    ),
  ]),
  "ec-l16-thesis-draft": makeScript("ec-l16-thesis-draft", "dialogue", "Student Sofia discussing her essay draft with English teacher Mr. Hayes", [
    turn(
      "Sofia",
      "student_female",
      "Mr. Hayes, my thesis statement mentions three causes of urban growth, and I felt pretty good about the introduction.",
      "Share confidence about essay introduction and thesis",
      "Natural American high-school student speaking politely and earnestly during a writing conference.",
      "natural",
      "hopeful",
    ),
    turn(
      "MrHayes",
      "teacher_male",
      "Your introduction sets up the topic smoothly, Sofia. The catch is that your body paragraphs spend four pages on transportation and barely touch housing or factory jobs. Before Friday's final draft, decide whether to expand those sections or narrow your opening claim.",
      "Praise introduction while giving constructive structural feedback",
      "Supportive, articulate American English teacher giving honest, constructive essay feedback with calm clarity.",
      "natural",
      "encouraging yet direct",
    ),
  ]),
  "ec-l17-debate-schedule": makeScript("ec-l17-debate-schedule", "dialogue", "Two debate team members spotting a Saturday schedule conflict", [
    turn(
      "Marcus",
      "student_male",
      "Did you see the Saturday schedule? Our regional debate round starts at nine, and the bus leaves at seven-thirty sharp.",
      "Share Saturday bus departure time",
      "Natural American high-school student speaking casually and briskly to a teammate in the hallway.",
      "natural",
      "conversational",
    ),
    turn(
      "Elena",
      "student_female",
      "Wait—aren't you taking the morning chemistry review workshop at eight?",
      "Check about the overlapping workshop",
      "Natural American high-school student reacting with mild surprise and concern.",
      "natural",
      "surprised",
    ),
    turn(
      "Marcus",
      "student_male",
      "I signed up last week, yes. If I stay for the workshop, I'll miss the bus, and my parents can't drive out to the other district.",
      "Explain the scheduling conflict",
      "Natural American high-school student thinking through a logistics conflict calmly.",
      "natural",
      "concerned",
    ),
    turn(
      "Elena",
      "student_female",
      "Then I'd better talk to Coach Patel after sixth period about swapping my speaking slot.",
      "Decide next action to resolve the conflict",
      "Natural American high-school student resolving to speak with the coach.",
      "natural",
      "decisive",
    ),
  ]),
  "ec-l18-primary-source": makeScript("ec-l18-primary-source", "dialogue", "Student asking history teacher Ms. Kim about primary vs secondary sources", [
    turn(
      "Student",
      "student_male",
      "Ms. Kim, I found a 2019 magazine article describing the 1936 factory strike—does that count as a primary source for my bibliography?",
      "Ask whether a modern article counts as a primary source",
      "Natural American high-school student asking an earnest research question.",
      "natural",
      "curious",
    ),
    turn(
      "MsKim",
      "teacher_female",
      "A recent magazine article interprets events long after they happened, so it works as a secondary source.",
      "Explain why the article is a secondary source",
      "Patient, clear American history teacher explaining a research concept plainly.",
      "natural",
      "didactic",
    ),
    turn(
      "Student",
      "student_male",
      "What would qualify as a primary source?",
      "Ask for concrete examples of primary sources",
      "Natural American high-school student asking a concise follow-up question.",
      "natural",
      "inquisitive",
    ),
    turn(
      "MsKim",
      "teacher_female",
      "Think of letters, union flyers, or newspaper columns printed during 1936.",
      "Give clear examples of primary sources",
      "Clear, encouraging American history teacher giving concrete examples.",
      "natural",
      "instructive",
    ),
  ]),
  "ec-l19-quadratic-sign": makeScript("ec-l19-quadratic-sign", "dialogue", "Math tutor helping a student find a sign error in the quadratic formula", [
    turn(
      "Student",
      "student_female",
      "I followed the quadratic formula twice, and I still get a negative number under the square root even though the graph clearly crosses the x-axis twice!",
      "Express confusion about mismatch between algebra and graph",
      "Natural American high-school student sounding mildly frustrated but engaged while reviewing math work.",
      "natural",
      "puzzled",
    ),
    turn(
      "Tutor",
      "teacher_male",
      "Let's look at your middle step. When you plugged in b equals negative six, what happens when you square a negative number?",
      "Guide student toward spotting the sign error",
      "Patient, encouraging American math tutor guiding a student step by step.",
      "natural",
      "supportive",
    ),
    turn(
      "Student",
      "student_female",
      "Oh—I wrote minus thirty-six instead of positive thirty-six!",
      "Recognize the sign mistake",
      "Natural American high-school student having an immediate aha moment.",
      "natural",
      "relieved realization",
    ),
    turn(
      "Tutor",
      "teacher_male",
      "That explains why the curve and your algebra disagreed.",
      "Confirm the diagnosis",
      "Warm, reassuring American math tutor confirming the student's insight.",
      "natural",
      "affirming",
    ),
  ]),
  "ec-l20-lighting-crew": makeScript("ec-l20-lighting-crew", "dialogue", "Drama club stage manager asking teacher about testing auditorium lights", [
    turn(
      "StageManager",
      "student_male",
      "Can the lighting crew test the spotlights during fourth-period choir rehearsal?",
      "Request auditorium access during fourth period",
      "Natural American high-school student asking a straightforward logistical question.",
      "natural",
      "polite and practical",
    ),
    turn(
      "Teacher",
      "teacher_female",
      "If the stage lights run at full power while Mr. Bell's choir uses the auditorium, the cooling fans drown out the sopranos. Wait until the choir clears out at one-fifteen, and you'll have the auditorium to yourselves for forty minutes.",
      "Explain noise conflict and give alternative time window",
      "Clear, friendly American drama teacher explaining a practical constraint and offering a clear time slot.",
      "natural",
      "practical and cooperative",
    ),
  ]),
  "ec-study-l05-rehearsal-swap": makeScript("ec-study-l05-rehearsal-swap", "dialogue", "Classmate proposing a rehearsal room alternative to Lena", [
    turn(
      "Classmate",
      "student_male",
      "Lena, I saw your rehearsal slot for Thursday. I'd be happy to swap, but the lighting crew already has the room on my slot. Would you mind asking Mr. Patel whether we could use the smaller studio instead? I can bring the microphones if he says yes.",
      "Politely ask Lena to check studio availability before swapping",
      "Friendly, natural American high-school student talking conversationally to a classmate about a rehearsal schedule.",
      "natural",
      "cooperative",
    ),
  ]),
  "ec-study-l06-outline-feedback": makeScript("ec-study-l06-outline-feedback", "dialogue", "Teacher suggesting a revision to a student's presentation outline", [
    turn(
      "Teacher",
      "teacher_female",
      "Your outline is much clearer now. I could see that opening example working in a longer presentation, but we only have four minutes tomorrow. Would you be open to putting it on the final slide as a reference? That would give you time to explain how you gathered the data.",
      "Praise improvement and suggest moving opening example to final slide",
      "Warm, constructive American high-school teacher giving clear, practical presentation feedback.",
      "natural",
      "encouraging and constructive",
    ),
  ]),

  // =========================================================
  // PART 4: ACADEMIC LECTURES (7 stimuli)
  // =========================================================
  "biology-lecture": makeScript("biology-lecture", "lecture", "High-school biology lecture on plant stomata and water conservation", [
    turn(
      "Lecturer",
      "lecturer_female",
      "Plants lose water through tiny openings in their leaves. On a hot, dry day, that loss can become faster than the roots can replace it. Some plants respond by closing the openings. This conserves water, although it also limits the carbon dioxide available for photosynthesis.",
      "Explain a biological trade-off clearly",
      "Articulate American high-school biology teacher delivering a short academic explanation with crisp pacing and brief natural pauses between ideas.",
      "measured",
      "engaging and informative",
    ),
  ]),
  "exchange-orientation": makeScript("exchange-orientation", "lecture", "Exchange program orientation talk for incoming high-school students", [
    turn(
      "Advisor",
      "lecturer_male",
      "Your host school may feel unfamiliar during the first week. Ask your counselor where to find academic support before you need it. Clubs are also a useful way to meet students who share your interests. You do not have to join immediately; attend a meeting, observe, and decide whether the group suits you.",
      "Give reassuring practical advice to new exchange students",
      "Warm, steady American school advisor speaking clearly and reassuringly during student orientation.",
      "measured",
      "welcoming and practical",
    ),
  ]),
  "ec-l24-urban-heat": makeScript("ec-l24-urban-heat", "lecture", "Environmental science lecture on the urban heat island effect and albedo", [
    turn(
      "Lecturer",
      "lecturer_female",
      "Cities are often several degrees warmer than nearby rural farmland, a pattern known as the urban heat island effect. Dark asphalt roads and tar roofs absorb solar radiation throughout the afternoon and release that stored heat slowly at night. By contrast, surfaces with high albedo—light-colored coatings or leafy tree canopies—reflect a much larger fraction of incoming sunlight before it turns into heat.",
      "Explain urban heat island effect and define albedo in context",
      "Clear, articulate American environmental science lecturer emphasizing key scientific terms naturally with measured classroom pacing.",
      "measured",
      "informative",
    ),
  ]),
  "ec-l26-printing-press": makeScript("ec-l26-printing-press", "lecture", "World history lecture on movable type and vernacular standardization", [
    turn(
      "Lecturer",
      "lecturer_male",
      "Before movable type reached Europe in the mid-fifteenth century, scribes copied books by hand, making even short volumes expensive luxuries reserved for scholars and clergy. Once printing presses lowered book costs, printers discovered a lucrative new market: everyday readers who preferred local languages like German, French, or English over Latin. As a result, spelling and grammar in vernacular languages gradually became more standardized.",
      "Trace historical cause and effect of the printing press",
      "Warm, authoritative American world history teacher delivering a clear classroom lecture with natural pauses between cause and effect.",
      "measured",
      "engaging and clear",
    ),
  ]),
  "ec-l27-unreliable-narrator": makeScript("ec-l27-unreliable-narrator", "lecture", "Literature lecture on identifying unreliable narrators", [
    turn(
      "Lecturer",
      "lecturer_female",
      "When reading first-person fiction, students often assume the narrator is simply telling the truth. Yet authors frequently build tension using an unreliable narrator—a speaker whose bias, limited knowledge, or self-interest distorts the story. Watch for moments when a narrator insists too forcefully on their own innocence while small background details quietly contradict their version of events.",
      "Explain literary concept of unreliable narrator and textual clues",
      "Articulate, engaging American literature teacher lecturing clearly with thoughtful pacing and crisp enunciation.",
      "measured",
      "thoughtful and clear",
    ),
  ]),
  "ec-study-l07-seedling-control": makeScript("ec-study-l07-seedling-control", "lecture", "Biology lab debrief explaining experimental control of temperature", [
    turn(
      "Lecturer",
      "lecturer_male",
      "In the first trial, seedlings next to the window grew taller, presumably because they received more light. That said, the thermostat showed that the window bench was also warmer. To isolate the role of light, we repeated the trial at a constant temperature and moved the lamps instead.",
      "Explain confounding variable and controlled follow-up trial",
      "Clear, analytical American science teacher explaining experimental design with natural pauses at transitions.",
      "measured",
      "analytical and clear",
    ),
  ]),
  "ec-study-l08-bike-path": makeScript("ec-study-l08-bike-path", "lecture", "Social studies lecture evaluating evidence for bike-path lighting", [
    turn(
      "Lecturer",
      "lecturer_female",
      "More cyclists used the riverside path after the city installed lighting. Because the count was taken in spring, however, warmer weather may also have encouraged people to ride. On the nearby unlit path, evening use rose too, though by a smaller amount. So the lights may have helped, but we can't attribute the entire rise to them.",
      "Demonstrate cautious interpretation of observational data",
      "Clear, balanced American social studies lecturer explaining evidence and caveats with natural academic cadence.",
      "measured",
      "objective and clear",
    ),
  ]),

  // =========================================================
  // EXPANSION: 3 NEW MULTI-SPEAKER DIALOGUES, 1 MATH, 2 LECTURES
  // =========================================================
  "ec-x-deadline-ext": makeScript("ec-x-deadline-ext", "dialogue", "Student asking history teacher for a brief deadline extension after an illness", [
    turn(
      "Student",
      "student_female",
      "Mr. Alvarez, I missed Tuesday's seminar because I had a fever, and I'm still finishing my document analysis. Would it be possible to turn it in on Friday instead of Thursday?",
      "Politely request a one-day extension with a valid reason",
      "Natural, polite American high-school student speaking earnestly after class.",
      "natural",
      "courteous and slightly apologetic",
    ),
    turn(
      "MrAlvarez",
      "teacher_male",
      "I can give you until Friday at three o'clock, Hannah, as long as you bring the attendance office note tomorrow morning so I can log the excused absence.",
      "Approve conditional extension clearly",
      "Supportive, organized American high-school teacher stating a clear condition calmly.",
      "natural",
      "understanding and clear",
    ),
    turn(
      "Student",
      "student_female",
      "Thank you—I already have the note in my folder, so I'll drop it by before first period.",
      "Confirm compliance with the condition",
      "Relieved, polite American high-school student confirming the plan naturally.",
      "natural",
      "relieved",
    ),
  ]),
  "ec-x-library-renewal": makeScript("ec-x-library-renewal", "dialogue", "Student asking librarian about renewing an overdue reference book", [
    turn(
      "Student",
      "student_male",
      "Hi, Ms. Brooks. My chemistry textbook is due today, and I still need it for this weekend's lab write-up. Can I renew it for another week?",
      "Ask to renew a library book",
      "Friendly, clear American high-school student speaking at the library desk.",
      "natural",
      "curious",
    ),
    turn(
      "MsBrooks",
      "teacher_female",
      "Let me check the hold list. Someone else requested this copy yesterday, so I can't extend the loan. However, we keep an identical reference edition behind the counter that you can use inside the library tomorrow morning.",
      "Decline renewal due to hold and offer an in-library alternative",
      "Helpful, clear American school librarian explaining policy calmly and offering a practical solution.",
      "natural",
      "helpful and matter-of-fact",
    ),
  ]),
  "ec-x-science-slides": makeScript("ec-x-science-slides", "dialogue", "Two students organizing roles for their environmental science presentation", [
    turn(
      "Noah",
      "student_male",
      "Chloe, I finished plotting the rainfall charts for our watershed slides, but my part is already running close to four minutes.",
      "Flag timing concern about presentation slides",
      "Natural American high-school student collaborating with a classmate in the media center.",
      "natural",
      "focused",
    ),
    turn(
      "Chloe",
      "student_female",
      "Since our total limit is six minutes, let's cut the raw monthly table and keep only the seasonal comparison graph. That way I'll still have two full minutes to explain our recommendations.",
      "Propose trimming detail to protect partner's speaking time",
      "Practical, collaborative American high-school student proposing a clear edit.",
      "natural",
      "constructive",
    ),
    turn(
      "Noah",
      "student_male",
      "Good call. I'll move the raw table into an appendix slide just in case Dr. Patel asks about specific months.",
      "Agree and add backup slide for Q&A",
      "Agreeable, thoughtful American high-school student wrapping up the plan.",
      "natural",
      "collaborative",
    ),
  ]),
  "ec-x-bus-rate": makeScript("ec-x-bus-rate", "math", "Math teacher reading a charter bus distance and rate word problem", [
    turn(
      "MathTeacher",
      "teacher_female",
      "A school charter bus travels to a science museum one hundred eighty miles away. For the first two hours, the bus averages fifty-five miles per hour before slowing down in city traffic. How many miles remain after those first two hours?",
      "Read distance-rate-time problem clearly",
      "Clear, deliberate American math teacher reading numbers and units with steady articulation.",
      "deliberate",
      "calm and didactic",
    ),
  ]),
  "ec-x-plate-tectonics": makeScript("ec-x-plate-tectonics", "lecture", "Earth science lecture comparing oceanic and continental crust at subduction zones", [
    turn(
      "Lecturer",
      "lecturer_male",
      "When an oceanic tectonic plate collides with a continental plate, the two slabs do not fold upward equally. Oceanic crust is thinner, yet it is composed of denser basalt rock, so it sinks beneath the lighter granite of the continental plate. As that descending slab heats up deep underground, trapped water lowers the melting point of surrounding rock, fueling chains of coastal volcanoes.",
      "Explain geological cause and effect of subduction and volcanism",
      "Articulate American earth-science teacher lecturing clearly with natural pauses between geological steps.",
      "measured",
      "informative",
    ),
  ]),
  "ec-x-budget-council": makeScript("ec-x-budget-council", "lecture", "Social studies civics talk on how the student council prioritizes annual club funds", [
    turn(
      "Lecturer",
      "lecturer_female",
      "Every autumn, our student council receives funding requests that total nearly twice its available budget. Rather than dividing the money equally among every club, the committee gives priority to equipment that can be reused across multiple school years, such as robotics kits or sheet music. Consumable items like event snacks usually require clubs to organize their own fundraisers.",
      "Explain resource allocation criteria and contrast reusable vs consumable expenses",
      "Clear, composed American social-studies teacher explaining school governance policy at a steady classroom pace.",
      "measured",
      "objective and clear",
    ),
  ]),

  // =========================================================
  // STUDY TOPIC LESSON EXAMPLES (14 concise studio examples)
  // =========================================================
  "topic-ex-01": makeScript("topic-ex-01", "directions", "Grammar lesson example for although", [
    turn("Teacher", "teacher_female", "Although the road was icy, the buses ran on time.", "Model academic sentence clearly", "Clear, didactic American English teacher pronouncing an example sentence naturally.", "measured"),
  ]),
  "topic-ex-02": makeScript("topic-ex-02", "directions", "Grammar lesson example for despite", [
    turn("Teacher", "teacher_male", "Despite the ice, the buses ran on time.", "Model academic sentence clearly", "Clear, didactic American English teacher pronouncing an example sentence naturally.", "measured"),
  ]),
  "topic-ex-03": makeScript("topic-ex-03", "directions", "Grammar lesson example for past perfect", [
    turn("Teacher", "teacher_female", "By the time Mia arrived, the class had already started.", "Model past perfect sequence", "Clear, didactic American English teacher pronouncing an example sentence naturally.", "measured"),
  ]),
  "topic-ex-04": makeScript("topic-ex-04", "directions", "Grammar lesson example for inverted conditional", [
    turn("Teacher", "teacher_male", "Had Mia left earlier, she would have caught the bus.", "Model formal conditional inversion", "Clear, didactic American English teacher pronouncing an example sentence naturally.", "measured"),
  ]),
  "topic-ex-05": makeScript("topic-ex-05", "directions", "Vocabulary lesson example for suggest vs establish", [
    turn("Teacher", "teacher_female", "The results suggest an improvement, but they do not establish its cause.", "Model academic hedging contrast", "Clear, didactic American English teacher pronouncing an example sentence naturally.", "measured"),
  ]),
  "topic-ex-06": makeScript("topic-ex-06", "directions", "Evidence lesson example for both vs only", [
    turn("Teacher", "teacher_male", "Attendance rose in both classes, but only one class changed its schedule.", "Model evidence scope contrast", "Clear, didactic American English teacher pronouncing an example sentence naturally.", "measured"),
  ]),
  "topic-ex-07": makeScript("topic-ex-07", "directions", "Listening example for before and until", [
    turn("Teacher", "teacher_female", "Before you upload the report, check the file name. Keep a copy until Friday.", "Model sequential instruction", "Clear, didactic American high-school teacher speaking calmly.", "measured"),
  ]),
  "topic-ex-08": makeScript("topic-ex-08", "directions", "Listening example for by and unless", [
    turn("Teacher", "teacher_male", "Hand in the worksheet by noon unless your group is still collecting data.", "Model deadline and exception", "Clear, didactic American high-school teacher speaking calmly.", "measured"),
  ]),
  "topic-ex-09": makeScript("topic-ex-09", "math", "Listening math example for flat fee and per student", [
    turn("Teacher", "teacher_female", "The club pays a flat fee of ten dollars, plus two dollars per student.", "Model linear cost phrasing", "Clear, deliberate American math teacher articulating numbers cleanly.", "deliberate"),
  ]),
  "topic-ex-10": makeScript("topic-ex-10", "math", "Listening math example for quarter and remaining", [
    turn("Teacher", "teacher_male", "Set aside a quarter of the samples and divide the remaining samples equally among three teams.", "Model fractional division phrasing", "Clear, deliberate American math teacher articulating fractions cleanly.", "deliberate"),
  ]),
  "topic-ex-11": makeScript("topic-ex-11", "dialogue", "Listening dialogue example for polite decline", [
    turn("Student", "student_female", "I'd love to join you, but I promised to help at the library.", "Model polite refusal with but", "Natural, friendly American high-school student speaking conversationally.", "natural"),
  ]),
  "topic-ex-12": makeScript("topic-ex-12", "dialogue", "Listening dialogue example for indirect request", [
    turn("Student", "student_male", "Would you mind sending the updated file before lunch?", "Model polite indirect request", "Natural, polite American high-school student speaking conversationally.", "natural"),
  ]),
  "topic-ex-13": makeScript("topic-ex-13", "lecture", "Listening lecture example for cause and effect", [
    turn("Lecturer", "lecturer_female", "Because the pond was shallower, it warmed faster. As a result, the algae grew earlier.", "Model cause-and-effect transition", "Articulate American science lecturer speaking clearly.", "measured"),
  ]),
  "topic-ex-14": makeScript("topic-ex-14", "lecture", "Listening lecture example for hedging caveat", [
    turn("Lecturer", "lecturer_male", "The results are promising. That said, we tested only one species.", "Model academic caveat with that said", "Articulate American science lecturer speaking clearly.", "measured"),
  ]),
};

export function getListeningScript(audioId: string): EltisListeningScript | undefined {
  return ELTIS_LISTENING_SCRIPTS[audioId];
}

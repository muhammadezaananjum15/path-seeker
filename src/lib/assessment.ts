export type PathKey = 'handsOn' | 'research' | 'creative' | 'people' | 'enterprise' | 'systems';

export const PATHS: Record<PathKey, { label: string; short: string; note: string }> = {
  handsOn: { label: 'Build & repair', short: 'Hands-on', note: 'You like making real things work.' },
  research: { label: 'Investigate & explain', short: 'Research', note: 'You enjoy finding the signal in a complex problem.' },
  creative: { label: 'Imagine & design', short: 'Creative', note: 'You make ideas clearer, more useful, or more beautiful.' },
  people: { label: 'Support & teach', short: 'People', note: 'You care about how work affects the people around it.' },
  enterprise: { label: 'Lead & persuade', short: 'Influence', note: 'You like shaping a direction and getting people moving.' },
  systems: { label: 'Organize & improve', short: 'Systems', note: 'You notice the details that make good work dependable.' },
};

export type AssessmentQuestion = {
  prompt: string;
  context: string;
  options: { label: string; scores: Partial<Record<PathKey, number>> }[];
};

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  { prompt: 'A team has a big, messy challenge. Where do you naturally start?', context: 'HOW YOU APPROACH A PROBLEM', options: [
    { label: 'Get close to the people dealing with it every day.', scores: { people: 3, research: 1 } },
    { label: 'Map what is happening and look for a pattern.', scores: { research: 3, systems: 1 } },
    { label: 'Try a small fix and see what it changes.', scores: { handsOn: 3, creative: 1 } },
    { label: 'Help the group agree on what to solve first.', scores: { enterprise: 3, people: 1 } },
  ] },
  { prompt: 'Which kind of progress gives you the most energy?', context: 'WHAT MAKES WORK FEEL USEFUL', options: [
    { label: 'A tool or process works better than it did yesterday.', scores: { handsOn: 2, systems: 2 } },
    { label: 'A difficult idea finally makes sense.', scores: { research: 3, creative: 1 } },
    { label: 'Someone feels more confident after you helped.', scores: { people: 3, enterprise: 1 } },
    { label: 'A rough idea becomes something people can use.', scores: { creative: 2, handsOn: 1, enterprise: 1 } },
  ] },
  { prompt: 'When a new tool arrives, what do you want to know first?', context: 'YOUR RELATIONSHIP WITH TECHNOLOGY', options: [
    { label: 'What it can actually do, and where it breaks.', scores: { research: 3, systems: 1 } },
    { label: 'Who it helps and whose work might change.', scores: { people: 2, research: 1, enterprise: 1 } },
    { label: 'How I could use it to make something new.', scores: { creative: 2, handsOn: 1, research: 1 } },
    { label: 'How to fit it into a real team’s day-to-day work.', scores: { systems: 2, people: 1, handsOn: 1 } },
  ] },
  { prompt: 'Which task would you choose for a free afternoon?', context: 'WHAT PULLS YOUR ATTENTION', options: [
    { label: 'Take apart a system and understand how it works.', scores: { handsOn: 2, research: 2 } },
    { label: 'Sketch, write, or design a few possible directions.', scores: { creative: 3, enterprise: 1 } },
    { label: 'Help someone learn a skill they have been putting off.', scores: { people: 3 } },
    { label: 'Make a plan that helps a shared project move forward.', scores: { enterprise: 2, systems: 2 } },
  ] },
  { prompt: 'What do people tend to rely on you for?', context: 'STRENGTHS YOU ALREADY USE', options: [
    { label: 'Finding what is missing in a complicated explanation.', scores: { research: 2, creative: 1, systems: 1 } },
    { label: 'Making an idea feel possible and getting it started.', scores: { enterprise: 3, creative: 1 } },
    { label: 'Staying with a practical problem until it is solved.', scores: { handsOn: 2, systems: 2 } },
    { label: 'Listening carefully and helping people work it out.', scores: { people: 3, research: 1 } },
  ] },
  { prompt: 'A good workday leaves you feeling…', context: 'THE KIND OF DAY YOU WANT MORE OF', options: [
    { label: 'Curious, because I learned something that changes my view.', scores: { research: 3 } },
    { label: 'Proud, because there is something real to show for it.', scores: { handsOn: 3, creative: 1 } },
    { label: 'Connected, because the work mattered to somebody.', scores: { people: 3 } },
    { label: 'Clear, because the moving pieces finally fit together.', scores: { systems: 3, enterprise: 1 } },
  ] },
  { prompt: 'When a plan changes halfway through, you usually…', context: 'HOW YOU HANDLE CHANGE', options: [
    { label: 'Look for the new information behind the change.', scores: { research: 2, systems: 1, people: 1 } },
    { label: 'Find a new angle others have not considered.', scores: { creative: 2, enterprise: 2 } },
    { label: 'Check in with the people who will feel the impact.', scores: { people: 3, systems: 1 } },
    { label: 'Adjust the steps and keep the work moving.', scores: { handsOn: 2, systems: 2 } },
  ] },
  { prompt: 'Which part of learning a new skill do you enjoy most?', context: 'HOW YOU LIKE TO GROW', options: [
    { label: 'Practising until I can make it work on my own.', scores: { handsOn: 3, systems: 1 } },
    { label: 'Seeing the principles behind it click into place.', scores: { research: 3, systems: 1 } },
    { label: 'Finding my own way to express or apply it.', scores: { creative: 3, enterprise: 1 } },
    { label: 'Sharing it with someone else once I understand it.', scores: { people: 3, creative: 1 } },
  ] },
  { prompt: 'Where would you like technology to make a difference?', context: 'WHAT YOU WANT WORK TO CHANGE', options: [
    { label: 'Remove repetitive work so people can do more thoughtful things.', scores: { systems: 2, people: 1, enterprise: 1 } },
    { label: 'Help us ask and answer better questions.', scores: { research: 3, creative: 1 } },
    { label: 'Give people more ways to communicate and create.', scores: { creative: 2, people: 1, handsOn: 1 } },
    { label: 'Make important services easier to reach and use.', scores: { people: 2, systems: 1, enterprise: 1 } },
  ] },
  { prompt: 'What would you most like a mentor to help you practise?', context: 'A NEXT STEP THAT FEELS DOABLE', options: [
    { label: 'Turning what I notice into evidence and insight.', scores: { research: 3, systems: 1 } },
    { label: 'Making a portfolio from small, finished projects.', scores: { creative: 2, handsOn: 2 } },
    { label: 'Talking about my strengths without underselling them.', scores: { enterprise: 2, people: 2 } },
    { label: 'Building a repeatable way to plan and follow through.', scores: { systems: 3, handsOn: 1 } },
  ] },
  { prompt: 'Which question would you happily spend time exploring?', context: 'CURIOSITY IS A CLUE', options: [
    { label: 'How do we know this system is fair and reliable?', scores: { research: 2, systems: 1, people: 1 } },
    { label: 'What would make this experience feel easier?', scores: { creative: 2, people: 2 } },
    { label: 'What is the simplest way to make this thing work?', scores: { handsOn: 2, systems: 2 } },
    { label: 'How could we bring the right people together?', scores: { enterprise: 2, people: 2 } },
  ] },
  { prompt: 'If AI handles more routine tasks, what would you like to do more of?', context: 'YOUR HUMAN SKILLS IN AN AI-SHAPED WORLD', options: [
    { label: 'Decide what matters and ask the next useful question.', scores: { research: 2, enterprise: 1, people: 1 } },
    { label: 'Make thoughtful things that feel distinctly human.', scores: { creative: 3, people: 1 } },
    { label: 'Build, test, and improve the tools people depend on.', scores: { handsOn: 2, systems: 2 } },
    { label: 'Support people through change and help them grow.', scores: { people: 3, enterprise: 1 } },
  ] },
];

export type QuizResult = { scores: Record<PathKey, number>; priorities: PathKey[] };

export function scoreAssessment(answers: number[]): QuizResult {
  const keys = Object.keys(PATHS) as PathKey[];
  const totals = Object.fromEntries(keys.map((key) => [key, 0])) as Record<PathKey, number>;
  const maximums = Object.fromEntries(keys.map((key) => [key, 0])) as Record<PathKey, number>;

  ASSESSMENT_QUESTIONS.forEach((question, questionIndex) => {
    const values = question.options.map((option) => option.scores);
    for (const key of keys) maximums[key] += Math.max(0, ...values.map((value) => value[key] || 0));
    const selected = question.options[answers[questionIndex]]?.scores;
    if (selected) for (const key of keys) totals[key] += selected[key] || 0;
  });

  const scores = Object.fromEntries(keys.map((key) => [key, maximums[key] ? Math.round((totals[key] / maximums[key]) * 100) : 0])) as Record<PathKey, number>;
  const priorities = [...keys].sort((a, b) => scores[b] - scores[a]);
  return { scores, priorities };
}

export const PATH_ROLES: Record<PathKey, string[]> = {
  handsOn: ['software engineer', 'cloud engineer', 'cybersecurity', 'QA engineer'],
  research: ['data analyst', 'AI researcher', 'machine learning', 'security analyst'],
  creative: ['product designer', 'UX designer', 'content designer', 'product marketing'],
  people: ['learning designer', 'customer success', 'technical educator', 'product manager'],
  enterprise: ['product manager', 'business analyst', 'growth marketing', 'solutions engineer'],
  systems: ['QA engineer', 'data operations', 'project coordinator', 'security compliance'],
};

export const PATH_TAGS: Record<PathKey, string[]> = {
  handsOn: ['softwaredevelopment', 'webdev', 'career'],
  research: ['ai', 'datascience', 'career'],
  creative: ['design', 'ux', 'career'],
  people: ['career', 'education', 'product'],
  enterprise: ['product', 'business', 'career'],
  systems: ['productivity', 'ai', 'career'],
};

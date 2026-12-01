import { generateJson } from './aiClient.js';

const pathKeys = ['handsOn', 'research', 'creative', 'people', 'enterprise', 'systems'];

// Canonical answer weights mirror frontend/src/lib/assessment.ts. The API accepts
// only option indices and always calculates scores here, never from client scores.
const optionWeights = [
  [[0,1,0,3,0,0],[0,3,0,0,0,1],[3,0,1,0,0,0],[1,0,0,1,3,0]],
  [[2,0,0,0,0,2],[0,3,1,0,0,0],[0,0,0,3,1,0],[1,0,2,0,1,0]],
  [[0,3,0,0,0,1],[0,1,0,2,1,0],[1,1,2,0,0,0],[1,0,0,0,0,2]],
  [[2,2,0,0,0,0],[0,0,3,0,1,0],[0,0,0,3,0,0],[0,0,0,0,2,2]],
  [[0,2,1,0,0,1],[0,0,1,0,3,0],[2,0,0,0,0,2],[0,1,0,3,0,0]],
  [[0,3,0,0,0,0],[3,0,1,0,0,0],[0,0,0,3,0,0],[0,0,0,0,1,3]],
  [[0,2,0,1,0,1],[0,0,2,0,2,0],[1,0,0,3,0,1],[2,0,0,0,0,2]],
  [[3,0,0,0,0,1],[0,3,0,0,0,1],[0,0,3,0,1,0],[0,0,1,3,0,0]],
  [[0,0,0,1,1,2],[0,3,1,0,0,0],[1,0,2,1,0,0],[0,0,0,2,1,1]],
  [[0,3,0,0,0,1],[2,0,2,0,0,0],[0,0,0,2,2,0],[1,0,0,0,0,3]],
  [[1,2,0,1,0,0],[0,0,2,2,0,0],[2,0,0,0,0,2],[2,0,0,0,2,0]],
  [[0,2,0,1,1,0],[1,0,3,0,0,0],[0,0,0,1,0,2],[1,0,0,3,1,0]],
];

export function validateAndScoreAnswers(answers) {
  if (!Array.isArray(answers) || answers.length !== optionWeights.length ||
      answers.some((answer, index) => !Number.isInteger(answer) || answer < 0 || answer >= optionWeights[index].length)) {
    return null;
  }

  const totals = Object.fromEntries(pathKeys.map((key) => [key, 0]));
  const maximums = Object.fromEntries(pathKeys.map((key) => [key, 0]));
  optionWeights.forEach((options, questionIndex) => {
    pathKeys.forEach((key, dimensionIndex) => {
      maximums[key] += Math.max(...options.map((option) => option[dimensionIndex]));
      totals[key] += options[answers[questionIndex]][dimensionIndex];
    });
  });
  const scores = Object.fromEntries(pathKeys.map((key) => [key, Math.round((totals[key] / maximums[key]) * 100)]));
  const priorities = [...pathKeys].sort((a, b) => scores[b] - scores[a]);
  return { scores, priorities };
}

const pathLabels = {
  handsOn: 'building and repairing',
  research: 'investigating and explaining',
  creative: 'imagining and designing',
  people: 'supporting and teaching',
  enterprise: 'leading and persuading',
  systems: 'organizing and improving',
};

const FALLBACK_CAREERS = {
  handsOn: {
    title: 'Full-Stack Software & AI Engineer',
    fitReason: 'Combines hands-on system building with shipping tangible tools people rely on daily.',
    salaryRange: '$95k – $165k',
    demandLevel: 'High Demand',
    keySkills: ['TypeScript', 'Next.js / React', 'Node.js & APIs', 'AI Integration'],
    firstProject: 'Build and deploy a small full-stack utility app with a live API and README.',
  },
  research: {
    title: 'AI Evaluation & Data Analyst',
    fitReason: 'Turns ambiguous questions and raw datasets into clear, evidence-backed decisions.',
    salaryRange: '$85k – $145k',
    demandLevel: 'Fast Growing',
    keySkills: ['Python / SQL', 'Data Storytelling', 'LLM Evaluation', 'Experimentation'],
    firstProject: 'Analyze a public dataset and publish a 5-chart findings notebook on GitHub.',
  },
  creative: {
    title: 'Product & UX Designer',
    fitReason: 'Shapes complex technology into clear, human-centered flows and interactive interfaces.',
    salaryRange: '$90k – $150k',
    demandLevel: 'Steady Demand',
    keySkills: ['Figma', 'Information Architecture', 'Prototyping', 'Design Systems'],
    firstProject: 'Redesign one confusing onboarding flow and document every trade-off.',
  },
  people: {
    title: 'Developer Advocate & Technical Educator',
    fitReason: 'Bridges engineering teams and learners through clear docs, demos, and workshops.',
    salaryRange: '$85k – $140k',
    demandLevel: 'Growing',
    keySkills: ['Technical Writing', 'Live Demos', 'Community Enablement', 'API Docs'],
    firstProject: 'Write a step-by-step tutorial with a working starter repo for a trending tool.',
  },
  enterprise: {
    title: 'Technical Product Manager',
    fitReason: 'Connects customer pain points, engineering trade-offs, and measurable business outcomes.',
    salaryRange: '$110k – $175k',
    demandLevel: 'High Demand',
    keySkills: ['Product Strategy', 'User Discovery', 'Prioritization', 'Metrics & SQL'],
    firstProject: 'Write a 1-page product spec for an AI feature and validate it with 3 users.',
  },
  systems: {
    title: 'Cloud, DevOps & Security Engineer',
    fitReason: 'Keeps deployments, pipelines, and infrastructure reliable, observable, and secure.',
    salaryRange: '$105k – $170k',
    demandLevel: 'High Demand',
    keySkills: ['Docker & CI/CD', 'Cloud (AWS/GCP)', 'Observability', 'App Security'],
    firstProject: 'Containerize a web app and automate tests + deployment via GitHub Actions.',
  },
};

function buildFallbackPlan(priorities) {
  const [first, second, third] = priorities.map((key) => pathLabels[key]);
  const guidance = `Your answers lean strongly toward ${first}, with ${second} and ${third} close behind. Roles that blend these strengths let you use AI as leverage while keeping human judgement, context, and execution at the center. Pick one role below, inspect two real job descriptions, and ship a focused 7-day project to test how the day-to-day work feels.`;

  const recommendedCareers = priorities.slice(0, 3).map((key) => FALLBACK_CAREERS[key]);
  const roadmap = [
    {
      phase: 'Days 1–30',
      focus: `Explore ${pathLabels[priorities[0]]}`,
      action: `Study 5 real job posts for ${recommendedCareers[0].title}, list recurring skills, and complete one foundational tutorial.`,
    },
    {
      phase: 'Days 31–60',
      focus: 'Ship a proof-of-work project',
      action: recommendedCareers[0].firstProject,
    },
    {
      phase: 'Days 61–90',
      focus: 'Publish, refine & connect',
      action: 'Share your project write-up on GitHub and LinkedIn, request feedback from 2 practitioners, and tailor your portfolio.',
    },
  ];

  return { guidance, recommendedCareers, roadmap, guidanceProvider: 'rules' };
}

export async function generateCareerPathGuidance(priorities, scores) {
  const ranked = priorities
    .slice(0, 3)
    .map((key) => `${pathLabels[key]} (${scores[key]}/100)`)
    .join(', ');

  const prompt = `You are a senior tech career strategist for PathSeeker.
The user's top three work-interest dimensions from their 12-question assessment are: ${ranked}.
All 6 dimension scores (0-100): ${JSON.stringify(scores)}.

Return ONLY valid JSON (no markdown fences) matching this exact schema:
{
  "guidance": "3-4 concise, encouraging, practical sentences interpreting their specific combination of strengths and how to meet an AI-shaped job market.",
  "recommendedCareers": [
    {
      "title": "Specific role title",
      "fitReason": "1-2 sentences explaining why their top dimensions fit this role",
      "salaryRange": "$XXk – $XXXk",
      "demandLevel": "High Demand | Fast Growing | Steady Demand",
      "keySkills": ["Skill 1", "Skill 2", "Skill 3", "Skill 4"],
      "firstProject": "One concrete 1-week starter project they can build and show"
    }
  ],
  "roadmap": [
    { "phase": "Days 1–30", "focus": "Short title", "action": "Concrete action step" },
    { "phase": "Days 31–60", "focus": "Short title", "action": "Concrete action step" },
    { "phase": "Days 61–90", "focus": "Short title", "action": "Concrete action step" }
  ]
}
Provide exactly 3 recommendedCareers and 3 roadmap items. Do not claim to measure aptitude or guarantee hiring.`;

  try {
    const aiResult = await generateJson({ prompt, maxOutputTokens: 1100, temperature: 0.45 });
    if (aiResult?.data?.guidance && Array.isArray(aiResult.data.recommendedCareers) && aiResult.data.recommendedCareers.length > 0) {
      return {
        guidance: String(aiResult.data.guidance).slice(0, 2400),
        recommendedCareers: aiResult.data.recommendedCareers.slice(0, 3),
        roadmap: Array.isArray(aiResult.data.roadmap) ? aiResult.data.roadmap.slice(0, 3) : buildFallbackPlan(priorities).roadmap,
        guidanceProvider: aiResult.provider,
      };
    }
  } catch (error) {
    console.warn(`[Career path guidance] AI request unavailable: ${error.message}`);
  }

  return buildFallbackPlan(priorities);
}

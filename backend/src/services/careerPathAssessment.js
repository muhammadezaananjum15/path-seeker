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

function fallbackGuidance(priorities) {
  const [first, second, third] = priorities.map((key) => pathLabels[key]);
  return `Your answers lean toward ${first}, with ${second} and ${third} close behind. Explore one role that combines those themes, read a few current job descriptions, and try a small project that gives you evidence about the day-to-day work. This map is a reflection prompt, not a prediction of ability or hiring outcomes.`;
}

async function requestGeminiGuidance(priorities, scores) {
  const agentPlatformKey = process.env.GOOGLE_AGENT_PLATFORM_API_KEY;
  const apiKey = agentPlatformKey || process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  const ranked = priorities.slice(0, 3).map((key) => `${pathLabels[key]} (${scores[key]}/100)`).join(', ');
  const endpoint = agentPlatformKey
    ? 'https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-3.8-flash:generateContent'
    : 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent';
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: `You are a careful career guide. Using the user's interest themes (${ranked}), write 3 short sentences: interpret the combination, name two kinds of roles to explore, and give one small next step. Do not claim to measure aptitude or predict employment.` }] }],
      generationConfig: { maxOutputTokens: 240, temperature: 0.5 },
    }),
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) return null;
  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('').trim();
  return text && text.length <= 2400 ? text : null;
}

export async function generateCareerPathGuidance(priorities, scores) {
  try {
    const guidance = await requestGeminiGuidance(priorities, scores);
    if (guidance) return { guidance, guidanceProvider: 'gemini' };
  } catch (error) {
    console.warn(`[Career path guidance] Gemini request unavailable: ${error.message}`);
  }
  return { guidance: fallbackGuidance(priorities), guidanceProvider: 'rules' };
}

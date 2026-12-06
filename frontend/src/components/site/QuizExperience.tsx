'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ASSESSMENT_QUESTIONS, PATHS, PathKey, QuizResult, scoreAssessment } from '../../lib/assessment';
import { Recommendations } from './Recommendations';

type RecommendedCareer = {
  title: string;
  fitReason: string;
  keySkills?: string[];
  firstProject?: string;
};

type RoadmapStep = {
  phase: string;
  focus: string;
  action: string;
};

type RecommendedResource = { resourceId: string; title: string; category: string; heading?: string; excerpt: string };

type EnrichedResult = QuizResult & {
  guidance?: string;
  guidanceProvider?: string;
  recommendedCareers?: RecommendedCareer[];
  roadmap?: RoadmapStep[];
  resourceRecommendations?: RecommendedResource[];
  assessmentId?: string;
};

const axes: PathKey[] = ['handsOn', 'research', 'creative', 'people', 'enterprise', 'systems'];

const PROVIDER_LABELS: Record<string, string> = {
  gemini: 'PERSONALIZED CAREER GUIDE',
  'agent-platform': 'PERSONALIZED CAREER GUIDE',
  claude: 'PERSONALIZED CAREER GUIDE',
  rules: 'PERSONALIZED CAREER GUIDE',
};

function RadarMap({ scores, priorities }: { scores: Record<PathKey, number>; priorities: PathKey[] }) {
  const cx = 182; const cy = 163; const radius = 108;
  const point = (index: number, value: number) => {
    const angle = -Math.PI / 2 + (Math.PI * 2 * index) / axes.length;
    const distance = radius * (value / 100);
    return [cx + Math.cos(angle) * distance, cy + Math.sin(angle) * distance] as const;
  };
  const polygon = (scale: number) => axes.map((_, index) => point(index, scale * 100).join(',')).join(' ');
  const data = axes.map((key, index) => point(index, scores[key]).join(',')).join(' ');

  return <svg className="radar-map" viewBox="0 0 364 332" role="img" aria-label={`Your strongest work themes are ${priorities.slice(0, 3).map((key) => PATHS[key].label).join(', ')}`}>
    {[25, 50, 75, 100].map((level) => <polygon key={level} points={polygon(level / 100)} className="radar-grid" />)}
    {axes.map((key, index) => { const [x, y] = point(index, 100); const [lx, ly] = point(index, 121); return <g key={key}><line x1={cx} y1={cy} x2={x} y2={y} className="radar-axis"/><text x={lx} y={ly} textAnchor={lx < cx - 10 ? 'end' : lx > cx + 10 ? 'start' : 'middle'} dominantBaseline="middle" className="radar-label">{PATHS[key].short}</text></g>; })}
    <polygon points={data} className="radar-result" />
    {axes.map((key, index) => { const [x, y] = point(index, scores[key]); return <circle key={key} cx={x} cy={y} r="3.5" className="radar-point" />; })}
    <circle cx={cx} cy={cy} r="2" className="radar-origin" />
  </svg>;
}

export function QuizExperience() {
  const [answers, setAnswers] = useState<number[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [result, setResult] = useState<EnrichedResult | null>(null);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((response) => setHasSession(response.ok))
      .catch(() => setHasSession(false));
    try {
      const stored = localStorage.getItem('pathseeker-assessment-v2');
      if (stored) {
        const value = JSON.parse(stored) as { answers: number[]; result: EnrichedResult };
        if (Array.isArray(value.answers) && value.answers.length === ASSESSMENT_QUESTIONS.length) {
          setAnswers(value.answers);
          setResult(value.result);
        }
      }
    } catch { /* A saved assessment is optional. */ }
    setReady(true);
  }, []);

  async function saveAssessment(answerSet: number[], calculated: QuizResult) {
    setSaving(true);
    setSaveMessage(hasSession ? 'Preparing your guidance and saving your map…' : 'Preparing your personalized career guidance…');
    try {
      const response = await fetch('/api/career-path', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: answerSet }),
      });
      const data = await response.json() as {
        success?: boolean;
        message?: string;
        assessment?: EnrichedResult & { _id?: string };
      };
      if (!response.ok || !data.assessment) throw new Error(data.message || 'The map could not be saved.');
      const updated: EnrichedResult = { ...calculated, ...data.assessment, assessmentId: data.assessment._id };
      setHasSession(Boolean(data.assessment._id));
      setResult(updated);
      localStorage.setItem('pathseeker-assessment-v2', JSON.stringify({ answers: answerSet, result: updated }));
      setSaveMessage(data.assessment._id ? 'Your career map and guidance are saved to your PathSeeker account.' : 'Your career guidance is ready. Create an account to save this map to your profile.');
    } catch (error) {
      setSaveMessage(error instanceof Error ? `${error.message} Your result remains saved in this browser.` : 'Your result remains saved in this browser.');
    } finally {
      setSaving(false);
    }
  }

  async function selectAnswer(optionIndex: number) {
    const updated = [...answers.slice(0, questionIndex), optionIndex];
    setAnswers(updated);
    if (questionIndex === ASSESSMENT_QUESTIONS.length - 1) {
      const calculated = scoreAssessment(updated);
      setResult(calculated);
      localStorage.setItem('pathseeker-assessment-v2', JSON.stringify({ answers: updated, result: calculated }));
      window.setTimeout(() => document.getElementById('your-map')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
      await saveAssessment(updated, calculated);
    } else {
      setQuestionIndex((index) => index + 1);
    }
  }

  function restart() {
    setAnswers([]);
    setQuestionIndex(0);
    setResult(null);
    setSaveMessage('');
    setSaving(false);
    localStorage.removeItem('pathseeker-assessment-v2');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (!ready) return <main className="quiz-screen" aria-busy="true" />;

  if (result) {
    const priorities = result.priorities;
    const providerLabel = PROVIDER_LABELS[result.guidanceProvider || 'rules'] || 'PERSONALIZED CAREER GUIDE';
    return <main className="quiz-results" id="your-map">
      <section className="result-intro"><div className="result-topline"><span className="eyebrow">YOUR PATHSEEKER MAP / 01</span><button type="button" onClick={restart}>RETAKE THE QUIZ ↗</button></div><p className="result-kicker">A useful pattern to explore — not a label to live up to.</p><h1>Your top three<br />ways into <span>work.</span></h1><p className="result-explainer">These priorities reflect what you said gives work meaning. They are starting points, not a prediction of what you can or cannot do.</p></section>
      <section className="result-visual"><div className="radar-wrap"><div className="radar-caption"><span className="eyebrow">INTEREST MAP / 06 DIMENSIONS</span><span>YOUR ANSWERS, MAPPED</span></div><RadarMap scores={result.scores} priorities={priorities} /></div><ol className="priority-list">{priorities.slice(0, 3).map((key, index) => <li key={key}><span className="priority-index">0{index + 1}</span><div><h2>{PATHS[key].label}</h2><p>{PATHS[key].note}</p></div><span className="priority-score">{result.scores[key]}<small>/100</small></span></li>)}</ol></section>
      <section className="result-directions"><span className="eyebrow">ROLES TO READ ABOUT</span><div>{priorities.slice(0, 3).flatMap((key) => PATH_ROLES_FOR_RESULT[key].slice(0, 2).map((role) => <Link href={`/careers?path=${key}`} key={role}>{role}<span>↗</span></Link>))}</div></section>

      {saving && !result.guidance && (
        <section className="result-guidance">
          <span className="eyebrow">GENERATING PERSONALIZED GUIDANCE…</span>
          <p>Using your six interest dimensions to prepare career ideas and a 90-day action plan.</p>
        </section>
      )}

      {result.guidance && (
        <section className="result-guidance">
          <span className="eyebrow">CAREER GUIDANCE / {providerLabel}</span>
          <p>{result.guidance}</p>
        </section>
      )}

      {Array.isArray(result.recommendedCareers) && result.recommendedCareers.length > 0 && (
        <section className="result-careers">
          <div className="result-careers-head">
            <span className="eyebrow">CAREER DIRECTIONS / {providerLabel}</span>
            <h2>Careers that fit your <span>pattern.</span></h2>
          </div>
          <div className="result-career-grid">
            {result.recommendedCareers.map((career, idx) => (
              <article className="result-career-card" key={career.title}>
                <div className="result-career-meta">
                  <span>0{idx + 1}</span>
                </div>
                <h3>{career.title}</h3>
                <p>{career.fitReason}</p>
                {Array.isArray(career.keySkills) && career.keySkills.length > 0 && (
                  <div className="career-skill-list">
                    {career.keySkills.map((skill) => <span key={skill}>{skill}</span>)}
                  </div>
                )}
                {career.firstProject && (
                  <div className="career-starter">
                    <strong>7-DAY STARTER PROJECT</strong>
                    <span>{career.firstProject}</span>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {Array.isArray(result.roadmap) && result.roadmap.length > 0 && (
        <section className="result-roadmap">
          <span className="eyebrow">YOUR 90-DAY ACTION ROADMAP</span>
          <div className="roadmap-grid">
            {result.roadmap.map((step) => (
              <article key={step.phase}>
                <span>{step.phase}</span>
                <h3>{step.focus}</h3>
                <p>{step.action}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="result-roadmap">
        <span className="eyebrow">FROM THE PATHSEEKER LIBRARY</span>
        {result.resourceRecommendations?.length ? <div className="roadmap-grid">{result.resourceRecommendations.map((resource, index) => <article key={`${resource.resourceId}-${index}`}><span>{resource.category}{resource.heading ? ` / ${resource.heading}` : ''}</span><h3>{resource.title}</h3><p>{resource.excerpt}</p><Link href={`/resources?search=${encodeURIComponent(resource.title)}`}>EXPLORE THIS SOURCE ↗</Link></article>)}</div> : <p>There are no matching library resources for this career map yet.</p>}
      </section>

      <section className="result-reflection"><div><span className="section-number">HOW TO READ YOUR MAP</span><h2>A useful signal,<br/>not a score of your potential.</h2><p>Each dimension is scaled against the answers in this check-in. The ranking shows which kinds of contribution came through most strongly in your choices; it does not measure your ability, experience, or chances of getting hired.</p></div><ol><li><span>01</span>Read your top three themes and notice which one feels familiar.</li><li><span>02</span>Open a role that draws on that kind of work and check the actual tasks.</li><li><span>03</span>Pick one small project or skill to explore before making a larger decision.</li></ol></section>
      <section className="results-feed"><div className="results-feed-heading"><span className="eyebrow">A LITTLE CONTEXT FOR YOUR NEXT STEP</span><h2>Real openings.<br /><span>Useful perspectives.</span></h2><p>Fresh roles and articles picked for the interests you named.</p></div><Recommendations priorities={priorities.slice(0, 3)} /></section>
      <section className="result-save"><div><p>Want to keep this map as your path evolves?</p>{result.assessmentId ? <span className="result-local-note">SAVED TO YOUR ACCOUNT</span> : hasSession ? <button type="button" disabled={saving} onClick={() => void saveAssessment(answers, result)}>{saving ? 'SAVING…' : 'Save to account ↗'}</button> : <Link href="/register?next=account">Create an account <span>↗</span></Link>}<span className="result-local-note">{saveMessage || 'Your current result is saved in this browser.'}</span></div><button className="result-retake" type="button" onClick={restart}>TAKE THE QUIZ AGAIN <span>↗</span></button></section>
    </main>;
  }

  const question = ASSESSMENT_QUESTIONS[questionIndex];
  return <main className="quiz-screen" data-section="direction">
    <section className="quiz-intro"><div><span className="eyebrow">A CAREER CHECK-IN / 4 MINUTES</span><h1>Not a test.<br />A way to notice<br /><span>what matters.</span></h1></div><p>AI is changing tasks across the tech industry. Your interests, judgement, imagination, and care for people can help you choose where to meet that change.</p></section>
    <section className="question-stage" aria-live="polite"><div className="question-progress"><span>QUESTION {String(questionIndex + 1).padStart(2, '0')} <i> / {String(ASSESSMENT_QUESTIONS.length).padStart(2, '0')}</i></span><div><span style={{ width: `${((questionIndex + 1) / ASSESSMENT_QUESTIONS.length) * 100}%` }} /></div><span>{Math.round(((questionIndex + 1) / ASSESSMENT_QUESTIONS.length) * 100)}%</span></div><div className="question-copy" key={questionIndex}><span className="eyebrow">{question.context}</span><h2>{question.prompt}</h2><div className="question-options">{question.options.map((option, index) => <button key={option.label} type="button" onClick={() => selectAnswer(index)}><span className="option-index">{String.fromCharCode(65 + index)}</span><span>{option.label}</span><i>↗</i></button>)}</div></div><div className="question-controls">{questionIndex > 0 ? <button type="button" onClick={() => setQuestionIndex((index) => index - 1)}>← BACK</button> : <span>THERE ARE NO WRONG ANSWERS</span>}<span>{String(answers.length).padStart(2, '0')} ANSWERED</span></div></section>
    <p className="quiz-privacy">Your answers stay on this device unless you choose to create an account and save your map.</p>
    <section className="quiz-guide"><div className="quiz-guide-head"><span className="section-number">BEFORE YOU ANSWER</span><h2>Your map is a beginning,<br/>not a label.</h2><p>The check-in is designed to help you notice what kinds of work you enjoy. There are no right answers and no preferred personality type. Choose the response that feels closest to how you would genuinely approach the situation.</p></div><div className="quiz-guide-paths">{axes.map((key) => <article key={key}><span>{PATHS[key].short}</span><h3>{PATHS[key].label}</h3><p>{PATHS[key].note}</p></article>)}</div><div className="quiz-guide-details"><article><h3>How are results calculated?</h3><p>Your selections contribute to six interest dimensions. Each theme is scaled to its possible range in this check-in, then the strongest themes are shown first. A close result can mean more than one kind of work appeals to you.</p></article><article><h3>Does the map say what job I should take?</h3><p>No. It does not test ability or predict the job market. Use it to choose what to research next, compare that idea with current role requirements, and change direction as you learn.</p></article><article><h3>Where do my answers go?</h3><p>The result is saved in this browser so you can return to it. Your answers are not sent to a service unless you choose to create an account and save your map.</p></article></div></section>
  </main>;
}

const PATH_ROLES_FOR_RESULT: Record<PathKey, string[]> = {
  handsOn: ['Software engineer', 'Cloud engineer'],
  research: ['Data analyst', 'AI researcher'],
  creative: ['Product designer', 'UX designer'],
  people: ['Technical educator', 'Product manager'],
  enterprise: ['Product manager', 'Solutions engineer'],
  systems: ['QA engineer', 'Security analyst'],
};

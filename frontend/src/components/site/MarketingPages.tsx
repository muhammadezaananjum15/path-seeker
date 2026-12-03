import Link from 'next/link';
import { PathKey } from '../../lib/assessment';
import { HotTopicsAndRepos } from './HotTopicsAndRepos';
import { Recommendations } from './Recommendations';
import { VideoFeed } from './VideoFeed';
import { DatabaseCareerList } from './DatabaseCareerList';
import { DatabasePublishedContent } from './DatabasePublishedContent';

const articles = [
  { slug: 'ai-is-a-tool-not-a-career-plan', section: '01 / THE BIG QUESTION', title: 'AI is a tool, not a career plan.', dek: 'A better way to think about a fast-moving industry is to look at the work around the tools.', minutes: '5 MIN READ', body: [
    'It is reasonable to feel unsettled when a tool can do something that used to take a person an afternoon. But a tool doing a task is not the same as a whole profession disappearing. Jobs are made of many tasks: deciding what matters, understanding a real problem, making trade-offs, working with people, and taking responsibility for the result.',
    'That does not mean every role stays the same. It means a useful question is changing. Instead of asking “Will AI take this job?”, ask: “Which parts of this work are changing, and what skills help someone do the rest well?”',
    'Start close to what you can observe. Read job descriptions. Talk to someone doing the work. Notice where they use judgement, context, taste, care, or accountability. Then try a small project that lets you practise one of those skills beside a new tool.',
    'You do not have to predict the whole industry to make a thoughtful next move. You can stay curious, build evidence, and adjust as the work becomes clearer.'
  ] },
  { slug: 'your-first-tech-role-is-not-your-last', section: '02 / ROOM TO CHANGE', title: 'Your first tech role is not your last.', dek: 'A first job can be a place to learn, not a permanent definition of who you are.', minutes: '4 MIN READ', body: [
    'The pressure to pick the perfect role can make every decision feel bigger than it is. A first role is one way to learn how a team works, what you enjoy doing, and what you want to understand next.',
    'People move between technical and nontechnical work all the time. A support role can grow into operations. Design can lead toward research. Writing can become product education. The useful through-line is often a way of thinking, not a title.',
    'Choose a next step that gives you something to build on: a skill, a project, a mentor, or a clearer sense of what you want to try. You can carry that learning with you if your direction changes.'
  ] },
  { slug: 'skills-that-travel-through-change', section: '03 / SKILLS THAT TRAVEL', title: 'The skills that travel through change.', dek: 'Tools change quickly. Clear thinking, communication, and follow-through make the transition easier.', minutes: '6 MIN READ', body: [
    'Learning a new tool matters. So does knowing what to ask it, checking whether its output is sound, and explaining what should happen next. Those are not separate from technical work; they are part of doing it well.',
    'Practise by making something small and showing your process. What problem were you solving? What did you try? What did you check? What would you improve? That story helps another person understand how you work, not only which software you have opened.',
    'A useful skill is one you can take into a new context. Keep a record of the moments you clarified a problem, made a process easier, helped a team decide, or caught an important detail. Those examples can point toward more than one role.'
  ] },
  { slug: 'choose-a-first-role-without-a-perfect-plan', section: '04 / A FIRST DIRECTION', title: 'Choose a first role without a perfect plan.', dek: 'Use small, practical signals to choose a next step while the future is still uncertain.', minutes: '5 MIN READ', body: [
    'A first role does not have to answer every question about who you will become. It can be a place to learn how teams work, what kinds of problems hold your attention, and which skills you want to carry forward.',
    'Start with the work, not the job title. Read a few descriptions and underline the tasks that sound interesting. Look for patterns: explaining complex ideas, checking details, building prototypes, helping people solve problems, or improving a process.',
    'Then look for one piece of evidence. A short project, a class, a volunteer task, or a conversation with someone in the role can tell you more than another hour of guessing. Keep the experiment small enough that you can finish it and reflect on what you learned.',
    'Your first direction is useful when it gives you practice and information. You are allowed to adjust it when the work teaches you something new.'
  ] },
  { slug: 'a-small-project-that-shows-how-you-think', section: '05 / LEARN BY MAKING', title: 'A small project can show how you think.', dek: 'A finished, clearly explained project is often more useful than an ambitious idea left half-built.', minutes: '6 MIN READ', body: [
    'Choose a problem you can describe in one sentence. It might be a confusing sign-up form, a public dataset you want to understand, or a repetitive task that could be easier. A useful project begins with a real question and a clear boundary.',
    'Make one version, then show your reasoning. What did you notice? Which option did you try first? What did you check? What changed after someone else looked at it? These details make the work legible to a person who was not there while you made it.',
    'Use tools that help you finish the work. AI can help you brainstorm, explain unfamiliar code, or draft alternatives, but review the output and make your own choices visible. Your judgement is part of the project.',
    'A small project does not have to be impressive to be informative. It should be complete enough to discuss and honest about what you would improve next.'
  ] },
  { slug: 'read-a-job-post-for-the-work-inside-it', section: '06 / READ BETWEEN THE LINES', title: 'Read a job post for the work inside it.', dek: 'Separate essentials from wish lists and look for the problems the team actually needs solved.', minutes: '5 MIN READ', body: [
    'Job descriptions can make a role feel like a long list of reasons to opt out. Read them in passes. First, find the core responsibilities. Next, notice which skills are described as required and which are preferred. Finally, look for the outcomes the team wants from the person.',
    'Translate each responsibility into an activity. “Own reporting” might mean cleaning data, checking assumptions, and explaining a result. “Support customers” may involve listening closely, diagnosing issues, and noticing recurring friction.',
    'If you meet the central work but not every preferred tool, consider whether your experience can transfer. Be honest about gaps and specific about how you would learn. If the role is unclear, write down questions to ask before you invest in an application.',
    'A job post is a starting document, not a verdict on your potential. Use it to decide what to investigate, then check the original listing for current details.'
  ] },
];

const careerLenses: { key: PathKey; title: string; description: string; examples: string; firstTry: string }[] = [
  { key: 'handsOn', title: 'Build and maintain', description: 'Make software, infrastructure, and devices work reliably. The work can mean writing code, setting up cloud services, testing a release, or fixing a problem that blocks a team.', examples: 'Software development · Cloud · QA · Cybersecurity', firstTry: 'Build a tiny useful tool, then ask someone to test it.' },
  { key: 'research', title: 'Investigate and explain', description: 'Find patterns, check assumptions, and make complicated information easier to use. This can happen in data analysis, user research, product insight, or technical investigation.', examples: 'Data analysis · User research · AI evaluation · Analytics', firstTry: 'Take one public dataset and write down what it can and cannot tell you.' },
  { key: 'creative', title: 'Imagine and design', description: 'Turn an idea into an experience people can understand. Designers and creative technologists shape flows, language, prototypes, and the small details that make a product feel coherent.', examples: 'Product design · UX · Content design · Prototyping', firstTry: 'Improve one confusing screen and explain each design choice.' },
  { key: 'people', title: 'Support and teach', description: 'Help people use technology well. Listen to the problem behind a question, teach a new process, improve onboarding, or help a customer and product team understand each other.', examples: 'Technical education · Customer success · Enablement · Support', firstTry: 'Write a short guide that helps someone complete a task they find difficult.' },
  { key: 'enterprise', title: 'Lead and connect', description: 'Connect customer needs, business goals, and technical possibilities. Product, project, and solutions roles often involve making trade-offs clear and helping different groups move together.', examples: 'Product management · Business analysis · Solutions · Operations', firstTry: 'Map a small project from user need to decision, delivery, and feedback.' },
  { key: 'systems', title: 'Organise and improve', description: 'Make the moving parts more dependable. Systems work includes quality, process improvement, access and security, release coordination, and finding the gap before it affects someone.', examples: 'Quality assurance · Security operations · Process · Compliance', firstTry: 'Document a repeatable process and identify one step that could fail.' },
];

function Arrow() { return <span className="arrow" aria-hidden="true">↗</span>; }

export function HomePage() {
  return <main className="home-page">
    <section className="home-hero" data-section="direction">
      <div className="hero-topline"><span className="status-dot"/> FOR PEOPLE STARTING OUT IN AN AI-SHAPED INDUSTRY <span>PATHSEEKER / 2026</span></div>
      <div className="hero-copy"><h1>Work is changing.<br/>Your next move is<br/><span>still yours.</span></h1><div className="hero-sidecopy"><p>AI is reshaping tasks across tech. That does not make your curiosity, judgement, or care for people irrelevant.</p><p>PathSeeker helps you understand the shift and find a next step that feels possible.</p></div></div>
      <div className="hero-baseline"><span>CAREER GUIDANCE FOR A CHANGING WORKPLACE</span><a href="#direction">SCROLL TO EXPLORE <span>↓</span></a><span>01—05</span></div>
      <div className="hero-glow" aria-hidden="true"/>
    </section>

    <section className="work-reel" data-section="pressure" id="direction">
      <div className="reel-intro"><span className="section-number">01 / THE WORK AROUND THE TOOLS</span><h2 data-reveal>AI can take a task.<br/><span>People still shape the work.</span></h2><p data-reveal>Understanding the technology matters. So do the questions, decisions, and relationships that make its output useful.</p></div>
      <div className="image-ribbon" aria-label="People working across technology, design, and research"><div className="image-ribbon-track">
        <figure className="ribbon-frame frame-wide"><img src="https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1500&q=85" alt="A small team working through an idea together"/><figcaption><span>01 / COLLABORATION</span><strong>Good questions<br/>are a team sport.</strong></figcaption></figure>
        <figure className="ribbon-frame frame-tall"><img src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=85" alt="A technologist working carefully at a computer"/><figcaption><span>02 / JUDGEMENT</span><strong>Tools need<br/>thoughtful hands.</strong></figcaption></figure>
        <figure className="ribbon-frame frame-wide frame-third"><img src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1500&q=85" alt="Colleagues sharing ideas around a work table"/><figcaption><span>03 / CONTEXT</span><strong>People know<br/>what matters here.</strong></figcaption></figure>
        <figure className="ribbon-frame frame-wide" aria-hidden="true"><img src="https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1500&q=85" alt=""/><figcaption><span>01 / COLLABORATION</span><strong>Good questions<br/>are a team sport.</strong></figcaption></figure>
        <figure className="ribbon-frame frame-tall" aria-hidden="true"><img src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=85" alt=""/><figcaption><span>02 / JUDGEMENT</span><strong>Tools need<br/>thoughtful hands.</strong></figcaption></figure>
        <figure className="ribbon-frame frame-wide frame-third" aria-hidden="true"><img src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1500&q=85" alt=""/><figcaption><span>03 / CONTEXT</span><strong>People know<br/>what matters here.</strong></figcaption></figure>
      </div></div>
      <div className="ribbon-caption"><span>TECHNOLOGY CHANGES THE METHOD.</span><span>PEOPLE GIVE THE WORK ITS MEANING. <Arrow/></span></div>
    </section>

    <section className="perspective-section" data-section="paths">
      <div className="perspective-label"><span className="section-number">02 / A MORE USEFUL QUESTION</span><span>MAKE SPACE FOR THE WHOLE PICTURE</span></div>
      <div className="perspective-copy"><h2 data-reveal>Not “what job is safe?”<br/><span>What work fits how I think?</span></h2><div className="reveal-paragraphs"><p data-reveal>Some tasks will become faster. Some roles will change. New work will grow around the tools. No quiz can promise a fixed future, and no single job title can hold all of your strengths.</p><p data-reveal>Start with how you like to contribute. Build a direction from evidence, people, and small experiments. Change your mind when you learn something new.</p></div></div>
      <div className="perspective-foot"><span>LESS PREDICTION. MORE POSSIBILITY.</span><Link href="/about">Why we built PathSeeker <Arrow/></Link></div>
    </section>

    <section className="work-modes" data-section="paths" id="paths">
      <div className="modes-heading"><span className="section-number">03 / WAYS INTO THE WORK</span><h2>Tech needs more<br/><span>than one kind of mind.</span></h2><p>There is more than one route into an industry that keeps evolving.</p></div>
      <div className="mode-list">
        <Link href="/careers?path=handsOn" className="mode-row"><span>01</span><div><h3>Build and maintain</h3><p>Software, cloud, hardware, security, and the systems people rely on.</p></div><span className="mode-roles">ENGINEERING · SECURITY · QA</span><Arrow/></Link>
        <Link href="/careers?path=research" className="mode-row"><span>02</span><div><h3>Investigate and explain</h3><p>Turn information into insight, decisions, and better questions.</p></div><span className="mode-roles">DATA · RESEARCH · ANALYSIS</span><Arrow/></Link>
        <Link href="/careers?path=creative" className="mode-row"><span>03</span><div><h3>Imagine and design</h3><p>Make technology understandable, useful, and worth returning to.</p></div><span className="mode-roles">DESIGN · CONTENT · PRODUCT</span><Arrow/></Link>
        <Link href="/careers?path=people" className="mode-row"><span>04</span><div><h3>Support and connect</h3><p>Help people learn, work together, and move through change.</p></div><span className="mode-roles">EDUCATION · CUSTOMER · TEAMS</span><Arrow/></Link>
      </div>
    </section>

    <section className="path-workflow" data-section="guide">
      <div className="path-workflow-heading"><span className="section-number">A PRACTICAL WAY THROUGH THE NOISE</span><h2>Move from worry<br/>to <em>something you can try.</em></h2><p>You do not need a forecast of the whole industry. You need a way to notice what is changing and choose one useful next action.</p></div>
      <div className="path-workflow-steps">
        <article><span>01 / NOTICE</span><h3>Get specific about the change.</h3><p>Pick a task or part of a role that feels uncertain. Find out how people are using AI there, what still needs judgement, and what has changed in the last year.</p></article>
        <article><span>02 / CONNECT</span><h3>Start with how you contribute.</h3><p>Look for the work you return to: making, researching, explaining, organising, designing, or helping someone move forward. Those preferences can point toward several roles.</p></article>
        <article><span>03 / EXPERIMENT</span><h3>Make the next step small.</h3><p>Try one short project, ask one informed question, or practise one skill. A finished experiment gives you evidence you can use to revise your direction.</p></article>
      </div>
      <p className="path-workflow-note">PathSeeker helps you explore. It cannot promise a safe job or predict every change. Your results are prompts for learning, not limits on what you can become.</p>
    </section>

    <section className="live-work" data-section="live-work" id="live-work">
      <div className="live-work-head"><span className="section-number">04 / THE WORK IS ALREADY MOVING</span><h2>Explore from<br/><span>where you are.</span></h2><p>Start with the work that exists today. Keep your map open to what comes next.</p></div>
      <Recommendations compact/>
    </section>

    <section className="field-note-section" data-section="field-notes" id="field-notes">
      <div className="field-note-feature"><img className="field-note-photo" src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=85" alt="A group of colleagues listening and sharing ideas" loading="lazy"/><span className="section-number">05 / A NOTE FOR THE MOMENT</span><p>“AI is a tool,<br/>not a <em>career plan.</em>”</p><div><span>PATHSEEKER FIELD NOTE / 01</span><Link href={`/blogs/${articles[0].slug}`}>Read the essay <Arrow/></Link></div></div>
      <div className="field-note-list"><span className="section-number">MORE TO THINK WITH</span>{articles.slice(1).map((article) => <Link href={`/blogs/${article.slug}`} key={article.slug}><span>{article.section}</span><strong>{article.title}</strong><Arrow/></Link>)}<Link href="/blogs" className="all-notes">ALL FIELD NOTES <Arrow/></Link></div>
    </section>
    <section className="home-endnote"><span>NO ONE HAS TO FIGURE IT ALL OUT AT ONCE.</span><Link href="/quiz">A thoughtful place to start <Arrow/></Link></section>
  </main>;
}

export function AboutPage() {
  return <main className="about-page">
    <section className="page-lead" data-section="direction"><div className="page-lead-meta"><span>PATHSEEKER / ABOUT</span><span>A PLACE TO BEGIN</span></div><h1>A changing industry<br/>needs <span>human direction.</span></h1><p>PathSeeker helps people make sense of work in a time of fast-moving technology. We start with your interests and the work you want to do, not a prediction of which career will stay untouched.</p></section>
    <section className="about-statement"><span className="section-number">WHY THIS EXISTS</span><div><h2>Being worried about change makes sense.</h2><p>It can feel unsettling to watch a tool complete tasks that used to require a whole afternoon. Headlines often turn that uncertainty into a simple story: this job is safe, that job is gone. Real work is more complicated. Most roles combine repeated tasks with decisions, context, relationships, and accountability.</p><p>People deserve more than a promise that one career will always be protected. They deserve a way to learn what is changing, ask better questions, and see more options than the one directly in front of them.</p><p>PathSeeker brings those pieces together: an interest check-in, explanations of different kinds of work, live roles and reading to explore, and practical notes for taking a next step without pretending anyone can see the whole future.</p></div></section>
    <section className="about-principles"><span className="section-number">HOW WE THINK ABOUT CAREER GUIDANCE</span><div className="principle-lines"><article><span>01</span><h3>Start with the work, not the headline.</h3><p>Ask which tasks are changing, what people still need to decide, and where the new tools fit into a real team’s day.</p></article><article><span>02</span><h3>Let strengths point toward more than one role.</h3><p>Interest in making, explaining, researching, organising, or helping can lead to several kinds of work. A single title does not have to carry your whole identity.</p></article><article><span>03</span><h3>Use evidence before making a big leap.</h3><p>Read requirements, talk with people doing the work, and try a small project. Each experiment can tell you which direction is worth more time.</p></article><article><span>04</span><h3>Make space to change your mind.</h3><p>A useful plan is one you can revise when your experience or the industry gives you new information.</p></article></div></section>
    <section className="about-offer"><div><span className="section-number">WHAT YOU CAN DO HERE</span><h2>A map for exploring,<br/><em>not a verdict.</em></h2><p>PathSeeker gives you a place to begin, then helps you decide what is worth looking into next.</p></div><div className="about-offer-list"><article><h3>Understand your interests</h3><p>The career check-in reflects six ways people contribute: hands-on building, research, design, support, influence, and systems work.</p></article><article><h3>Read into possible paths</h3><p>Explore role families, real job descriptions, field notes, and videos from people working across technology.</p></article><article><h3>Choose one next action</h3><p>Use your map to pick a skill to practise, a project to finish, or a question to ask someone who knows the work.</p></article></div></section>
    <section className="about-boundary"><span className="section-number">A NOTE ON LIMITS</span><div><h2>No tool can promise a future-proof job.</h2><p>PathSeeker is a guide for exploration. Quiz results are interest signals, not aptitude tests or hiring predictions. Job listings are snapshots from their source and can change. Use the original post for current details, and treat every suggestion as a starting point for your own research.</p><p>That honesty is part of the product: useful guidance should help you make a decision, not make one on your behalf.</p></div></section>
    <section className="about-close"><p>Start with a question<br/>you can <em>actually answer.</em></p><Link href="/quiz">Take the PathSeeker check-in <Arrow/></Link></section>
  </main>;
}

export function CareersPage({ initialPath }: { initialPath?: PathKey }) {
  const priorities: PathKey[] = initialPath ? [initialPath, ...(['research', 'creative', 'people', 'handsOn', 'enterprise', 'systems'].filter((key) => key !== initialPath) as PathKey[]).slice(0, 2)] : ['research', 'handsOn', 'creative'];
  const orderedLenses = initialPath ? [...careerLenses].sort((a, b) => Number(b.key === initialPath) - Number(a.key === initialPath)) : careerLenses;
  return <main className="careers-page">
    <section className="page-lead jobs-lead" data-section="direction"><div className="page-lead-meta"><span>PATHSEEKER / OPEN WORK</span><span>LIVE REMOTE LISTINGS</span></div><h1>Real roles.<br/>More than <span>one way in.</span></h1><p>Browse current remote openings across technology. Read each original listing, check its requirements, and decide what is worth exploring. Job titles are shorthand; the work inside them is what helps you decide whether a path deserves a closer look.</p></section>
    <section className="jobs-intro"><span className="section-number">BEFORE YOU BROWSE</span><div><h2>Consider the work behind the title.</h2><p>Look at the problems a team needs to solve, the people you would work with, and the parts of the role you would like to learn. A listing can help you find a direction, even when you are not ready to apply.</p><p>Pay attention to the recurring tasks and the level of responsibility. Then mark the skills you already use, the ones you could practise, and the requirements you want to ask about.</p></div></section>
    <section className="career-map" id="career-map"><div className="career-map-heading"><span className="section-number">SIX WAYS INTO TECHNOLOGY</span><h2>Start with the kind<br/>of work you want to do.</h2><p>These are useful lenses, not fixed personality types. Many roles draw on more than one.</p></div><div className="career-map-list">{orderedLenses.map((path, index) => <article key={path.key} className={path.key === initialPath ? 'is-highlighted' : ''}><span className="career-map-index">{String(index + 1).padStart(2, '0')}</span><div className="career-map-main"><h3>{path.title}</h3><p>{path.description}</p><span className="career-examples">{path.examples}</span><p className="career-first-try"><strong>A small first try</strong> {path.firstTry}</p></div><Link href={`/careers?path=${path.key}`} aria-label={`Browse roles related to ${path.title}`}>Browse roles <Arrow/></Link></article>)}</div></section>
    <section className="jobs-feed" id="open-roles"><DatabaseCareerList/><div className="jobs-feed-lede"><span className="section-number">CURRENT OPENINGS / UPDATED FROM THE SOURCE</span><h2>Look for a role<br/><em>to learn from.</em></h2><p>These listings are starting points for research. Check the original post for current details, location limits, and requirements.</p></div><Recommendations priorities={priorities} show="jobs"/><div className="jobs-attribution">LISTINGS PROVIDED BY REMOTIVE. JOB POSTS LINK TO THEIR ORIGINAL SOURCE AND MAY BE DELAYED.</div></section>
    <section className="career-next"><div><span className="section-number">TURN A ROLE INTO A PLAN</span><h2>One listing can become<br/>a useful learning brief.</h2></div><ol><li>Choose one task that appears in several roles you like.</li><li>Find one resource that teaches the basics.</li><li>Make a small example that demonstrates what you learned.</li><li>Compare your example with the role’s requirements and choose the next gap to close.</li></ol><Link href="/quiz">Use your interest map to choose where to start <Arrow/></Link></section>
  </main>;
}

export function BlogsPage() {
  return <main className="blogs-page">
    <section className="page-lead" data-section="direction"><div className="page-lead-meta"><span>PATHSEEKER / FIELD NOTES &amp; RADAR</span><span>ESSAYS · HOT TOPICS · GITHUB</span></div><h1>Read around<br/>the <span>change.</span></h1><p>PathSeeker essays, live hot-topic articles across AI and engineering, and the fastest-growing open-source GitHub repositories right now.</p></section>
    <section className="essay-index"><div className="essay-index-intro"><span className="section-number">PATHSEEKER ESSAYS / {String(articles.length).padStart(2, '0')}</span><h2>Stories for the<br/>questions people actually ask.</h2><p>These notes are here to help you think, not to predict what you should become. Read the one that fits your current question, then use it to choose something concrete to explore.</p></div><div className="essay-list">{articles.map((article, index) => <Link href={`/blogs/${article.slug}`} key={article.slug} className="essay-row"><span>{String(index + 1).padStart(2, '0')} / {article.section.split('/ ')[1]}</span><div><h2>{article.title}</h2><p>{article.dek}</p></div><span className="essay-time">{article.minutes}</span><Arrow/></Link>)}</div></section>
    <HotTopicsAndRepos/>
    <DatabasePublishedContent/>
    <section className="reading-practice"><span className="section-number">HOW TO USE A FIELD NOTE</span><div><h2>Read with one question in mind.</h2><p>As you read, notice which detail changes how you see the work. Is there a task you want to understand better? A skill you want to practise? A repository you could clone and inspect?</p><p>Write down that question and give it a small next step. You could browse a current role, try a short exercise, or compare the idea with what a real team is doing. That is how a useful article becomes part of your own research.</p></div></section>
    <section className="external-reading"><div><span className="section-number">FROM THE WIDER COMMUNITY</span><h2>Other people<br/>are thinking about it, too.</h2><p>Current writing from developers, designers, educators, and technology workers. These external articles are selected around the themes you are exploring; the author’s page is the source for each post.</p></div><Recommendations priorities={['research', 'creative', 'people']} show="articles"/></section>
  </main>;
}

export function ArticlePage({ slug }: { slug: string }) {
  const article = articles.find((item) => item.slug === slug);
  if (!article) return <main className="article-not-found"><h1>That note has moved.</h1><Link href="/blogs">Back to Field Notes ↗</Link></main>;
  return <main className="article-page"><header className="article-head"><Link href="/blogs" className="article-return">← FIELD NOTES</Link><span className="section-number">{article.section} · {article.minutes}</span><h1>{article.title}</h1><p>{article.dek}</p></header><article className="article-content"><div className="article-side"><span>PATHSEEKER / {String(articles.indexOf(article) + 1).padStart(2, '0')}</span><span>READ, THEN TAKE WHAT HELPS.</span></div><div>{article.body.map((paragraph, index) => <p key={paragraph} className={index === 0 ? 'article-first-paragraph' : ''}>{paragraph}</p>)}<div className="article-finish"><span className="section-number">KEEP THE QUESTION OPEN</span><Link href="/quiz">Explore your priorities <Arrow/></Link><Link href="/careers">Look at current roles <Arrow/></Link><Link href="/blogs">More field notes <Arrow/></Link></div></div></article></main>;
}

export function MultimediaPage() {
  return <main className="multimedia-page">
    <section className="page-lead video-lead" data-section="direction"><div className="page-lead-meta"><span>PATHSEEKER / WATCH & LISTEN</span><span>PEOPLE · PRACTICE · CHANGE</span></div><h1>Hear how people<br/>work through <span>change.</span></h1><p>Short talks and videos about learning new tools, finding your footing, and making work that matters to someone. These are real voices from a wider technology community, not a single story about how a career should go.</p></section>
    <section className="video-intro"><span className="section-number">A MOVING PICTURE OF WORK</span><div><h2>Start with a real voice.</h2><p>Watch for how people describe the process behind their titles: what they learned, what surprised them, and what changed after they started doing the work.</p><p>Each thumbnail opens the original creator’s page, so you can find the full video and its surrounding discussion.</p></div></section>
    <section className="watch-notes"><span className="section-number">THREE WAYS TO WATCH WITH CURIOSITY</span><div><article><h3>Notice the verbs.</h3><p>Listen for the actions people repeat: investigate, build, review, explain, coordinate, or support. Those verbs can point to work you may enjoy.</p></article><article><h3>Ask what is learned on the job.</h3><p>Not every useful skill comes from a formal course. Notice where practice, feedback, and working alongside someone experienced make a difference.</p></article><article><h3>Keep your own context.</h3><p>Someone else’s route is evidence, not a prescription. Take one idea that fits your circumstances and leave the rest for another time.</p></article></div></section>
    <VideoFeed/>
  </main>;
}

export function ContactPage() {
  return <main className="contact-page">
    <section className="page-lead" data-section="direction"><div className="page-lead-meta"><span>PATHSEEKER / CONTACT</span><span>NO SALES CALLS. JUST A NOTE.</span></div><h1>A question or<br/>something to <span>share?</span></h1><p>For feedback, a story idea, or a useful resource for people finding their way into work. Tell us what you were looking for and where you got stuck; that context helps us make the guide more useful.</p><a className="contact-email" href="mailto:hello@pathseeker.co">hello@pathseeker.co <Arrow/></a></section>
    <section className="contact-guide"><span className="section-number">WHAT IS USEFUL TO SEND</span><div><article><h2>A question about the site</h2><p>Tell us which page you were on and what you hoped to find. We can use that detail to improve explanations and navigation.</p></article><article><h2>A path or story to share</h2><p>If you have a career transition, learning resource, or example of work changing around technology, include a public link and a few lines about why it matters.</p></article><article><h2>A correction or accessibility issue</h2><p>Point us to the exact wording or interaction that caused trouble. Specific reports are easier to act on.</p></article></div></section>
    <section className="contact-browse"><div><span className="section-number">LOOKING FOR A PLACE TO BEGIN?</span><h2>The check-in can help<br/>you name your next question.</h2></div><div><p>It takes about four minutes, creates a personal interest map in this browser, and suggests a few directions to explore. It is a reflection tool, not a qualification or hiring assessment.</p><Link href="/quiz">Explore the career check-in <Arrow/></Link></div></section>
  </main>;
}

export function PathKeyFromQuery(path?: string): PathKey | undefined {
  return path && ['handsOn', 'research', 'creative', 'people', 'enterprise', 'systems'].includes(path) ? path as PathKey : undefined;
}

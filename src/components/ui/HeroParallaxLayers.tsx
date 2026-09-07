import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform, useSpring, MotionValue } from 'framer-motion';
import {
  Sparkles, ArrowRight, Brain, Briefcase, Award, TrendingUp,
  Star, Compass, Layers, Zap, CheckCircle2, ShieldCheck,
  ChevronRight, Terminal, BarChart3, LineChart, Code2, Globe2
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export interface ParallaxProduct {
  title: string;
  link: string;
  thumbnail: string;
  domain: string;
  salary: string;
  demand: 'high' | 'very_high' | 'emerging';
  matchScore: number;
}

export const HeroParallaxLayers: React.FC<{
  products?: ParallaxProduct[];
  headerTitle?: string;
  headerHighlight?: string;
  headerSubtitle?: string;
  onTakeQuiz?: () => void;
  onExploreCareers?: () => void;
}> = ({
  products = DEFAULT_PRODUCTS,
  headerTitle = 'Architect Your Future.',
  headerHighlight = 'Own Your Trajectory.',
  headerSubtitle = 'The unified platform powering students, graduates, and working professionals with AI career matching, 150+ video masterclasses, ATS resume tools, and live hiring feeds.',
  onTakeQuiz,
  onExploreCareers,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<'ai' | 'market' | 'roadmap'>('ai');

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const springConfig = { stiffness: 90, damping: 26, mass: 0.1 };
  const cardScale = useSpring(useTransform(scrollYProgress, [0, 0.5], [1, 0.96]), springConfig);
  const cardY = useSpring(useTransform(scrollYProgress, [0, 0.5], [0, 40]), springConfig);

  return (
    <div
      ref={containerRef}
      className="relative min-h-screen pt-8 sm:pt-14 pb-16 sm:pb-24 overflow-hidden flex flex-col items-center bg-white"
    >
      {/* ── 1. Sophisticated Geometric Grid & Dot Matrix ── */}
      <div 
        className="absolute inset-0 hero-grid-pattern pointer-events-none opacity-85 [mask-image:radial-gradient(ellipse_75%_55%_at_50%_0%,#000_65%,transparent_100%)]" 
      />
      <div 
        className="absolute inset-0 hero-dots-pattern pointer-events-none opacity-40 [mask-image:radial-gradient(ellipse_50%_40%_at_50%_20%,#000_50%,transparent_100%)]" 
      />

      {/* ── 2. Radiant Ambient Aurora Glows & Beam Effects ── */}
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[650px] sm:w-[1100px] h-[450px] bg-gradient-to-tr from-indigo-500/20 via-purple-600/15 to-fuchsia-500/15 blur-[120px] pointer-events-none rounded-full animate-pulse-glow" />
      <div className="absolute top-1/4 -right-20 w-[400px] h-[400px] bg-indigo-500/10 blur-[100px] pointer-events-none rounded-full" />
      <div className="absolute top-1/4 -left-20 w-[400px] h-[400px] bg-fuchsia-500/10 blur-[100px] pointer-events-none rounded-full" />
      
      {/* Top Precision Laser Glow Line */}
      <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-purple-500/30 to-transparent" />

      {/* ── 3. Top Hero Header & CTAs ── */}
      <Header
        title={headerTitle}
        highlight={headerHighlight}
        subtitle={headerSubtitle}
        onTakeQuiz={onTakeQuiz}
        onExploreCareers={onExploreCareers}
      />

      {/* ── 4. Central Showcase: Interactive AI Career Command Center HUD ── */}
      <div className="w-full max-w-6xl px-4 sm:px-6 lg:px-8 mt-10 sm:mt-14 relative z-20">
        <motion.div
          style={{ scale: cardScale, y: cardY }}
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="relative rounded-[32px] sm:rounded-[36px] bg-gradient-to-b from-slate-900/95 via-slate-950 to-[#07031A] text-white p-5 sm:p-8 lg:p-10 shadow-[0_25px_70px_rgba(15,23,42,0.35)] border border-slate-700/60 backdrop-blur-2xl overflow-hidden group"
        >
          {/* Inner Card Subtle Glow Elements */}
          <div className="absolute -top-24 -right-24 w-80 h-80 bg-purple-600/20 rounded-full blur-[80px] pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-indigo-600/20 rounded-full blur-[80px] pointer-events-none" />
          <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-400/40 to-transparent" />

          {/* ── Floating Satellites (Desktop view) ── */}
          {/* Satellite 1: Top Left - ATS Precision Badge */}
          <div className="hidden lg:flex items-center gap-3 absolute -top-5 left-10 px-4 py-2.5 rounded-2xl bg-white/95 text-slate-900 shadow-2xl border border-slate-200/80 backdrop-blur-xl animate-float-gentle z-30">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11px] font-black uppercase tracking-wider text-slate-500">ATS Engine 2025</div>
              <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                99.4% Parser Match <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
            </div>
          </div>

          {/* Satellite 2: Top Right - Live Market Trend */}
          <div className="hidden lg:flex items-center gap-3 absolute -top-5 right-10 px-4 py-2.5 rounded-2xl bg-white/95 text-slate-900 shadow-2xl border border-slate-200/80 backdrop-blur-xl animate-float-reverse z-30">
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-[#4F20C9] flex items-center justify-center font-bold">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11px] font-black uppercase tracking-wider text-slate-500">Live Hiring Data</div>
              <div className="text-xs font-extrabold text-slate-900">
                +38% Cloud & AI Growth
              </div>
            </div>
          </div>

          {/* Satellite 3: Bottom Right - Recommended Match Pill */}
          <div className="hidden lg:flex items-center gap-3 absolute -bottom-5 right-12 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-purple-900/90 to-indigo-950/90 text-white shadow-2xl border border-purple-500/40 backdrop-blur-xl animate-float-gentle z-30">
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center font-bold">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-purple-300">Target Match</div>
              <div className="text-xs font-extrabold text-white">
                AI Solutions Architect • $165k+
              </div>
            </div>
          </div>

          {/* ── Command Deck Navigation & Mode Tabs ── */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800/80 relative z-10">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800/80 border border-slate-700/60 text-xs font-mono text-purple-300">
                <Terminal className="w-3.5 h-3.5 text-purple-400" />
                <span>PATHSEEKER_AI // ENGINE_v2.5</span>
              </div>
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live Telemetry
              </span>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-950/80 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setActiveTab('ai')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'ai'
                    ? 'bg-[#4F20C9] text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                AI Matching Radar
              </button>
              <button
                onClick={() => setActiveTab('market')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'market'
                    ? 'bg-[#4F20C9] text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Salary & Benchmarks
              </button>
              <button
                onClick={() => setActiveTab('roadmap')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'roadmap'
                    ? 'bg-[#4F20C9] text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Action Roadmap
              </button>
            </div>
          </div>

          {/* ── Command Deck Interactive Body ── */}
          <div className="mt-6 sm:mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
            {/* Left: Role Compatibility & RIASEC Vector Display */}
            <div className="lg:col-span-7 bg-slate-950/60 rounded-2xl p-5 sm:p-6 border border-slate-800/80 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-purple-400">
                    High Compatibility Vector
                  </span>
                  <span className="text-xs font-mono bg-purple-500/10 text-purple-300 border border-purple-500/20 px-2 py-0.5 rounded-md">
                    RIASEC: Investigative / Enterprising
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight mb-2">
                  Senior Full-Stack & AI Systems Engineer
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-6">
                  Synthesizes modern React frontend architectures with high-throughput Python AI services, cloud microservices, and automated vector indexing.
                </p>

                {/* Live Skills Match Barometer */}
                <div className="space-y-3 mb-6">
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-slate-300">Full-Stack Architecture & APIs</span>
                      <span className="text-emerald-400 font-mono">98% Match</span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-purple-500 to-emerald-400 rounded-full w-[98%]" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-slate-300">LLM Orchestration & Prompt Tuning</span>
                      <span className="text-indigo-400 font-mono">94% Match</span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-purple-500 to-indigo-400 rounded-full w-[94%]" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-slate-300">Cloud Infrastructure (AWS / Docker)</span>
                      <span className="text-purple-400 font-mono">91% Match</span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-400 rounded-full w-[91%]" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-slate-800/80">
                {['TypeScript', 'Python', 'React 19', 'PostgreSQL', 'FastAPI', 'Docker', 'AWS'].map((tag) => (
                  <span key={tag} className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-[11px] font-mono font-medium text-slate-300">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Right: Real-time Telemetry & Intelligence Gauges */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
              {/* Match Gauge Card */}
              <div className="bg-gradient-to-br from-purple-950/40 via-slate-950 to-slate-900/90 rounded-2xl p-5 border border-purple-500/30 flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-purple-300 mb-1">
                    AI Match Index
                  </div>
                  <div className="text-3xl font-black text-white tracking-tight">
                    97.8<span className="text-purple-400 text-lg">%</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Top 2% of platform candidates</div>
                </div>
                <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-300 shadow-inner">
                  <Brain className="w-8 h-8 animate-pulse" />
                </div>
              </div>

              {/* Salary Range Card */}
              <div className="bg-slate-950/60 rounded-2xl p-5 border border-slate-800/80 flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Median US Comp
                  </div>
                  <div className="text-2xl font-black text-emerald-400 tracking-tight">
                    $135,000 - $185,000
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">+14.2% YoY hiring surge</div>
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <BarChart3 className="w-6 h-6" />
                </div>
              </div>

              {/* Learning Milestone Card */}
              <div className="bg-slate-950/60 rounded-2xl p-5 border border-slate-800/80 flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Mastery Fast Track
                  </div>
                  <div className="text-sm font-extrabold text-white">
                    4 Masterclasses • 2 Projects
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Est. 4-6 weeks to interview ready</div>
                </div>
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <Award className="w-6 h-6" />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ── 5. Trending Careers Showcase Stream ── */}
      <div className="w-full max-w-7xl px-4 sm:px-6 lg:px-8 mt-14 sm:mt-18 relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#4F20C9] mb-1">
              <Zap className="w-3.5 h-3.5 text-[#4F20C9]" />
              <span>Trending High-Growth Pathways</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Explore High-Demand Specializations
            </h2>
          </div>
          <Link
            to="/careers"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4F20C9] hover:text-purple-800 transition-colors uppercase tracking-wider group"
          >
            <span>View All 50+ Roles</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Horizontal Smooth Stream Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {products.slice(0, 4).map((product, idx) => (
            <motion.div
              key={product.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              whileHover={{ y: -6, scale: 1.02 }}
              className="bg-white rounded-2xl border border-slate-200/90 hover:border-purple-500/50 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col group/card"
            >
              <div className="h-44 relative overflow-hidden bg-slate-900">
                <img
                  src={product.thumbnail}
                  alt={product.title}
                  className="w-full h-full object-cover group-hover/card:scale-108 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-md text-emerald-300 border border-emerald-500/30 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-emerald-400" />
                    {product.matchScore}% Match
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-purple-900/80 backdrop-blur-md text-purple-200 border border-purple-400/30 text-[10px] font-bold uppercase tracking-wider">
                    {product.domain}
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3">
                  <div className="text-xs font-bold text-slate-200">{product.salary}</div>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-extrabold text-sm text-slate-900 group-hover/card:text-[#4F20C9] transition-colors line-clamp-1 mb-1">
                    {product.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 line-clamp-2">
                    High market demand with active hiring across global tech companies.
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                    🔥 High Demand
                  </span>
                  <Link
                    to={product.link}
                    className="text-xs font-bold text-[#4F20C9] group-hover/card:translate-x-0.5 transition-transform flex items-center gap-1"
                  >
                    Details <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

const Header: React.FC<{
  title: string;
  highlight: string;
  subtitle: string;
  onTakeQuiz?: () => void;
  onExploreCareers?: () => void;
}> = ({ title, highlight, subtitle, onTakeQuiz, onExploreCareers }) => {
  const navigate = useNavigate();

  return (
    <div className="max-w-4xl relative mx-auto pt-4 sm:pt-6 pb-2 px-4 sm:px-6 lg:px-8 w-full text-center flex flex-col items-center z-10">
      {/* ── Top Pill Badge ── */}
      <motion.div
        initial={{ opacity: 0, y: -14, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-slate-900/5 hover:bg-slate-900/10 border border-purple-500/20 shadow-sm backdrop-blur-md text-[#4F20C9] text-xs font-black tracking-wide mb-6 cursor-default transition-all"
      >
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#4F20C9]" />
        </span>
        <span className="uppercase text-[11px] tracking-wider">AI-POWERED CAREER INTELLIGENCE 2.0</span>
        <span className="hidden sm:inline text-slate-300">|</span>
        <span className="hidden sm:inline text-slate-600 font-semibold text-[11px]">Next-Gen Precision</span>
      </motion.div>

      {/* ── Main Hero Title ── */}
      <motion.h1
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="text-4xl xs:text-5xl sm:text-6xl md:text-7xl font-black text-slate-950 mb-6 tracking-tight leading-[1.06]"
        style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
      >
        {title}
        <br />
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4F20C9] via-indigo-600 to-fuchsia-600 drop-shadow-sm">
          {highlight}
        </span>
      </motion.h1>

      {/* ── Hero Subtitle ── */}
      <motion.p
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-2xl text-base sm:text-lg text-slate-600 font-medium leading-relaxed mb-8 px-2"
      >
        {subtitle}
      </motion.p>

      {/* ── Hero CTAs ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full max-w-md px-2"
      >
        {/* Primary CTA with Shimmer & Glow */}
        <motion.button
          whileHover={{ scale: 1.03, y: -2 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => (onTakeQuiz ? onTakeQuiz() : navigate('/quiz'))}
          className="relative overflow-hidden w-full sm:w-auto px-8 py-4 rounded-full bg-gradient-to-r from-[#4F20C9] via-indigo-600 to-purple-600 hover:from-purple-700 hover:to-indigo-700 text-white font-extrabold text-xs uppercase tracking-wider shadow-xl shadow-purple-500/25 flex items-center justify-center gap-2.5 transition-all cursor-pointer whitespace-nowrap group"
        >
          {/* Shimmer Sweep Animation Overlay */}
          <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />
          
          <Brain className="w-4 h-4 text-purple-200" />
          <span>Take Career Assessment</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </motion.button>

        {/* Secondary CTA */}
        <motion.button
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => (onExploreCareers ? onExploreCareers() : navigate('/careers'))}
          className="w-full sm:w-auto px-8 py-4 rounded-full bg-white hover:bg-slate-50 text-slate-800 border border-slate-200/90 hover:border-slate-300 shadow-sm font-bold text-xs uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
        >
          <Compass className="w-4 h-4 text-slate-500" />
          <span>Explore Career Bank</span>
        </motion.button>
      </motion.div>

      {/* ── Verified Social Proof / Trust Strip ── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.45 }}
        className="mt-8 flex flex-wrap items-center justify-center gap-5 sm:gap-8 text-xs text-slate-500 font-semibold"
      >
        <div className="flex items-center gap-1.5">
          <div className="flex text-amber-400">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-3.5 h-3.5 fill-current" />
            ))}
          </div>
          <span className="text-slate-800 font-bold">4.9/5</span>
          <span className="text-slate-400 font-normal">Candidate Rating</span>
        </div>

        <div className="hidden sm:inline w-1 h-1 rounded-full bg-slate-300" />

        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span className="text-slate-800 font-bold">98.4%</span>
          <span className="text-slate-400 font-normal">ATS Precision</span>
        </div>

        <div className="hidden sm:inline w-1 h-1 rounded-full bg-slate-300" />

        <div className="flex items-center gap-1.5">
          <Globe2 className="w-4 h-4 text-indigo-600" />
          <span className="text-slate-800 font-bold">50k+</span>
          <span className="text-slate-400 font-normal">Careers Mapped</span>
        </div>
      </motion.div>
    </div>
  );
};

export const DEFAULT_PRODUCTS: ParallaxProduct[] = [
  {
    title: 'Senior Full-Stack Engineer',
    link: '/careers',
    thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=800&auto=format&fit=crop',
    domain: 'Software & Cloud',
    salary: '$120,000 - $165,000',
    demand: 'high',
    matchScore: 96,
  },
  {
    title: 'AI & Neural Network Architect',
    link: '/careers',
    thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop',
    domain: 'AI & Data Science',
    salary: '$140,000 - $190,000',
    demand: 'very_high',
    matchScore: 94,
  },
  {
    title: 'Lead UI/UX Product Designer',
    link: '/careers',
    thumbnail: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?q=80&w=800&auto=format&fit=crop',
    domain: 'Design Systems',
    salary: '$95,000 - $140,000',
    demand: 'high',
    matchScore: 91,
  },
  {
    title: 'Cybersecurity Incident Analyst',
    link: '/careers',
    thumbnail: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=800&auto=format&fit=crop',
    domain: 'Cybersecurity',
    salary: '$105,000 - $150,000',
    demand: 'high',
    matchScore: 89,
  },
  {
    title: 'Cloud DevOps & Kubernetes Lead',
    link: '/careers',
    thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800&auto=format&fit=crop',
    domain: 'Cloud Infra',
    salary: '$130,000 - $175,000',
    demand: 'very_high',
    matchScore: 95,
  },
  {
    title: 'Product Growth Manager',
    link: '/careers',
    thumbnail: 'https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=800&auto=format&fit=crop',
    domain: 'Product Strategy',
    salary: '$110,000 - $160,000',
    demand: 'high',
    matchScore: 88,
  },
  {
    title: 'Machine Learning Research Engineer',
    link: '/careers',
    thumbnail: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=800&auto=format&fit=crop',
    domain: 'AI Research',
    salary: '$150,000 - $210,000',
    demand: 'very_high',
    matchScore: 97,
  },
  {
    title: 'Enterprise Solutions Architect',
    link: '/careers',
    thumbnail: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=800&auto=format&fit=crop',
    domain: 'Architecture',
    salary: '$160,000 - $220,000',
    demand: 'very_high',
    matchScore: 98,
  }
];

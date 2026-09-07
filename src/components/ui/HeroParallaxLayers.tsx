import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight, Brain, Compass, Star, ArrowUpRight, Search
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

const CATEGORIES = [
  { id: 'all', label: 'All Specializations' },
  { id: 'tech', label: 'Software & AI' },
  { id: 'design', label: 'Product & Design' },
  { id: 'cloud', label: 'Cloud & Security' },
  { id: 'strategy', label: 'Growth & Strategy' },
];

export const HeroParallaxLayers: React.FC<{
  products?: ParallaxProduct[];
  headerTitle?: string;
  headerHighlight?: string;
  headerSubtitle?: string;
  onTakeQuiz?: () => void;
  onExploreCareers?: () => void;
}> = ({
  products = DEFAULT_PRODUCTS,
  headerTitle = 'Architect Your Career.',
  headerHighlight = 'Own Your Trajectory.',
  headerSubtitle = 'The modern career intelligence platform designed for students, graduates, and ambitious professionals. Discover your ideal career path, access verified roadmaps, masterclasses, and ATS resume tools.',
  onTakeQuiz,
  onExploreCareers,
}) => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = products.filter((p) => {
    const matchesCategory =
      selectedCategory === 'all' ||
      (selectedCategory === 'tech' && (p.domain.includes('Software') || p.domain.includes('AI'))) ||
      (selectedCategory === 'design' && p.domain.includes('Design')) ||
      (selectedCategory === 'cloud' && (p.domain.includes('Cloud') || p.domain.includes('Security') || p.domain.includes('Cybersecurity'))) ||
      (selectedCategory === 'strategy' && (p.domain.includes('Product') || p.domain.includes('Growth') || p.domain.includes('Architecture')));

    const matchesSearch =
      searchQuery === '' ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.domain.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="relative pt-10 sm:pt-16 pb-16 sm:pb-24 overflow-hidden bg-white text-slate-900">
      {/* ── Soft Luminous Ambient Mesh ── */}
      <motion.div
        animate={{
          scale: [1, 1.05, 1],
          opacity: [0.6, 0.8, 0.6],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-6xl h-[500px] bg-gradient-to-b from-purple-100/60 via-indigo-50/40 to-transparent pointer-events-none -z-10 rounded-full blur-[90px]"
      />

      {/* ── Hero Content Container ── */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center relative z-10">
        
        {/* Hero Title */}
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-4xl sm:text-6xl md:text-7xl font-black text-slate-900 tracking-tight leading-[1.08] max-w-4xl"
          style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          {headerTitle}{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4F20C9] via-indigo-600 to-purple-600">
            {headerHighlight}
          </span>
        </motion.h1>

        {/* Hero Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl text-base sm:text-lg text-slate-600 font-normal leading-relaxed mt-6 mb-9"
        >
          {headerSubtitle}
        </motion.p>

        {/* Hero Call to Actions */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full max-w-md"
        >
          <motion.button
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => (onTakeQuiz ? onTakeQuiz() : navigate('/quiz'))}
            className="w-full sm:w-auto px-8 py-4 rounded-full bg-[#4F20C9] hover:bg-[#4319B0] text-white font-bold text-sm shadow-xl shadow-purple-500/25 transition-all flex items-center justify-center gap-2.5 group cursor-pointer"
          >
            <Brain className="w-4.5 h-4.5 text-purple-200" />
            <span>Take Career Assessment</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => (onExploreCareers ? onExploreCareers() : navigate('/careers'))}
            className="w-full sm:w-auto px-7 py-4 rounded-full bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold text-sm shadow-sm hover:border-slate-300 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Compass className="w-4.5 h-4.5 text-slate-500" />
            <span>Explore Career Bank</span>
          </motion.button>
        </motion.div>

        {/* Clean, Subtle Social Proof Strip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.42 }}
          className="mt-12 pt-7 border-t border-slate-100 w-full max-w-2xl flex flex-wrap items-center justify-center gap-6 sm:gap-8 text-xs text-slate-500 font-medium"
        >
          <div className="flex items-center gap-2">
            <div className="flex -space-x-1.5 overflow-hidden">
              <img className="inline-block h-6 w-6 rounded-full ring-2 ring-white object-cover" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80" alt="User" />
              <img className="inline-block h-6 w-6 rounded-full ring-2 ring-white object-cover" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80" alt="User" />
              <img className="inline-block h-6 w-6 rounded-full ring-2 ring-white object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80" alt="User" />
            </div>
            <span className="font-semibold text-slate-700">50,000+ Active Learners</span>
          </div>

          <div className="w-1 h-1 rounded-full bg-slate-300" />

          <div className="flex items-center gap-1.5">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-current" />
              ))}
            </div>
            <span className="font-bold text-slate-800">4.9/5 Rating</span>
          </div>

          <div className="w-1 h-1 rounded-full bg-slate-300" />

          <div>
            <span className="font-semibold text-slate-700">100% Free Career Guidance</span>
          </div>
        </motion.div>
      </div>

      {/* ── Interactive Career Cards Showcase ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14 sm:mt-18">
        
        {/* Category Filter Pills & Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8 bg-slate-50/80 p-2 sm:p-2.5 rounded-2xl border border-slate-200/80 backdrop-blur-sm"
        >
          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-[#4F20C9] text-white shadow-sm'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200/60 hover:border-slate-300'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Quick Search */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter pathways..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white rounded-xl text-xs font-medium text-slate-800 border border-slate-200/80 focus:outline-none focus:border-[#4F20C9] focus:ring-2 focus:ring-purple-500/10 transition-all"
            />
          </div>
        </motion.div>

        {/* Career Cards Grid with Smooth Stagger Transitions */}
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredProducts.slice(0, 8).map((product, index) => (
              <motion.div
                key={product.title}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -6, transition: { duration: 0.25 } }}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-purple-300 transition-all duration-300 overflow-hidden flex flex-col group cursor-pointer"
                onClick={() => navigate(product.link)}
              >
                {/* Thumbnail & Image */}
                <div className="h-48 relative overflow-hidden bg-slate-100">
                  <img
                    src={product.thumbnail}
                    alt={product.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                  
                  {/* Clean bottom text inside image */}
                  <div className="absolute bottom-3 left-3 right-3 text-white text-xs font-bold">
                    <span>{product.salary}</span>
                  </div>
                </div>

                {/* Body Details */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-semibold text-[#4F20C9] block mb-1">
                      {product.domain}
                    </span>
                    <h3 className="font-bold text-base text-slate-900 group-hover:text-[#4F20C9] transition-colors line-clamp-1 mb-1.5">
                      {product.title}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      Complete step-by-step learning roadmap, recommended courses, and salary benchmarks.
                    </p>
                  </div>

                  {/* Action Link Footer */}
                  <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600 group-hover:text-[#4F20C9] transition-colors">
                      View Roadmap
                    </span>
                    <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-[#4F20C9] text-slate-600 group-hover:text-white flex items-center justify-center transition-colors">
                      <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Bottom Explorer Action */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-12 text-center"
        >
          <Link
            to="/careers"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer"
          >
            <span>Explore All 50+ Career Pathways</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    </div>
  );
};

export const DEFAULT_PRODUCTS: ParallaxProduct[] = [
  {
    title: 'Senior Full-Stack Engineer',
    link: '/careers',
    thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=800&auto=format&fit=crop',
    domain: 'Software & Cloud',
    salary: '$120,000 - $165,000/yr',
    demand: 'high',
    matchScore: 96,
  },
  {
    title: 'AI & Machine Learning Architect',
    link: '/careers',
    thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop',
    domain: 'AI & Data Science',
    salary: '$140,000 - $190,000/yr',
    demand: 'very_high',
    matchScore: 95,
  },
  {
    title: 'Lead UI/UX Product Designer',
    link: '/careers',
    thumbnail: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?q=80&w=800&auto=format&fit=crop',
    domain: 'Product & Design',
    salary: '$95,000 - $140,000/yr',
    demand: 'high',
    matchScore: 92,
  },
  {
    title: 'Cloud DevOps & Infrastructure Lead',
    link: '/careers',
    thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800&auto=format&fit=crop',
    domain: 'Cloud Infra',
    salary: '$130,000 - $175,000/yr',
    demand: 'very_high',
    matchScore: 94,
  },
  {
    title: 'Cybersecurity Incident Analyst',
    link: '/careers',
    thumbnail: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=800&auto=format&fit=crop',
    domain: 'Cybersecurity',
    salary: '$105,000 - $150,000/yr',
    demand: 'high',
    matchScore: 90,
  },
  {
    title: 'Product Growth & Strategy Manager',
    link: '/careers',
    thumbnail: 'https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=800&auto=format&fit=crop',
    domain: 'Product Strategy',
    salary: '$110,000 - $160,000/yr',
    demand: 'high',
    matchScore: 89,
  },
  {
    title: 'Data Platform & Analytics Engineer',
    link: '/careers',
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=800&auto=format&fit=crop',
    domain: 'AI & Data Science',
    salary: '$115,000 - $160,000/yr',
    demand: 'high',
    matchScore: 93,
  },
  {
    title: 'Enterprise Solutions Architect',
    link: '/careers',
    thumbnail: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=800&auto=format&fit=crop',
    domain: 'Architecture',
    salary: '$160,000 - $220,000/yr',
    demand: 'very_high',
    matchScore: 97,
  },
];

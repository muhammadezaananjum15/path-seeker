'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Bot, MessageCircle, RotateCcw, X } from 'lucide-react';

type Message = { role: 'user' | 'model'; text: string; welcome?: boolean };

const starters = [
  'Which tech career fits me best?',
  'How do I build a 90-day AI & dev roadmap?',
  'What GitHub projects impress hiring managers?',
];

function inlineText(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
    part.startsWith('**') && part.endsWith('**')
      ? <strong key={index}>{part.slice(2, -2)}</strong>
      : <span key={index}>{part}</span>,
  );
}

function AnswerText({ text }: { text: string }) {
  return <div className="assistant-answer">
    {text.split('\n').map((line, index) => {
      const trimmed = line.trim();
      if (!trimmed) return <div className="assistant-space" key={index} />;
      if (trimmed.startsWith('### ')) return <h4 key={index}>{inlineText(trimmed.slice(4))}</h4>;
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) return <p className="assistant-bullet" key={index}><i aria-hidden="true"/>{inlineText(trimmed.slice(2))}</p>;
      if (/^\d+\.\s/.test(trimmed)) return <p className="assistant-bullet" key={index}><i aria-hidden="true"/>{inlineText(trimmed.replace(/^\d+\.\s/, ''))}</p>;
      return <p key={index}>{inlineText(trimmed)}</p>;
    })}
  </div>;
}

export function ChatAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', welcome: true, text: 'I’m PathSeeker’s guide to the site and the work changing around AI. Ask me about the quiz, career directions, skills, or anything you’re trying to figure out.' },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading, open]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [open]);

  async function send(raw: string) {
    const question = raw.trim();
    if (!question || loading) return;
    const history = messages.filter((message) => !message.welcome).slice(-10).map(({ role, text }) => ({ role, text }));
    setMessages((current) => [...current, { role: 'user', text: question }]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question, history }),
      });
      const payload = await response.json() as { success?: boolean; response?: string; message?: string };
      if (!response.ok || !payload.success || !payload.response) throw new Error(payload.message || 'I couldn’t reach the assistant just now. Try again in a moment.');
      setMessages((current) => [...current, { role: 'model', text: payload.response! }]);
    } catch (error) {
      setMessages((current) => [...current, { role: 'model', text: error instanceof Error ? error.message : 'I couldn’t reach the assistant just now. Try again in a moment.' }]);
    } finally {
      setLoading(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(input);
  }

  function resetChat() {
    setMessages([{ role: 'model', welcome: true, text: 'Let’s start fresh. What would you like to know about PathSeeker or finding your direction in tech?' }]);
  }

  return <div className="assistant-dock">
    <AnimatePresence>
      {open && <motion.section id="pathseeker-assistant" className="assistant-panel" role="dialog" aria-modal="false" aria-label="Ask PathSeeker" initial={{ opacity: 0, y: 24, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: .98 }} transition={{ duration: .24, ease: [.2, .7, .2, 1] }}>
        <header className="assistant-head"><div className="assistant-mark"><Bot size={18}/></div><div><p>PATHSEEKER / GUIDE</p><h2>Ask what’s on your mind.</h2><span><i/> Usually replies in a few seconds</span></div><div className="assistant-tools"><button type="button" onClick={resetChat} aria-label="Start a new conversation" title="New conversation"><RotateCcw size={16}/></button><button type="button" onClick={() => setOpen(false)} aria-label="Close assistant"><X size={18}/></button></div></header>
        <div className="assistant-thread" aria-live="polite" aria-relevant="additions text">
          {messages.map((message, index) => <article className={`assistant-message ${message.role === 'user' ? 'from-user' : 'from-guide'}`} key={`${index}-${message.role}`}>
            {message.role === 'model' && <span className="assistant-avatar"><Bot size={14}/></span>}
            <div className="assistant-bubble">{message.role === 'model' ? <AnswerText text={message.text}/> : <p>{message.text}</p>}</div>
          </article>)}
          {messages.length === 1 && <div className="assistant-starters"><span>GOOD PLACES TO START</span>{starters.map((starter) => <button type="button" key={starter} onClick={() => void send(starter)}>{starter}<span>↗</span></button>)}</div>}
          {loading && <div className="assistant-message from-guide"><span className="assistant-avatar"><Bot size={14}/></span><div className="assistant-bubble assistant-thinking"><i/><i/><i/><span>Thinking it through</span></div></div>}
          <div ref={endRef}/>
        </div>
        <form className="assistant-compose" onSubmit={submit}><label className="sr-only" htmlFor="pathseeker-question">Apna sawal likhein</label><textarea id="pathseeker-question" name="question" rows={2} maxLength={2000} value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void send(input); } }} placeholder="Yahan apna sawal likhein…" aria-label="Chatbot mein apna sawal likhein"/><button type="submit" disabled={!input.trim() || loading} aria-label="Sawal bhejein"><ArrowUp size={17}/></button><p>Enter dabayein bhejne ke liye · Shift + Enter se nayi line</p></form>
      </motion.section>}
    </AnimatePresence>
    <motion.button className={`assistant-launch ${open ? 'is-open' : ''}`} type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="pathseeker-assistant" aria-label={open ? 'Close PathSeeker assistant' : 'Ask PathSeeker a question'} whileHover={{ y: -2 }} whileTap={{ scale: .98 }}>
      {open ? <X size={19}/> : <MessageCircle size={19}/>}<span>{open ? 'Close' : 'Ask PathSeeker'}</span><i aria-hidden="true"/>
    </motion.button>
  </div>;
}

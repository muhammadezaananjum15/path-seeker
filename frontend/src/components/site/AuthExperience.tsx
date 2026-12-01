'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { PATHS, PathKey } from '../../lib/assessment';

type AuthUser = { id: string; name: string; email: string; role?: string; isVerified?: boolean };
type SavedCareerMap = { _id: string; title: string; reflection: string; priorities: PathKey[]; createdAt: string };

function saveSession(user: AuthUser, accessToken?: string, refreshToken?: string) {
  if (accessToken) sessionStorage.setItem('pathseeker_access_token', accessToken);
  if (refreshToken) sessionStorage.setItem('pathseeker_refresh_token', refreshToken);
  const account = { name: user.name, email: user.email };
  sessionStorage.setItem('pathseeker_account', JSON.stringify(account));
  window.dispatchEvent(new CustomEvent('pathseeker:account', { detail: account }));
}

export function AuthExperience({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter();
  const [step, setStep] = useState<'details' | 'verify'>('details');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [developmentCode, setDevelopmentCode] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(''); setMessage('');
    const form = new FormData(event.currentTarget);
    const password = String(form.get('password') || '');
    try {
      const action = mode === 'register' && step === 'verify' ? 'verify-otp' : mode === 'register' ? 'register' : 'login';
      const body = step === 'verify'
        ? { email, otp }
        : mode === 'register'
          ? { name, email, password, role: 'student' }
          : { email, password };
      const response = await fetch(`/api/auth/${action}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await response.json() as { success?: boolean; message?: string; otp?: string; user?: AuthUser; accessToken?: string; refreshToken?: string };
      if (!response.ok || !data.success) throw new Error(data.message || 'We could not complete that request.');
      if (action === 'register') {
        setStep('verify');
        setMessage(data.message || 'Check your email for a verification code.');
        if (data.otp) setDevelopmentCode(data.otp);
        return;
      }
      if (!data.user) throw new Error('The account service did not return a user profile.');
      saveSession(data.user, data.accessToken, data.refreshToken);
      router.push('/account');
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const isVerify = mode === 'register' && step === 'verify';

  return <main className="auth-screen"><div className="auth-copy"><span className="eyebrow">PATHSEEKER / YOUR SPACE</span><h1>{mode === 'login' ? <>Pick up<br />where you<br /><span>left off.</span></> : isVerify ? <>One small<br /><span>confirmation.</span></> : <>Make room<br />for your<br /><span>next step.</span></>}</h1><p>{mode === 'login' ? 'Come back to the questions, ideas, and paths you are keeping close.' : 'Save your career map and return to it as your interests and the work around you change.'}</p></div><section className="auth-form-wrap"><div className="auth-form-top"><span>{isVerify ? 'EMAIL VERIFICATION' : mode === 'login' ? 'SIGN IN' : 'CREATE ACCOUNT'}</span><span>01 / PATHSEEKER</span></div><form className="auth-form" onSubmit={submit}>
    {isVerify ? <><p className="auth-lede">Enter the code sent to <strong>{email}</strong>.</p><label>VERIFICATION CODE<input name="otp" inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={(event) => setOtp(event.target.value)} placeholder="Six digit code" required /></label>{developmentCode && <div className="dev-code"><span>LOCAL API VERIFICATION CODE</span><strong>{developmentCode}</strong></div>}<button className="auth-submit" disabled={busy}>{busy ? 'CHECKING…' : 'Verify email'} <span>↗</span></button><button type="button" className="auth-back" onClick={() => { setStep('details'); setError(''); }}>CHANGE DETAILS</button></>
      : <>{mode === 'register' && <label>YOUR NAME<input name="name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Name" required /></label>}<label>EMAIL ADDRESS<input name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required /></label><label>PASSWORD<input name="password" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={mode === 'register' ? 12 : 1} placeholder={mode === 'register' ? 'At least 12 characters' : 'Password'} required /></label><button className="auth-submit" disabled={busy}>{busy ? 'ONE MOMENT…' : mode === 'login' ? 'Sign in' : 'Create account'} <span>↗</span></button></>}
    {message && <p className="auth-message" role="status">{message}</p>}{error && <p className="auth-error" role="alert">{error}</p>}
  </form><div className="auth-switch">{mode === 'login' ? <>New to PathSeeker? <Link href="/register">Create an account ↗</Link></> : <>Already have an account? <Link href="/login">Sign in ↗</Link></>}</div><p className="auth-service-note">Account creation is handled by the PathSeeker API. Your password is never stored in this browser.</p></section></main>;
}

export function AccountPage() {
  const router = useRouter();
  const [account, setAccount] = useState<AuthUser | null>(null);
  const [topPaths, setTopPaths] = useState<PathKey[]>([]);
  const [careerMaps, setCareerMaps] = useState<SavedCareerMap[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    let token = sessionStorage.getItem('pathseeker_access_token');
    const snapshot = sessionStorage.getItem('pathseeker_account');
    if (!token) { setLoading(false); return; }
    if (snapshot) setAccount(JSON.parse(snapshot) as AuthUser);
    const loadAccount = async () => {
      try {
        let response = await fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } });
        if (response.status === 401) {
          const refreshToken = sessionStorage.getItem('pathseeker_refresh_token');
          if (!refreshToken) throw new Error('Your sign-in session has expired.');
          const refreshed = await fetch('/api/auth/refresh', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken }) });
          const tokens = await refreshed.json() as { success?: boolean; accessToken?: string; refreshToken?: string };
          if (!refreshed.ok || !tokens.accessToken) throw new Error('Your sign-in session has expired.');
          token = tokens.accessToken;
          sessionStorage.setItem('pathseeker_access_token', token);
          if (tokens.refreshToken) sessionStorage.setItem('pathseeker_refresh_token', tokens.refreshToken);
          response = await fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } });
        }
        if (!response.ok) throw new Error('Your sign-in session has expired.');
        const data = await response.json() as { success?: boolean; user?: AuthUser };
        if (alive && data.user) {
          setAccount(data.user);
          sessionStorage.setItem('pathseeker_account', JSON.stringify({ name: data.user.name, email: data.user.email }));
          const mapsResponse = await fetch('/api/career-path', { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
          if (mapsResponse.ok) {
            const maps = await mapsResponse.json() as { assessments?: SavedCareerMap[] };
            if (alive && maps.assessments) {
              setCareerMaps(maps.assessments);
              if (maps.assessments[0]?.priorities) setTopPaths(maps.assessments[0].priorities.slice(0, 3));
            }
          }
        }
      } catch {
        if (alive) setAccount(null);
      } finally { if (alive) setLoading(false); }
    };
    void loadAccount();
    try {
      const saved = localStorage.getItem('pathseeker-assessment-v2');
      if (saved) setTopPaths((JSON.parse(saved) as { result?: { priorities?: PathKey[] } }).result?.priorities?.slice(0, 3) || []);
    } catch { /* The map is optional. */ }
    return () => { alive = false; };
  }, []);

  async function updateCareerMap(map: SavedCareerMap) {
    const token = sessionStorage.getItem('pathseeker_access_token');
    if (!token) return;
    const response = await fetch(`/api/career-path/${map._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title: map.title, reflection: map.reflection }),
    });
    if (!response.ok) return;
    const data = await response.json() as { assessment: SavedCareerMap };
    setCareerMaps((maps) => maps.map((item) => item._id === map._id ? data.assessment : item));
  }

  async function deleteCareerMap(id: string) {
    const token = sessionStorage.getItem('pathseeker_access_token');
    if (!token || !window.confirm('Delete this saved career map?')) return;
    const response = await fetch(`/api/career-path/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) return;
    setCareerMaps((maps) => maps.filter((map) => map._id !== id));
    const remaining = careerMaps.filter((map) => map._id !== id);
    setTopPaths(remaining[0]?.priorities.slice(0, 3) || []);
  }

  if (loading) return <main className="account-screen" aria-busy="true"><p>Opening your PathSeeker space…</p></main>;
  if (!account) return <main className="account-screen"><span className="eyebrow">YOUR PATHSEEKER SPACE</span><h1>Sign in to<br />find your <span>place.</span></h1><p>Your private account keeps your career exploration connected.</p><Link className="auth-submit account-signin" href="/login">Sign in <span>↗</span></Link></main>;

  return <main className="account-screen"><span className="eyebrow">YOUR PATHSEEKER SPACE / ACCOUNT</span><h1>Welcome back,<br /><span>{account.name.split(' ')[0]}.</span></h1><p>{account.email}</p><section className="account-map"><div><span className="eyebrow">YOUR LATEST CAREER MAP</span><h2>{topPaths.length ? 'The themes you’re exploring.' : 'Your map is ready when you are.'}</h2>{topPaths.length ? <ol>{topPaths.map((key, index) => <li key={key}><span>0{index + 1}</span>{PATHS[key].label}</li>)}</ol> : <Link href="/quiz">Take the PathSeeker check-in ↗</Link>}</div><button type="button" onClick={() => { sessionStorage.removeItem('pathseeker_access_token'); sessionStorage.removeItem('pathseeker_refresh_token'); sessionStorage.removeItem('pathseeker_account'); window.dispatchEvent(new CustomEvent('pathseeker:account', { detail: null })); router.push('/'); }}>SIGN OUT</button></section><section className="account-history"><div className="account-history-head"><span className="eyebrow">SAVED CAREER MAPS / {String(careerMaps.length).padStart(2, '0')}</span><Link href="/quiz">TAKE THE CHECK-IN ↗</Link></div>{careerMaps.length ? careerMaps.map((map) => <article className="account-history-card" key={map._id}><div className="account-history-meta"><span>{map.priorities.slice(0, 3).map((key) => PATHS[key]?.short).join(' · ')}</span><time>{new Date(map.createdAt).toLocaleDateString()}</time></div><label>MAP NAME<input value={map.title} maxLength={80} onChange={(event) => setCareerMaps((maps) => maps.map((item) => item._id === map._id ? { ...item, title: event.target.value } : item))} /></label><label>YOUR NEXT STEP<textarea value={map.reflection || ''} maxLength={1000} onChange={(event) => setCareerMaps((maps) => maps.map((item) => item._id === map._id ? { ...item, reflection: event.target.value } : item))} placeholder="Add a note about what you want to explore next." /></label><div className="account-history-actions"><button type="button" onClick={() => void updateCareerMap(map)}>SAVE CHANGES</button><button type="button" onClick={() => void deleteCareerMap(map._id)}>DELETE MAP</button></div></article>) : <p>Your saved maps will appear here after you finish the check-in while signed in.</p>}</section></main>;
}

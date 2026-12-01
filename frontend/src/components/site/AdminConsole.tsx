'use client';

import Link from 'next/link';
import { FormEvent, useCallback, useEffect, useState } from 'react';

type Tab = 'careers' | 'content' | 'users' | 'feedback' | 'keys';

type CareerItem = {
  _id: string;
  title: string;
  domain: string;
  description: string;
  demandLevel?: string;
};

type ContentItem = {
  _id: string;
  title: string;
  category: string;
  body: string;
  status?: string;
};

type UserItem = {
  _id: string;
  name: string;
  email: string;
  role: string;
  isBanned?: boolean;
};

type FeedbackItem = {
  _id: string;
  subject?: string;
  message: string;
  status: string;
  userId?: { name?: string; email?: string };
};

type KeyItem = {
  service: string;
  source: string;
  configured: boolean;
  maskedPreview: string;
};

export function AdminConsole() {
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<string>('');
  const [tab, setTab] = useState<Tab>('careers');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [careers, setCareers] = useState<CareerItem[]>([]);
  const [editingCareerId, setEditingCareerId] = useState<string | null>(null);
  const [careerForm, setCareerForm] = useState({
    title: '',
    domain: 'Technology',
    description: '',
    educationPath: 'Bachelor degree or equivalent portfolio',
    minSalary: '80000',
    maxSalary: '150000',
    demandLevel: 'High',
  });

  const [contents, setContents] = useState<ContentItem[]>([]);
  const [editingContentId, setEditingContentId] = useState<string | null>(null);
  const [contentForm, setContentForm] = useState({ title: '', category: 'Career Guide', body: '', status: 'published' });

  const [users, setUsers] = useState<UserItem[]>([]);
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [keys, setKeys] = useState<KeyItem[]>([]);
  const [keyDrafts, setKeyDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    const access = sessionStorage.getItem('pathseeker_access_token');
    const rawUser = sessionStorage.getItem('pathseeker_account');
    setToken(access);
    if (rawUser) {
      try {
        const parsed = JSON.parse(rawUser) as { role?: string };
        setRole(parsed.role || '');
      } catch { /* ignore */ }
    }
  }, []);

  const apiFetch = useCallback(async (path: string, options: RequestInit = {}) => {
    if (!token) throw new Error('Sign in as administrator first.');
    const headers = new Headers(options.headers || {});
    headers.set('Authorization', `Bearer ${token}`);
    if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
    const res = await fetch(`/api/admin/${path}`, { ...options, headers });
    const data = (await res.json()) as Record<string, unknown>;
    if (!res.ok) throw new Error((data.message as string) || 'Admin request failed.');
    return data;
  }, [token]);

  const loadTab = useCallback(async (currentTab: Tab) => {
    if (!token || role !== 'admin') return;
    setErrorMsg('');
    try {
      if (currentTab === 'careers') {
        const data = await apiFetch('careers');
        setCareers((data.careers as CareerItem[]) || []);
      } else if (currentTab === 'content') {
        const data = await apiFetch('content');
        setContents((data.content as ContentItem[]) || (data.contents as ContentItem[]) || []);
      } else if (currentTab === 'users') {
        const data = await apiFetch('users');
        setUsers((data.users as UserItem[]) || []);
      } else if (currentTab === 'feedback') {
        const data = await apiFetch('feedback');
        setFeedbacks((data.feedback as FeedbackItem[]) || []);
      } else if (currentTab === 'keys') {
        const data = await apiFetch('keys');
        setKeys((data.keys as KeyItem[]) || []);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load admin data.');
    }
  }, [apiFetch, role, token]);

  useEffect(() => {
    void loadTab(tab);
  }, [loadTab, tab]);

  async function saveCareer(e: FormEvent) {
    e.preventDefault();
    setStatusMsg(''); setErrorMsg('');
    const payload = {
      title: careerForm.title,
      domain: careerForm.domain,
      description: careerForm.description,
      educationPath: careerForm.educationPath,
      expectedSalaryRange: {
        min: Number(careerForm.minSalary) || 70000,
        max: Number(careerForm.maxSalary) || 140000,
      },
      demandLevel: careerForm.demandLevel,
    };
    try {
      if (editingCareerId) {
        await apiFetch(`careers/${editingCareerId}`, { method: 'PUT', body: JSON.stringify(payload) });
        setStatusMsg('Career updated.');
      } else {
        await apiFetch('careers', { method: 'POST', body: JSON.stringify(payload) });
        setStatusMsg('Career created.');
      }
      setEditingCareerId(null);
      setCareerForm({ title: '', domain: 'Technology', description: '', educationPath: 'Bachelor degree or equivalent portfolio', minSalary: '80000', maxSalary: '150000', demandLevel: 'High' });
      await loadTab('careers');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save career.');
    }
  }

  async function removeCareer(id: string) {
    try {
      await apiFetch(`careers/${id}`, { method: 'DELETE' });
      setStatusMsg('Career deleted.');
      await loadTab('careers');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Delete failed.');
    }
  }

  async function saveContent(e: FormEvent) {
    e.preventDefault();
    setStatusMsg(''); setErrorMsg('');
    try {
      if (editingContentId) {
        await apiFetch(`content/${editingContentId}`, { method: 'PUT', body: JSON.stringify(contentForm) });
        setStatusMsg('Content updated.');
      } else {
        await apiFetch('content', { method: 'POST', body: JSON.stringify(contentForm) });
        setStatusMsg('Content created.');
      }
      setEditingContentId(null);
      setContentForm({ title: '', category: 'Career Guide', body: '', status: 'published' });
      await loadTab('content');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save content.');
    }
  }

  async function removeContent(id: string) {
    try {
      await apiFetch(`content/${id}`, { method: 'DELETE' });
      setStatusMsg('Content deleted.');
      await loadTab('content');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Delete failed.');
    }
  }

  async function toggleBan(id: string) {
    try {
      await apiFetch(`users/${id}/toggle-ban`, { method: 'PATCH' });
      setStatusMsg('User status updated.');
      await loadTab('users');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Action failed.');
    }
  }

  async function removeUser(id: string) {
    try {
      await apiFetch(`users/${id}`, { method: 'DELETE' });
      setStatusMsg('User deleted.');
      await loadTab('users');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Delete failed.');
    }
  }

  async function saveKey(service: string) {
    const value = (keyDrafts[service] || '').trim();
    if (!value) return;
    try {
      await apiFetch(`keys/${service}`, { method: 'PUT', body: JSON.stringify({ value }) });
      setKeyDrafts((prev) => ({ ...prev, [service]: '' }));
      setStatusMsg(`${service} encrypted and saved in MongoDB.`);
      await loadTab('keys');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save key.');
    }
  }

  async function removeKey(service: string) {
    try {
      await apiFetch(`keys/${service}`, { method: 'DELETE' });
      setStatusMsg(`${service} override removed from MongoDB.`);
      await loadTab('keys');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete key.');
    }
  }

  if (!token || role !== 'admin') {
    return (
      <main className="account-screen">
        <span className="eyebrow">PATHSEEKER / ADMIN CONSOLE</span>
        <h1>Administrator<br /><span>access required.</span></h1>
        <p>Sign in with your administrator credentials to manage careers, content, users, feedback, and encrypted API keys.</p>
        <Link className="auth-submit account-signin" href="/login?next=admin">Sign in as Admin <span>↗</span></Link>
      </main>
    );
  }

  return (
    <main className="admin-screen">
      <div className="admin-head">
        <div>
          <span className="eyebrow">PATHSEEKER / ADMINISTRATOR CONSOLE</span>
          <h1>Platform <span>Control.</span></h1>
        </div>
        <div className="topic-pills">
          {(['careers', 'content', 'users', 'feedback', 'keys'] as Tab[]).map((item) => (
            <button key={item} type="button" className={tab === item ? 'is-active' : ''} onClick={() => setTab(item)}>
              {item.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {statusMsg && <p className="auth-message">{statusMsg}</p>}
      {errorMsg && <p className="auth-error">{errorMsg}</p>}

      {tab === 'careers' && (
        <section className="admin-section">
          <form className="admin-form" onSubmit={saveCareer}>
            <h2>{editingCareerId ? 'Edit Career' : 'Create Career'}</h2>
            <input required placeholder="Career title" value={careerForm.title} onChange={(e) => setCareerForm({ ...careerForm, title: e.target.value })} />
            <input required placeholder="Domain (e.g. Technology)" value={careerForm.domain} onChange={(e) => setCareerForm({ ...careerForm, domain: e.target.value })} />
            <input required placeholder="Education path" value={careerForm.educationPath} onChange={(e) => setCareerForm({ ...careerForm, educationPath: e.target.value })} />
            <input required type="number" placeholder="Min salary (USD)" value={careerForm.minSalary} onChange={(e) => setCareerForm({ ...careerForm, minSalary: e.target.value })} />
            <input required type="number" placeholder="Max salary (USD)" value={careerForm.maxSalary} onChange={(e) => setCareerForm({ ...careerForm, maxSalary: e.target.value })} />
            <textarea required placeholder="Description" value={careerForm.description} onChange={(e) => setCareerForm({ ...careerForm, description: e.target.value })} />
            <div className="admin-form-actions">
              <button type="submit" className="auth-submit">{editingCareerId ? 'Update Career' : 'Create Career'} <span>↗</span></button>
              {editingCareerId && <button type="button" className="admin-cancel" onClick={() => { setEditingCareerId(null); setCareerForm({ title: '', domain: 'Technology', description: '', educationPath: 'Bachelor degree or equivalent portfolio', minSalary: '80000', maxSalary: '150000', demandLevel: 'High' }); }}>Cancel</button>}
            </div>
          </form>
          <div className="admin-list">
            {careers.map((c) => (
              <article key={c._id} className="admin-row">
                <div><strong>{c.title}</strong><span>{c.domain}</span><p>{c.description}</p></div>
                <div className="admin-row-actions">
                  <button type="button" onClick={() => { setEditingCareerId(c._id); setCareerForm({ title: c.title, domain: c.domain, description: c.description, educationPath: 'Bachelor degree or equivalent portfolio', minSalary: '80000', maxSalary: '150000', demandLevel: c.demandLevel || 'High' }); }}>EDIT</button>
                  <button type="button" onClick={() => void removeCareer(c._id)}>DELETE</button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {tab === 'content' && (
        <section className="admin-section">
          <form className="admin-form" onSubmit={saveContent}>
            <h2>{editingContentId ? 'Edit Blog / Content' : 'Create Blog / Content'}</h2>
            <input required placeholder="Title" value={contentForm.title} onChange={(e) => setContentForm({ ...contentForm, title: e.target.value })} />
            <input required placeholder="Category" value={contentForm.category} onChange={(e) => setContentForm({ ...contentForm, category: e.target.value })} />
            <textarea required placeholder="Article body" value={contentForm.body} onChange={(e) => setContentForm({ ...contentForm, body: e.target.value })} />
            <div className="admin-form-actions">
              <button type="submit" className="auth-submit">{editingContentId ? 'Update Content' : 'Create Content'} <span>↗</span></button>
              {editingContentId && <button type="button" className="admin-cancel" onClick={() => { setEditingContentId(null); setContentForm({ title: '', category: 'Career Guide', body: '', status: 'published' }); }}>Cancel</button>}
            </div>
          </form>
          <div className="admin-list">
            {contents.map((item) => (
              <article key={item._id} className="admin-row">
                <div><strong>{item.title}</strong><span>{item.category}</span><p>{item.body?.slice(0, 140)}</p></div>
                <div className="admin-row-actions">
                  <button type="button" onClick={() => { setEditingContentId(item._id); setContentForm({ title: item.title, category: item.category, body: item.body, status: item.status || 'published' }); }}>EDIT</button>
                  <button type="button" onClick={() => void removeContent(item._id)}>DELETE</button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {tab === 'users' && (
        <section className="admin-list">
          {users.map((u) => (
            <article key={u._id} className="admin-row">
              <div><strong>{u.name}</strong><span>{u.email} · {u.role.toUpperCase()} {u.isBanned ? '· BANNED' : ''}</span></div>
              <div className="admin-row-actions">
                <button type="button" onClick={() => void toggleBan(u._id)}>{u.isBanned ? 'UNBAN' : 'BAN'}</button>
                <button type="button" onClick={() => void removeUser(u._id)}>DELETE</button>
              </div>
            </article>
          ))}
        </section>
      )}

      {tab === 'feedback' && (
        <section className="admin-list">
          {feedbacks.map((f) => (
            <article key={f._id} className="admin-row">
              <div><strong>{f.subject || 'Feedback'}</strong><span>{f.status.toUpperCase()} · {f.userId?.email || 'Visitor'}</span><p>{f.message}</p></div>
              <div className="admin-row-actions">
                <button type="button" onClick={async () => { await apiFetch(`feedback/${f._id}/status`, { method: 'PATCH', body: JSON.stringify({ status: 'resolved' }) }); await loadTab('feedback'); }}>RESOLVE</button>
              </div>
            </article>
          ))}
        </section>
      )}

      {tab === 'keys' && (
        <section className="admin-list">
          {keys.map((k) => (
            <article key={k.service} className="admin-row admin-key-row">
              <div>
                <strong>{k.service}</strong>
                <span>{k.configured ? `ACTIVE (${k.source.toUpperCase()}) · ${k.maskedPreview}` : 'NOT CONFIGURED'}</span>
              </div>
              <div className="admin-key-controls">
                <input
                  type="password"
                  placeholder="Enter new key to encrypt in MongoDB"
                  value={keyDrafts[k.service] || ''}
                  onChange={(e) => setKeyDrafts((prev) => ({ ...prev, [k.service]: e.target.value }))}
                />
                <button type="button" onClick={() => void saveKey(k.service)}>SAVE TO DB</button>
                {k.source === 'database' && <button type="button" onClick={() => void removeKey(k.service)}>REMOVE</button>}
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

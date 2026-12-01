'use client';

import { FormEvent, useState } from 'react';

export function ContactForm() {
  const [sent, setSent] = useState(false);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(true);
    event.currentTarget.reset();
  }
  return <form className="contact-form" onSubmit={submit}>
    <label>Your name<input name="name" autoComplete="name" placeholder="What should we call you?" required /></label>
    <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></label>
    <label>What’s on your mind?<select name="topic" defaultValue=""><option value="" disabled>Choose a starting point</option><option>Finding a path</option><option>Sharing my story</option><option>Something else</option></select></label>
    <label>A little more<textarea name="message" rows={4} placeholder="No need to have it all figured out." required /></label>
    <button className="button button-dark" type="submit">Send a note <span className="arrow">↗</span></button>
    {sent && <p className="form-success" role="status">Thanks for reaching out. Your note is ready for the PathSeeker team.</p>}
    <span className="form-small">We’ll get back to you as soon as we can.</span>
  </form>;
}

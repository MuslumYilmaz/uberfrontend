// Wrong: the message about the last answer stays when the next try has an empty field and nothing is sent
import React, { useEffect, useRef, useState, type FormEvent } from 'react';
import { signIn, type User } from './signIn';

interface LoginFormProps {
  onSignedIn: (user: User) => void;
}

export function LoginForm({ onSignedIn }: LoginFormProps) {
  const [errors, setErrors] = useState({ email: '', password: '' });
  const [outcome, setOutcome] = useState<'' | 'refused' | 'down'>('');
  const [busy, setBusy] = useState(false);
  const email = useRef<HTMLInputElement>(null);
  const password = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (errors.email) email.current?.focus();
    else if (errors.password) password.current?.focus();
  }, [errors]);

  useEffect(() => {
    if (busy) return;
    if (outcome === 'refused') password.current?.focus();
    if (outcome === 'down') button.current?.focus();
  }, [outcome, busy]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const address = email.current!.value;
    const secret = password.current!.value;
    const next = {
      email: !address ? 'Enter your email address' : address.includes('@') ? '' : 'Enter an email address with an @',
      password: secret ? '' : 'Enter your password',
    };
    setErrors(next);
    if (next.email || next.password) return;
    setOutcome('');
    setBusy(true);
    try {
      const answer = await signIn({ email: address, password: secret });
      if (answer.accepted) {
        onSignedIn(answer.user);
        return;
      }
      password.current!.value = '';
      setOutcome('refused');
    } catch {
      setOutcome('down');
    }
    setBusy(false);
  }

  return (
    <form noValidate onSubmit={submit}>
      <div className="field">
        <label htmlFor="e">Email</label>
        <input ref={email} id="e" type="email" name="email" autoComplete="username"
          aria-invalid={!!errors.email} aria-describedby="e-error" />
        <p id="e-error" className="error">{errors.email}</p>
      </div>
      <div className="field">
        <label htmlFor="p">Password</label>
        <input ref={password} id="p" type="password" name="password" autoComplete="current-password"
          aria-invalid={!!errors.password} aria-describedby="p-error" />
        <p id="p-error" className="error">{errors.password}</p>
      </div>
      <p className="message" role="alert">
        {outcome === 'refused' && 'Email or password is wrong'}
        {outcome === 'down' && 'Sign-in is not working, try again later'}
      </p>
      <button ref={button} type="submit" disabled={busy}>{busy ? 'Signing in' : 'Sign in'}</button>
    </form>
  );
}
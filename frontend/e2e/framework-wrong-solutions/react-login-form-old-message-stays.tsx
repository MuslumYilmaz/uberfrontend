// Wrong: the message of the last try stays while the next request runs
import React, { useEffect, useRef, useState, type FormEvent } from 'react';
import { signIn, type SignInAnswer, type User } from './signIn';

interface LoginFormProps {
  /** Takes the user from the answer of the service. The page then greets this user in place of the form. */
  onSignedIn: (user: User) => void;
}

interface FieldErrors {
  email: string;
  password: string;
}

/** The form is always in exactly one of these steps. */
type FormState =
  | { step: 'ready' }
  | { step: 'incomplete'; errors: FieldErrors }
  | { step: 'sending'; after: 'refused' | 'down' | '' }
  | { step: 'refused' }
  | { step: 'down' };

const noErrors: FieldErrors = { email: '', password: '' };

function findErrors(email: string, password: string): FieldErrors {
  let emailError = '';
  if (!email) emailError = 'Enter your email address';
  else if (!email.includes('@')) emailError = 'Enter an email address with an @';
  return { email: emailError, password: password ? '' : 'Enter your password' };
}

export function LoginForm({ onSignedIn }: LoginFormProps) {
  const [state, setState] = useState<FormState>({ step: 'ready' });
  const emailField = useRef<HTMLInputElement>(null);
  const passwordField = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  // This runs when the new step is on the page. Before that, the button is still disabled and cannot take the focus.
  useEffect(() => {
    if (state.step === 'incomplete') (state.errors.email ? emailField : passwordField).current?.focus();
    if (state.step === 'refused') passwordField.current?.focus();
    if (state.step === 'down') button.current?.focus();
  }, [state]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.step === 'sending') return;

    const fields = new FormData(event.currentTarget);
    const email = String(fields.get('email'));
    const password = String(fields.get('password'));

    const errors = findErrors(email, password);
    if (errors.email || errors.password) {
      setState({ step: 'incomplete', errors });
      return;
    }

    setState({ step: 'sending', after: state.step === 'refused' || state.step === 'down' ? state.step : '' });
    let answer: SignInAnswer;
    try {
      answer = await signIn({ email, password });
    } catch {
      setState({ step: 'down' });
      return;
    }

    if (answer.accepted) {
      onSignedIn(answer.user);
      return;
    }
    if (passwordField.current) passwordField.current.value = '';
    setState({ step: 'refused' });
  }

  const isSending = state.step === 'sending';
  const last = state.step === 'sending' ? state.after : state.step;
  const errors = state.step === 'incomplete' ? state.errors : noErrors;

  return (
    <form noValidate onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="login-email">Email</label>
        <input
          ref={emailField}
          id="login-email"
          type="email"
          name="email"
          autoComplete="username"
          aria-invalid={errors.email !== ''}
          aria-describedby="login-email-error"
        />
        <p id="login-email-error" className="error">
          {errors.email}
        </p>
      </div>
      <div className="field">
        <label htmlFor="login-password">Password</label>
        <input
          ref={passwordField}
          id="login-password"
          type="password"
          name="password"
          autoComplete="current-password"
          aria-invalid={errors.password !== ''}
          aria-describedby="login-password-error"
        />
        <p id="login-password-error" className="error">
          {errors.password}
        </p>
      </div>
      <p className="message" role="alert">
        {last === 'refused' && 'Email or password is wrong'}
        {last === 'down' && 'Sign-in is not working, try again later'}
      </p>
      <button ref={button} type="submit" disabled={isSending}>
        {isSending ? 'Signing in' : 'Sign in'}
      </button>
    </form>
  );
}

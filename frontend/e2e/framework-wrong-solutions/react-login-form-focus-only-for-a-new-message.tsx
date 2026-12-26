// Wrong: the focus moves only when a message has changed, so a second try with the same mistake leaves it on the button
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
  | { step: 'sending' }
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
  const errors = state.step === 'incomplete' ? state.errors : noErrors;

  // This runs when the new step is on the page. Before that, the button is still disabled and cannot take the focus.
  useEffect(() => {
    if (state.step === 'incomplete') (errors.email ? emailField : passwordField).current?.focus();
    if (state.step === 'refused') passwordField.current?.focus();
    if (state.step === 'down') button.current?.focus();
  }, [state.step, errors.email, errors.password]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.step === 'sending') return;

    const fields = new FormData(event.currentTarget);
    const email = String(fields.get('email'));
    const password = String(fields.get('password'));

    const found = findErrors(email, password);
    if (found.email || found.password) {
      setState({ step: 'incomplete', errors: found });
      return;
    }

    setState({ step: 'sending' });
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
        {state.step === 'refused' && 'Email or password is wrong'}
        {state.step === 'down' && 'Sign-in is not working, try again later'}
      </p>
      <button ref={button} type="submit" disabled={isSending}>
        {isSending ? 'Signing in' : 'Sign in'}
      </button>
    </form>
  );
}

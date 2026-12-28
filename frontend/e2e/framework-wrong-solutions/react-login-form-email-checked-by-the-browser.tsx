// Wrong: the browser decides whether the email is one, so `jonas@` is not sent and the message asks for the @ that is there
// Fails: login-form-checks
import React, { useEffect, useRef, useState } from 'react';
import { signIn, type User } from './signIn';

// The browser says what is wrong with a field, and the form says it in its own words.
function problemOf(field: HTMLInputElement): string {
  if (field.validity.valueMissing) return field.name === 'email' ? 'Enter your email address' : 'Enter your password';
  if (field.validity.typeMismatch) return 'Enter an email address with an @';
  return '';
}

export function LoginForm({ onSignedIn }: { onSignedIn: (user: User) => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [failures, setFailures] = useState(0);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (failures) button.current?.focus();
  }, [failures]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy) return;
    const form = event.currentTarget;
    const fields = ['email', 'password'].map((name) => form.elements.namedItem(name) as HTMLInputElement);
    const found = Object.fromEntries(fields.map((field) => [field.name, problemOf(field)]));
    setErrors(found);
    setMessage('');
    const first = fields.find((field) => found[field.name]);
    if (first) {
      first.focus();
      return;
    }
    const data = new FormData(form);
    setIsBusy(true);
    try {
      const answer = await signIn({ email: data.get('email') as string, password: data.get('password') as string });
      if (answer.accepted) {
        onSignedIn(answer.user);
        return;
      }
      setMessage('Email or password is wrong');
      fields[1].value = '';
      fields[1].focus();
    } catch {
      setMessage('Sign-in is not working, try again later');
      setFailures((count) => count + 1);
    }
    setIsBusy(false);
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      {(
        [
          ['Email', 'email', 'username'],
          ['Password', 'password', 'current-password'],
        ] as const
      ).map(([label, name, autoComplete]) => (
        <div className="field" key={name}>
          <label htmlFor={`field-${name}`}>{label}</label>
          <input
            id={`field-${name}`}
            type={name}
            name={name}
            autoComplete={autoComplete}
            required
            aria-invalid={!!errors[name]}
            aria-describedby={`error-${name}`}
          />
          <p className="error" id={`error-${name}`}>
            {errors[name]}
          </p>
        </div>
      ))}
      <p className="message" aria-live="assertive">
        {message}
      </p>
      <button ref={button} disabled={isBusy}>
        {isBusy ? 'Signing in' : 'Sign in'}
      </button>
    </form>
  );
}

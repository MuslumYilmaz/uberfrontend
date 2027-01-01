// Wrong: aria-describedby comes only with a press on the button, so a message after leaving a field belongs to nothing
import React, { useState } from 'react';
import type { FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { Confirmation } from './Confirmation';
import { signUp } from './server';
import { messages, season, walks } from './walks';

const empty = { name: '', email: '', walk: walks[0].id, guests: '', phone: '', day: '', rulesRead: false };

export function SignUpForm() {
  const [values, setValues] = useState(empty);
  const [visited, setVisited] = useState<string[]>([]);
  const [pressed, setPressed] = useState(false);
  const [refusal, setRefusal] = useState<{ field: 'email' | 'day'; message: string; value: string } | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [code, setCode] = useState('');

  const walk = walks.find((w) => w.id === values.walk) ?? walks[0];
  const guests = Number(values.guests);
  const errors: Record<string, string> = {};
  if (!values.name.trim()) errors.name = messages.name;
  if (!/^[^\s@]+@[^\s@]+$/.test(values.email.trim())) errors.email = messages.email;
  if (values.guests === '' || !Number.isInteger(guests) || guests < 0 || guests > walk.maxGuests) {
    errors.guests = messages.guests(walk.maxGuests);
  }
  if (walk.needsPhone && !values.phone.trim()) errors.phone = messages.phone;
  if (values.day < season.first || values.day > season.last) errors.day = messages.day;
  if (!values.rulesRead) errors.rulesRead = messages.rulesRead;
  if (refusal && values[refusal.field] === refusal.value) errors[refusal.field] = refusal.message;

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSending) return;
    const form = event.currentTarget;
    const names = Array.from(form.elements, (el) => (el as HTMLInputElement).name);
    flushSync(() => {
      setPressed(true);
      setVisited((old) => [...old, ...names]);
    });
    if (Object.keys(errors).length > 0) {
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    setIsSending(true);
    const answer = await signUp({
      name: values.name.trim(),
      email: values.email.trim(),
      walk: values.walk,
      guests,
      ...(walk.needsPhone ? { phone: values.phone.trim() } : {}),
      day: values.day,
      rulesRead: values.rulesRead,
    });
    if (answer.says === 'yes') {
      setCode(answer.code);
      return;
    }
    const value = values[answer.field];
    flushSync(() => {
      setIsSending(false);
      setRefusal({ field: answer.field, message: answer.message, value });
    });
    const input = form.elements.namedItem(answer.field) as HTMLInputElement;
    if (input.value === value) input.focus();
  }

  if (code) return <Confirmation code={code} />;

  const shown = (name: string) => (visited.includes(name) ? errors[name] : undefined);
  const common = (name: string) => ({
    name,
    onBlur: () => setVisited((old) => [...old, name]),
    'aria-invalid': !!shown(name),
    'aria-describedby': pressed && shown(name) ? `${name}-error` : undefined,
  });
  const text = (name: 'name' | 'email' | 'walk' | 'guests' | 'phone' | 'day') => ({
    ...common(name),
    id: name,
    value: values[name],
    onChange: (e: { target: { value: string } }) => {
      const next = e.target.value;
      setValues((old) => ({ ...old, [name]: next }));
    },
  });
  const message = (name: string) => shown(name) && <p id={`${name}-error`} className="error">{shown(name)}</p>;

  return (
    <form className="sign-up" noValidate onSubmit={send}>
      <div className="field"><label htmlFor="name">Name</label><input {...text('name')} type="text" autoComplete="name" />{message('name')}</div>
      <div className="field"><label htmlFor="email">Email</label><input {...text('email')} type="email" autoComplete="email" />{message('email')}</div>
      <div className="field">
        <label htmlFor="walk">Walk</label>
        <select {...text('walk')}>{walks.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select>
      </div>
      <div className="field"><label htmlFor="guests">Guests you bring</label><input {...text('guests')} type="number" />{message('guests')}</div>
      {walk.needsPhone && (
        <div className="field"><label htmlFor="phone">Phone number of someone on land</label><input {...text('phone')} type="tel" />{message('phone')}</div>
      )}
      <div className="field"><label htmlFor="day">Day</label><input {...text('day')} type="date" />{message('day')}</div>
      <div className="field tick">
        <label>
          <input {...common('rulesRead')} type="checkbox" checked={values.rulesRead}
            onChange={(e) => { const next = e.target.checked; setValues((old) => ({ ...old, rulesRead: next })); }} />
          <span>I have read the safety rules</span>
        </label>
        {message('rulesRead')}
      </div>
      <button type="submit">{isSending ? 'Sending…' : 'Sign up'}</button>
    </form>
  );
}

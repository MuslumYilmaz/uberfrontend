// Wrong: another walk shows the message of the guests as soon as the field has a text, also when the focus has not left it yet
import React, { useState } from 'react';
import { flushSync } from 'react-dom';
import { Confirmation } from './Confirmation';
import { signUp } from './server';
import { messages, season, walks } from './walks';

const start = { name: '', email: '', walk: 'seals', guests: '', phone: '', day: '', rulesRead: false };

export function SignUpForm() {
  const [values, setValues] = useState(start);
  const [visited, setVisited] = useState<Record<string, boolean>>({});
  const [no, setNo] = useState<{ field: 'email' | 'day'; message: string; value: string } | null>(null);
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
  if (no && values[no.field] === no.value) errors[no.field] = no.message;

  const set = (name: string, value: string | boolean) => setValues((old) => ({ ...old, [name]: value }));
  const shown = (name: string) => (visited[name] ? errors[name] : undefined);
  const attrs = (name: string) => ({
    name,
    id: name,
    onBlur: () => setVisited((old) => ({ ...old, [name]: true })),
    'aria-invalid': shown(name) !== undefined,
    'aria-describedby': shown(name) ? `${name}-error` : undefined,
  });
  const text = (name: 'name' | 'email' | 'guests' | 'phone' | 'day') => ({
    ...attrs(name),
    value: values[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => set(name, event.target.value),
  });
  const message = (name: string) =>
    shown(name) ? <p id={`${name}-error`} className="error">{shown(name)}</p> : null;

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSending) return;
    const form = event.currentTarget;
    flushSync(() =>
      setVisited((old) => {
        const next = { ...old };
        Array.from(form.elements).forEach((el) => {
          next[(el as HTMLInputElement).name] = true;
        });
        return next;
      }),
    );
    if (Object.keys(errors).length > 0) {
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    const sent = values;
    setIsSending(true);
    const answer = await signUp({
      name: sent.name.trim(),
      email: sent.email.trim(),
      walk: sent.walk,
      guests: Number(sent.guests),
      ...(walk.needsPhone ? { phone: sent.phone.trim() } : {}),
      day: sent.day,
      rulesRead: sent.rulesRead,
    });
    if (answer.says === 'yes') {
      setCode(answer.code);
      return;
    }
    flushSync(() => {
      setIsSending(false);
      setNo({ field: answer.field, message: answer.message, value: sent[answer.field] });
    });
    (form.elements.namedItem(answer.field) as HTMLInputElement).focus();
  }

  if (code) return <Confirmation code={code} />;

  return (
    <form className="sign-up" noValidate onSubmit={send}>
      <div className="field"><label htmlFor="name">Name</label><input {...text('name')} type="text" />{message('name')}</div>
      <div className="field"><label htmlFor="email">Email</label><input {...text('email')} type="email" />{message('email')}</div>
      <div className="field">
        <label htmlFor="walk">Walk</label>
        <select
          id="walk"
          name="walk"
          value={values.walk}
          onChange={(e) => {
            set('walk', e.target.value);
            if (values.guests !== '') setVisited((old) => ({ ...old, guests: true }));
          }}
        >
          {walks.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
      </div>
      <div className="field"><label htmlFor="guests">Guests you bring</label><input {...text('guests')} type="number" />{message('guests')}</div>
      {walk.needsPhone && (
        <div className="field"><label htmlFor="phone">Phone number of someone on land</label><input {...text('phone')} type="tel" />{message('phone')}</div>
      )}
      <div className="field"><label htmlFor="day">Day</label><input {...text('day')} type="date" />{message('day')}</div>
      <div className="field tick">
        <label>
          <input {...attrs('rulesRead')} type="checkbox" checked={values.rulesRead} onChange={(e) => set('rulesRead', e.target.checked)} />
          <span>I have read the safety rules</span>
        </label>
        {message('rulesRead')}
      </div>
      <button type="submit">{isSending ? 'Sending…' : 'Sign up'}</button>
    </form>
  );
}

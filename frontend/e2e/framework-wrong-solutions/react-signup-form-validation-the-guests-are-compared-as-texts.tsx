// Wrong: the guests are compared with the limit as texts, so 10 is smaller than 6
import React, { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { Confirmation } from './Confirmation';
import { signUp } from './server';
import { messages, season, walks } from './walks';

type Name = 'name' | 'email' | 'walk' | 'guests' | 'phone' | 'day' | 'rulesRead';
type Values = Record<Exclude<Name, 'rulesRead'>, string> & { rulesRead: boolean };

export function SignUpForm() {
  const [values, setValues] = useState<Values>({
    name: '', email: '', walk: walks[0].id, guests: '', phone: '', day: '', rulesRead: false,
  });
  const [visited, setVisited] = useState<ReadonlySet<string>>(new Set());
  const [refusal, setRefusal] = useState<{ field: Name; message: string; value: unknown } | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [code, setCode] = useState('');

  const walk = walks.find(({ id }) => id === values.walk) ?? walks[0];
  const guests = Number(values.guests);
  const errors: Partial<Record<Name, string>> = {};
  if (!values.name.trim()) errors.name = messages.name;
  if (!/^[^\s@]+@[^\s@]+$/.test(values.email.trim())) errors.email = messages.email;
  if (
    values.guests === '' ||
    !Number.isInteger(guests) ||
    values.guests.startsWith('-') ||
    values.guests > String(walk.maxGuests)
  ) {
    errors.guests = messages.guests(walk.maxGuests);
  }
  if (walk.needsPhone && !values.phone.trim()) errors.phone = messages.phone;
  if (values.day < season.first || values.day > season.last) errors.day = messages.day;
  if (!values.rulesRead) errors.rulesRead = messages.rulesRead;
  if (refusal && values[refusal.field] === refusal.value) errors[refusal.field] = refusal.message;

  const visit = (names: string[]) => setVisited((old) => new Set([...old, ...names]));
  const change = (name: Name, value: string | boolean) => setValues((old) => ({ ...old, [name]: value }));

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSending) return;
    const form = event.currentTarget;
    flushSync(() => visit(Array.from(form.elements, (field) => (field as HTMLInputElement).name)));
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
      ...(walk.needsPhone && { phone: values.phone.trim() }),
      day: values.day,
      rulesRead: values.rulesRead,
    });
    if (answer.says === 'yes') {
      setCode(answer.code);
      return;
    }
    const { field, message } = answer;
    flushSync(() => {
      setIsSending(false);
      setRefusal({ field, message, value: values[field] });
    });
    const input = form.elements.namedItem(field) as HTMLInputElement;
    if (input.value === values[field]) input.focus();
  }

  if (code) return <Confirmation code={code} />;

  const shown = (name: Name) => (visited.has(name) ? errors[name] : undefined);
  const common = (name: Name) => ({
    name,
    onBlur: () => visit([name]),
    'aria-invalid': shown(name) !== undefined,
    'aria-describedby': shown(name) && `${name}-error`,
  });
  const text = (name: Exclude<Name, 'rulesRead'>) => ({
    ...common(name),
    id: name,
    value: values[name],
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => change(name, event.target.value),
  });
  const message = (name: Name) =>
    shown(name) && (
      <p id={`${name}-error`} className="error">
        {shown(name)}
      </p>
    );

  return (
    <form className="sign-up" noValidate onSubmit={send}>
      <div className="field">
        <label htmlFor="name">Name</label>
        <input {...text('name')} type="text" autoComplete="name" />
        {message('name')}
      </div>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input {...text('email')} type="email" autoComplete="email" />
        {message('email')}
      </div>
      <div className="field">
        <label htmlFor="walk">Walk</label>
        <select {...text('walk')}>
          {walks.map(({ id, name }) => (
            <option key={id} value={id}>{name}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="guests">Guests you bring</label>
        <input {...text('guests')} type="number" />
        {message('guests')}
      </div>
      {walk.needsPhone && (
        <div className="field">
          <label htmlFor="phone">Phone number of someone on land</label>
          <input {...text('phone')} type="tel" />
          {message('phone')}
        </div>
      )}
      <div className="field">
        <label htmlFor="day">Day</label>
        <input {...text('day')} type="date" />
        {message('day')}
      </div>
      <div className="field tick">
        <label>
          <input
            {...common('rulesRead')}
            type="checkbox"
            checked={values.rulesRead}
            onChange={(event) => change('rulesRead', event.target.checked)}
          />
          <span>I have read the safety rules</span>
        </label>
        {message('rulesRead')}
      </div>
      <button type="submit">{isSending ? 'Sending…' : 'Sign up'}</button>
    </form>
  );
}

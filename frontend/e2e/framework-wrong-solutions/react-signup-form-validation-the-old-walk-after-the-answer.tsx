// Wrong: after the answer, the message at the guests has the limit of the walk at the moment of the press
import React, { useLayoutEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { Confirmation } from './Confirmation';
import { signUp } from './server';
import { messages, season, walks } from './walks';

type Field = HTMLInputElement | HTMLSelectElement;

export function SignUpForm() {
  const [walk, setWalk] = useState(walks[0]);
  /** The messages on the page, by the name of the field. */
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSending, setIsSending] = useState(false);
  const [code, setCode] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const visited = useRef(new Set<string>());

  /** Asks the browser about all fields that may show a message. */
  function readErrors() {
    if (!form.current) return;
    const own: Record<string, string> = { ...messages, guests: messages.guests(walk.maxGuests) };
    const wrong = (Array.from(form.current.elements) as Field[]).filter(
      ({ name, validity }) => visited.current.has(name) && !validity.valid,
    );
    // A custom message comes from the server. All other ones are ours.
    setErrors(
      Object.fromEntries(
        wrong.map(({ name, validity, validationMessage }) => [name, validity.customError ? validationMessage : own[name]]),
      ),
    );
  }

  // Another walk changes attributes such as max. The browser knows the new ones only after the render.
  useLayoutEffect(readErrors, [walk]);

  function leave(event: { target: EventTarget }) {
    visited.current.add((event.target as Field).name);
    readErrors();
  }

  function change(event: { target: EventTarget }) {
    // The no of the server was about the old text.
    (event.target as Field).setCustomValidity('');
    readErrors();
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSending) return;
    const { elements } = event.currentTarget;
    const fields = Array.from(elements) as Field[];
    for (const { name } of fields) visited.current.add(name);
    flushSync(readErrors);
    const firstWrong = fields.find(({ validity }) => !validity.valid);
    if (firstWrong) {
      firstWrong.focus();
      return;
    }

    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name)).trim();
    setIsSending(true);
    const answer = await signUp({
      name: text('name'),
      email: text('email'),
      walk: text('walk'),
      guests: Number(text('guests')),
      ...(data.has('phone') && { phone: text('phone') }),
      day: text('day'),
      rulesRead: data.has('rulesRead'),
    });
    if (answer.says === 'yes') {
      setCode(answer.code);
      return;
    }
    // During the request, the visitor can have typed something else. Then the answer is not about this text.
    const field = elements.namedItem(answer.field) as Field;
    const isSame = field.value === data.get(answer.field);
    if (isSame) field.setCustomValidity(answer.message);
    flushSync(() => {
      setIsSending(false);
      readErrors();
    });
    if (isSame) field.focus();
  }

  if (code) return <Confirmation code={code} />;

  const link = (name: string) => ({
    name,
    'aria-invalid': name in errors,
    'aria-describedby': name in errors ? `${name}-error` : undefined,
  });
  const message = (name: string) =>
    name in errors && (
      <p id={`${name}-error`} className="error">
        {errors[name]}
      </p>
    );

  return (
    <form ref={form} className="sign-up" noValidate onSubmit={send} onBlur={leave} onChange={change}>
      <div className="field">
        <label htmlFor="name">Name</label>
        {/* One character that is not a space. `required` alone takes a name of spaces. */}
        <input {...link('name')} id="name" type="text" autoComplete="name" required pattern=".*\S.*" />
        {message('name')}
      </div>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input {...link('email')} id="email" type="email" autoComplete="email" required />
        {message('email')}
      </div>
      <div className="field">
        <label htmlFor="walk">Walk</label>
        <select
          id="walk"
          name="walk"
          onChange={(event) => setWalk(walks.find(({ id }) => id === event.target.value) ?? walks[0])}
        >
          {walks.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="guests">Guests you bring</label>
        <input {...link('guests')} id="guests" type="number" required min={0} max={walk.maxGuests} step={1} />
        {message('guests')}
      </div>
      {walk.needsPhone && (
        <div className="field">
          <label htmlFor="phone">Phone number of someone on land</label>
          <input {...link('phone')} id="phone" type="tel" required pattern=".*\S.*" />
          {message('phone')}
        </div>
      )}
      <div className="field">
        <label htmlFor="day">Day</label>
        <input {...link('day')} id="day" type="date" required min={season.first} max={season.last} />
        {message('day')}
      </div>
      <div className="field tick">
        <label>
          <input {...link('rulesRead')} type="checkbox" required />
          <span>I have read the safety rules</span>
        </label>
        {message('rulesRead')}
      </div>
      <button type="submit">{isSending ? 'Sending…' : 'Sign up'}</button>
    </form>
  );
}

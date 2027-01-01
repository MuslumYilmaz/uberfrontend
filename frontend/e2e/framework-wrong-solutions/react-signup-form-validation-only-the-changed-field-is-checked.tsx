// Wrong: the errors are in the state, and a change works out only the error of its own field. So another walk changes nothing at the guests.
import React, { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { Confirmation } from './Confirmation';
import { signUp, type Registration } from './server';
import { messages, season, walks } from './walks';

/** Every field asks only for its own error. */
function withError(errors: Errors, name: FieldName, values: Values): Errors {
  return { ...errors, [name]: findErrors(values)[name] };
}

/** What the fields give, always as text. Only the box gives a yes or no. */
interface Values {
  name: string;
  email: string;
  walk: string;
  guests: string;
  phone: string;
  day: string;
  rulesRead: boolean;
}

type FieldName = keyof Values;
type TextField = Exclude<FieldName, 'rulesRead'>;
type Errors = Partial<Record<FieldName, string>>;

/** The last no of the server: the field, its message, and the value that the server did not want. */
interface Refusal {
  field: FieldName;
  message: string;
  value: string;
}

const emptyForm: Values = {
  name: '',
  email: '',
  walk: walks[0].id,
  guests: '',
  phone: '',
  day: '',
  rulesRead: false,
};

const chosenWalk = (values: Values) => walks.find(({ id }) => id === values.walk) ?? walks[0];

/** The message of every field that is wrong now. A field that is not on the page is never wrong. */
function findErrors(values: Values): Errors {
  const { maxGuests, needsPhone } = chosenWalk(values);
  const guests = Number(values.guests);
  const errors: Errors = {};

  if (values.name.trim() === '') errors.name = messages.name;
  if (!/^[^\s@]+@[^\s@]+$/.test(values.email.trim())) errors.email = messages.email;
  // First look for the empty text, because Number('') is 0.
  if (values.guests === '' || !Number.isInteger(guests) || guests < 0 || guests > maxGuests) {
    errors.guests = messages.guests(maxGuests);
  }
  if (needsPhone && values.phone.trim() === '') errors.phone = messages.phone;
  // Year, month, day, each with all its digits: in this form, the order of the texts is the order of the days.
  if (values.day < season.first || values.day > season.last) errors.day = messages.day;
  if (!values.rulesRead) errors.rulesRead = messages.rulesRead;
  return errors;
}

function toRegistration(values: Values): Registration {
  const { name, email, walk, guests, phone, day, rulesRead } = values;
  return {
    name: name.trim(),
    email: email.trim(),
    walk,
    guests: Number(guests),
    ...(chosenWalk(values).needsPhone && { phone: phone.trim() }),
    day,
    rulesRead,
  };
}

export function SignUpForm() {
  const [values, setValues] = useState(emptyForm);
  /** The fields that may show a message: the visitor has left them, or has pressed Sign up while they were there. */
  const [visited, setVisited] = useState<ReadonlySet<string>>(new Set());
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [code, setCode] = useState('');

  const [errors, setErrors] = useState<Errors>({});
  const shownRefusal = refusal && values[refusal.field] === refusal.value ? { [refusal.field]: refusal.message } : {};

  const change = (part: Partial<Values>) => {
    const next = { ...values, ...part };
    setValues(next);
    setErrors((old) => withError(old, Object.keys(part)[0] as FieldName, next));
  };
  const visit = (names: string[]) => setVisited((old) => new Set([...old, ...names]));

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSending) return;

    const form = event.currentTarget;
    // `elements` has the fields that are on the page now. After flushSync, their messages are there, too.
    flushSync(() => visit(Array.from(form.elements, (field) => (field as HTMLInputElement).name)));
    const found: Errors = { ...findErrors(values), ...shownRefusal };
    if (Object.keys(found).length > 0) {
      flushSync(() => setErrors(found));
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    setErrors({});

    setIsSending(true);
    const answer = await signUp(toRegistration(values));
    if (answer.says === 'yes') {
      setCode(answer.code);
      return;
    }
    // `values` is what was sent. During the request, the visitor can have typed something else.
    const { field, message } = answer;
    const value = values[field];
    flushSync(() => {
      setIsSending(false);
      setRefusal({ field, message, value });
    });
    const input = form.elements.namedItem(field) as HTMLInputElement;
    if (input.value === value) input.focus();
  }

  if (code) return <Confirmation code={code} />;

  /** What every field gets, and its message. */
  const shownError = (name: FieldName) => (visited.has(name) ? { ...errors, ...shownRefusal }[name] : undefined);
  const common = (name: FieldName) => ({
    name,
    onBlur: () => {
      visit([name]);
      setErrors((old) => withError(old, name, values));
    },
    'aria-invalid': shownError(name) !== undefined,
    'aria-describedby': shownError(name) && `${name}-error`,
  });
  const text = (name: TextField) => ({
    ...common(name),
    id: name,
    value: values[name],
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => change({ [name]: event.target.value }),
  });
  const message = (name: FieldName) =>
    shownError(name) && (
      <p id={`${name}-error`} className="error">
        {shownError(name)}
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
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="guests">Guests you bring</label>
        <input {...text('guests')} type="number" />
        {message('guests')}
      </div>
      {chosenWalk(values).needsPhone && (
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
            onChange={(event) => change({ rulesRead: event.target.checked })}
          />
          <span>I have read the safety rules</span>
        </label>
        {message('rulesRead')}
      </div>
      <button type="submit">{isSending ? 'Sending…' : 'Sign up'}</button>
    </form>
  );
}

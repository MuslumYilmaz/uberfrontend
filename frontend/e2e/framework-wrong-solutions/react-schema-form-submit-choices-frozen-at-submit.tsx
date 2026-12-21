// Wrong (task 3): checks selects and checkboxes only at submit, so their messages stay until the next submit.
import React, { useState } from 'react';
import './App.css';

export type FieldType = 'text' | 'email' | 'number' | 'select' | 'checkbox' | 'textarea';

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  /** number fields: the smallest and largest value allowed, both included. */
  min?: number;
  max?: number;
  /** select fields: the choices, in order. */
  options?: string[];
  defaultValue?: string | number | boolean;
}

/** What onSubmit receives: numbers as numbers, checkboxes as booleans, other values as trimmed strings. */
export type FormValues = Record<string, string | number | boolean>;

/** Given: the sign-up form of a made-up workshop. */
export const WORKSHOP_SCHEMA: Field[] = [
  { name: 'fullName', label: 'Full name', type: 'text', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'seats', label: 'Seats', type: 'number', required: true, min: 1, max: 5, defaultValue: 1 },
  { name: 'track', label: 'Track', type: 'select', required: true, options: ['Frontend', 'Backend', 'Design'] },
  { name: 'notes', label: 'Notes', type: 'textarea' },
  { name: 'newsletter', label: 'Send me the newsletter', type: 'checkbox', defaultValue: true },
  { name: 'terms', label: 'I accept the code of conduct', type: 'checkbox', required: true },
];

/** Given: a second schema, so you can see what a new schema does to the form. */
export const FEEDBACK_SCHEMA: Field[] = [
  { name: 'rating', label: 'Rating', type: 'number', required: true, min: 1, max: 10 },
  { name: 'comment', label: 'Comment', type: 'textarea' },
  { name: 'contactEmail', label: 'Contact email', type: 'email' },
  { name: 'source', label: 'How did you hear about us?', type: 'select', options: ['Friend', 'Search', 'Event'], defaultValue: 'Search' },
  { name: 'followUp', label: 'You may contact me', type: 'checkbox' },
];

type Values = Record<string, string | boolean>;

const REQUIRED = 'This field is required.';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const controlId = (field: Field) => `field-${field.name}`;

function initialValues(schema: Field[]): Values {
  const values: Values = {};
  for (const field of schema) {
    values[field.name] = field.type === 'checkbox' ? field.defaultValue === true : field.defaultValue === undefined ? '' : String(field.defaultValue);
  }
  return values;
}

function validateField(field: Field, value: string | boolean): string | null {
  if (field.type === 'checkbox') {
    return field.required && value !== true ? REQUIRED : null;
  }
  const text = String(value).trim();
  if (text === '') {
    return field.required ? REQUIRED : null;
  }
  if (field.type === 'email' && !EMAIL.test(text)) {
    return 'Enter a valid email address.';
  }
  if (field.type === 'number') {
    const number = Number(text);
    if (field.min !== undefined && number < field.min) {
      return `Enter a number of at least ${field.min}.`;
    }
    if (field.max !== undefined && number > field.max) {
      return `Enter a number of at most ${field.max}.`;
    }
  }
  return null;
}

function toPayload(schema: Field[], values: Values): FormValues {
  const payload: FormValues = {};
  for (const field of schema) {
    const value = values[field.name];
    if (field.type === 'checkbox') {
      payload[field.name] = value === true;
      continue;
    }
    const text = String(value).trim();
    if (text !== '') {
      payload[field.name] = field.type === 'number' ? Number(text) : text;
    }
  }
  return payload;
}

export function SchemaForm({ schema, onSubmit }: { schema: Field[]; onSubmit: (values: FormValues) => void }) {
  const [formSchema, setFormSchema] = useState(schema);
  const [values, setValues] = useState<Values>(() => initialValues(schema));
  const [submitted, setSubmitted] = useState(false);
  const [checkedValues, setCheckedValues] = useState<Values>({});

  // A new schema starts the form over, during render, so the old fields never show with the new schema.
  if (formSchema !== schema) {
    setFormSchema(schema);
    setValues(initialValues(schema));
    setSubmitted(false);
  }

  // Messages show only after the first submit, and from then on follow every edit.
  const errors: Record<string, string> = {};
  if (submitted) {
    for (const field of schema) {
      const source = field.type === 'select' || field.type === 'checkbox' ? checkedValues : values;
      const message = validateField(field, source[field.name] ?? '');
      if (message) errors[field.name] = message;
    }
  }

  const setValue = (name: string, value: string | boolean) => setValues((current) => ({ ...current, [name]: value }));

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    setCheckedValues(values);
    const firstInvalid = schema.find((field) => validateField(field, values[field.name] ?? '') !== null);
    if (firstInvalid) {
      document.getElementById(controlId(firstInvalid))?.focus();
      return;
    }
    onSubmit(toPayload(schema, values));
  };

  return (
    <form className="schema-form" noValidate onSubmit={handleSubmit}>
      {schema.map((field) => {
        const id = controlId(field);
        const error = errors[field.name];
        const shared = {
          id,
          'aria-required': field.required ? true : undefined,
          'aria-invalid': error ? true : undefined,
          'aria-describedby': error ? `${id}-error` : undefined,
        };
        const value = values[field.name] ?? '';
        let control: React.ReactNode;
        if (field.type === 'checkbox') {
          control = <input {...shared} type="checkbox" checked={value === true} onChange={(event) => setValue(field.name, event.target.checked)} />;
        } else if (field.type === 'select') {
          control = (
            <select {...shared} value={String(value)} onChange={(event) => setValue(field.name, event.target.value)}>
              <option value="">Choose one</option>
              {(field.options ?? []).map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          );
        } else if (field.type === 'textarea') {
          control = <textarea {...shared} value={String(value)} onChange={(event) => setValue(field.name, event.target.value)} />;
        } else {
          control = (
            <input
              {...shared}
              type={field.type}
              min={field.min}
              max={field.max}
              value={String(value)}
              onChange={(event) => setValue(field.name, event.target.value)}
            />
          );
        }
        return (
          <div className={`field field-${field.type}`} key={field.name}>
            {field.type === 'checkbox' ? (
              <>
                {control}
                <label htmlFor={id}>{field.label}</label>
              </>
            ) : (
              <>
                <label htmlFor={id}>{field.label}</label>
                {control}
              </>
            )}
            {error && (
              <p className="error" id={`${id}-error`}>
                {error}
              </p>
            )}
          </div>
        );
      })}
      <button type="submit" className="submit">
        Submit
      </button>
    </form>
  );
}

/** Given: switches between the two schemas and shows what SchemaForm submitted, with its keys sorted. */
export default function App() {
  const [schemaName, setSchemaName] = useState<'workshop' | 'feedback'>('workshop');
  const [submissions, setSubmissions] = useState<FormValues[]>([]);
  const schema = schemaName === 'workshop' ? WORKSHOP_SCHEMA : FEEDBACK_SCHEMA;
  const last = submissions[submissions.length - 1];

  return (
    <main className="app">
      <header className="app-header">
        <h1>Forms from a schema</h1>
        <label className="schema-label">
          Form
          <select className="schema-switch" value={schemaName} onChange={(event) => setSchemaName(event.target.value as 'workshop' | 'feedback')}>
            <option value="workshop">Workshop sign-up</option>
            <option value="feedback">Feedback</option>
          </select>
        </label>
      </header>
      <SchemaForm schema={schema} onSubmit={(values) => setSubmissions((list) => [...list, values])} />
      <section className="submissions" aria-label="Submissions">
        <p className="submit-count">Submissions: {submissions.length}</p>
        <pre className="last-submit">{last ? JSON.stringify(last, Object.keys(last).sort()) : 'Nothing submitted yet'}</pre>
      </section>
    </main>
  );
}

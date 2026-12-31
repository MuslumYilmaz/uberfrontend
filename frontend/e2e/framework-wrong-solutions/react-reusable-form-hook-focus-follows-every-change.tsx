// Wrong: the effect runs after every change of the values, so a letter in one field sends the focus to another one.
import React, { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { FieldValue, FormFieldProps, FormLogic, FormSetup } from './formTypes';

interface FormState<Values> {
  values: Values;
  /** The fields that the focus has left, by name. */
  leftFields: Readonly<Record<string, boolean>>;
  /** True after the first send. From then on, all fields show their errors. */
  wasSent: boolean;
  isSaving: boolean;
  saveError: string;
}

function startState<Values>(startValues: Values): FormState<Values> {
  return { values: startValues, leftFields: {}, wasSent: false, isSaving: false, saveError: '' };
}

/** The logic of one form: its values, its errors and its saving. */
export function useFormLogic<Values extends Record<keyof Values, FieldValue>>(
  setup: FormSetup<Values>,
): FormLogic<Values> {
  const [state, setState] = useState(() => startState(setup.startValues));
  const formElement = useRef<HTMLFormElement | null>(null);
  useEffect(() => {
    if (state.wasSent) formElement.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state.wasSent, state.values]);

  // The errors are not in the state. Every render asks the rules that this render got.
  const findError = (name: keyof Values) => setup.rules[name]?.(state.values) ?? '';

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.isSaving) return;

    const wrongFields = (Object.keys(state.values) as (keyof Values)[]).filter(findError);
    if (wrongFields.length > 0) {
      setState((old) => ({ ...old, values: { ...old.values }, wasSent: true, saveError: '' }));
      formElement.current = event.currentTarget;
      return;
    }

    setState((old) => ({ ...old, wasSent: true, isSaving: true, saveError: '' }));
    try {
      await setup.save(state.values);
      setState(startState(setup.startValues));
    } catch (error) {
      const saveError = error instanceof Error ? error.message : String(error);
      setState((old) => ({ ...old, isSaving: false, saveError }));
    }
  }

  return {
    field: (name) => ({
      name,
      value: state.values[name],
      error: state.wasSent || state.leftFields[name] ? findError(name) : '',
      change: (value) => setState((old) => ({ ...old, values: { ...old.values, [name]: value } })),
      leave: () => setState((old) => ({ ...old, leftFields: { ...old.leftFields, [name]: true } })),
    }),
    send,
    // While a save is running, its answer decides what comes next.
    startOver: () => setState((old) => (old.isSaving ? old : startState(setup.startValues))),
    isSaving: state.isSaving,
    saveError: state.saveError,
  };
}

/** One field on the page: its label, its input and its error text. */
export function FormField({ label, type, field }: FormFieldProps) {
  const { name, value, error, change, leave } = field;
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        type={type}
        {...(typeof value === 'boolean' ? { checked: value } : { value: value ?? '' })}
        aria-invalid={error !== ''}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => change(readValue(event.target))}
        onBlur={leave}
      />
      {error && (
        <p id={errorId} className="error">
          {error}
        </p>
      )}
    </div>
  );
}

function readValue(input: HTMLInputElement): FieldValue {
  if (input.type === 'checkbox') return input.checked;
  if (input.type === 'number') return input.value === '' ? null : Number(input.value);
  return input.value;
}

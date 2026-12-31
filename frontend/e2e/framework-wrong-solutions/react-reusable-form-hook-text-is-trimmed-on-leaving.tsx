// Wrong: the spaces around a text are gone when the focus leaves the field, and the page wants the text as it was typed.
import React, { useId, useState } from 'react';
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

  // The errors are not in the state. Every render asks the rules that this render got.
  const findError = (name: keyof Values) => setup.rules[name]?.(state.values) ?? '';

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.isSaving) return;

    const wrongFields = (Object.keys(state.values) as (keyof Values)[]).filter(findError);
    if (wrongFields.length > 0) {
      setState((old) => ({ ...old, wasSent: true, saveError: '' }));
      // A form lists its inputs in the order of the page.
      const inputs = Array.from(event.currentTarget.elements) as HTMLInputElement[];
      inputs.find((input) => wrongFields.includes(input.name as keyof Values))?.focus();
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
      leave: () =>
        setState((old) => {
          const value = old.values[name];
          const values = typeof value === 'string' ? { ...old.values, [name]: value.trim() } : old.values;
          return { ...old, values, leftFields: { ...old.leftFields, [name]: true } };
        }),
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

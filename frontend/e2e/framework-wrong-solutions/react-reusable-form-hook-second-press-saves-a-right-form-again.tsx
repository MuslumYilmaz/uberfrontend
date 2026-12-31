// Wrong: while a save is running, only a send with errors is stopped. A second press on a right form saves again.
import React, { useId, useState } from 'react';
import type { FormEvent } from 'react';
import type { FieldValue, FormFieldProps, FormLogic, FormSetup } from './formTypes';

function startState<Values>(values: Values) {
  return { values, left: {} as Record<string, boolean>, wasSent: false, isSaving: false, saveError: '' };
}

export function useFormLogic<Values extends Record<keyof Values, FieldValue>>(
  setup: FormSetup<Values>,
): FormLogic<Values> {
  const [state, setState] = useState(() => startState(setup.startValues));
  const findError = (name: keyof Values) => setup.rules[name]?.(state.values) ?? '';

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const wrong = (Object.keys(state.values) as (keyof Values)[]).filter(findError);
    if (wrong.length > 0) {
      if (state.isSaving) return;
      setState((old) => ({ ...old, wasSent: true, saveError: '' }));
      const inputs = Array.from(event.currentTarget.querySelectorAll('input'));
      inputs.find((input) => wrong.includes(input.name as keyof Values))?.focus();
      return;
    }
    setState((old) => ({ ...old, wasSent: true, isSaving: true, saveError: '' }));
    try {
      await setup.save(state.values);
      setState(startState(setup.startValues));
    } catch (error) {
      setState((old) => ({ ...old, isSaving: false, saveError: (error as Error).message }));
    }
  }

  return {
    field: (name) => ({
      name,
      value: state.values[name],
      error: state.wasSent || state.left[name] ? findError(name) : '',
      change: (value) => setState((old) => ({ ...old, values: { ...old.values, [name]: value } })),
      leave: () => setState((old) => ({ ...old, left: { ...old.left, [name]: true } })),
    }),
    send,
    startOver: () => setState((old) => (old.isSaving ? old : startState(setup.startValues))),
    isSaving: state.isSaving,
    saveError: state.saveError,
  };
}

export function FormField({ label, type, field }: FormFieldProps) {
  const id = useId();
  const { value, error } = field;

  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={field.name}
        type={type}
        {...(typeof value === 'boolean' ? { checked: value } : { value: value ?? '' })}
        aria-invalid={error !== ''}
        aria-describedby={error ? `${id}e` : undefined}
        onChange={(event) => {
          const input = event.target;
          if (type === 'checkbox') field.change(input.checked);
          else if (type === 'number') field.change(input.value === '' ? null : Number(input.value));
          else field.change(input.value);
        }}
        onBlur={field.leave}
      />
      {error && (
        <p id={`${id}e`} className="error">
          {error}
        </p>
      )}
    </div>
  );
}

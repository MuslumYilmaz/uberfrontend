// Wrong (task 3): = pressed again repeats the last operation, as many phone calculators do, so 2 + 3 = = reads 8.
import React, { useReducer } from 'react';
import './App.css';

export type Digit = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9';
export type Operator = '+' | '−' | '×' | '÷';
export type Key = Digit | Operator | '.' | '=' | 'C';

/** The most digits the display holds. The point and a minus sign take none; the 0 before a point takes one. */
export const MAX_DIGITS = 9;

/** What the display shows after a division by zero or a result too large for it. */
export const ERROR = 'Error';

/** The keypad in reading order, four keys to a row; C spans three columns and 0 two. */
export const KEYS: Key[] = ['C', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '='];

/** What a screen reader announces for the keys whose symbol it might read differently. */
const KEY_NAMES: Partial<Record<Key, string>> = {
  C: 'Clear',
  '÷': 'Divide',
  '×': 'Multiply',
  '−': 'Subtract',
  '+': 'Add',
  '.': 'Decimal point',
  '=': 'Equals',
};

function keyClass(key: Key): string {
  if (key === 'C') return 'key key-clear';
  if (key === '0') return 'key key-zero';
  if (key === '+' || key === '−' || key === '×' || key === '÷' || key === '=') return 'key key-operator';
  return 'key';
}

type State = {
  /** The text on the display: the number being typed, a result, or ERROR. */
  display: string;
  /** The first number of the operation that waits for its second number. */
  stored: number;
  /** The operator that waits for its second number, if one does. */
  operator: Operator | null;
  /** True while a number is being typed, so the next digit or point joins it. */
  typing: boolean;
  /** The last operation =, kept to repeat it. */
  last?: { operator: Operator; second: number };
};

const START: State = { display: '0', stored: 0, operator: null, typing: false };

function isDigit(key: Key): key is Digit {
  return /^[0-9]$/.test(key);
}

/** How many of the digits 0 to 9 a text holds: the point and a minus sign take none. */
function digitCount(text: string): number {
  return text.replace(/[^0-9]/g, '').length;
}

function calculate(first: number, operator: Operator, second: number): number {
  if (operator === '+') return first + second;
  if (operator === '−') return first - second;
  if (operator === '×') return first * second;
  return second === 0 ? NaN : first / second;
}

/** A result as the display shows it: rounded to the decimal places that fit, zeros at the end dropped, or ERROR. */
function fit(value: number): string {
  if (!Number.isFinite(value) || Math.abs(value) >= 10 ** MAX_DIGITS) return ERROR;
  const wholeDigits = String(Math.trunc(Math.abs(value))).length;
  let text = value.toFixed(MAX_DIGITS - wholeDigits);
  if (text.includes('.')) text = text.replace(/\.?0+$/, '');
  // Rounding can carry into a tenth digit, as 999999999.6 does.
  if (digitCount(text) > MAX_DIGITS) return ERROR;
  return text === '-0' ? '0' : text;
}

function press(state: State, key: Key): State {
  if (key === 'C') return START;
  const failed = state.display === ERROR;
  if (key === '.' || isDigit(key)) {
    // A new number starts after an operator, a result, C and ERROR; after ERROR nothing waits any more.
    const from = failed ? START : state;
    if (!from.typing) return { ...from, display: key === '.' ? '0.' : key, typing: true };
    if (key === '.') return from.display.includes('.') ? from : { ...from, display: `${from.display}.` };
    if (digitCount(from.display) >= MAX_DIGITS) return from;
    return { ...from, display: from.display === '0' ? key : from.display + key };
  }
  // Operators and = do nothing while ERROR shows.
  if (failed) return state;
  if (key === '=') {
    if (state.operator === null && state.last) {
      const { operator, second } = state.last;
      return { ...START, display: fit(calculate(Number(state.display), operator, second)), last: state.last };
    }
    if (state.operator === null || !state.typing) return state;
    const last = { operator: state.operator, second: Number(state.display) };
    return { ...START, display: fit(calculate(state.stored, state.operator, last.second)), last };
  }
  if (state.operator !== null && state.typing) {
    // A chain: work out the waiting operation first, so the keys run from left to right.
    const display = fit(calculate(state.stored, state.operator, Number(state.display)));
    if (display === ERROR) return { ...START, display };
    return { display, stored: Number(display), operator: key, typing: false };
  }
  // No second number yet: this operator replaces any waiting one.
  return { ...state, stored: Number(state.display), operator: key, typing: false };
}

export default function App() {
  const [state, dispatch] = useReducer(press, START);

  return (
    <main className="calculator">
      <h1 className="calculator-title">Calculator</h1>
      <output className="display" aria-live="polite">
        {state.display}
      </output>
      <div className="keypad">
        {KEYS.map((key) => (
          <button
            key={key}
            type="button"
            className={keyClass(key)}
            aria-label={KEY_NAMES[key]}
            onClick={() => dispatch(key)}
          >
            {key}
          </button>
        ))}
      </div>
    </main>
  );
}

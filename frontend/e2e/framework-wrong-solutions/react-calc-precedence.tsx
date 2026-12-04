// Wrong (task 2): keeps every number and operator until = and then works out × and ÷ before + and −, so no result shows before = and a chain is not worked out from left to right.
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
  /** Every number entered before the one on the display. */
  numbers: number[];
  /** The operators between those numbers and the one on the display. */
  operators: Operator[];
  /** True while a number is being typed, so the next digit or point joins it. */
  typing: boolean;
};

const START: State = { display: '0', numbers: [], operators: [], typing: false };

function isDigit(key: Key): key is Digit {
  return /^[0-9]$/.test(key);
}

function digitCount(text: string): number {
  return text.replace(/[^0-9]/g, '').length;
}

function calculate(first: number, operator: Operator, second: number): number {
  if (operator === '+') return first + second;
  if (operator === '−') return first - second;
  if (operator === '×') return first * second;
  return second === 0 ? NaN : first / second;
}

function fit(value: number): string {
  if (!Number.isFinite(value) || Math.abs(value) >= 10 ** MAX_DIGITS) return ERROR;
  const wholeDigits = String(Math.trunc(Math.abs(value))).length;
  let text = value.toFixed(MAX_DIGITS - wholeDigits);
  if (text.includes('.')) text = text.replace(/\.?0+$/, '');
  if (digitCount(text) > MAX_DIGITS) return ERROR;
  return text === '-0' ? '0' : text;
}

/** × and ÷ first, then + and − from the left, as written arithmetic does. */
function evaluate(numbers: number[], operators: Operator[]): number {
  const terms = [numbers[0]];
  const joins: Operator[] = [];
  operators.forEach((operator, index) => {
    if (operator === '×' || operator === '÷') {
      terms[terms.length - 1] = calculate(terms[terms.length - 1], operator, numbers[index + 1]);
    } else {
      terms.push(numbers[index + 1]);
      joins.push(operator);
    }
  });
  return joins.reduce((total, operator, index) => calculate(total, operator, terms[index + 1]), terms[0]);
}

function press(state: State, key: Key): State {
  if (key === 'C') return START;
  const failed = state.display === ERROR;
  if (key === '.' || isDigit(key)) {
    const from = failed ? START : state;
    if (!from.typing) return { ...from, display: key === '.' ? '0.' : key, typing: true };
    if (key === '.') return from.display.includes('.') ? from : { ...from, display: `${from.display}.` };
    if (digitCount(from.display) >= MAX_DIGITS) return from;
    return { ...from, display: from.display === '0' ? key : from.display + key };
  }
  if (failed) return state;
  if (key === '=') {
    if (state.operators.length === 0 || !state.typing) return state;
    return { ...START, display: fit(evaluate([...state.numbers, Number(state.display)], state.operators)) };
  }
  if (!state.typing && state.operators.length > 0) {
    return { ...state, operators: [...state.operators.slice(0, -1), key] };
  }
  return {
    display: state.display,
    numbers: [...state.numbers, Number(state.display)],
    operators: [...state.operators, key],
    typing: false,
  };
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

// Wrong (task 4): an effect sends the full code again after the change that sent it.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import './App.css';

/** How many digits the code has. */
export const CODE_LENGTH = 4;

/** Given: the right code, so you can try both outcomes. */
export const RIGHT_CODE = '2468';

/** Given: the server's check. It resolves after 300 ms with whether the code is right. */
export function verifyCode(code: string): Promise<boolean> {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(code === RIGHT_CODE), 300);
  });
}

type Check = 'idle' | 'checking' | 'accepted' | 'rejected';

const STATUS: Record<Check, string> = {
  idle: '',
  checking: 'Checking…',
  accepted: 'Code accepted.',
  rejected: 'That code is not right. Try again.',
};

const empty = () => Array.from({ length: CODE_LENGTH }, () => '');

function CodeEntry({ verify }: { verify: (code: string) => Promise<boolean> }) {
  const [digits, setDigits] = useState<string[]>(empty);
  const [check, setCheck] = useState<Check>('idle');
  const boxes = useRef<Array<HTMLInputElement | null>>([]);

  const focusBox = (index: number) => {
    boxes.current[Math.min(Math.max(index, 0), CODE_LENGTH - 1)]?.focus();
  };

  // A wrong code clears the boxes; once they are enabled again, the first one takes focus.
  useEffect(() => {
    if (check === 'rejected') focusBox(0);
  }, [check]);

  useEffect(() => {
    if (digits.every((digit) => digit !== '') && check === 'checking') verify(digits.join(''));
  }, [digits, check]);

  const submit = (code: string) => {
    setCheck('checking');
    verify(code).then((right) => {
      if (right) {
        setCheck('accepted');
        return;
      }
      setDigits(empty());
      setCheck('rejected');
    });
  };

  const fill = (index: number, value: string) => {
    const typed = value.replace(/\D/g, '');
    const next = [...digits];
    if (typed === '') {
      next[index] = '';
      setDigits(next);
      return;
    }
    let at = index;
    for (const digit of typed) {
      if (at === CODE_LENGTH) break;
      next[at] = digit;
      at += 1;
    }
    setDigits(next);
    if (next.every((digit) => digit !== '')) {
      submit(next.join(''));
      return;
    }
    focusBox(at);
  };

  const onKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && digits[index] === '' && index > 0) {
      event.preventDefault();
      const next = [...digits];
      next[index - 1] = '';
      setDigits(next);
      focusBox(index - 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      focusBox(index - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      focusBox(index + 1);
    }
  };

  const locked = check === 'checking' || check === 'accepted';

  return (
    <form className="code-entry" onSubmit={(event) => event.preventDefault()}>
      <p className="code-hint" id="code-hint">
        Enter the 4-digit code we sent you.
      </p>
      <div className="digits" role="group" aria-describedby="code-hint">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(node) => {
              boxes.current[index] = node;
            }}
            className="digit"
            value={digit}
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            aria-label={`Digit ${index + 1} of ${CODE_LENGTH}`}
            disabled={locked}
            onChange={(event) => fill(index, event.target.value)}
            onKeyDown={(event) => onKeyDown(index, event)}
          />
        ))}
      </div>
      <p className="status" role="status">
        {STATUS[check]}
      </p>
    </form>
  );
}

/** Given: the page. It counts the checks sent to the server under the form. */
export default function App() {
  const [checks, setChecks] = useState(0);
  const verify = useCallback((code: string) => {
    setChecks((count) => count + 1);
    return verifyCode(code);
  }, []);
  return (
    <main className="app">
      <h1 className="app-title">Confirm your sign-in</h1>
      <CodeEntry verify={verify} />
      <p className="server-checks">Server checks: {checks}</p>
    </main>
  );
}

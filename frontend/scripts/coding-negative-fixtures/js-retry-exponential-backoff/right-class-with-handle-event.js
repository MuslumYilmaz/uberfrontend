// Right: a class instance that is itself the abort listener, through handleEvent.
class Retry {
  constructor(operation, options, resolve, reject) {
    Object.assign(this, { shouldRetry: () => true }, options, { operation, resolve, reject });
    this.attempt = 0;
    this.over = false;
  }

  begin() {
    if (this.signal?.aborted) {
      this.end('reject', this.signal.reason);
      return;
    }
    this.signal?.addEventListener('abort', this);
    this.next();
  }

  // The signal calls this, because the object itself is the listener.
  handleEvent() {
    this.end('reject', this.signal.reason);
  }

  next() {
    this.timer = undefined;
    this.attempt += 1;
    let work;
    try {
      work = Promise.resolve(this.operation({ attempt: this.attempt, signal: this.signal }));
    } catch (error) {
      work = Promise.reject(error);
    }
    work.then((value) => this.end('resolve', value), (error) => this.failed(error));
  }

  failed(error) {
    if (this.over) return;
    if (this.signal?.aborted) {
      this.handleEvent();
      return;
    }
    if (this.attempt >= this.maxAttempts || !this.shouldRetry(error, this.attempt)) {
      this.end('reject', error);
      return;
    }
    const delay = Math.min(this.baseDelay * 2 ** (this.attempt - 1), this.maxDelay);
    this.timer = setTimeout(() => this.next(), delay);
  }

  end(how, value) {
    this.over = true;
    clearTimeout(this.timer);
    this.signal?.removeEventListener('abort', this);
    this[how](value);
  }
}

export default function retryWithBackoff(operation, options) {
  return new Promise((resolve, reject) => {
    new Retry(operation, options, resolve, reject).begin();
  });
}

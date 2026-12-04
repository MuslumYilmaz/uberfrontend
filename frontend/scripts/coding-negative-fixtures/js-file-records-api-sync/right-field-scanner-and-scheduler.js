// Right: fields cut out with indexOf and slice, and a callback scheduler that starts a record when one finishes.
// Finds the end of each field by jumping over it, then cuts it out with slice.
function readRows(text) {
  const rows = [];
  if (text === '') {
    return rows;
  }
  const isLineBreak = (at) => text[at] === '\n' || (text[at] === '\r' && text[at + 1] === '\n');
  let row = [];
  let i = 0;
  for (;;) {
    let value = '';
    if (text[i] === '"') {
      let from = i + 1;
      for (;;) {
        const close = text.indexOf('"', from);
        if (close === -1) {
          throw new SyntaxError('parseCsv: a quoted field is never closed');
        }
        value += text.slice(from, close);
        if (text[close + 1] === '"') {
          value += '"';
          from = close + 2;
        } else {
          i = close + 1;
          break;
        }
      }
      if (i < text.length && text[i] !== ',' && !isLineBreak(i)) {
        throw new SyntaxError('parseCsv: unexpected text after a closing quote');
      }
    } else {
      let end = i;
      while (end < text.length && text[end] !== ',' && !isLineBreak(end)) {
        if (text[end] === '"') {
          throw new SyntaxError('parseCsv: a double quote inside a field that does not start with one');
        }
        end++;
      }
      value = text.slice(i, end);
      i = end;
    }
    row.push(value);
    if (i >= text.length) {
      rows.push(row);
      return rows;
    }
    if (text[i] === ',') {
      i++;
      continue;
    }
    i += text[i] === '\r' ? 2 : 1;
    rows.push(row);
    row = [];
    if (i >= text.length) {
      return rows;
    }
  }
}

function parseCsv(text) {
  if (typeof text !== 'string') {
    throw new TypeError('parseCsv expects a string');
  }
  const rows = readRows(text);
  if (rows.length === 0) {
    return [];
  }
  const header = rows[0];
  const names = new Set();
  for (const name of header) {
    if (names.has(name)) {
      throw new SyntaxError(`parseCsv: the column ${name} appears twice`);
    }
    names.add(name);
  }
  const records = [];
  for (let r = 1; r < rows.length; r++) {
    if (rows[r].length !== header.length) {
      throw new SyntaxError(`parseCsv: line ${r + 1} does not have ${header.length} fields`);
    }
    const record = {};
    for (let c = 0; c < header.length; c++) {
      Object.defineProperty(record, header[c], { value: rows[r][c], enumerable: true, writable: true, configurable: true });
    }
    records.push(record);
  }
  return records;
}

function assertArguments(records, client, synced) {
  if (!Array.isArray(records)) {
    throw new TypeError('syncRecords expects an array of records');
  }
  const seen = new Set();
  for (const record of records) {
    if (typeof record !== 'object' || record === null || typeof record.id !== 'string' || record.id === '') {
      throw new TypeError('syncRecords expects every record to have a non-empty string id');
    }
    if (seen.has(record.id)) {
      throw new TypeError(`syncRecords found the id ${record.id} twice`);
    }
    seen.add(record.id);
  }
  if (typeof client !== 'object' || client === null || typeof client.send !== 'function') {
    throw new TypeError('syncRecords expects a client with a send method');
  }
  if (!(synced instanceof Set)) {
    throw new TypeError('syncRecords expects a Set of synced ids');
  }
}

// A small scheduler: start records while fewer than three are in progress, and start more as each one settles.
function syncRecords(records, client, synced) {
  return new Promise((resolve) => {
    assertArguments(records, client, synced);
    const results = records.map((record) => (synced.has(record.id) ? { id: record.id, outcome: 'skipped', attempts: 0, status: null } : null));
    const queue = [];
    results.forEach((result, index) => {
      if (result === null) {
        queue.push(index);
      }
    });
    let started = 0;
    let running = 0;
    let finished = 0;
    const startMore = () => {
      while (running < 3 && started < queue.length) {
        running++;
        attempt(queue[started++], 1);
      }
    };
    const finish = (index, outcome, attempts, status) => {
      results[index] = { id: records[index].id, outcome, attempts, status };
      running--;
      finished++;
      if (finished === queue.length) {
        resolve(results);
      } else {
        startMore();
      }
    };
    const retryOrFail = (index, attempts, status) => {
      if (attempts === 4) {
        finish(index, 'failed', attempts, status);
      } else {
        setTimeout(() => attempt(index, attempts + 1), 100 * 2 ** (attempts - 1));
      }
    };
    function attempt(index, attempts) {
      const record = records[index];
      let sent;
      try {
        sent = Promise.resolve(client.send(record));
      } catch (error) {
        sent = Promise.reject(error);
      }
      sent.then(
        ({ status }) => {
          if (status >= 200 && status <= 299) {
            synced.add(record.id);
            finish(index, 'synced', attempts, status);
          } else if (status === 429 || (status >= 500 && status <= 599)) {
            retryOrFail(index, attempts, status);
          } else {
            finish(index, 'failed', attempts, status);
          }
        },
        () => retryOrFail(index, attempts, null),
      );
    }
    if (queue.length === 0) {
      resolve(results);
    } else {
      startMore();
    }
  });
}

const recordSync = { parseCsv, syncRecords };
export default recordSync;

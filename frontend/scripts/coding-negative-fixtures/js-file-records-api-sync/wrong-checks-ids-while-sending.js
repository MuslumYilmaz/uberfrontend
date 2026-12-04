// Wrong: checks each record only when a worker reaches it, so a repeated or missing id is found after earlier records were sent.
// Fails: rejects with a TypeError for arguments it cannot use, before any send
const MAX_ATTEMPTS = 4;
const IN_PROGRESS = 3;
const FIRST_WAIT_MS = 100;

// Reads the text one character at a time into rows of field strings.
function readRows(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  let afterQuote = false;
  let lineHasText = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (inQuotes) {
      if (char !== '"') {
        field += char;
      } else if (text[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        inQuotes = false;
        afterQuote = true;
      }
      continue;
    }
    if (char === ',' || char === '\n' || (char === '\r' && text[i + 1] === '\n')) {
      row.push(field);
      field = '';
      afterQuote = false;
      if (char === ',') {
        lineHasText = true;
        continue;
      }
      if (char === '\r') {
        i++;
      }
      rows.push(row);
      row = [];
      lineHasText = false;
      continue;
    }
    if (afterQuote) {
      throw new SyntaxError(`parseCsv: unexpected ${JSON.stringify(char)} after a closing quote`);
    }
    if (char === '"') {
      if (field !== '') {
        throw new SyntaxError('parseCsv: a double quote inside a field that does not start with one');
      }
      inQuotes = true;
    } else {
      field += char;
    }
    lineHasText = true;
  }
  if (inQuotes) {
    throw new SyntaxError('parseCsv: a quoted field is never closed');
  }
  if (lineHasText) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function toRecords(rows) {
  if (rows.length === 0) {
    return [];
  }
  const [header, ...lines] = rows;
  if (new Set(header).size !== header.length) {
    throw new SyntaxError('parseCsv: two columns share a name');
  }
  return lines.map((fields, index) => {
    if (fields.length !== header.length) {
      throw new SyntaxError(`parseCsv: record ${index + 1} has ${fields.length} fields, the header has ${header.length}`);
    }
    return Object.fromEntries(header.map((name, column) => [name, fields[column]]));
  });
}

function parseCsv(text) {
  if (typeof text !== 'string') {
    throw new TypeError('parseCsv expects a string');
  }
  return toRecords(readRows(text));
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

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const isSuccess = (status) => status >= 200 && status <= 299;
const isRetryable = (status) => status === 429 || (status >= 500 && status <= 599);

async function syncOne(record, client, synced) {
  let status = null;
  for (let attempt = 1; ; attempt++) {
    let retryable = true;
    try {
      const response = await client.send(record);
      status = response.status;
      if (isSuccess(status)) {
        synced.add(record.id);
        return { id: record.id, outcome: 'synced', attempts: attempt, status };
      }
      retryable = isRetryable(status);
    } catch {
      status = null;
    }
    if (!retryable || attempt === MAX_ATTEMPTS) {
      return { id: record.id, outcome: 'failed', attempts: attempt, status };
    }
    await wait(FIRST_WAIT_MS * 2 ** (attempt - 1));
  }
}

async function syncRecords(records, client, synced) {
  if (!Array.isArray(records) || typeof client !== 'object' || client === null || typeof client.send !== 'function' || !(synced instanceof Set)) {
    throw new TypeError('syncRecords expects records, a client and a Set');
  }
  const seen = new Set();
  const results = new Array(records.length);
  const alreadySynced = records.map((record) => Boolean(record) && synced.has(record.id));
  let next = 0;
  // Three workers each take the next record in input order and see it through, waits included.
  const worker = async () => {
    while (next < records.length) {
      const index = next++;
      const record = records[index];
      if (typeof record !== 'object' || record === null || typeof record.id !== 'string' || record.id === '' || seen.has(record.id)) {
        throw new TypeError('syncRecords found a bad or repeated id');
      }
      seen.add(record.id);
      results[index] = alreadySynced[index]
        ? { id: record.id, outcome: 'skipped', attempts: 0, status: null }
        : await syncOne(record, client, synced);
    }
  };
  await Promise.all(Array.from({ length: IN_PROGRESS }, worker));
  return results;
}

const recordSync = { parseCsv, syncRecords };
export default recordSync;

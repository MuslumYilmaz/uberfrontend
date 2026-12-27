// Wrong: skips '' but not '\r', so a blank CRLF line goes to onError, even when the caller passed none.
// Fails: skips blank lines and trims CRLF
export default async function parseNDJSON(stream, onError) {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  const objects = [];
  let buffer = '';

  const parseLine = (line) => {
    if (line === '') return;
    try {
      objects.push(JSON.parse(line));
    } catch (err) {
      onError(line, err);
    }
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop();
    lines.forEach(parseLine);
  }

  parseLine(buffer);
  return objects;
}

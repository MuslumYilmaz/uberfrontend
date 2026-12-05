// Right: a group id per word and an array of members per group, the smaller array moved into the larger; search sorts with localeCompare.
const WORD = /^[a-z]+$/;
const PREFIX = /^[a-z]*$/;

function assertWord(word, name) {
  if (typeof word !== 'string' || !WORD.test(word)) {
    throw new TypeError(`${name} expects a word made of the letters a to z`);
  }
}

function assertWords(words) {
  if (!Array.isArray(words)) {
    throw new TypeError('addRelated expects an array of words');
  }
  for (let i = 0; i < words.length; i++) {
    assertWord(words[i], 'addRelated');
  }
}

function assertPrefix(prefix) {
  if (typeof prefix !== 'string' || !PREFIX.test(prefix)) {
    throw new TypeError('search expects a prefix made of the letters a to z');
  }
}

class Thesaurus {
  #idOf = new Map();
  #members = new Map();
  #nextId = 0;

  addRelated(words) {
    assertWords(words);
    let target = -1;
    for (const word of words) {
      let id = this.#idOf.get(word);
      if (id === undefined) {
        id = this.#nextId++;
        this.#idOf.set(word, id);
        this.#members.set(id, [word]);
      }
      if (target === -1) {
        target = id;
      } else if (id !== target) {
        target = this.#join(target, id);
      }
    }
  }

  #join(a, b) {
    let keep = a;
    let drop = b;
    if (this.#members.get(keep).length < this.#members.get(drop).length) {
      keep = b;
      drop = a;
    }
    const kept = this.#members.get(keep);
    for (const word of this.#members.get(drop)) {
      kept.push(word);
      this.#idOf.set(word, keep);
    }
    this.#members.delete(drop);
    return keep;
  }

  areRelated(first, second) {
    assertWord(first, 'areRelated');
    assertWord(second, 'areRelated');
    const id = this.#idOf.get(first);
    return id !== undefined && this.#idOf.get(second) === id;
  }

  relatedTo(word) {
    assertWord(word, 'relatedTo');
    const id = this.#idOf.get(word);
    if (id === undefined) {
      return [];
    }
    return this.#members.get(id).filter((other) => other !== word).sort();
  }

  search(prefix) {
    assertPrefix(prefix);
    return [...this.#idOf.keys()].filter((word) => word.slice(0, prefix.length) === prefix).sort((a, b) => a.localeCompare(b));
  }
}

export default Thesaurus;

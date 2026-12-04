// Right: parent links with group sizes, rings of members and a letter tree.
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
  // A parent link per word leads to its group's root; the root knows the group's size.
  #parent = new Map();
  #size = new Map();
  // The words of a group form a ring: following next from any word visits the whole group once.
  #next = new Map();
  // A letter tree of every stored word, for prefix search.
  #letters = { children: new Map(), end: false };

  #root(word) {
    let current = word;
    while (this.#parent.get(current) !== current) {
      const grandparent = this.#parent.get(this.#parent.get(current));
      this.#parent.set(current, grandparent);
      current = grandparent;
    }
    return current;
  }

  #insert(word) {
    this.#parent.set(word, word);
    this.#size.set(word, 1);
    this.#next.set(word, word);
    let node = this.#letters;
    for (const letter of word) {
      let child = node.children.get(letter);
      if (child === undefined) {
        child = { children: new Map(), end: false };
        node.children.set(letter, child);
      }
      node = child;
    }
    node.end = true;
  }

  #join(first, second) {
    let big = this.#root(first);
    let small = this.#root(second);
    if (big === small) {
      return;
    }
    if (this.#size.get(big) < this.#size.get(small)) {
      [big, small] = [small, big];
    }
    this.#parent.set(small, big);
    this.#size.set(big, this.#size.get(big) + this.#size.get(small));
    this.#size.delete(small);
    // Swapping the successors of two words on different rings joins the rings into one.
    const afterFirst = this.#next.get(first);
    this.#next.set(first, this.#next.get(second));
    this.#next.set(second, afterFirst);
  }

  addRelated(words) {
    assertWords(words);
    for (const word of words) {
      if (!this.#parent.has(word)) {
        this.#insert(word);
      }
    }
    for (let i = 1; i < words.length; i++) {
      this.#join(words[0], words[i]);
    }
  }

  areRelated(first, second) {
    assertWord(first, 'areRelated');
    assertWord(second, 'areRelated');
    return this.#parent.has(first) && this.#parent.has(second) && this.#root(first) === this.#root(second);
  }

  relatedTo(word) {
    assertWord(word, 'relatedTo');
    const others = [];
    if (this.#parent.has(word)) {
      for (let other = this.#next.get(word); other !== word; other = this.#next.get(other)) {
        others.push(other);
      }
    }
    return others.sort();
  }

  search(prefix) {
    assertPrefix(prefix);
    let node = this.#letters;
    for (const letter of prefix) {
      node = node.children.get(letter);
      if (node === undefined) {
        return [];
      }
    }
    const found = [];
    const pending = [[node, prefix]];
    while (pending.length > 0) {
      const [current, text] = pending.pop();
      if (current.end) {
        found.push(text);
      }
      for (const [letter, child] of current.children) {
        pending.push([child, text + letter]);
      }
    }
    return found.sort();
  }
}

export default Thesaurus;

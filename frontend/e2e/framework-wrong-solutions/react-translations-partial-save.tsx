// Wrong (task 3): a refused save still stores the field that passed, so the title comes back after switching away and back.
import React, { useState } from 'react';
import './App.css';

export type Translation = { title: string; body: string };
export type Language = { code: string; name: string };

/** The language every article is written in first. */
export const SOURCE_LANGUAGE: Language = { code: 'en', name: 'English' };

/** The 16 languages an article can be translated into, in the order the editor lists them; with English, 17. */
export const LANGUAGES: Language[] = [
  { code: 'ar', name: 'Arabic' },
  { code: 'de', name: 'German' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'id', name: 'Indonesian' },
  { code: 'it', name: 'Italian' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'nl', name: 'Dutch' },
  { code: 'pl', name: 'Polish' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ru', name: 'Russian' },
  { code: 'th', name: 'Thai' },
  { code: 'tr', name: 'Turkish' },
  { code: 'vi', name: 'Vietnamese' },
  { code: 'zh', name: 'Chinese' },
];

/** A title may be at most this many characters long, counted after trimming. */
export const MAX_TITLE_LENGTH = 80;

/** The article: its English text, and the translations saved so far by language code. */
export const ARTICLE: { source: Translation; translations: Record<string, Translation> } = {
  source: {
    title: 'Trading fees are changing',
    body: 'From 1 January, spot trading fees drop to 0.08% for every account. Futures fees stay the same.',
  },
  translations: {
    de: {
      title: 'Die Handelsgebühren ändern sich',
      body: 'Ab dem 1. Januar sinken die Spot-Handelsgebühren für alle Konten auf 0,08 %. Die Futures-Gebühren bleiben gleich.',
    },
    es: {
      title: 'Las comisiones de trading cambian',
      body: 'Desde el 1 de enero, las comisiones de trading al contado bajan al 0,08 % en todas las cuentas. Las de futuros no cambian.',
    },
    fr: {
      title: 'Les frais de trading changent',
      body: 'À partir du 1er janvier, les frais de trading au comptant passent à 0,08 % pour tous les comptes. Ceux des contrats à terme ne changent pas.',
    },
    it: { title: 'Le commissioni di trading cambiano', body: '' },
    pt: {
      title: 'As taxas de negociação vão mudar',
      body: 'A partir de 1 de janeiro, as taxas de negociação à vista caem para 0,08% em todas as contas. As de futuros não mudam.',
    },
    tr: {
      title: 'İşlem ücretleri değişiyor',
      body: '1 Ocak itibarıyla spot işlem ücretleri tüm hesaplarda %0,08 oluyor. Vadeli işlem ücretleri aynı kalıyor.',
    },
  },
};

type Errors = { title?: string; body?: string };

/** A language counts as translated when its saved title and body are both non-empty. */
function isTranslated(translation: Translation | undefined): boolean {
  return !!translation && translation.title.trim() !== '' && translation.body.trim() !== '';
}

function validate(title: string, body: string): Errors {
  const errors: Errors = {};
  if (title === '') errors.title = 'Title is required.';
  else if (title.length > MAX_TITLE_LENGTH) errors.title = `Title must be ${MAX_TITLE_LENGTH} characters or fewer.`;
  if (body === '') errors.body = 'Body is required.';
  return errors;
}

export default function App() {
  const [translations, setTranslations] = useState<Record<string, Translation>>(ARTICLE.translations);
  const [selected, setSelected] = useState(LANGUAGES[0].code);
  // The fields hold a draft of the selected language until it is saved.
  const [title, setTitle] = useState(ARTICLE.translations[LANGUAGES[0].code]?.title ?? '');
  const [body, setBody] = useState(ARTICLE.translations[LANGUAGES[0].code]?.body ?? '');
  const [errors, setErrors] = useState<Errors>({});
  const [savedName, setSavedName] = useState<string | null>(null);

  const language = LANGUAGES.find((item) => item.code === selected)!;
  const translatedCount = LANGUAGES.filter((item) => isTranslated(translations[item.code])).length;
  const missing = !isTranslated(translations[selected]);

  const select = (code: string) => {
    setSelected(code);
    setTitle(translations[code]?.title ?? '');
    setBody(translations[code]?.body ?? '');
    setErrors({});
    setSavedName(null);
  };

  const save = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextTitle = title.trim();
    const nextBody = body.trim();
    const found = validate(nextTitle, nextBody);
    setErrors(found);
    if (found.title || found.body) {
      setTranslations((current) => ({
        ...current,
        [selected]: { title: found.title ? current[selected]?.title ?? '' : nextTitle, body: found.body ? current[selected]?.body ?? '' : nextBody },
      }));
      setSavedName(null);
      return;
    }
    setTranslations((current) => ({ ...current, [selected]: { title: nextTitle, body: nextBody } }));
    setTitle(nextTitle);
    setBody(nextBody);
    setSavedName(language.name);
  };

  return (
    <main className="translations">
      <aside className="languages">
        <h1 className="languages-title">Translations</h1>
        <p className="progress">
          {translatedCount} of {LANGUAGES.length} translated
        </p>
        <ul className="language-list">
          {LANGUAGES.map((item) => (
            <li key={item.code}>
              <button
                type="button"
                className="language"
                data-lang={item.code}
                aria-current={item.code === selected ? 'true' : undefined}
                onClick={() => select(item.code)}
              >
                <span className="language-name">{item.name}</span>
                <span className="language-status">{isTranslated(translations[item.code]) ? 'Translated' : 'Missing'}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>
      <form className="editor" noValidate onSubmit={save}>
        <h2 className="editor-heading">{language.name} translation</h2>
        {missing && <p className="missing-note">Not translated yet. The English text is shown for reference.</p>}
        <section className="source" aria-label={`${SOURCE_LANGUAGE.name} text`}>
          <p className="source-label">{SOURCE_LANGUAGE.name}</p>
          <p className="source-title">{ARTICLE.source.title}</p>
          <p className="source-body">{ARTICLE.source.body}</p>
        </section>
        <label className="field">
          <span className="field-label">Title</span>
          <input
            className="title-input"
            value={title}
            onChange={(event: React.ChangeEvent<HTMLInputElement>) => setTitle(event.target.value)}
          />
        </label>
        {errors.title && <p className="title-error">{errors.title}</p>}
        <label className="field">
          <span className="field-label">Body</span>
          <textarea
            className="body-input"
            rows={5}
            value={body}
            onChange={(event: React.ChangeEvent<HTMLTextAreaElement>) => setBody(event.target.value)}
          />
        </label>
        {errors.body && <p className="body-error">{errors.body}</p>}
        <button type="submit" className="save">
          Save translation
        </button>
        {savedName && (
          <p className="saved" role="status">
            Saved the {savedName} translation.
          </p>
        )}
      </form>
    </main>
  );
}

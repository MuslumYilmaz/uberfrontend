---
title: "How would you design a web app that supports several languages?"
slug: "web-app-several-languages"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who get internationalization as a design question and have to cover the browser, the server and the data"
intent: "Walk through a web app in several languages from the address to the email, name the first decision, show a small translation function that was run, and split the answer into ten minutes."
target_words: 2400
primary_keyword: "multi-language web app"
status: "converted"
notes_for_conversion:
  - "Converted on 2026-12-25 into cdn/questions/javascript/trivia.json as a free trivia page. tech stays javascript because the answer does not depend on a framework."
  - "The code blocks were read from the shipped entry and run in Node 22.24.0 (ICU 78.3, CLDR 48). The redirect ran with Express 5.1 and cookie-parser 1.4. Its choice of the language was changed on 2026-12-26 and run again with the accepts package that Express uses, for nine headers and cookies. The check in CI ran with a complete, an incomplete and two broken Polish catalogs."
  - "Checked in Chromium 159: a 301 on the entry page that is remembered, one address with and without Vary in the browser cache, margins, flexbox, grid and text under dir=rtl, bdi and dir=auto, the full stop of an English sentence on a right-to-left page, the Accept-Language header that fetch sends, one file per language from Vite 7.3, the function t() with the Polish file only, a closing script tag inside a text in JSON, one index.html per language without server rendering, and hydration with React 19.3 for t() with the Polish file only, a second language choice, a catalog that arrives late, a date range, a missing time zone and a line that is added during or after the start."
  - "t() gets plain values and writes them in the language of the sentence. In the version before, the caller wrote the date first, and a missing Polish text gave an English sentence with a Polish date."
  - "Two numbers, a verb that depends on gender and a link in a sentence were run with intl-messageformat 13, the text table with node:sqlite."
  - "A shared cache, with and without Vary: Cookie, was modeled with http-cache-semantics 4.2, not with a real CDN. That a CDN can ignore Vary until it is configured comes from the documentation of one of them, read in its source repository on GitHub."
  - "MDN, W3C, web.dev and the Lighthouse page were read in their official source repositories on GitHub on 2026-12-25, because the sites themselves were blocked by the network of the work session. The CLDR plural rules, the ICU guide and the React reference were read the same way."
  - "Google Search Central could not be opened. Two statements rest on search extracts of its pages, read on 2026-12-26: that the crawler usually sends no Accept-Language, and that x-default names the page for all other languages. Read both pages in full before adding more. The rest on hreflang comes from the Lighthouse page and from MDN."
  - "W3C recommends language negotiation on every page of a site with neutral links, MDN only on entry pages. The page follows MDN."
  - "Left out because of the length: that a CDN must pass Cookie and Accept-Language on for the entry page."
  - "Internal links point to free pages only: react-article-translations-editor, js-cookie-options, http-caching-basics, js-intl-datetime-timezone, react-ssr-hydration and http-status-codes."
search_intent: "A candidate wants to answer a design question about a web app in several languages: how the language is chosen, where the texts live, what the server, the API and the emails do, and how to test it."
reader_promise: "You can walk through a multi-language web app from the address to the email, say which decision comes first, and explain plurals, money, dates, right-to-left layout and missing translations."
unique_angle: "One booking is followed step by step, and every step names where its language comes from. The claims about plurals, caches, redirects, layout and hydration were run in Node and Chromium, including a date range that both print differently for the same language."
what_this_adds_beyond_basics: "The parts that translated strings leave open: which plural rule and which date format a fallback text needs, what the browser does when it has one catalog only, why the currency and the time zone do not follow from the language, why the same language can still break hydration, and how an email without an address finds its language."
competitor_query: "multi-language web app"
competitor_review_file: "content-reviews/trivia/javascript/web-app-several-languages.json"
competitor_takeaways:
  - "The Next.js guide shows the locale in the path, a redirect for addresses without one, and a dictionary per language that only the server loads."
  - "The Front End Interview Handbook warns about glued sentences, longer texts, dates and text in images, in a list of nine short points."
  - "web.dev explains logical properties, lang and hreflang with short comparisons of good and bad code."
competitor_gaps:
  - "The Next.js guide has no plural rules, no numbers, money or dates, no fallback for a missing text, no right-to-left layout, and no word on the saved choice of a visitor."
  - "The Front End Interview Handbook lets the server choose by Accept-Language, shows no code for messages, and says nothing on plurals, missing texts, the API or emails."
  - "web.dev covers markup and layout only: nothing on where the language or the texts come from."
sources:
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Accept-Language"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Content_negotiation"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Vary"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/409"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules/resolvedOptions"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Collator"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat"
  - "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/lang"
  - "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/dir"
  - "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Logical_properties_and_values"
  - "https://www.w3.org/International/questions/qa-i18n"
  - "https://www.w3.org/International/questions/qa-when-lang-neg"
  - "https://www.w3.org/International/questions/qa-site-conneg"
  - "https://www.w3.org/International/articles/composite-messages/"
  - "https://www.w3.org/International/articles/text-reuse/"
  - "https://www.w3.org/International/articles/article-text-size"
  - "https://www.w3.org/International/questions/qa-choosing-encodings"
  - "https://web.dev/learn/design/internationalization"
  - "https://developer.chrome.com/docs/lighthouse/seo/hreflang"
  - "https://developers.google.com/search/docs/specialty/international/locale-adaptive-pages"
  - "https://developers.google.com/search/docs/specialty/international/localized-versions"
  - "https://cldr.unicode.org/index/cldr-spec/plural-rules"
  - "https://unicode-org.github.io/icu/userguide/format_parse/messages/"
  - "https://react.dev/reference/react-dom/client/hydrateRoot"
  - "https://developers.cloudflare.com/cache/concepts/cache-control/"
last_fact_checked_at: "2026-12-26"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question also comes as "Design a multi-language web app" or "How do you handle i18n?". The interviewer wants the whole flow, from the browser to the email.

**Internationalization** (i18n) prepares an app for any language. **Localization** (l10n) adds one of them.

The examples use a ferry line that sells tickets in English, Polish and Arabic.

# Short Answer

- **Address:** every language gets its own address (URL), such as `/pl/timetable`. So a cache never mixes languages, a search engine can list each version, and a shared link shows everyone the same page.
- **First visit:** only an address without a language, such as the entry page `/`, needs a guess. A saved choice wins over the browser's settings.
- **Texts:** one catalog per language holds whole sentences, and the browser loads only one. The built-in `Intl` picks the plural form and writes numbers, money and dates.
- **HTML:** the server sends a finished page with `lang` and `dir`. The browser does not choose again.
- **Backend:** texts are stored per language, errors are codes, and a booking keeps its language for the email.

# Deeper Explanation

## One booking, step by step

*Where the language comes from at each step.*

| Step | What happens | Language taken from |
|---|---|---|
| 1. `GET /` | The server redirects to `/pl/` | The saved choice, or the browser on a first visit |
| 2. `GET /pl/timetable` | The server sends finished HTML in Polish, with `lang` and `dir` | The address |
| 3. The page starts in the browser | It goes on with the same Polish texts | `lang` in the HTML |
| 4. `POST /api/bookings` | The API saves the booking and its language, or answers with an error code | The page, which sends `"language": "pl"` |
| 5. An hour later | A background job sends the ticket by email, in Polish | The booking |

## Choose the language

Take the first of these that exists:

1. **The address.** `/pl/timetable` is Polish for everyone.
2. **A saved choice,** in a [cookie](/javascript/trivia/js-cookie-options), because the server cannot read `localStorage`. At sign-in, the language in the user's profile wins over the cookie, and the server changes the cookie.
3. **The `Accept-Language` header,** the languages set in the browser. It is a guess: people borrow a computer or never change the default. The IP address shows a country, not a language.
4. **Your default language.**

On a normal page, the server reads `pl` from the path. A language that is not in `languages` below gets a 404. Only the entry page and old addresses without a language, such as `/timetable`, need steps 2 to 4:

```javascript
// The first language is the default: keep en first
const languages = {
  en: { locale: 'en-GB', dir: 'ltr' },
  pl: { locale: 'pl-PL', dir: 'ltr' },
  ar: { locale: 'ar-EG', dir: 'rtl' },
};

app.get(['/', '/timetable'], (req, res) => {
  const saved = req.cookies.language; // from cookie-parser
  const guess = req.acceptsLanguages() // best first, such as ['en-GB', 'pl']
    .map((tag) => tag.split('-')[0])
    .find((tag) => Object.hasOwn(languages, tag));
  const language = Object.hasOwn(languages, saved) ? saved : guess ?? 'en';
  res.set('Cache-Control', 'no-store');
  res.redirect(302, `/${language}${req.url}`); // keeps ?utm_source=mail
});
```

The answer depends on the visitor, so neither the browser nor the CDN, a shared cache in front of your server, may keep it. Use 302, not 301: a 301 says that the page has moved for good, but here the target changes with the visitor's choice.

**Why not one address for all?** The CDN [keeps one copy per address](/javascript/trivia/http-caching-basics), so everyone would get the first visitor's language. The header `Vary: Cookie` makes the CDN compare cookies too, but first visitors have none and all look the same. Later, session and analytics cookies give every visitor a separate copy. With `Vary: Accept-Language` the language is right, but browsers write that header in so many ways that the CDN rarely finds a copy. Google's crawler usually sends none, so it may see only the default language.

**The language menu** links to the same page in the other languages. A click also asks the server to save the choice: in the cookie, for a year, and in the profile. The page is just closing, so this `fetch` needs `keepalive: true`. Write each name in its own language, such as "Polski", without flags.

## Keep the texts in catalogs

A component contains a key, not a text: `t('seats', { count: 2 })`. The component does not name the language, because the page has set it before. In the code below, it is the first argument of `t()`.

- **Each place on the screen has its own key** and a note, because "Book" can be a verb or a noun. A script sends new keys and notes to the translation tool, and finished texts come back as a pull request.
- **The browser loads one file,** with a dynamic `import()`. When a Polish text is still missing, the build puts the English one into the Polish file, under `en`: `{ pl: { … }, en: { departure: '…' } }`. So `t()` can see that this sentence is English.

## Formats, money, time and direction

*Where four more settings come from.*

| Setting | Take it from | Why |
|---|---|---|
| Number and date format | The locale in `languages`, with its region | Plain `en` writes 1 February 2027 as `2/1/2027`, `en-GB` as `01/02/2027` |
| Currency | The price, saved as amount and currency | Someone who reads Polish still pays in euros |
| Time zone | The harbor | At 23:30 UTC on 31 December, it is already 1 January at [the harbor](/javascript/trivia/js-intl-datetime-timezone) |
| Text direction | `languages` too | `lang="ar"` does not turn the page around. Set `dir="rtl"` |

## Render the right language on the server

The Arabic timetable starts like this:

```html
<html lang="ar" dir="rtl">
  <head>
    <meta charset="utf-8">
    <title>…</title>
    <link rel="alternate" hreflang="en" href="https://ferry.example/en/timetable">
    <link rel="alternate" hreflang="pl" href="https://ferry.example/pl/timetable">
    <link rel="alternate" hreflang="ar" href="https://ferry.example/ar/timetable">
    <link rel="alternate" hreflang="x-default" href="https://ferry.example/timetable">
  </head>
```

- **`hreflang`** tells search engines which address holds which language. Every version lists all of them, itself included. `x-default` is the address that guesses.
- **The browser must not choose again.** In [hydration](/react/trivia/react-ssr-hydration), React takes over the HTML from the server, and its first output must be the same. On a Polish page in an English browser, code that reads `navigator.language` breaks this. Let the script that starts the app read `document.documentElement.lang` and pass it on.
- **The texts must be there when React starts:** as JSON in the HTML, or in a catalog that is loaded first. In that JSON, write each `<` as `\u003c`, so that no text can end the script block.
- **A date range can differ.** Node and the browser can put different spaces into the same range, and then the first output does not match. So the server sends this finished sentence along, and the browser uses it once. Later values the browser writes itself, so the API sends them plain: the moment in UTC, the time zone of the harbor, the amount and the currency.
- **On the server, hand the language on with each request.** With one variable for all requests, two visitors at the same time can get a mix of languages.
- **No server rendering?** Build one `index.html` per language, with its own `lang`, `dir` and title.

## Leave room in the layout

- **Long texts.** Short labels grow most in translation. Let them wrap, set no fixed widths or heights, and put no text into images.
- **Right to left.** Write `margin-inline-start` instead of `margin-left`, and `text-align: start` instead of `left`.
- **Text in the other direction.** An English sentence on the Arabic page needs `lang="en"` and `dir="ltr"`, or its full stop jumps to the front. So `t()` should also return the language it used. For text from users, use `dir="auto"`, and `<bdi>` around a name.

## The backend

- **Texts per language.** The names and descriptions of the harbors stand in a table of their own, with `harbor_id` and `language` as its primary key. One query takes the Polish row or, if there is none, the English one, and the API says which. Editors need a screen that shows the gaps, as in [this React exercise](/react/coding/react-article-translations-editor).
- **The page sends its language with every request,** because `fetch` by itself sends the languages of the browser. The API checks it against `languages` and answers 400 for any other value. Otherwise the email fails an hour later. In a `GET` request, the language belongs in the address, `/api/harbors/7?language=pl`, because the same cache rule applies.
- **Errors are codes,** such as [status 409](/javascript/trivia/http-status-codes) with `{ "code": "NOT_ENOUGH_SEATS", "seatsLeft": 1 }`. The page has a sentence for each code, and a general one for codes it does not know.
- **Emails** use the language of the booking and the same catalogs, on the server. They are HTML too, so Arabic needs `dir="rtl"`.
- **Sorting.** A plain sort puts the towns Łeba and Świnoujście after Zakopane. Use `new Intl.Collator('pl').compare` in the browser, and a Polish collation in the database.
- **UTF-8 everywhere:** files, database, API and HTML.

## Test it

- **A pseudo-language.** A script makes every English text longer and adds accents and brackets: `[Yöûŕ féŕŕý léåvéš ~~~~~~~]`. If you still see normal English, that text is not in the catalog. If a bracket is missing, the text is cut off.
- **One right-to-left language** from the start, with screenshots.
- **The finished HTML.** Request `/pl/timetable` with `Accept-Language: en`. Title, texts and `lang` must still be Polish.

## In the interview

**Ask three questions first:**

1. Which languages, now and later? Is one of them written from right to left?
2. Are the pages public or behind a sign-in?
3. Only the interface, or content and emails too? Who translates them?

**Then say your first decision:** "The pages are public, so every language gets its own address. Caches, search engines and links all work by address." If everything is behind a sign-in, the profile can hold the language.

*One way to split ten minutes.*

| Minutes | What to cover |
|---|---|
| 1 | The three questions |
| 2 | The address, the saved choice, the first guess |
| 3 | Catalogs, whole sentences, plurals, the fallback, the check in CI |
| 2 | Finished HTML, and the same language in the browser |
| 1 | Texts per language, error codes, emails |
| 1 | Long texts, right to left, the pseudo-language |

Name a library in one sentence, FormatJS or i18next. Compare only if asked.

# Example

## Example: a small t() in Node

In Polish, the number changes the noun and the verb: "Zostały 2 miejsca" (2 seats left), but "Zostało 5 miejsc" (5 seats left). So the catalog holds one sentence per plural form, and `Intl.PluralRules` names the form. Polish has four: `one`, `few`, `many`, and `other` for fractions. Arabic has six, also `zero` and `two`.

The code uses `languages` from above:

```javascript
const catalogs = {
  en: {
    seats: { one: '{count} seat left', other: '{count} seats left' },
    total: 'Total for the group: {price}',
    departure: 'Your ferry leaves on {date}.',
  },
  pl: {
    seats: {
      one: 'Zostało {count} miejsce',
      few: 'Zostały {count} miejsca',
      many: 'Zostało {count} miejsc',
      other: 'Zostało {count} miejsca',
    },
    total: 'Razem za grupę: {price}',
    // departure: not translated yet
  },
};

// {count}, {price}, {date}. In real code, keep the formatters: creating them is slow
const write = {
  count: (locale, count) => new Intl.NumberFormat(locale).format(count),
  price: (locale, { amount, currency }) =>
    new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount),
  date: (locale, { moment, timeZone }) =>
    new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone }).format(new Date(moment)),
};

function t(language, key, values = {}) {
  // No text in this language? Then the whole sentence is English
  const textLanguage = catalogs[language]?.[key] ? language : 'en';
  const { locale } = languages[textLanguage];
  const message = catalogs[textLanguage]?.[key] ?? key;
  const form = new Intl.PluralRules(locale).select(values.count);
  const text = typeof message === 'string' ? message : message[form] ?? message.other;

  return text.replace(/\{(\w+)\}/g, (whole, name) => {
    const value = values[name];
    if (value === undefined) return whole;
    return write[name] ? write[name](locale, value) : value;
  });
}

// Plain values, as the API sends them
const price = { amount: 12480, currency: 'EUR' };
const date = { moment: '2026-12-31T23:30:00Z', timeZone: 'Europe/Warsaw' };
const print = (text) => console.log(text.replaceAll('\u00a0', '[nbsp]')); // no-break spaces

for (const language of ['en', 'pl']) {
  for (const count of [1, 5, 10022]) print(t(language, 'seats', { count }));
  print(t(language, 'total', { price }));
  print(t(language, 'departure', { date }));
}
```

Node 22.24 prints:

```text
1 seat left
5 seats left
10,022 seats left
Total for the group: €12,480.00
Your ferry leaves on 1 January 2027.
Zostało 1 miejsce
Zostało 5 miejsc
Zostały 10[nbsp]022 miejsca
Razem za grupę: 12[nbsp]480,00[nbsp]€
Your ferry leaves on 1 January 2027.
```

**The last line** belongs to the Polish page, but the departure has no Polish text. So the whole sentence is English, its date too. That works because `t()` gets plain values and writes them itself. If the caller wrote the date first, customers would read "Your ferry leaves on 1 stycznia 2027."

**The check in CI** compares every language with English. On each pull request, it stops broken translations: a missing plural form, or a form that has lost its `{count}`. It only lists missing texts, because translations come days later. Before a release, a missing text stops the build too, unless it is in `exceptions`. Those gaps get the English text.

The check does not see an outdated translation. For that, each translation keeps a hash of the English text it was made from. When that text changes, the translation counts as missing.

```javascript
const exceptions = ['pl: departure']; // may go live in English
const missing = [];
const broken = [];

const placeholders = (text) => [...new Set(text.match(/\{\w+\}/g))].sort().join();

for (const [language, { locale }] of Object.entries(languages)) {
  const plurals = new Intl.PluralRules(locale).resolvedOptions().pluralCategories;

  for (const [key, english] of Object.entries(catalogs.en)) {
    const id = `${language}: ${key}`;
    const message = catalogs[language]?.[key];
    if (!message) {
      missing.push(id);
      continue;
    }

    const texts = typeof english === 'string'
      ? [['text', message]]
      : plurals.map((form) => [form, message[form]]);
    for (const [form, text] of texts) {
      if (!text) {
        broken.push(`${id}: no ${form}`);
      } else if (placeholders(text) !== placeholders(english.other ?? english)) {
        broken.push(`${id}: wrong placeholder in ${form}`);
      }
    }
  }
}

console.log('Missing:', missing);
if (process.argv.includes('--release')) {
  broken.push(...missing.filter((id) => !exceptions.includes(id)));
}
if (broken.length > 0) throw new Error(broken.join('\n')); // stops the build
```

Here, it lists the Polish departure and all three Arabic texts, because there is no Arabic catalog. With `--release`, only the Arabic ones stop the build.

# Common Pitfall

- **Gluing a sentence from pieces,** such as `t('only') + count + t('seatsLeft')`. Word order and endings differ between languages.
- **Inserting a message as HTML.** A placeholder can hold a name that a user typed. Insert it as text.

# Follow-Up

**"An English reader opens a Polish link. What do they see?"** The Polish page. After React has started, the browser can add a line: "This page is also available in English." The server cannot, because the CDN gives everyone the same HTML, and React's first output must match it.

**"Would you use a library?"** Yes. This `t()` handles one number per text. Two numbers, or a verb that depends on a person's gender, need a message format, usually ICU MessageFormat. For a link inside a sentence, a library such as FormatJS adds tags.

**"Why a path, and not a domain for each country?"** A domain stands for a country, but a Polish family in Spain still wants Polish. And a cookie counts for one domain only, so the saved choice and the sign-in would stay behind.

**"Half of the Arabic texts are missing. Do you go live?"** Not with Arabic. Mark it with `live: false` in `languages`. Pull requests and the test system still use it. But the release check, the menu, `hreflang`, the entry page and public addresses take only live languages. In Polish, one new sentence may go live in English, but never the refund rules.

# Takeaway

Guess only at an address without a language, and only until the visitor chooses. When someone sees the wrong language, look for the step that guessed again, or for the one that never got the language.

# Incident Card

**English Visitors Get Polish Pages**

The timetable has one address, /timetable. The server picks the language from a cookie or from Accept-Language. That worked for months. Yesterday the team put a CDN in front of the site. Now English visitors sometimes get the whole page in Polish, and choosing English again does not help. The server log shows no request for these visits. What went wrong?

- The CDN keeps one copy per address and gives it to everyone. Each language needs its own address, such as /pl/timetable. (correct)
- The visitors have Polish in their browser settings, so Accept-Language asks for it. The page should read navigator.language after it loads and translate itself.
- The CDN removes the language cookie, so the server falls back to its default. The saved choice has to move to localStorage.

Reread prompt: Not quite. The server log shows no request, so the server did not choose anything for these visitors. The CDN answered with a copy it had kept for this address. Reread Choose the language.

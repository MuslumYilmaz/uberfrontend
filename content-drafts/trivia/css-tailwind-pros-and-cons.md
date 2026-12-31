---
title: "Tailwind CSS: what are its advantages and drawbacks?"
slug: "css-tailwind-pros-and-cons"
family: "trivia"
tech: "css"
audience: "Frontend candidates who have Tailwind in a project on their CV and are asked to judge it"
intent: "Give a judgment with a condition in half a minute, prove it with one example and with real build sizes, and answer the three questions that follow."
target_words: 1800
primary_keyword: "tailwind css pros and cons"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-31 for cdn/questions/css/trivia.json as a free trivia page."
  - "Builds with the command line tools of Tailwind 3.4.17 (frontend/node_modules) and Tailwind 4.3.5 (installed in a test folder outside the repository). Sizes come from --minify, sizes with gzip from zlib at level 9, for the CSS file and the HTML separately and then added. Styles were measured in Chromium 159.0.8154.112."
  - "The ten parts: notice, departure, ticket form, price table, header, weather, cabin, question, boarding, footer. They were written with utility classes first. A script then gave each kind of element one class with the same declarations, colors as hex values and without the --tw variables. With Preflight in both versions, the computed styles of all 56 elements were the same, at 375 and at 1280 pixels, also with the mouse on each link, button and label and with the focus in a field."
  - "The fixed part of 3.4.17 has 4,754 bytes: 2,228 for variables and 2,526 for Preflight. The plain file with the same reset is 2,526 + 3,413 = 5,939 bytes. In 4.3.5, an input without any class gives 4,165 bytes."
  - "The table with the three changes: three small projects with the same three pages, each change made by a script, files counted with git diff --no-index."
  - "Run with 4.3.5: the notice, ten parts, class names made of pieces, the order of two classes, a rule without a layer against p-4, @theme, @custom-variant, @config, .gitignore and node_modules, the block of input.css that the page prints. hover: stands under @media (hover: hover) in version 4. npx tailwindcss without @3 fails in a folder without packages, because version 4 has no command in this package. It works where @tailwindcss/cli is installed."
  - "Only from search excerpts, because tailwindcss.com could not be opened from the work machine: the browser versions of version 4, the advice on CSS Modules with its reason (each module is a build of its own) and on Sass and Less. The dates come from the npm registry."
  - "darkMode: 'selector' came with 3.4.1 (CHANGELOG in the installed package). Before that the value was 'class', which still works."
  - "tailwind-merge, prettier-plugin-tailwindcss and @tailwindcss/typography are not installed here. The page says only what search excerpts of their own pages and a senior reader say."
  - "The quiz was built: three colors with the test page, without it, with a comment, with an object, and a second build without changes."
  - "Two readers saw a first version (readers/ in the handover). Their findings are worked in, see the report there."
  - "Internal links point to free pages only: css-inline-internal-external, css-preprocessors-sass-less, css-cascade-order, css-custom-properties and react-component-library-theming."
search_intent: "A frontend candidate has Tailwind on the CV and wants to name its advantages and drawbacks, compare it with CSS Modules, and defend the choice when the interviewer asks for reasons."
reader_promise: "You can give a judgment with a condition in half a minute, say what a change costs with and without components, and name real numbers for the size of the CSS file."
unique_angle: "One ferry notice is written three ways, and three changes show what each way costs. Every size comes from a real build, and in this example the sizes speak against Tailwind."
what_this_adds_beyond_basics: "What a list of pros and cons leaves out: real file sizes with the fixed part and the HTML, what a change costs without components, why a class name made of pieces works by luck, what old CSS does to Tailwind 4, and what it costs to leave."
competitor_query: "tailwind css pros and cons interview question"
competitor_review_file: "content-reviews/trivia/css/css-tailwind-pros-and-cons.json"
competitor_takeaways:
  - "The Tailwind documentation explains why utility classes differ from inline styles and which class wins when two set the same property."
  - "GreatFrontEnd weighs the choice for a project: good for an app with components and a design system, plain CSS or CSS Modules for a content site."
  - "GeeksforGeeks collects many short questions on class names and has a small table of limitations."
competitor_gaps:
  - "GeeksforGeeks says that the CSS file gets smaller, but gives no number and does not say compared to what."
  - "In the excerpts of GreatFrontEnd, no build shows how the size of the file changes with the number of components."
  - "The documentation has no reason to name the cases in which Tailwind is a bad choice."
sources:
  - "https://tailwindcss.com/docs/styling-with-utility-classes"
  - "https://tailwindcss.com/docs/detecting-classes-in-source-files"
  - "https://tailwindcss.com/docs/upgrade-guide"
  - "https://tailwindcss.com/docs/compatibility"
  - "https://tailwindcss.com/docs/dark-mode"
  - "https://tailwindcss.com/docs/theme"
  - "https://v3.tailwindcss.com/docs/content-configuration"
  - "https://v3.tailwindcss.com/docs/preflight"
last_fact_checked_at: "2026-12-31"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question usually comes because Tailwind stands in a project on the CV. The interviewer wants a judgment with a condition and a reason, not a list that was learned by heart. Then come questions about long class lists, dark mode and the next project.

# Short Answer

I would choose Tailwind for a team that builds many components with one set of sizes and colors. Nobody has to invent names for the styles, and I see on the element what a change touches. After a larger start, the CSS file grows slowly, because the components share the same small classes.

The price is long class lists. Without components, you copy these lists from page to page. And leaving Tailwind later means work in every component. I would not choose it where the HTML is not mine, for example for articles from a CMS, or where designers write the CSS.

# Deeper Explanation

## How Tailwind works

Tailwind is a tool for the build. It searches your files for class names that it knows. Then it writes a CSS file. This starts with a fixed part: variables and a reset called **Preflight**, which removes many default styles of the browser. After it come the rules for the names that were found. Most of these rules do one thing. Such a class is called a **utility class**. Three rules from the example below:

```css
.p-4 {
  padding: 1rem
}

.hover\:underline:hover {
  text-decoration-line: underline
}

@media (min-width: 768px) {
  .md\:flex-row {
    flex-direction: row
  }
}
```

`hover:` and `md:` put a rule under a condition: the mouse is over the element, or the window is at least 768px wide. The builds on this page use Tailwind 3.4.17, unless we name another version.

# Example

## Example: one ferry notice, three ways

A ferry line shows a notice when a ferry is late. In a narrow window, the link stands under the text. From 768px, it stands on the other side of the same row.

**1. Classes of your own.** You invent two names and write the CSS in a second file:

```html
<div class="notice">
  <p>The 17:40 ferry to Fern Island leaves 25 minutes late.</p>
  <a class="notice-link" href="/times">Other times</a>
</div>
```

```css
.notice {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  border-radius: 0.5rem;
  background: #fef3c7;
  padding: 1rem;
  color: #78350f;
}

.notice-link {
  font-weight: 600;
}

.notice-link:hover {
  text-decoration: underline;
}

@media (min-width: 768px) {
  .notice {
    flex-direction: row;
    justify-content: space-between;
  }
}
```

**2. Utility classes.** The same notice without names and without CSS of your own:

```html
<div class="flex flex-col gap-2 rounded-lg bg-amber-100 p-4 text-amber-900 md:flex-row md:justify-between">
  <p>The 17:40 ferry to Fern Island leaves 25 minutes late.</p>
  <a class="font-semibold hover:underline" href="/times">Other times</a>
</div>
```

The two look the same only if both use the same reset. In our test, both had Preflight. Without it, the first link was blue and underlined.

**3. Utility classes in one component,** here with React:

```jsx
const tones = {
  late: 'bg-amber-100 text-amber-900',
  cancelled: 'bg-red-100 text-red-900',
};

export function Notice({ tone = 'late', children }) {
  return (
    <div className={`flex flex-col gap-2 rounded-lg p-4 md:flex-row md:justify-between ${tones[tone]}`}>
      <p>{children}</p>
      <a className="font-semibold hover:underline" href="/times">Other times</a>
    </div>
  );
}
```

The notice stands on three pages, and three changes come in. How many files does each one touch? The line `cancelled` above came with the first change.

*Counted with `git diff` in three small projects with the same three pages.*

| Change | Classes of your own | Utility classes, copied to three pages | Utility classes in one component |
|---|---|---|---|
| A red notice on one page, for a cancelled ferry | 2 files: a new rule, and the page | 1 file: two classes on the page | 2 files: the line `cancelled` in `tones`, and the page |
| A dark version of the late notice | 1 file: a media query with two colors | 3 files: two more classes in each | 1 file: two more classes |
| The row starts at 1024px and not at 768px | 1 file: one number | 3 files: `md:` becomes `lg:` twice in each | 1 file: `md:` becomes `lg:` twice |

Copied classes make the first change easy, because each notice stands alone. They make the other two slow, and one copy is quickly forgotten. The component repairs that. A component with its own CSS file would do the same. So components are not an advantage of Tailwind, but Tailwind needs them more.

# Pros and Cons

## Tailwind CSS pros and cons: each advantage has a price

*What you get, and what you pay for it.*

| Advantage | Its price |
|---|---|
| You invent no names for styles and do not jump between two files. | The class lists get long. The `div` of the notice has nine classes, and none of them says "notice". |
| The styles stand on the element, so you see what a change touches. | A change for all notices means every copy, if there is no component. |
| Sizes and colors come from one scale: `p-2` is 0.5rem, `p-4` is 1rem. | You learn the names, and you still have to know CSS. `p-[17px]` leaves the scale without a warning. |
| Rules that no file uses any more are gone after the next build. | Tailwind has to find each class name as a whole in your files. |
| The class names are the same in every Tailwind project. | They stand in all your components. Whoever leaves Tailwind has to rewrite each one. |

## Does Tailwind make the CSS smaller? We measured it

We built ten small parts of a ferry site twice, for example the notice, a ticket form and a price table. The plain version has one class for each kind of element, with the same properties and values as the Tailwind version.

*CSS in bytes. `--minify` has removed spaces and line breaks. Whole file means the fixed part and the classes.*

| Parts on the site | Plain CSS, without a reset | Tailwind 3.4.17, only the classes | Tailwind 3.4.17, whole file | Tailwind 4.3.5, whole file |
|---|---|---|---|---|
| 1 (the notice) | 276 | 485 | 5,239 | 5,132 |
| 10 | 3,413 | 2,892 | 7,646 | 8,017 |

- **Tailwind did not win here.** At ten parts, its whole file is more than twice as large. Even with the same reset, the plain file has only 5,939 bytes.
- **Its classes grow more slowly.** The tenth part, a footer, added 272 bytes to the plain file and 47 to Tailwind's. We did not measure from which size on this makes up for the fixed part.
- **The HTML grows too:** 3,488 bytes for all ten parts, and 2,279 with plain classes.
- **Compressed with gzip,** CSS and HTML together had 3,220 bytes with Tailwind, 1,661 in the plain version, and 2,646 there with the same reset.

Shared classes such as `.card` would make the plain file even smaller. So do not say "Tailwind makes the CSS smaller". Say "it starts larger and then grows more slowly".

# Common Pitfall

## Three things that people get wrong

**"It is the same as inline styles."** A `style` attribute knows no `:hover` and no media query, and you can write any value into it. Behind a utility class stands a normal rule in a CSS file. So `hover:underline` and `md:flex-row` work, and the sizes come from one scale. [Inline, internal and external CSS](/css/trivia/css-inline-internal-external) shows what else inline styles cannot do.

**"I can put a class name together."** This version of the notice is shorter, but it loses its color:

```jsx
export function Notice({ color, children }) {
  return <div className={'rounded-lg p-4 bg-' + color + '-100'}>{children}</div>;
}
```

After the fixed part, the build wrote only these two rules:

```css
.rounded-lg {
  border-radius: 0.5rem
}

.p-4 {
  padding: 1rem
}
```

Tailwind reads your files as text and does not run them. The text contains `bg-` and `-100`, but never `bg-amber-100`. The browser gets the right class name, and no rule belongs to it. Tailwind prints no warning, so search for the name in the finished CSS file.

Sometimes such code works by luck. We added a second file with `bg-amber-100` in a comment, and the rule was there. So write whole names, as in the object `tones` above. A color that is only known at run time needs a CSS variable: `style={{ '--c': color }}` and the class `bg-[var(--c)]`.

**"The last class wins."** The order in the `class` attribute does not count:

```html
<p class="p-4 p-2">Padding 16px</p>
<p class="p-2 p-4">Padding 16px</p>
```

Both rules have the same specificity, so [the later one in the CSS file wins](/css/trivia/css-cascade-order). Tailwind decides that order, and it is not always the larger number: `p-4 p-10` gave 16px in version 3.4.17 and 40px in 4.3.5. This often hits components: `Notice` adds the classes from a prop `className`, one page passes `p-2`, and nothing changes. Give the component a prop such as `compact` that chooses one of the two classes. Or use the package `tailwind-merge`: it keeps only the last of two such classes, so put `className` at the end.

## Where Tailwind is weak

**The HTML is not yours.** An editor writes an article in a CMS, the system behind the texts of a site. Your page gets finished HTML with headings and lists, but without classes. With Preflight, an `h2` fell from 24px and bold to 16px and normal, and the list lost its bullets. The official Typography plugin has a class for this, `prose`. Or you write normal CSS with a class around the article. A start:

```css
.story h2 {
  font-size: 1.5rem;
  font-weight: 700;
}

.story ul {
  list-style: disc;
  padding-left: 1.5rem;
}

.story > * + * {
  margin-top: 1rem;
}
```

**Old CSS stays on the page.** Preflight changes the old parts as well. And an old rule `p { padding: 0 }` loses against `p-4` in version 3, but wins in version 4. There, the classes stand in a cascade layer, and CSS outside a layer is stronger.

**Designers write the CSS.** Classes in component files make that harder for them.

**Other teams use your components.** They may not have Tailwind. Then you deliver a finished CSS file, with a prefix for your classes and without Preflight, or it disturbs their page.

# Comparison

## Tailwind vs CSS Modules

A CSS Module is a CSS file that belongs to one component. The build makes its class names unique, so the same name in two files does not collide.

*With both, the browser gets a normal CSS file from the build.*

| Point | Tailwind | CSS Modules |
|---|---|---|
| Where the styles stand | In the `class` attribute | In a second file, for example `notice.module.css` |
| Names | None to invent | `notice` in your code, a longer one in the browser |
| The CSS file | Starts larger, then grows more slowly | Usually grows by the full CSS of each component |
| Sizes and colors | One scale from the start | Your team has to agree on [CSS variables](/css/trivia/css-custom-properties) |
| New or rare CSS | A Tailwind class, square brackets, or normal CSS beside it | Write it as in the standard |

The documentation of version 4 says to avoid a mix of both if you can, because it makes the build slower. [Sass and Less](/css/trivia/css-preprocessors-sass-less) give you variables, nesting and loops, but version 4 is not made to be used with them.

## Version 3 and version 4

In version 3, the settings stand in `tailwind.config.js`, and its list `content` names the files that Tailwind searches. In version 4, from January 2025, the settings stand in the CSS file. Tailwind then finds the files itself, but not those in `.gitignore` or `node_modules`. The input file and the command changed too:

```bash
# version 3, input.css contains: @tailwind base; @tailwind utilities;
npx tailwindcss@3 -i input.css -o output.css --minify

# version 4, input.css contains: @import "tailwindcss";
npx @tailwindcss/cli -i input.css -o output.css --minify
```

This `input.css` for version 4 adds a color and a dark version that depends on a class:

```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --color-notice: #fef3c7;
}

.dark {
  --color-notice: #451a03;
}
```

Now the class `bg-notice` exists, and its color changes when `<html>` gets the class `dark`. An old settings file needs a line with `@config`. Some names have moved: `shadow-sm` is now `shadow-xs`. The finished CSS keeps sizes and colors in variables. Version 4 is made for Chrome 111, Safari 16.4 and Firefox 128 or later.

# Follow-Up

**"How do you keep long class lists readable?"** Each part that repeats becomes a component. Different looks go into an object with whole class names, like `tones`. The official Prettier plugin sorts the lists in `class` and `className`. I avoid `@apply`, which copies utilities into a class of my own, because names and a second file come back.

**"What did you do about dark mode?"** The simple way is a second class next to each color: `bg-amber-100 dark:bg-amber-950`. Without other settings, `dark:` follows the system or the browser. For a switch on the page, a script sets the class `dark` on `<html>`. Version 3 needs `darkMode: 'selector'` for this (`'class'` before 3.4.1), version 4 the line `@custom-variant` from above. With many colors, I name them by their role, like `bg-notice`, and change only the variable. [Themes in component libraries](/react/trivia/react-component-library-theming) work with the same idea.

**"When would you not use it again?"** For a few pages in which hardly any part repeats. There, plain CSS is often less work. Then name something from your own project, for example a missing class.

# Incident Card

**The Badge That Lost Its Color.** A bakery shows each order with a badge: yellow for new, blue for baking, green for ready. The badge builds its class name with 'bg-' + color + '-200'. All three colors have worked for months. Today a colleague deleted an old test page that nobody opened. In the new build, only the green badge has no background. Nobody changed the file of the badge. Which change repairs the badge for good?

- Only green is missing. Write bg-green-200 into a comment in the file of the badge, so that Tailwind finds the name again. The other two colors work already.
- Write the whole class name of all three colors into an object in the file of the badge, and choose from it. (correct)
- Tailwind has skipped the badge, because nobody changed its file. Empty the cache of the build and run it again, so that it reads every file.

Not quite. Tailwind reads the badge in every build, but it finds only pieces there and never joins them. The test page contained the whole name bg-green-200, so the green rule existed by luck. Yellow and blue still live from names in other files. The comment brings back green, but the next cleanup can take another color. Reread Three things that people get wrong.

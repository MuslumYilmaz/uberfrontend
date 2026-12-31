---
title: "What is the difference between justify-content and align-items?"
slug: "css-justify-content-vs-align-items"
family: "trivia"
tech: "css"
audience: "Frontend candidates, often in their first years, who are asked to compare the two properties and then to say what happens in a column"
intent: "Say in half a minute what each property does, predict where the items stand in a row, a column and a wrapped layout, and find out why an alignment has no effect."
target_words: 1800
primary_keyword: "justify-content vs align-items"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-30 for cdn/questions/css/trivia.json as a free trivia page."
  - "Every position and size on the page was measured on 2026-12-30 with getBoundingClientRect() in Chromium 159.0.8154.112, in a window of 800 x 700 pixels, from the HTML and CSS that the page prints. Except in the part on stretch, all buttons have fixed sizes, so the numbers do not depend on a font. Firefox and Safari are not installed on the work machine."
  - "Also measured, without a number on the page: every value of justify-content in a column without a height, with flex: 1 and in the bar without spare width; the bar as a block; place-items and place-content in flexbox; a grid with fixed, auto and 1fr columns; an absolutely positioned item; auto margins in a right-to-left page; baseline with two font sizes; the three options of the quiz."
  - "A picture without a height next to a tall text became 120 x 200 only in a container whose own height is auto. In a container with height: 200px, Chromium kept the proportions and made it 300 x 200. The page therefore says 'in a row without a height'. Width and height attributes on the picture keep it at 120 x 80, unless the CSS sets height: auto."
  - "align-content with a single line: the property has no effect with flex-wrap: nowrap, and it does have an effect with flex-wrap: wrap, also if there is only one line (measured, and in search excerpts of MDN and of Mozilla bug 1090031). Several popular pages say that it needs two lines."
  - "Versions: align-content in block layout with Chrome and Edge 123, Firefox 125 and Safari 17.4 comes from search excerpts of web.dev and developer.chrome.com. safe in flexbox with Chrome 115 and Firefox 63 comes from excerpts of caniuse.com, Safari 17.6 from excerpts of webkit.org and of Apple's release notes. None of these pages could be opened from the work machine."
  - "Older browsers may accept safe and still center (an excerpt says so for Safari), so the page does not offer a second line of CSS as a fallback. Auto margins on the first and the last item give the same positions as safe center, but only without justify-content: center. With it, Less stood at -20 again (measured). The page leaves this way out."
  - "Two readers saw a first version (readers/ in the handover). Their findings are worked in: the free space can be less than zero, so the short answer now says that nothing moves if the items fit exactly; the drawing of the two directions; the default of justify-content; the calculation for the wrapped lines; columns of 1fr and auto in grid; min-height on a parent; the margin of body. A section Takeaway was cut, because both readers found the rule on the page too often."
  - "An older Safari may add a margin of 2px to buttons without a height, so they could be 96px tall in the part on stretch. This could not be checked."
  - "Internal links point to free pages only: css-display-flex, css-grid-vs-flexbox and the coding items css-center-div-unknown-size and css-flexbox-navbar."
search_intent: "A frontend candidate wants to know which of the two properties works in which direction, what changes with flex-direction: column, how align-content and justify-items differ from them, and why an alignment sometimes does nothing."
reader_promise: "You can say in half a minute how the two properties differ, predict the position of each item in a row and in a column, and name the reason when nothing moves."
unique_angle: "One bar with three buttons goes through a row, a column, wrapped lines and a width without spare space. Every position on the page was measured in Chromium 159, so the reader can check the arithmetic."
what_this_adds_beyond_basics: "What a short comparison leaves out: the arithmetic of the free space, six reasons why nothing moves, what align-content does with a single line, why a picture gets squeezed next to a long text, what center does to content that is too wide, and what the same words mean in grid."
competitor_query: "justify-content vs align-items"
competitor_review_file: "content-reviews/trivia/css/css-justify-content-vs-align-items.json"
competitor_takeaways:
  - "MDN explains alignment in flexbox by axis, says that justify-content treats the items as one group, and shows align-self and auto margins next to it."
  - "GeeksforGeeks shows six values of justify-content under each other, explains why flex-grow leaves nothing to share out, and has a part on grid columns."
  - "GeeksforGeeks also compares align-content and align-items in a table of five rows."
competitor_gaps:
  - "The GeeksforGeeks page on justify-content shows rows only. It does not say what happens in a column, and it does not compare the property with align-items."
  - "The GeeksforGeeks table says that align-content has no effect with one line. With flex-wrap: wrap it has one."
  - "In the excerpts of MDN, no example gives the position of an item as a number, and no list collects the reasons why nothing moves."
sources:
  - "https://www.w3.org/TR/css-flexbox-1/"
  - "https://www.w3.org/TR/css-align-3/"
  - "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Box_alignment/In_flexbox"
  - "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Flexible_box_layout/Aligning_items"
  - "https://developer.mozilla.org/en-US/docs/Web/CSS/align-content"
  - "https://web.dev/blog/align-content-block"
  - "https://developer.chrome.com/blog/align-content"
last_fact_checked_at: "2026-12-30"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question is usually asked in one sentence. The follow-up decides: what happens to both properties when the row becomes a column? After that come `align-content`, centering, and a layout in which nothing moves.

# Short Answer

`justify-content` works **along** the main axis. It takes the free space of a line and puts it before, after or between the items. `align-items` works **across** the main axis. It places each item inside its line.

`flex-direction` turns the main axis, so in a column the two directions change places. Both properties work with the space that is left over. If the items fit exactly, nothing moves.

# Deeper Explanation

## justify-content vs align-items: along the line or across it

You set both properties on the container, and they move its direct children, the **flex items**. The arrows show the direction in which each one works:

```text
flex-direction: row

<- justify-content ->
+-------------------+  ^
| Less  Start  More |  align-items
+-------------------+  v

flex-direction: column

<- align-items ->
+---------------+  ^
|     Less      |  |
|     Start     |  justify-content
|     More      |  |
+---------------+  v
```

- **`justify-content` looks at the whole line.** The browser adds up the sizes of the items. What is left of the container is the **free space**. If you do not set `justify-content`, all of it stays after the last item, as with `flex-start`.
- **`align-items` looks at each item alone.** It compares one item with its line, so a small item gets more space than a tall one. It shares out nothing between items, so it has no value `space-between`.

"`justify-content` is horizontal and `align-items` is vertical" is true for a row only. [How flexbox works](/css/trivia/css-display-flex) explains the sizes of the items.

# Example

## Example: one tea timer, four states

A tea timer has a bar with three buttons. The fixed sizes are only there so that you can check the numbers:

```html
<div class="timer">
  <button class="less">Less</button>
  <button class="start">Start</button>
  <button class="more">More</button>
</div>
```

```css
.timer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 440px;
  height: 100px;
}

.less,
.more {
  width: 60px;
  height: 40px;
}

.start {
  width: 80px;
  height: 60px;
}
```

The buttons need 60 + 80 + 60 = 200px, so 240px of the row stay free. Now we add a few lines to `.timer`:

*Distance of each button from the left and the top edge of the bar, in pixels. All numbers on this page were measured in Chromium 159, the browser on which Chrome is built.*

| State | Added to `.timer` | Less | Start | More |
|---|---|---|---|---|
| Row | Nothing | left 0, top 30 | left 180, top 20 | left 380, top 30 |
| Column | `flex-direction: column; height: 380px` | left 190, top 0 | left 180, top 160 | left 190, top 340 |
| Wrapped lines | `flex-wrap: wrap; width: 180px; height: 200px` | left 0, top 35 | left 100, top 25 | left 0, top 135 |
| No spare width | `width: 200px; height: 60px` | left 0, top 10 | left 60, top 0 | left 140, top 10 |

- **Row.** `space-between` puts the 240px into the two gaps, 120px each. `align-items: center` works up and down: Less is 40px tall in a bar of 100px, so 30px stay above it and 30px below it.
- **Column.** Both properties still have the same values, but now the gaps of 120px run from top to bottom. `align-items: center` works sideways: (440 − 60) / 2 = 190. This is the swap that interviewers often ask about.
- **Wrapped lines.** Less and Start need 140 of the 180px, so More goes to a second line. `space-between` puts a single item at the start. The lines need 60px and 40px. The bar is 200px tall, so both lines grow by 50px, to 110px and 90px. So Less stands at (110 − 40) / 2 = 35, Start at (110 − 60) / 2 = 25 and More at 110 + (90 − 40) / 2 = 135.
- **No spare width.** The buttons fill the bar exactly. `flex-start`, `center`, `flex-end` and `space-evenly` gave the same positions. `align-items` still works, because Less is 20px shorter than Start.

# Common Pitfall

## Why justify-content or align-items does nothing

There are three reasons: there is no free space in that direction, something else has taken it, or the property does not work there. An **auto margin**, for example `margin-left: auto`, takes all the free space of its line. Six cases with the tea timer:

*Each case starts from the row of the example.*

| In the CSS | What happened | What helps |
|---|---|---|
| `.timer` without `display: flex` | The buttons stood next to each other like words in a text. Neither property had any effect. | Set `display: flex` on the direct parent of the items |
| `flex-direction: column` with `height: auto` | The bar was 140px tall, exactly as tall as its buttons. No value of `justify-content` moved them. | `height` or `min-height` on the container |
| `flex: 1` on all buttons | Each button took a third of the bar, 440 / 3 = about 147px. No free space was left. | Remove `flex: 1` |
| `justify-content: center`, but `margin-left: auto` on More | Less stood at 0, Start at 60, More at 380. The margin took the free space first. | Remove the margin, and all three are centered |
| `justify-content: flex-start`, and `justify-self: end` to move only More | More stayed at 140. Flexbox ignores `justify-self`. | `margin-left: auto` on More |
| `align-items: flex-start`, and `align-content: center` | All buttons stayed at the top. The container does not wrap. | `align-items: center` |

The opposite also happens: one item does not follow the others. Then look for `align-self` or an auto margin on it. Both win over `align-items`.

The developer tools can draw the free space on the page. In Chrome, click the small `flex` label next to the container in the Elements panel.

# Values

## space-between, space-around and space-evenly

`flex-start` leaves the 240px of the row after More, `flex-end` puts them before Less, and `center` puts half of them on each side. The other three values also use the gaps:

*Free space in the row of the example, in pixels.*

| `justify-content` | Before Less | Less to Start | Start to More | After More |
|---|---|---|---|---|
| `space-between` | 0 | 120 | 120 | 0 |
| `space-around` | 40 | 80 | 80 | 40 |
| `space-evenly` | 60 | 60 | 60 | 60 |

`space-around` gives each item 40px on both sides, so 80px come together between two items.

`gap` is the smallest distance between two items. It is taken away before the rest is shared out. With `gap: 20px`, only 200px are left, and `space-evenly` gives 50px at the ends and 50 + 20 = 70px between the buttons.

## stretch: why a button or a picture gets too tall

Without `align-items`, the value is `normal`, and in flexbox that works like `stretch`. In a row, an item whose height is `auto` then becomes as tall as its line. Without heights of their own, all three buttons were 100px tall. In a column this happens to the width: without widths, the buttons were 440px wide.

A picture can get out of shape. A picture of 120 × 80 stood next to a text of 200px, in a row without a height. It became 120 × 200. This happens when the height of the picture is `auto`. That is the default, and many projects also set it. `align-self: flex-start` on the picture or `align-items: center` on the container kept it at 120 × 80.

In a row, `align-items: baseline` puts the texts of all items on one common line, for example a large number and its small label.

## align-items vs align-content

`align-items` places each item inside its line. `align-content` places the lines inside the container. The wrapped lines again:

*Distance from the top edge of the bar, in pixels. The bar is 180px wide and 200px tall.*

| `align-content` | Less, line 1 | Start, line 1 | More, line 2 |
|---|---|---|---|
| Not set | 35 | 25 | 135 |
| `center` | 60 | 50 | 110 |
| `space-between` | 10 | 0 | 160 |

If `align-content` is not set, the lines are stretched. With the other two values they stay 60px and 40px tall, and the free 100px go around or between them. In every row Less stands 10px lower than Start, because of `align-items: center`.

You often read that `align-content` needs two lines. One is enough if the container has `flex-wrap: wrap`. In the bar of 440px with `align-items: flex-start`, `align-content: center` then moved the single line from 0 to 20.

Since 2024, `align-content` also works in a normal block with a height. There, `center` moves the content to the middle between top and bottom (Chrome 123, Firefox 125, Safari 17.4).

## Content that is too wide, and right-to-left pages

If the items need more width than the container has, they usually shrink first. If they cannot, for example with `flex: none`, the free space is less than zero. Then `center` lets them stick out on both sides. In a bar of 160px, Less began at −20 and More ended at 180. In a bar that scrolls, the 20px on the left cannot be reached at all. `align-items: center` does the same when an item is taller than the bar.

`justify-content: safe center` centers only as long as everything fits. Otherwise the items begin at the start, so Less stood at 0. In flexbox this works from Chrome 115, Firefox 63 and Safari 17.6.

In a right-to-left page, for example in Arabic, a row begins on the right. `flex-start` and `start` both follow the direction of the text, so Less stood at 380, Start at 300 and More at 240. In a row, `left` always means the left side. The first two differ in a reversed row: in an English page with `row-reverse`, `flex-start` begins on the right and `start` on the left.

## justify-items vs justify-content: the same words in grid

Grid has no main axis that turns. In a page with horizontal text, `justify-content` and `justify-items` always work sideways, and `align-content` and `align-items` up and down. The two with `content` move whole columns or rows. The two with `items` place each item inside its own cell or cells.

*The same six words in a flex row and in a grid.*

| Property | In a flex row | In a grid |
|---|---|---|
| `justify-content` | Shares out the free width of each line | Moves the columns, if they do not fill the grid |
| `align-content` | Moves the lines, with `flex-wrap: wrap` | Moves the rows, if they do not fill the grid |
| `justify-items` | Ignored | Places each item sideways in its cell |
| `align-items` | Places each item up and down in its line | Places each item up and down in its cell |
| `place-items` | Works like `align-items` alone | `align-items` and `justify-items` in one line |
| `justify-self` | Ignored | Places one item sideways in its cell |

In a grid of 440px with three columns of 120px, 80px stay free. With `justify-content: center` instead of `start`, all columns stood 40px further to the right. With `justify-items: center`, the columns stayed, and Less moved (120 − 60) / 2 = 30px in its cell.

Columns of `1fr` fill the grid, so `justify-content` does nothing there. Columns of `auto` fill it only until you set a value such as `center`. [Grid vs flexbox](/css/trivia/css-grid-vs-flexbox) compares the two.

## Center it, and why it needs a height

A short way to center one element in both directions uses grid:

```css
.screen {
  display: grid;
  place-items: center;
  min-height: 100vh;
}
```

With flexbox you write `justify-content: center` and `align-items: center`. Both ways need a height. Without one, the container is only as tall as its content, so the element is centered sideways but stays at the top.

Set `margin: 0` on `body`, because its default margin makes this page taller than the screen. A height in percent helps only if the parent has a `height` as well. `min-height` is not enough there. Several children would each get a row of their own, so put them into one element first. You can practice this with [a box of unknown size](/css/coding/css-center-div-unknown-size).

# Follow-Up

**"How do you push one item to the far end?"** Write `margin-left: auto` on More. The margin takes all the free space of the line, so More goes to the end. Items after it move too. In a right-to-left page you need `margin-right`. A [responsive navbar](/css/coding/css-flexbox-navbar) is a good place to try it.

**"Why is there no `justify-self` in flexbox?"** Along the main axis, the items of a line share one free space. An item has no part of its own in which it could move. Across the line each item has its own space, so `align-self` works.

**"What makes an answer strong?"** Say "along the main axis" and not "horizontally". Name the free space, with the column without a height as an example. Then name the neighbors: `align-content` for lines, `align-self` for one item, an auto margin to push an item along the line.

# Incident Card

**The Button at the Bottom.** The screen of a ticket machine shows a title, a text and a Buy button, one below the other. The body has no margin. The container of the three parts has display: flex, flex-direction: column and justify-content: space-between. The button should stand at the bottom edge of the screen. But all three parts stay together at the top, although the lower half of the screen is empty. What do you change?

- The container is only as tall as its three parts, so there is no free space inside it. Give it min-height: 100vh. (correct)
- In a column the two properties change places. Take justify-content away and write align-items: space-between, because align-items works from top to bottom here.
- justify-content always moves the three parts as one group. Give only the button margin-top: auto, so that it takes the empty half of the screen for itself.

Not quite. The empty half of the screen lies below the container and not inside it. In a column, justify-content already works from top to bottom, and align-items does not know the value space-between. An auto margin also needs free space inside the container, so it works only after you have set the height. With min-height: 100vh the space is there, and the button goes to the bottom. Reread Why justify-content or align-items does nothing.

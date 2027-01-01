---
title: "Why is 0.1 + 0.2 not 0.3 in JavaScript? Numbers, precision and strange literals"
slug: "js-number-literals-and-precision"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who are asked why 0.1 + 0.2 is not 0.3 or what an unusual number prints, and developers whose totals or ids change in the page"
intent: "Say in half a minute how JavaScript stores numbers, predict what an unusual number prints, and handle money, rounding, comparisons and long ids."
target_words: 1950
primary_keyword: "0.1 + 0.2 in javascript"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-31 for cdn/questions/javascript/trivia.json as a free trivia page. js-bigint-data-type covers BigInt, js-type-coercion the conversion of text, js-equality-vs-strict-equality NaN and -0 in comparisons, js-check-data-type-with-typeof the type of NaN, js-use-strict-describe strict mode. This page links them and repeats none."
  - "Everything that the page prints was printed by a run on 2026-12-31 in Chromium 159.0.8154.112 (headless) and Node.js 22.24.0 (V8 12.4). Both engines are V8, so Firefox and Safari were not run."
  - "Long number: 0472510663041752302614 is 5668091503552595340 in base 10. That is 63 digits in base 2. BigInt of the stored number is 5668091503552594944, and the next number is 1,024 further. 16 digits are the fewest that lead back to it."
  - "Rounding of the sum: the exact sum of the stored 0.1 and 0.2 is in the middle between the stored 0.3 and the next number. The last binary digit decides, and the sum goes up."
  - "Strict mode: V8 12.4 in Node.js 22 accepts 0264 in a class field, Chromium 159 does not. So the page speaks of modules only, and not of classes."
  - "Money: Math.round(price * 100) was compared with the right number of cents for each price from 0.00 to 100,000.00, without a miss. Math.trunc missed 573 of the 10,001 prices from 0.00 to 100.00. If 15 and 85 percent are both rounded, 5,000 of the 100,001 whole cents from 0 to 100,000 come out one cent too high."
  - "Tolerance: the gap after 6.9 is 8.88e-16, four times Number.EPSILON. Two different numbers from 2 on are at least 4.44e-16 apart. The check says something else than === for Infinity, because Infinity minus Infinity is NaN."
  - "Intl.NumberFormat gave 0.35 for 0.345 and 2.14 for 2.135. In 100,000 values with three decimals and a 5 at the end, from 0.005 to 999.995, it always rounded the digits that are printed. toFixed rounds the stored number. The page says this for these two engines only: the standard could not be opened."
  - "Tools: TypeScript 5.9.3 refuses 0264 with TS1121 and 0296 with TS1489. TypeScript 5.9.3 also refuses a reviver with three parameters (TS2345), with the libraries es2022 and esnext. big.js 5.2.2 gives 6.9 for 4.6 plus 2.3. Python 3 prints 0.30000000000000004 as well."
  - "JSON: the third argument of the reviver was run in Chromium 159 and Node.js 22. For a value that is text already, context.source has the quotes too, and for null it is the text null. So the code asks for the type first."
  - "developer.mozilla.org, tc39.es, caniuse.com and others cannot be opened from the work machine. From search excerpts only: context.source since Chrome 114, Firefox 135 and Safari 18.4 (release notes of Apple); the Kuwaiti dinar has 1,000 parts and the yen has none (lists of ISO 4217); Number.EPSILON is no tolerance for large numbers (MDN)."
  - "From general knowledge: the layout with 1, 11 and 52 bits, and that many databases use whole numbers of 64 bits as ids."
search_intent: "A frontend candidate wants to explain why 0.1 + 0.2 is not 0.3, where whole numbers stop being exact, what a number with a zero in front means, and how to calculate with money."
reader_promise: "You can explain in half a minute why 0.1 + 0.2 is not 0.3, say what an unusual number prints and why, and choose between cents, a tolerance, BigInt and text."
unique_angle: "One idea carries the page: the gap between two numbers that can be stored. It explains the sum of 0.1 and 0.2, a long id that changes, and why Number.EPSILON fails. All output comes from runs in Chromium 159 and Node.js 22."
what_this_adds_beyond_basics: "What a short answer leaves out: an error that comes and goes with the order of the sales, three ways to round that do not agree, a tolerance that is too large for tiny numbers and says the same as === from 2 on, a long number in base 8 explained in three steps, and ids that change in JSON.parse."
competitor_query: "why is 0.1 + 0.2 not 0.3 javascript interview question"
competitor_review_file: "content-reviews/trivia/javascript/js-number-literals-and-precision.json"
competitor_takeaways:
  - "MDN splits the subject over several pages: the Number reference, EPSILON, toFixed, the guide to numbers and an error page on the leading zero. It says that EPSILON fits only near 1."
  - "The answers of GreatFrontEnd on data types name the sum of 0.1 and 0.2, a check with EPSILON, the safe limit and BigInt."
  - "The GeeksforGeeks page on numbers has the layout of the 64 bits, all four ways to write a number and a sum that goes wrong."
competitor_gaps:
  - "GeeksforGeeks repairs its sum by multiplying and dividing by 10 and does not mention cents, a tolerance or strict mode."
  - "The excerpts of GreatFrontEnd take Number.EPSILON as the tolerance and do not say where this stops working."
  - "In the excerpts of MDN, no single example goes from a wrong total to a repaired one, and the ways to round are not compared."
sources:
  - "https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-ecmascript-language-types-number-type"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/EPSILON"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Deprecated_octal_literal"
  - "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse"
  - "https://developer.apple.com/documentation/safari-release-notes/safari-18_4-release-notes"
last_fact_checked_at: "2026-12-31"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question comes in words ("Why is 0.1 + 0.2 not 0.3?") or as code: what does this line print? The usual next steps are the largest safe whole number, money, and rounding to two decimals.

# Short Answer

JavaScript stores a number in 64 bits, in base 2. This is called a **floating-point number**. In base 2, 0.1 has no exact form, just as 1/3 has none in base 10. The same is true for 0.2 and 0.3. So JavaScript takes the nearest number that it can store. It rounds the sum in the same way. So a small error shows: `0.1 + 0.2` prints `0.30000000000000004`.

JavaScript keeps 53 digits in base 2 (binary digits). So whole numbers are safe only up to 2^53 − 1, that is 9,007,199,254,740,991. Above 2^53, some whole numbers are missing.

- **Money:** count in cents, as whole numbers.
- **Measured values:** compare with a tolerance, not with `===`.
- **Long ids:** keep them as text.

# Deeper Explanation

## Why 0.1 + 0.2 in JavaScript is not 0.3

In base 10, the places after the point stand for 1/10, 1/100 and so on. In base 2, they stand for 1/2, 1/4, 1/8 and so on. One half needs one place. One tenth never comes out exactly. Here is base 10 on the left and base 2 on the right:

```text
0.5   = 0.1
0.25  = 0.01
0.1   = 0.0001100110011001...
```

In the last line, `0011` repeats without end. JavaScript keeps 53 digits, counted from the first 1, and rounds the rest away. The method `toFixed(20)` shows 20 places of what is stored:

*What JavaScript stores, rounded to 20 decimals.*

| You write | `console.log` prints | `toFixed(20)` gives |
|---|---|---|
| `0.1` | `0.1` | `0.10000000000000000555` |
| `0.2` | `0.2` | `0.20000000000000001110` |
| `0.1 + 0.2` | `0.30000000000000004` | `0.30000000000000004441` |
| `0.3` | `0.3` | `0.29999999999999998890` |

- **The sum and 0.3 are two different numbers.** 0.1 and 0.2 are stored a little too high, and 0.3 a little too low. Then the sum is rounded up as well.
- **The console hides the error where it can.** `console.log` prints the shortest decimal number that leads back to the same stored number. For the first row, `0.1` is enough. The sum needs 17 digits, because `0.3` already leads back to another stored number.
- **Not every sum shows an error.** `0.5 + 0.25 === 0.75` is true, because all three fit in base 2. `0.1 + 0.3 === 0.4` is true only by chance: the rounded sum is the number stored for 0.4.

The standard behind this is called **IEEE 754**, and the format is a **double**. Python uses it too and prints the same digits, so this is not a bug of JavaScript.

## Whole numbers above 2^53

The 53 digits cover both sides of the point. A large number needs more of them before the point, so fewer are left after it. That is why the numbers that can be stored lie close together near 0, and the gaps grow further out. In the table, `e-17` means 16 zeros after the point:

*The gap between two neighbors that can be stored.*

| Near this number | Gap |
|---|---|
| 0.1 | About `1.4e-17` |
| 1 | About `2.2e-16`, also called `Number.EPSILON` |
| 1,000 | About `1.1e-13` |
| From 2^52 to 2^53 | 1 |
| From 2^53 to 2^54 | 2 |
| 58,210,467,739,120,483, an id with 17 digits | 8 |

Up to 2^53, no whole number is missing. From there to 2^54, every second one is:

```text
9007199254740990
9007199254740991  the safe limit
9007199254740992  2^53
9007199254740993  becomes ...992
9007199254740994
9007199254740995  becomes ...996
9007199254740996
```

Each number that is missing here is exactly in the middle between its neighbors. JavaScript then takes the neighbor whose last binary digit is 0.

The safe limit has a name, `Number.MAX_SAFE_INTEGER`. Why does "safe" end at 2^53 − 1, although 2^53 can be stored? If you find 2^53 in a variable, you do not know whether 2^53 or 2^53 + 1 was meant. `2 ** 53 === 2 ** 53 + 1` is true. `Number.isSafeInteger(value)` checks this.

## Quiz: what does each line print?

A number that you write in the code is called a **number literal**. This code runs as a normal script, without strict mode, like the console of Chrome. Answer before you look at the table:

```javascript
console.log(4.6 + 2.3);
console.log(58210467739120483);
console.log(45 * 10 ** 20);
console.log(0264);
console.log(0296);
console.log(0xB4, 0o264, 0b10110100);
console.log(Number('0264'));
```

*The answers, from Chromium 159 and Node.js 22.*

| Code | Prints | Why |
|---|---|---|
| `4.6 + 2.3` | `6.8999999999999995` | The same reason as for `0.1 + 0.2` |
| `58210467739120483` | `58210467739120480` | The gap is 8 here, and this is the nearest number that exists |
| `45 * 10 ** 20` | `4.5e+21` | From 10^21 on, and below 10^-6, a number is printed with `e`. This one means 4.5 × 10^21 |
| `0264` | `180` | A zero in front and only digits from 0 to 7: this is read in base 8. 2 × 64 + 6 × 8 + 4 = 180 |
| `0296` | `296` | 9 is no digit of base 8, so this is read in base 10 |
| `0xB4`, `0o264`, `0b10110100` | `180 180 180` | `0x` stands for base 16 (hexadecimal), `0o` for base 8 (octal), `0b` for base 2 (binary) |
| `Number('0264')` | `264` | In text, only `0x`, `0o` and `0b` count. Other zeros in front are ignored |

- **In [strict mode](/javascript/trivia/js-use-strict-describe),** `0264` and `0296` are both a `SyntaxError`, and no line of the script runs. Modules are always strict. TypeScript refuses both too.
- **An underscore between digits:** `1_250_000` is the same number as `1250000`, but `Number('1_250_000')` is `NaN`.
- **Empty text:** `Number('')` is 0, so an empty field of a form looks like a real zero. [Type coercion](/javascript/trivia/js-type-coercion) has more cases.

## A long number with a zero in front

Two of these rules can meet in one line:

```javascript
console.log(0472510663041752302614);
// 5668091503552595000
```

Go through it in three steps:

1. **Which base?** The number starts with 0 and has no 8 and no 9. So a normal script reads it in base 8. In strict mode you can stop here: `SyntaxError`.
2. **Is it too large?** Each digit in base 8 is three digits in base 2. So the 21 digits after the zero make 63, and only 53 are kept. JavaScript stores the nearest number that exists, and the end changes.
3. **How is it printed?** In base 10, with as few digits as possible. Here 16 digits are enough to find the stored number again, and zeros fill the rest.

# Example

## Example: the cash box of a mini golf course

A mini golf course takes 4.60 euros from an adult and 2.30 euros from a child. In the evening, a page compares the sales with the money in the cash box:

```javascript
const sales = [4.6, 2.3, 2.3, 4.6];
const counted = 13.8; // the money in the box

const total = sales.reduce((sum, price) => sum + price, 0);
console.log(total); // 13.799999999999999
console.log(total === counted); // false
console.log(counted - total); // 1.7763568394002505e-15
```

The page says that the cash box is wrong, but not one cent is missing.

This bug comes and goes. With the same sales in the order 2.3, 4.6, 4.6, 2.3, the total is 13.8. JavaScript rounds after each step, and another order has other steps.

**The repair: count in cents.** Whole numbers of this size are exact.

```javascript
const sales = [460, 230, 230, 460]; // in cents
const counted = 1380;

const total = sales.reduce((sum, price) => sum + price, 0);
console.log(total === counted); // true

const euros = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });
console.log(euros.format(total / 100)); // €13.80
```

- **Go back to euros only for the output.** No calculation follows, so the small error of `total / 100` cannot grow.
- **If a price arrives as 4.6,** use `Math.round(price * 100)`. This is safe for prices with at most two decimals. `Math.trunc` is not: `4.6 * 100` is 459.99999999999994, and it would make 459 of it.
- **Not every currency has 100 parts.** The Japanese yen has no cents, and the Kuwaiti dinar has 1,000 parts. Count in the smallest unit, without a fixed 100.

## Round to two decimals

On Mondays, children pay 15 percent less. 15 percent of 2.30 euros is 0.345 euros. If half a cent is rounded up, this is 0.35:

```javascript
const discount = 2.3 * 0.15;
console.log(discount); // 0.345
console.log(discount.toFixed(2)); // 0.34
```

`toFixed` rounds the stored number, 0.34499999999999997, and not the 0.345 that the console prints. Other ways to round do not always agree:

*Three ways to round to two decimals, in Chromium 159 and Node.js 22.*

| Value | `toFixed(2)` | `Math.round(value * 100) / 100` | `Intl.NumberFormat`, 2 decimals |
|---|---|---|---|
| `0.345` | `0.34` | `0.35` | `0.35` |
| `2.135` | `2.13` | `2.13` | `2.14` |
| `2.145` | `2.15` | `2.15` | `2.15` |

`value * 100` is 34.5 in the first row, but 213.49999999999997 in the second. In these engines, `Intl.NumberFormat` rounds the short number that the console prints.

A well-known trick is `Math.round((value + Number.EPSILON) * 100) / 100`. It repairs some values, but 2.135 still becomes 2.13.

For money, calculate in cents, with whole percents, and divide last: `Math.round(230 * 15 / 100)` is 35. Then subtract: 230 − 35 is 195. Do not round the new price as well: 195.5 becomes 196, and 35 + 196 is 231.

- **toFixed and Intl.NumberFormat return text.** `discount.toFixed(2) + 1` is `'0.341'`. Use them for output, not for the next calculation.
- **Negative halves go up too.** `Math.round(34.5)` is 35, but `Math.round(-34.5)` is −34. When you give money back, round first and then add the minus: `-Math.round(34.5)`.

## Compare with a tolerance

Measured values are rarely exactly equal, also in whole millimeters. A lane of the course has two parts, 4.6 and 2.3 meters long. The plan says 6.9 meters:

```javascript
function isClose(a, b, tolerance) {
  return Math.abs(a - b) <= tolerance;
}

console.log(4.6 + 2.3 === 6.9); // false
console.log(isClose(4.6 + 2.3, 6.9, 0.001)); // true, one millimeter
console.log(isClose(4.6 + 2.3, 6.9, Number.EPSILON)); // false
```

Many answers on the web use `Number.EPSILON` as the tolerance. It works for `0.1 + 0.2`, but it is only the gap after 1. For tiny numbers it is too large: `1e-17` and `5e-17` count as equal. For large numbers it is too small: the gap after 6.9 is four times as large. If both numbers are 2 or larger, the check says the same as `===`.

Take the tolerance from your problem: a millimeter, or a tenth of a degree. If you do not know how large the numbers are, let it grow with them: `Math.max(Math.abs(a), Math.abs(b)) * 1e-9` allows one part in a billion. Next to 0 this is too strict, so set a smallest tolerance too.

## Long ids from a server

Many databases use whole numbers of 64 bits as ids. JSON can hold all their digits. But `JSON.parse` turns them into a JavaScript number, without a warning:

```javascript
const text = '{"ticket":58210467739120483}';
console.log(JSON.parse(text).ticket); // 58210467739120480
```

The id of another ticket, 58210467739120479, becomes the same number. So a click can open the wrong ticket. `response.json()` and `Number(text)` round in the same way. `BigInt(answer.ticket)` comes too late, because the digits are gone. A type in TypeScript does not help: it is removed before the code runs.

**The best repair is on the server.** It sends the id as text: `{"ticket":"58210467739120483"}`. You do not calculate with an id, so text is fine.

**If the server cannot change,** read the original digits while you parse. Get the answer with `response.text()` first:

```javascript
const answer = JSON.parse(text, (key, value, context) =>
  key === 'ticket' && typeof value === 'number' ? context.source : value,
);
console.log(answer.ticket); // 58210467739120483, as text
```

This function runs once for each value. The `typeof` check leaves `null` and text as they are. The third argument came with Chrome 114, Firefox 135 and Safari 18.4. In an older browser, `context` is missing and this code throws an error. TypeScript 5.9 does not know `context` yet.

**If you have to calculate with such numbers,** use [BigInt](/javascript/trivia/js-bigint-data-type), and make it from the text.

# Common Pitfall

**Writing codes as numbers.** In an old script without strict mode, somebody fills up article numbers with zeros:

```javascript
const articles = [0264, 0296];
console.log(articles); // [ 180, 296 ]
```

One number has a new value, and both have lost the zero. Article numbers, postal codes and phone numbers are text, also in a database.

- **Counting in decimal steps.** `for (let x = 0; x <= 0.6; x += 0.2)` runs for 0, 0.2 and 0.4, but not for 0.6. The third step gives 0.6000000000000001. Count whole steps, and use `step * 2 / 10`, because `3 * 0.2` has the same error.
- **Cutting off decimals with parseInt.** `parseInt(0.0000004)` is 4. `parseInt` reads text, and the text is `4e-7`. Use `Math.trunc`.

# Follow-Up

**"Only 52 of the 64 bits hold digits. Why 53 digits?"** In base 2, the first digit is 1 for almost every number, so it is not stored. The other 12 bits hold the sign and the place of the point.

**"Is every number in JavaScript stored like this?"** Yes, every value of the type `number`, also `5`. `BigInt` is a type of its own, for whole numbers of any length. There is no decimal type, but libraries such as big.js fill this gap.

**"And `NaN` and `-0`?"** [Both have the type `number`](/javascript/trivia/js-check-data-type-with-typeof). `NaN === NaN` is false, and `-0 === 0` is true. [The page on ===](/javascript/trivia/js-equality-vs-strict-equality) explains both.

# Takeaway

JavaScript stores the nearest number that fits into 53 binary digits. If a result looks strange, ask what was really stored. Then choose between cents, a tolerance, BigInt and text.

# Incident Card

**The Suitcase of Somebody Else.** The luggage room of a train station has a page with all suitcases. The server sends them as JSON, and each one has a number as its id, such as 71940382615507763. One evening, a click on a red suitcase opens the data of a blue one. In the database, the two ids are different. What do you change?

- Write BigInt(suitcase.id) right after response.json(). A BigInt can hold a whole number of any length.
- Let the server send the id as text, in quotes. The page only compares ids and never calculates with them. (correct)
- Declare the id as bigint in the TypeScript interface. Then the compiler reports each place that uses it as a normal number.

Not quite. When response.json() is done, the id is a number already, and its last digits can have changed. BigInt then gets the changed number. A type in TypeScript does not change the data while the page runs. An id that comes as text is not rounded at all. Reread Long ids from a server.

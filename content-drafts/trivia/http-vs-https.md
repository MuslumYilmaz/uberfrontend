---
title: "What is the difference between HTTP and HTTPS?"
slug: "http-vs-https"
family: "trivia"
tech: "javascript"
audience: "Frontend candidates who get the question about HTTP and HTTPS in a first round, and developers whose page works on localhost and nowhere else"
intent: "Say in half a minute what HTTPS adds to HTTP, explain the handshake and the certificate in plain words, and know what HTTPS does not protect and what it changes in the browser."
target_words: 2000
primary_keyword: "difference between http and https"
status: "converted"
notes_for_conversion:
  - "Written on 2026-12-27 for cdn/questions/javascript/trivia.json as a free trivia page. tech is javascript because the reader meets the topic in the browser and in fetch, not in one framework."
  - "The demo was run in an empty folder on Node 22.24.0 and 24.24.0, with the openssl command and the two code blocks as they are shipped. The output block is what Node 22.24.0 printed, in a run with other port numbers, which the output does not show. 25 more runs on each version gave the same text, apart from the first bytes over HTTPS. The certificate and the first bytes are new in every run. NODE_OPTIONS and NODE_EXTRA_CA_CERTS were empty."
  - "If the output block is ever replaced: the fifth of the first bytes over HTTPS is a less-than sign, and the lints remove all text from there to the next greater-than sign. Take a run in which one follows inside the block, or lint:shipped-draft-parity reports quotes as missing."
  - "Changed bytes: each of the 762 bytes that carry the encrypted answer was flipped once (https.get), and each of the 172 bytes of a resumed connection as well (fetch). The client got an error or the right code, never a wrong one. A second program that ended TLS itself with a certificate of its own was refused, and with rejectUnauthorized: false it read the cookie and changed the code."
  - "A server certificate that is signed by a second certificate was accepted when the server sent both and refused when it sent only its own. TLS 1.2 and 1.3 were compared through a program in the middle: in 1.2 the names in the certificate are readable, in 1.3 only the name in the first message. 1.2 needed two round trips before the request, 1.3 one."
  - "Tried in Chrome for Testing 159.0.8154 against local servers with a test authority: the three certificate errors (a name only in CN counts as a wrong name), fetch with a bad certificate and with a server that is down, both groups of mixed content (also with upgrade-insecure-requests), the features of an HTTP page, of localhost, 127.0.0.1 and app.localhost, of a name that leads to 127.0.0.1 (not secure) and of an HTTPS frame inside an HTTP page, Secure cookies, the 301, HSTS (ignored over HTTP, then http changed to https before anything was sent, on other ports too, no way past a bad certificate, ended by max-age=0, but not for a .dev name, which is on the preload list), localStorage and cookies across the two addresses, the HTTP version of each page, the number of connections for a page with 20 images (2 with HTTP/2, 6 with HTTP/1.1), and the words \"Not secure\" in the address bar. Firefox and Safari were not run, so the two tables name Chrome 159."
  - "Local addresses over HTTP on an HTTPS page (fetch, images and scripts, with the permission also styles, frames and WebSockets): if Chrome counts the page as public, it shows the question, seen in a real window, and sends nothing before a yes. If it counts the page as local or as the own machine, it loads the files without a question. This holds for localhost, 127.0.0.1, 192.168.0.7 and names that end in .local. A name that only leads to a local address stays blocked. The switch --ip-address-space-overrides told Chrome where the page comes from."
  - "The phone: https://192.168.0.7:5173 with a trusted certificate for localhost gave ERR_CERT_COMMON_NAME_INVALID. With IP:192.168.0.7 in the certificate, the page opened, and the camera (the test camera of Chrome) and a service worker worked. The certificate that ng serve --ssl makes comes from @vitejs/plugin-basic-ssl 2.1.4 (used by @angular/build 21.2.24). That function was run, and its certificate names localhost, 127.0.0.1, ::1 and fe80::1 only. ng serve itself was not started. Vite 7.3.6 was run with server.https and both certificates. No real phone was used."
  - "Cookies and redirects: an HTTP answer planted session=attacker, and the HTTPS site received it. It could not replace a Secure cookie that was already there, and __Host-session could not be set over HTTP. A server that sends everybody to https and stands behind a program that ends TLS gave ERR_TOO_MANY_REDIRECTS. A server without its second certificate was refused by Node and opened by Chrome, which fetched the missing certificate from the address in the first one."
  - "Old http links: a click on an http link to a .com name in Chrome 159, started without the switches of Playwright (they turn HttpsUpgrades off). Chrome asked for https first. When port 443 refused or did not answer for about 3 seconds, it went back to HTTP and sent the cookie without Secure. After HSTS, nothing was sent. Names that end in .example are not upgraded, so a test with locker.example shows the old behavior."
  - "The question before HTTP sites could not be seen: a policy on the test machine (HttpsOnlyMode: disallowed) switches it off. An earlier version of these notes blamed the fresh profile, which was wrong. That Chrome asks since version 154 stands in its release notes (stable on 2026-09-22) and in a post on blog.google of 2026-10-21, which adds that it covers public sites and does not ask again for sites the user visits often. Hence \"usually\"."
  - "Of the sources below, only the Node.js documentation could be opened and read. The other sites refused the connection from the work machine, so their texts were seen as excerpts in search results only. These statements rest on such excerpts and on nothing that was run: Firefox (since 136) and Safari (since 18.2) try https first and fall back, the question in Chrome 154, that encrypted DNS leaves the name to the DNS server and that ECH takes its key from the DNS (RFC 9848), forward secrecy as the result of the removed key exchange (RFC 8446), HTTP/3 without the extra round trip (RFC 9000: one handshake for transport and keys) and with packets thrown away if they were changed (RFC 9001), the preload list and its slow removal, MSYS_NO_PATHCONV for Git Bash (release notes of Git for Windows and one more page; there is no Windows here to try it), port forwarding to an Android phone, the ban on SSL 3.0, and that public certificates expire within months (at most 200 days since March 2026, 100 days from March 2027)."
  - "Internal links point to free pages only: js-what-happens-when-you-type-a-url, http-caching-basics, js-xss-dom-sinks, js-service-workers-modern-web-apis, http-status-codes, js-cookie-options, http-path-vs-query-parameters and js-http2-vs-http1-keep-alive."
search_intent: "A frontend candidate wants a short, correct answer on HTTP and HTTPS, and wants to know how TLS and certificates work, what stays visible and what HTTPS changes in the browser."
reader_promise: "You can say in half a minute what HTTPS adds, name what it does not protect, and explain why a file is blocked or a browser feature is missing on a page without it."
unique_angle: "One small locker site runs over HTTP and over HTTPS behind a proxy that copies every byte and tries to change the response, so you see what a man in the middle gets. What the page says on mixed content, secure contexts, cookies and HSTS was tried in Chrome."
what_this_adds_beyond_basics: "What a definition leaves out: a changed response that fetch accepts over HTTP, a trusted certificate that is refused under another name, a list of what stays visible, images that load over HTTPS while scripts are blocked, a camera API that exists on localhost and not on a phone, and a first visit that no redirect protects."
competitor_query: "difference between http and https"
competitor_review_file: "content-reviews/trivia/javascript/http-vs-https.json"
competitor_takeaways:
  - "MDN describes TLS as three services: encryption, integrity and authentication. It has pages of its own on mixed content, secure contexts, HSTS and cookies."
  - "AWS puts the two protocols next to each other in a table with ports, versions and security, and adds the way to a certificate, search ranking and speed."
  - "The interview article on pasqualepillitteri.it goes past \"it is encrypted\": three properties, the handshake, the checks on a certificate, what stays visible, and a list of further questions."
competitor_gaps:
  - "MDN spreads the topic over many pages. In what could be read of them, no example shows the same request over HTTP and over HTTPS from the place of someone in between."
  - "In what could be read of the AWS page, there is nothing on mixed content, secure contexts, HSTS, cookies or the things HTTPS does not do."
  - "The interview article is not written for frontend work. In what could be read of it, mixed content, secure contexts, localhost and Secure cookies are missing."
sources:
  - "https://www.rfc-editor.org/rfc/rfc9110.html"
  - "https://www.rfc-editor.org/rfc/rfc8446.html"
  - "https://www.rfc-editor.org/rfc/rfc9846.html"
  - "https://www.rfc-editor.org/rfc/rfc9848.html"
  - "https://www.rfc-editor.org/rfc/rfc9849.html"
  - "https://www.rfc-editor.org/rfc/rfc6797.html"
  - "https://www.rfc-editor.org/rfc/rfc7568.html"
  - "https://www.rfc-editor.org/rfc/rfc9000.html"
  - "https://www.rfc-editor.org/rfc/rfc9001.html"
  - "https://www.rfc-editor.org/rfc/rfc9113.html"
  - "https://www.rfc-editor.org/rfc/rfc9114.html"
  - "https://www.w3.org/TR/mixed-content/"
  - "https://www.w3.org/TR/secure-contexts/"
  - "https://www.w3.org/TR/upgrade-insecure-requests/"
  - "https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Transport_Layer_Security"
  - "https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Mixed_content"
  - "https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security"
  - "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies"
  - "https://developer.chrome.com/release-notes/154"
  - "https://blog.google/security/chrome-now-warns-before-insecure-http-connections/"
  - "https://developer.chrome.com/blog/local-network-access"
  - "https://developer.chrome.com/docs/devtools/remote-debugging/local-server"
  - "https://support.mozilla.org/en-US/kb/https-first"
  - "https://developer.apple.com/documentation/safari-release-notes/safari-18_2-release-notes"
  - "https://hstspreload.org/"
  - "https://nodejs.org/api/tls.html"
  - "https://docs.cloudbees.com/docs/cloudbees-cd-kb/latest/cloudbees-cd-kb/kbec-00420-stopping-path-conversion-for-git-bash"
  - "https://cabforum.org/2025/04/11/ballot-sc081v3-introduce-schedule-of-reducing-validity-and-data-reuse-periods/"
last_fact_checked_at: "2026-12-27"
reviewed_by: "FrontendAtlas editorial"
confidence: "high"
---

# Question

The question comes as "What is the difference between HTTP and HTTPS?", or wider, as "How does a website reach the user over HTTP, and what changes with HTTPS?" The follow-ups ask what a certificate proves, what someone in the same Wi-Fi still sees, and which parts of the browser need HTTPS.

# Short Answer

**HTTP** is the protocol between browser and server: the browser sends a request, the server sends a response. **HTTPS** is the same HTTP inside a connection that **TLS** encrypts.

TLS adds three things. Nobody in between can read the data (**encryption**). Nobody can change it unnoticed (**integrity**). And the browser checks a certificate, so it knows that it talks to the real server of this domain (**authentication**).

HTTPS does not make a site honest, and it does not stop XSS. The networks in between still see the IP address of the server, and usually the domain name.

# Deeper Explanation

## How a page reaches the user

A parcel locker service has a website at `locker.example`. When someone opens it, this happens:

1. The browser asks the DNS, the system that turns names into addresses, for the IP address.
2. It opens a TCP connection to this address, on port 80 for HTTP and on port 443 for HTTPS. TCP delivers all bytes in the right order.
3. Only with HTTPS: the two sides agree on keys, and the browser checks the certificate. This is the TLS handshake.
4. The browser sends a request, and the server answers with the HTML.
5. The HTML names more files, such as styles, scripts and images. The scripts then ask for data. Each of these is one more request, usually over a connection that is already open.

Here is one of them, as HTTP/1.1 writes it. A script asks for parcel 83:

```http
GET /parcels/83 HTTP/1.1
Host: locker.example
Cookie: visitor=ida

HTTP/1.1 200 OK
Content-Type: application/json

{"parcel":83,"doorCode":"4718"}
```

The first line of the request holds the method and the path, the first line of the response holds the status code. Then come headers, an empty line and the content. HTTP is **stateless**: each request stands alone, so the browser sends the cookie every time.

Over HTTP, the café's Wi-Fi, the internet provider and every network after that can read exactly this text, or send something else instead. Over HTTPS, the messages are the same, but the networks see only encrypted bytes.

The steps in detail: [what happens when you type a URL](/javascript/trivia/js-what-happens-when-you-type-a-url).

## The difference between HTTP and HTTPS, side by side

HTTP is short for Hypertext Transfer Protocol. The S in HTTPS stands for secure, and this is what changes:

*The same site, once over HTTP and once over HTTPS.*

| Question | HTTP | HTTPS |
|---|---|---|
| Who can read the messages? | Everyone in between | Only the two ends of the connection |
| What if someone changes them? | Nobody notices | The receiver notices it and rejects them |
| How do you know who answers? | You do not | The server shows a certificate for its name, and the browser checks it |
| Which port is the default? | 80 | 443 |
| Which versions does a browser use? | HTTP/1.1 | HTTP/1.1, HTTP/2 and HTTP/3 |
| What does the user see? | In Chrome: usually a question first, then "Not secure" in the address bar | Nothing special, or a warning page if the certificate is bad |

Methods, status codes, almost all headers and the [browser cache](/javascript/trivia/http-caching-basics) work the same in both. But an **origin** is scheme, host and port together, so `http://locker.example` and `https://locker.example` are two origins.

## How HTTPS works: the TLS handshake in five steps

TLS is short for Transport Layer Security. It sits between TCP and HTTP. The current version is 1.3. Before the first request, the two sides do this:

1. **The browser says hello.** It sends the name of the site and the encryption methods it knows. It also makes up a secret number and sends a public value that it calculates from this number.
2. **The server answers** with a public value of its own. Each side now combines its own secret number with the public value of the other. Both get the same result, and they make the keys from it. Someone who saw only the two public values cannot calculate it. The classic method for this is called Diffie-Hellman.
3. **The server shows who it is.** From here on, everything is encrypted. The server sends its certificate, which contains a public key. It also signs the messages so far with the private key that belongs to this public key.
4. **The browser checks** the certificate and the signature. If something is wrong, it stops here and shows a warning.
5. **Both sides confirm** that they saw the same messages, so nobody changed the hello on the way. Then the browser sends its request.

Only the owner of the private key can make such a signature, and everyone can check it with the public key (asymmetric cryptography). The data is encrypted with the shared keys (symmetric encryption), because that is much faster.

The handshake takes one round trip: the time for a message to the server and one back. TLS 1.2 usually needs two, and it sends the certificate unencrypted.

Many explanations say that the browser encrypts a key with the public key of the server. TLS 1.2 could work that way. TLS 1.3 cannot: there, the public key in the certificate is only for checking the signature. The reason is **forward secrecy**: someone who records the traffic today and steals the private key of the server next year still cannot read it.

## What a certificate says, and who checks it

A certificate is a small signed file. It holds the domain names it is valid for, a public key, the first and the last day, and the signature of a **certificate authority**. Before the authority signs, it checks that whoever asks controls the domain. Browsers and operating systems bring a list of the authorities they trust (the root certificates).

During the handshake, the browser checks four things above all (error codes from Chrome):

- **Is it for this name?** The host in the URL must match a name or an IP address under `subjectAltName`. Otherwise: `ERR_CERT_COMMON_NAME_INVALID`.
- **Is it valid today?** Otherwise: `ERR_CERT_DATE_INVALID`.
- **Does the signature lead to a root certificate on the list?** Often an authority signs with a second certificate, which is itself signed by the root certificate. The browser follows this chain. If the chain does not end on the list, as with a certificate that you made yourself (self-signed): `ERR_CERT_AUTHORITY_INVALID`.
- **Does the server have the private key?** Anyone can copy a certificate. Only the owner of the private key can sign the handshake.

# Example

## Example: someone in the middle

In this demo, the locker site runs on your own machine, once over HTTP and once over HTTPS. In front of each stands a small proxy, a program that passes the bytes on in both directions. It plays the **man in the middle**, such as the owner of the café's Wi-Fi. It copies every byte, and it changes the door code if it can find it.

First make a key and a certificate for the name `localhost`:

```bash
# In Git Bash on Windows, put MSYS_NO_PATHCONV=1 in front of openssl.
openssl req -x509 -newkey rsa:2048 -nodes -days 30 \
  -keyout key.pem -out cert.pem \
  -subj "/CN=Parcel test" -addext "subjectAltName=DNS:localhost"
```

This is the site and the proxy:

```javascript
// locker.mjs, for Node 22.19 or later, or 24.5 or later
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import tls from 'node:tls';
import { readFileSync } from 'node:fs';

const key = readFileSync('key.pem', 'utf8');
const cert = readFileSync('cert.pem', 'utf8');

// The same site twice, once over HTTP and once over HTTPS.
function site(request, response) {
  response.setHeader('Connection', 'close');
  response.end('{"parcel":83,"doorCode":"4718"}');
}
http.createServer(site).listen(8080);
https.createServer({ key, cert }, site).listen(8443);

// The proxy in the middle. Every byte passes through here.
let copy;
function passOn(from, to) {
  from.on('data', (bytes) => {
    copy += bytes.toString('latin1');
    const place = bytes.indexOf('4718');
    if (place >= 0) bytes.write('0000', place);
    to.write(bytes);
  });
  from.on('close', () => to.end());
  from.on('error', () => {}); // fetch may break off, that is expected
}
function proxy(port, sitePort) {
  net.createServer((client) => {
    copy = '';
    const server = net.connect(sitePort, 'localhost');
    passOn(client, server);
    passOn(server, client);
  }).listen(port);
}
proxy(9080, 8080);
proxy(9443, 8443);
```

Below it, in the same file, `fetch` asks for the parcel four times, always through the proxy:

```javascript
const words = ['localhost', '/parcels/83', 'visitor=ida', '4718'];

async function visit(title, address) {
  let result;
  try {
    // In a browser you cannot set this header. The browser adds it.
    const headers = { Cookie: 'visitor=ida' };
    const response = await fetch(`${address}/parcels/83`, { headers });
    result = await response.text();
  } catch (error) {
    result = `${error.message}, ${error.cause.code}`;
  }
  const start = copy.slice(0, 36).replace(/[^ -~]/g, '.');
  const found = words.filter((word) => copy.includes(word));
  console.log(title);
  console.log('  first bytes:', start);
  console.log('  found:      ', found.join(', ') || 'nothing');
  console.log('  fetch gets: ', result);
}

await visit('1. HTTP', 'http://localhost:9080');
await visit('2. HTTPS, unknown certificate', 'https://localhost:9443');

// From here on, this program trusts the certificate.
tls.setDefaultCACertificates([...tls.getCACertificates(), cert]);
await visit('3. HTTPS, trusted certificate', 'https://localhost:9443');
await visit('4. HTTPS, the wrong name', 'https://127.0.0.1:9443');
process.exit();
```

`node locker.mjs` prints this. The dots stand for bytes that are not readable characters. Over HTTPS, most of the first bytes are different in every run:

```text
1. HTTP
  first bytes: GET /parcels/83 HTTP/1.1..host: loca
  found:       localhost, /parcels/83, visitor=ida, 4718
  fetch gets:  {"parcel":83,"doorCode":"0000"}
2. HTTPS, unknown certificate
  first bytes: ....<...8........S\..w../i..(....;..
  found:       localhost
  fetch gets:  fetch failed, DEPTH_ZERO_SELF_SIGNED_CERT
3. HTTPS, trusted certificate
  first bytes: ....<...8....R.p~......H!......1..6.
  found:       localhost
  fetch gets:  {"parcel":83,"doorCode":"4718"}
4. HTTPS, the wrong name
  first bytes: ....*...&...Sv..*..>.3.)...n$....h).
  found:       nothing
  fetch gets:  fetch failed, ERR_TLS_CERT_ALTNAME_INVALID
```

1. **HTTP.** The proxy finds all four words, the cookie and the door code among them. A wrong code arrives, and `fetch` reports no error.
2. **Unknown certificate.** `fetch` stops during the handshake, and the request is never sent. The proxy could also answer with a certificate that it made itself. To `fetch`, that looks the same, so it has to stop here. In Node, `error.cause` holds the reason. In Chrome, your code learns only `TypeError: Failed to fetch`, as for a server that is down, and the reason is in the console.
3. **Trusted certificate.** The right code arrives. Of the four words, the proxy finds only the name `localhost`. The client sends it unencrypted in its first message.
4. **The wrong name.** It is the same server with the same trusted certificate, and still `fetch` refuses it. The certificate is for `localhost`, not for `127.0.0.1`. The proxy finds nothing: for an IP address, the client sends no name.

If the proxy changes encrypted bytes, the check at the other end fails, and `fetch` ends with an error. It never hands over a wrong code.

## What someone in between still sees

The café's Wi-Fi and the internet provider can see this:

*What the networks between browser and server can see.*

| What | HTTP | HTTPS |
|---|---|---|
| IP addresses, time and amount of data | Visible | Visible |
| Name of the site | Visible | Usually visible |
| Path and query | Visible | Hidden |
| Method, headers, cookies, status code | Visible | Hidden |
| Content: HTML, JSON, form fields, images | Visible | Hidden |

A company network can see everything if the company has added its own root certificate to the work computer. Then a proxy can decrypt everything, and the browser shows no warning.

The name of the site, with its subdomain, is visible in the DNS request. It is also in the first message of the handshake, because the server needs it to pick the right certificate (Server Name Indication, SNI).

Encrypted DNS hides the name only on the way to the DNS server, which often belongs to the internet provider. Encrypted Client Hello (ECH) hides the name in the handshake, if the browser and the server support it. It only helps together with encrypted DNS. The IP address stays visible and can still give the site away.

## What HTTPS does not do

HTTPS protects data on its way, not at the two ends.

- **It does not make a site honest.** Whoever controls a domain can get a certificate for it, also for a domain that looks like yours and shows a copy of your login page.
- **It does not stop XSS,** where a foreign script runs inside your page. The encrypted connection delivers this script like everything else. See [how XSS gets into the DOM](/javascript/trivia/js-xss-dom-sinks).
- **It does not protect data after it has arrived.** Often a CDN or a load balancer in front of your server already decrypts the requests. The way from there to your server, the logs and the database need their own protection.
- **It hides nothing from the person at the browser.** They can read every request in the network panel, so a key in your JavaScript is not secret.

## Mixed content

An HTTPS page that loads a file over `http://` has **mixed content**. The browser does one of two things:

*Files over HTTP on an HTTPS page, tried in Chrome 159.*

| Loaded over HTTP | What the browser does |
|---|---|
| `<img src>`, `<video>`, `<audio>`, CSS background images | It asks for `https://` instead. If the server has no HTTPS, the image is missing |
| Everything else, such as scripts, styles, fonts, `<iframe>`, `fetch`, WebSockets over `ws://`, images in `srcset` and all files from a public IP address | It blocks them. `fetch` fails with `TypeError: Failed to fetch` |

You rarely see this on your own machine. At `http://localhost:5173`, the page itself comes over HTTP, so nothing is mixed. Look for `http://` in environment variables, in texts from a CMS and in old rows of the database. If you cannot clean them all up, send the header `Content-Security-Policy: upgrade-insecure-requests`. The browser then asks for all files of the page over `https://`.

The table has one exception: Chrome can load `http://localhost:3000` and IP addresses in your own network, such as `http://192.168.0.7`, over HTTP. If the page itself comes from the internet, Chrome asks the user first, and after a no, the request fails. If it comes from your own machine or network, Chrome does not ask. So it can work for you and fail for your users.

## Features that need a secure page

A **secure context** is a page that came over HTTPS or from `localhost`, and that is not inside a frame of an HTTP page. Some browser features exist only there. `window.isSecureContext` tells you where you are.

*What a page from `http://locker.example` gets, tried in Chrome 159.*

| Feature | On a page that came over HTTP |
|---|---|
| `navigator.serviceWorker`, `navigator.clipboard`, `navigator.mediaDevices` (camera and microphone) | `undefined` |
| `crypto.subtle`, `crypto.randomUUID` | `undefined` |
| `navigator.geolocation` | It is there, but it only calls the error callback |
| `localStorage`, `crypto.getRandomValues` | They work |

`http://localhost`, `http://127.0.0.1` and names that end in `.localhost` count as secure. An address in your own network, such as `http://192.168.0.7:5173`, does not. A name from your hosts file does not count either, even if it leads to `127.0.0.1`.

To test on a phone, use the port forwarding of Chrome DevTools (Android, USB cable), so that the phone itself opens `http://localhost:5173`. Or start the dev server with HTTPS. Its certificate must name the address (`IP:192.168.0.7` under `subjectAltName`), and the phone must trust it. The one that `ng serve --ssl` makes by itself does not name it, so pass your own with `--ssl-cert` and `--ssl-key`, or in Vite with `server.https`. More on [service workers](/javascript/trivia/js-service-workers-modern-web-apis).

## Cookies, the redirect and HSTS

Old links still start with `http://`. Chrome, Firefox and Safari now try `https://` first by themselves. If that fails, they go back to HTTP (since version 154, Chrome usually asks the user before it does). Someone in the middle can make it fail on purpose. Then the request goes out unprotected, with its path and every cookie that is not `Secure`. Three things help:

- **The redirect.** The server answers page requests on port 80 with a [301](/javascript/trivia/http-status-codes) and the `https://` address. But someone in the middle can hold this answer back and reply in place of the server (SSL stripping). If a CDN or a load balancer decrypts and passes the requests on over HTTP, send the redirect from there. Otherwise your server redirects forever.
- **`Secure` on cookies.** Without this attribute, a cookie that was set over HTTPS also goes out with a request to `http://locker.example`. With it, the browser sends the cookie only over HTTPS. But over HTTP, someone can still plant a cookie with the same name and without `Secure`, and your HTTPS site receives it. Browsers prevent this if the name starts with `__Host-`. See [cookie options](/javascript/trivia/js-cookie-options).
- **HSTS** (HTTP Strict Transport Security). With the header `Strict-Transport-Security: max-age=31536000`, a response over HTTPS tells the browser to use only HTTPS for this host, on every port, for a year. From then on, the browser changes `http://` to `https://` before it sends anything, and it never goes back to HTTP. And if the certificate is bad, the warning page offers no way to go on. Over HTTP, browsers ignore the header.

HSTS does not help on the very first visit, unless the domain is on the preload list, a list of HTTPS-only domains inside the browser. The way back is slow: you send `max-age=0` over HTTPS, and each browser learns it on its next visit. For a domain on the list, that is not enough, and the removal can take months. If your HTTPS breaks, everyone who has seen the header is locked out until it works again. So start with a short `max-age`, and add `includeSubDomains` only when every subdomain has HTTPS.

# Common Pitfall

- **Switching off the certificate check,** with `rejectUnauthorized: false` or `NODE_TLS_REJECT_UNAUTHORIZED=0`. The connection is still encrypted, but you no longer know with whom. Someone in the middle can use a certificate of their own and read everything. If your company has an authority of its own, add its certificate with `NODE_EXTRA_CA_CERTS`. If a public site opens in Chrome, but the check fails in Node, its server often does not send the second certificate. Then fix the server.
- **Secrets in the URL.** Nobody in between can read them, but the browser history and the server logs keep them. See [what does not belong in a URL](/javascript/trivia/http-path-vs-query-parameters).

# Follow-Up

**"Is HTTPS slower?"** Hardly. Opening a TCP connection takes one round trip, and TLS 1.3 adds one more. Then the same connection carries many requests. HTTP/3 does both in one round trip, because it uses QUIC (over UDP) instead of TCP. In return, you get HTTP/2 and HTTP/3, which browsers use only over HTTPS. See [HTTP/2 and HTTP/1.1](/javascript/trivia/js-http2-vs-http1-keep-alive).

**"SSL or TLS?"** SSL is the old protocol. It has security holes, and TLS replaced it. People still say "SSL certificate".

**"How do you move a site from HTTP to HTTPS?"** Get a certificate, and let a program renew it, because public ones expire within months. Change the `http://` addresses in code and content, redirect port 80, mark the cookies `Secure`, and add HSTS last. The HTTPS site is a new origin, so CORS lists must name it, and what users had in `localStorage` stays behind.

# Takeaway

HTTPS protects the data on its way, and the certificate shows that you talk to the real server. For your own pages, remember: load nothing over `http://`, mark the cookies `Secure`, send HSTS, and use HTTPS on every device, because only localhost is an exception.

# Incident Card

**The Scanner Works on the Laptop Only.** A parcel locker service builds a page that reads the code on a parcel with the camera. On the laptop of the developer, at http://localhost:5173, it works. A tester opens the same dev server on a phone in the same Wi-Fi, at http://192.168.0.7:5173. The page appears, but a tap on Scan does nothing, and the console says: Cannot read properties of undefined (reading 'getUserMedia'). Both devices have the same version of the same browser. What is the right fix?

- The phone has refused the camera. Explain on the page why it is needed, and let the tester allow it in the settings of the browser.
- The browser on the phone does not know this API yet. Load a polyfill that adds getUserMedia, or ask the testers to use another browser.
- On the phone, the page has no secure address, so the browser leaves navigator.mediaDevices out. Serve the test page over HTTPS, with a certificate for this address that the phone trusts. (correct)

Not quite. If the phone had refused the camera, getUserMedia would exist and fail with NotAllowedError. Here the whole object is missing, although the same browser has it on the laptop. Only the address is different: localhost counts as secure, an address in the local network does not. Reread Features that need a secure page.

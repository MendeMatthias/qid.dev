---
title: Harvest now, decrypt later: can a recording of your data be opened one day?
seo_title: Harvest now, decrypt later: does it concern you? | qID
description: What harvest now, decrypt later means, which of your data it concerns, what is already safe, what is not, and what a recorded sign-in gives away.
summary: Harvest now, decrypt later means that somebody saves encrypted data today, keeps it, and opens it on the day a quantum computer can work out the key. It concerns you if something you send today still has to be secret in many years. Nobody can call such a recording back, so what helps is to send it differently from now on.
qid: qID is for signing in, not for storing. It does not protect data that you send or store today, because no live product uses its encryption yet. What it changes is the sign-in: in a recorded qID sign-in there is no password and nothing that signs in again, before Q-Day or after it. [What is in such a recording](#what-is-in-a-recorded-sign-in)
date: 2026-12-27
updated: 2026-12-27
checked: 2026-12-23
card_title: Harvest now, decrypt later
card_text: Can a recording of your data be opened one day?
---
## What does harvest now, decrypt later mean?

Anna writes to her doctor on clinic.example, an invented clinic. Her message is locked before it leaves the phone. On its way it passes through many networks, and in one of them somebody saves a copy.

The copy is worth nothing today. It is noise, and no ordinary computer finds the key. So they keep it. If [Q-Day](/articles/what-is-q-day/) comes, a quantum computer can work out the key, and the old message opens. Some call it store now, decrypt later. It is the same thing.

![Three boxes at the top: Anna sends a locked message, the clinic reads it, and on the way somebody keeps a copy. Below, after Q-Day: with the old key exchange the copy opens, with the new key exchange it stays shut.](record.svg "The copy is made today. Whether it opens later was also decided today.")

Nothing is broken into. Nothing is missing. Nobody gets a warning.

**Does somebody really do this?** You would not notice, and we have not found a public, documented case. The US agencies CISA, NSA and NIST wrote in 2023 that attackers could be collecting data for this already. Apple gives the reason: storage has become so cheap that keeping everything costs an attacker little. That is why the authorities treat it as a problem of today, although the machine does not exist.

## A recording you can open yourself

How can a recording hold enough to open it? Because the two sides agree on their key in front of everybody. Here is a real key exchange, small enough for paper.

The rule: start with 1 and double it. Whenever you get past 101, take 101 away. Anna and the clinic each choose a secret number and double that many times.

```What both sides do
Anna     doubles 37 times, gets 55
Clinic   doubles 58 times, gets 47
```

They send each other the results, 55 and 47. Then each starts again at 1 and multiplies by the number of the other side instead of by 2: Anna 37 times by 47, the clinic 58 times by 55. After every step they take 101 away until the number is below 101. Both arrive at the same number, 82, and nobody ever sent it. Anna adds it to her message, the number 14.

```What went over the line
55   47   96
```

The one who recorded this has three numbers, and that is enough. They start with 1 and double, until 55 comes up. It takes 37 steps. Now they know Anna's secret number, work out the 82 the same way as she did, and take it off: 96 less 82 is 14.

The real numbers are so long that no ordinary computer gets to the end of the doubling. A large quantum computer does not need to walk the whole way. It finds the [rhythm](/articles/what-is-q-day/#how-a-quantum-computer-gets-through) in it.

> A recording does not get weaker with the years. The tools get better.

## Why nobody can repair it afterwards

- **A new key does not help.** Modern connections make a fresh key every time and forget it afterwards. That is good against somebody who steals a key later. It does not help here, because the recording itself holds what the machine needs. [More on that](https://postquantum.wiki/forward-secrecy).
- **Deleting does not help.** The clinic can delete Anna's message. The copy is somewhere else.
- **Changing helps only for what can be changed.** Anna can change a password. She cannot change a diagnosis.

## Which of your data does it concern?

Ask one question about everything you send: would it hurt if somebody read this in ten or twenty years?

![Bars for how long something stays secret. A coffee order: days. A patient file in Germany: kept for 10 years. US state secrets: up to 25 years. Your genes: a lifetime and longer. A dashed line across all of them says that nobody knows when Q-Day comes.](years.svg "The longer the bar, the more it matters how you send it today.")

- **A coffee order** is old news by the evening. Nobody has to protect it for later.
- **A password** matters until you change it. If you use it in several places, that can be a long time.
- **A patient file** in Germany has to be kept for ten years after the treatment. The illness in it stays private for much longer.
- **State secrets** of the US are normally marked for 10 years, or for up to 25 if needed. A few exceptions go further.
- **Your genes** stay the same for life, and your children share them.

NIST names government secrets and medical records as its examples. How to work out the years for a company, with the time the move takes, is in [our article on Q-Day](/articles/what-is-q-day/#read-later-forge-later).

## What is already closed, and what is still open

The answer is a new way to agree on the key. The standard is called [ML-KEM](/articles/ml-kem-ml-dsa-slh-dsa/). It is not a plan. Much of what you do already uses it, or a relative that came before the standard.

**Closed, for what is sent from now on:**

- **Most of your browsing.** Chrome, Edge, Firefox and Safari use it by default, wherever the website takes it. Cloudflare wrote in April 2026 that over 65% of the traffic it gets from people is protected this way.
- **iMessage** since iOS 17.4, and **Signal** since September 2023.
- **Apps on an iPhone** since iOS 26, if they use Apple's own tools for connections and the other side takes it.
- **OpenSSH**, with which technicians reach their servers, since 2022.

**Often still open: mail.** We asked eight mail services, at the address where a mail program fetches the messages.

```Asked on 23 December 2026, from one place
took the new key exchange     3 of 8
took only the old one         5 of 8
```

Gmail, Fastmail and Posteo took it. You can ask your own service: `openssl s_client -connect imap.gmail.com:993 -groups X25519MLKEM768`. It needs OpenSSL 3.5 or newer, and the one that comes with a Mac is a different program. If the answer says "handshake failure", it does not take it. Even a yes is only half of it, because your mail program has to ask for it as well. In a browser, the website of the same service may be further.

**Easily forgotten:** the way from one office to another, the line to the backup, and files that were locked with somebody's RSA key and then sent or stored. In all of them a key was agreed or wrapped with the old math.

A disk or a file that is locked with nothing but AES and a long password is a different case. There is no key exchange in it to work out. NIST says such methods are far less open to the known quantum attacks.

## What is in a recorded sign-in?

Say somebody recorded how Anna signs in at her clinic, and opens it after Q-Day. What do they hold in their hands? That depends on how she signed in.

![Three recordings, opened after Q-Day. With a password: the password itself, and it works until she changes it. With an ordinary passkey: a used answer, and an old public key that can be worked out from it and that Q-Day breaks. With qID: a used answer and a new public key, and nothing in it signs in again.](signin.svg "The same recording, three times. What it is worth depends on the sign-in.")

- **A password.** It is in there as Anna typed it. If she still uses it, here or anywhere else, they can use it too.
- **An ordinary passkey.** They find a signature under a question that was asked only once. The next time the site asks a different one, so the old answer cannot be used again. But [most passkeys](/articles/are-passkeys-quantum-safe/) rest on an elliptic curve, and there the public key can be worked out from the answer itself. We tried it: one recorded answer was enough. After Q-Day that is enough to work out the private key, and to sign in as Anna wherever the site still accepts it.
- **qID.** The answer is used up in the same way. The public key next to it belongs to ML-DSA-44, a post-quantum standard. No known attack leads from there to the private key, not even with a large quantum computer.

You can play the first case through. This runs as it is with Node.js. The last part does by hand what a quantum computer would do: it brings the private key.

```Record a sign-in, open it later
import * as c from "node:crypto";
const make = () =>
  c.generateKeyPairSync("x25519");
const agree = (mine, theirs) =>
  c.createHash("sha256").update(
    c.diffieHellman({
     privateKey: mine.privateKey,
     publicKey: theirs.publicKey }))
  .digest();
const anna = make(), site = make();
const how = "aes-256-gcm";
const iv = Buffer.alloc(12);
// today: she signs in. Recorded.
const lock = c.createCipheriv(how,
  agree(anna, site), iv);
const copy = lock.update(
  "password=Coffee-4711");
console.log(copy.toString("hex"));
// Q-Day: her private key is found
const open = c.createDecipheriv(how,
  agree(anna, site), iv);
console.log(open.update(copy) + "");
```

The first line it prints is noise, a different one every time. The second line is `password=Coffee-4711`.

The order of the work is changing, too. For years most of it went into the encryption, because recording starts today and forging only on Q-Day. Cloudflare wrote in April 2026 that Google now puts sign-ins first, and reads it as a sign that Google expects the day sooner. Both have to be done.

## What to do now

**For yourself**

1. Keep your browser, phone and apps up to date. For most of what you do, that is the whole move.
2. For things that have to stay private for decades, use a messenger that has the new key exchange, and not ordinary mail.
3. Use a passkey instead of a password wherever you can. Then there is no password in any recording.

**If you run a site or a company**

1. Turn on X25519MLKEM768 for your website. Often it is one switch at your host.
2. Then look behind the front door: mail, the line between your host and your own server, offices, backups.
3. Begin with what has to stay secret the longest. Security offices of 18 EU countries recommend that the most sensitive uses are protected as soon as possible, and by the end of 2030 at the latest.
4. Do not collect what you do not need. What was never sent cannot be in a recording.

## What qID does here, and what it does not

- **It does not protect your stored or sent data today.** The core has an encryption with three locks, ML-KEM-1024, X25519 and FrodoKEM-1344. It is built and released, and no live product uses it.
- The connection to qid.dev does use the new key exchange. That comes from our host, not from qID. The same switch protects your site without us.
- If somebody opens the recording of a qID sign-in, they can see who signed in, where and when. They also see whatever was sent over the same line afterwards, and the pass that the site hands out for the visit. That pass should have run out long before.
- The passkey that opens a qID is itself still a classic one, and so is the cloud that syncs it.
- The independent human audit has not happened yet. Start with a small group of customers.

What it does do is the other half. Q-Day opens old recordings, and it lets people forge new sign-ins. Against the first you need the new key exchange. Against the second you need a sign-in that does not rest on the old keys.

> A recorded qID sign-in is a used ticket. It signs nobody in a second time, not before Q-Day and not after it.

[Who can use qID, and how to start](/for/)

## Read next

- [What is Q-Day? What breaks, what does not, and when](/articles/what-is-q-day/)
- [ML-KEM, ML-DSA and SLH-DSA in plain words](/articles/ml-kem-ml-dsa-slh-dsa/)
- [Passkey vs password: what a site stores, and what a thief gets](/articles/passkey-vs-password/)
- For technicians, on postquantum.wiki: [harvest now, decrypt later](https://postquantum.wiki/harvest-now-decrypt-later) as an attack model, with the advice of the authorities

## Sources

- NIST IR 8547, final, October 2026. The threat (introduction), data that stays sensitive for long and signatures (section 3), AES (section 4.1.3), connections (section 4.2): [csrc.nist.gov/pubs/ir/8547/final](https://csrc.nist.gov/pubs/ir/8547/final)
- NIST, What is post-quantum cryptography: [nist.gov](https://www.nist.gov/cybersecurity/what-post-quantum-cryptography)
- CISA, NSA and NIST, Quantum-Readiness, August 2023: [cisa.gov](https://www.cisa.gov/resources-tools/resources/quantum-readiness-migration-post-quantum-cryptography)
- Security offices of 18 EU countries, joint statement, 27 November 2024: [bsi.bund.de (PDF)](https://www.bsi.bund.de/SharedDocs/Downloads/EN/BSI/Crypto/PQC-joint-statement.pdf?__blob=publicationFile&v=3)
- Apple, on iMessage and the cost of storage: [security.apple.com](https://security.apple.com/blog/imessage-pq3/), and on connections since iOS 26: [support.apple.com](https://support.apple.com/guide/security/quantum-secure-cryptography-apple-devices-secc7c82e533/web)
- Signal, on its first step, 19 September 2023: [signal.org](https://signal.org/blog/pqxdh/)
- OpenSSH, on post-quantum keys: [openssh.com](https://www.openssh.com/pq.html)
- Cloudflare, on its traffic and on Google's order, 7 April 2026: [blog.cloudflare.com](https://blog.cloudflare.com/post-quantum-roadmap/), and which browsers take part: [developers.cloudflare.com](https://developers.cloudflare.com/ssl/post-quantum-cryptography/pqc-support/)
- SECG, SEC 1, on working out a public key from a signature (section 4.1.6): [secg.org (PDF)](https://www.secg.org/sec1-v2.pdf)
- W3C, Web Authentication, on questions that are asked only once (section 13.4.3): [w3.org](https://www.w3.org/TR/webauthn-3/#sctn-cryptographic-challenges)
- German Civil Code, section 630f, on patient files (in German): [gesetze-im-internet.de](https://www.gesetze-im-internet.de/bgb/__630f.html)
- US Executive Order 13526, section 1.5, on how long secrets are marked: [archives.gov](https://www.archives.gov/isoo/policy-documents/cnsi-eo.html)
- What qID protects, and what is not done yet: [qid.dev/faq](/faq/) and [qid.dev/24-words](/24-words/)

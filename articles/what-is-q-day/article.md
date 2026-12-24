---
title: What is Q-Day? What breaks, what does not, and when
seo_title: What is Q-Day? What breaks, what does not, and when | qID
description: Q-Day is the day a quantum computer can break RSA and elliptic curves. What breaks on that day, what holds, and which dates people plan for.
summary: Q-Day is the day a quantum computer becomes strong enough to break RSA and elliptic curves, the math behind most sign-ins and signatures today. From that day, sign-ins built on them can be forged. No such machine is known to exist, and nobody knows the date.
date: 2026-12-22
updated: 2026-12-25
qid: qID is a sign-in built for this day. When RSA and elliptic curves fall, a qID sign-in does not fall with them, because it is not signed with them. [How it gets you through Q-Day, and what it does not cover](#how-qid-gets-your-sign-in-through-q-day)
checked: 2026-12-22
card_title: What is Q-Day?
card_text: What breaks, what does not, and when.
---
## What does Q-Day mean?

The Q stands for quantum. Q-Day is the name for the first day a quantum computer is strong enough to break the keys we use now. It is not in any calendar.

One login shows what that means. Anna opens the website of her bank and touches the fingerprint sensor. Behind that touch are two keys that belong together:

- The **private key** signs. Only Anna has it.
- The **public key** checks the signature. The bank has it, and it is not a secret.

This works because of one fact: nobody can work out the private key from the public key in any useful time. On Q-Day that stops being true for the keys most logins use today.

![Three rows. A passkey today: a thief has the public key, finds no way back in time and stays out. The same passkey after Q-Day: the thief works out the private key and signs in as Anna. A qID sign-in after Q-Day: the thief has the public key, the old trick does not fit, and the thief stays out.](forged.svg "The same theft, three times. First the date changes, then the math behind the key.")

## Try the lock yourself

Multiply 53 by 61. That is one step, and the answer is 3 233.

Now go the other way. Which two numbers, multiplied, give 3 233? There is no button for that. You try 7, then 11, then 13, and so on, until 53 fits.

![Two rows. One way: 53 times 61 gives 3 233 in one step. The way back: from 3 233 you try 7, 11, 13, 17 and more, until 53 fits.](one-way.svg "Easy in one direction, slow in the other. That is the whole idea of RSA.")

RSA is this puzzle with bigger numbers. The large number is public, the two numbers behind it are private. In a common RSA key the large number has 617 digits, and no ordinary computer finds the way back in any useful time.

Passkeys and Bitcoin use elliptic curves. The puzzle is a different one, the idea is the same: one way is easy, the way back is out of reach.

## How a quantum computer gets through

It does not try faster. It looks for a rhythm.

Here is the trick with the small number 15. Start with 2 and keep doubling. Whenever you get past 15, divide by 15 and keep only the rest. You get 2, 4, 8, 1, and then the same again.

![Eight columns with the values 2, 4, 8, 1, 2, 4, 8, 1. The pattern repeats after 4 steps. Half of 4 is 2. Two squared minus one is 3, two squared plus one is 5, and 3 times 5 is 15.](rhythm.svg "The rhythm gives away the two hidden numbers. With other numbers it takes one more step of school math.")

The rhythm is 4 steps long, and from it you get 3 and 5, the two numbers behind 15. With 15 you can see the rhythm. In a number with 617 digits it is far too long for any ordinary computer to find.

A large quantum computer could find it. Peter Shor published the method in 1994, for RSA and for the puzzle behind elliptic curves. [More on Shor's algorithm](https://postquantum.wiki/shors-algorithm).

> The method is ready. The machine is not. Q-Day is the day the machine arrives.

## What breaks on Q-Day

| What | What it rests on | What could happen |
|---|---|---|
| Passkeys | Mostly the elliptic curve P-256 | The private key is worked out from the public key. Sign-ins can be forged. |
| Bitcoin and many other coins | Elliptic curves | Coins behind a known public key can be taken. |
| Website certificates | RSA or elliptic curves | A false site could prove that it is the real one. |
| Software and device updates | Signatures, mostly RSA or elliptic curves | A false update could look genuine. |
| Encrypted traffic recorded earlier | Keys agreed with RSA or elliptic curves | Old recordings can be opened and read. |

## Read later, forge later

Q-Day does two kinds of damage, and they do not start at the same time.

![Two rows. Top row, reading: data recorded today can be opened after Q-Day. Bottom row, forging: a sign-in today is safe, a sign-in after Q-Day can be forged.](two-kinds.svg "Reading reaches back to data recorded today. Forging starts on Q-Day itself.")

**Reading** starts today. Someone can record encrypted traffic now, keep it, and open it once the machine exists. Data that must stay secret for ten years may already be at risk. The wiki explains this under [harvest now, decrypt later](https://postquantum.wiki/harvest-now-decrypt-later).

**Forging** starts on Q-Day. A sign-in is checked in the moment you make it, so nobody can go back and forge the one you made this morning. NIST, the US standards office, says the same: a login system stays secure as long as its math is secure at the moment of the login.

### An example with numbers

A clinic sends patient files that must stay secret for 10 years. Moving all its systems to new math takes 4 years.

- **The files.** The last one sent the old way leaves in year 4 and has to hold until year 14. If Q-Day comes before that, somebody who recorded it can read it while it still matters.
- **The logins.** Nobody can forge them before Q-Day. But the move takes 4 years, so it has to start at least 4 years before a date that nobody knows.

NIST uses the same sum in its report: the years a secret must last, plus the years the move takes, must be less than the years until the machine. It also says that once such a machine exists, logins on the old math have to switch at once. Whoever has not moved by then is late.

## What does not break

- **Hash functions and AES.** These are the other half of modern security. NIST calls them far less exposed to the known quantum attacks and keeps them in use.
- **Stored password hashes.** They are not built on RSA or elliptic curves. Weak passwords are guessed from them with ordinary computers, today and later.
- **The new signature and encryption standards.** NIST published ML-KEM, ML-DSA and SLH-DSA in August 2024. They rest on other puzzles, and the trick with the rhythm does not open them. Nobody can prove that any method holds forever, which is why it helps to be able to change it.

Q-Day also changes nothing about phishing and malware. They work without any quantum computer.

## When is Q-Day, and how close is it?

Nobody knows when Q-Day is, and no machine that could cause it is known to exist today. What researchers can work out is how big the machine would have to be, and that number keeps falling. The size is counted in qubits, the parts a quantum computer calculates with.

| Published | Target | Machine needed | Time needed |
|---|---|---|---|
| 2019 | RSA with 2048 bits | 20 million qubits | 8 hours |
| May 2025 | RSA with 2048 bits | Under 1 million qubits | Under a week |
| March 2026 | Elliptic curve with 256 bits | Under 500 000 qubits | Minutes |
| September 2026 | Elliptic curve with 256 bits | 19 397 qubits | About 26 days per try |

The first three come from Google researchers, the last one from IonQ. Read them with care. They are calculations for machines that nobody has built, as far as is known, and they assume different kinds of hardware, so they do not form one straight line. Both companies build quantum computers. IonQ says in the same announcement that no machine able to run this exists today. For what experts expect, year by year, see the [Q-Day entry on postquantum.wiki](https://postquantum.wiki/q-day).

While the date is open, the deadlines are not:

- **NIST** wants signatures on RSA and elliptic curves phased out after 2030 and no longer allowed after 2035. That report has been final since October 2026.
- **The most sensitive US government systems** have to sign with post-quantum methods by the end of 2031.
- **Google** wants to finish its own move by 2029 and has put sign-in services at the front of the line.

On 3 December 2026 NIST said that a faster timeline will come soon. These dates say when to be done. They are not forecasts of Q-Day.

## What changed in December 2026

On 2 December 2026 the NSA told the owners of US national security systems to speed up their move at once. It named quantum computers, and it named something new: AI companies had reported discoveries that affect the security of some cryptography in use today. On the same day the NSA, CISA and the White House cyber office said that these discoveries are not an immediate and widespread threat. The details are not public.

One day later Google said that Chrome plans to stop trusting public certificate authorities with keys on the elliptic curve P-256, from 15 March 2027.

Our reading: Q-Day is no longer the only reason to leave the old curves. It is a reason to move with a plan, not a reason to panic.

## The day after Q-Day: who moved, and who waited

Anna and Ben are invented. Both have an account at the same shop. Ben signs in with a classic passkey, the kind most people have today. Anna has moved to a post-quantum sign-in, such as qID or a post-quantum passkey, and has removed the old one. Then the news of Q-Day breaks.

| | Anna moved | Ben waited |
|---|---|---|
| Can it be forged? | Not the way Ben's can | Yes, from the public key |
| The shop has to | Do nothing | Switch it off, at once |
| The next sign-in | As always | Prove who you are again, with all the others who waited |

NIST writes in its report that sign-ins on the old math have to change immediately once such a machine exists. So every sign-in moves in the end. It moves now, in peace, or on the day when everybody has to.

> You do not choose whether your sign-in moves. You choose whether it moves before Q-Day or after it.

Anna could move only because the shop offered a new way in. That is why the next part has two halves.

## How to prepare for Q-Day

**For yourself**

- Keep your phone, browser and apps up to date. The new standards reach you through updates.
- Use passkeys where a site offers them. They are safe today, and they are much harder to steal than passwords. [Here is why](/articles/passkey-vs-password/).
- Where a site offers a post-quantum sign-in, take it. qID is one, it is live, and you open it with an ordinary passkey. [Try it on bonuz ID](https://bonuz.id/app).
- Do not move coins or delete passkeys in a hurry. A message that says you must act today because of Q-Day is more likely a scam than a warning.

**If you run a site or an app**

- List where you use RSA and elliptic curves. The NSA puts this step first.
- Turn on post-quantum key exchange (X25519MLKEM768) for your connections. Google recommends it to every website.
- Let your login accept post-quantum signatures next to the old ones, so that people can move over time. With qID that is one more button next to your old login. [Who can use it, and how to start](/for/).

## How qID gets your sign-in through Q-Day

On Q-Day, sign-ins built on RSA and elliptic curves can be forged. A qID sign-in is not built on them. It puts you in Anna's column of the table above, and it does so today. That is what qID is built for.

1. **The daily key is already on the new math.** You sign in with ML-DSA-44, a NIST post-quantum standard. This is live today, in qID Login on bonuz ID, marked Beta.
2. **A second lock stands behind it.** The identity itself is signed with SLH-DSA, which rests only on hash functions. If the first math ever breaks, the root of your identity does not break with it.
3. **The key can change and you stay you.** The root signs the next daily key and cancels the old one. Your accounts stay. One limit: a site that has not seen the change can accept the old key for up to 30 days.
4. **The site holds no sign-in worth stealing.** For your sign-in it keeps your id, a public key and a few counters. None of it can sign in, before Q-Day or after it.

> When the old keys fall, your qID sign-in does not fall with them.

No sign-in can promise that you will never be hacked, and we do not promise it. This is what qID does not cover:

- It does not protect the connection to a site, the passkey that opens your qID, or the cloud account that syncs this passkey. Those are outside qID and still mostly classic. Whoever takes over that account can make your seed, the one secret that all keys of your qID are made from.
- The login page itself is the largest risk. Whoever controls it could serve a bad page that reads seeds. It is reached with an ordinary certificate, still on an elliptic curve. That one has to be replaced before Q-Day, or somebody on the line between you and the page could do the same.
- The sign-in that is live today uses ML-DSA-44, the smallest of the three strengths in that standard. A hash-based sign-in is built, but not switched on.
- The Bitcoin, Solana and Ethereum wallets of a qID stay on elliptic curves until those chains change.
- The independent human audit has not happened yet. Our own tests and AI-run audits are a good sign, not a proof.

Nobody knows the date of Q-Day. That is a reason to stay calm, and a reason to begin. Whoever starts before Q-Day can take one step at a time.

## Read next

- [Passkey vs password: what a site stores, and what a thief gets](/articles/passkey-vs-password/)
- [Are passkeys quantum safe? Which ones are, and what is left](/articles/are-passkeys-quantum-safe/)
- [Your 24 words are not the point](/24-words/), on what post-quantum does and does not protect
- [Post-quantum TLS on postquantum.wiki](https://postquantum.wiki/post-quantum-tls), on how the connection to a site is changing

## Sources

- NIST IR 8547, Transition to Post-Quantum Cryptography Standards, final, October 2026 (sections 3, 3.1.2, 4 and 4.1): [csrc.nist.gov/pubs/ir/8547/final](https://csrc.nist.gov/pubs/ir/8547/final)
- NIST FIPS 203, 204 and 205, August 2024: [ML-KEM](https://csrc.nist.gov/pubs/fips/203/final), [ML-DSA](https://csrc.nist.gov/pubs/fips/204/final), [SLH-DSA](https://csrc.nist.gov/pubs/fips/205/final)
- NIST, on recent research and a faster timeline, 3 December 2026: [nist.gov](https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security)
- Peter Shor, Polynomial-Time Algorithms for Prime Factorization and Discrete Logarithms: [arxiv.org/abs/quant-ph/9508027](https://arxiv.org/abs/quant-ph/9508027)
- Craig Gidney, How to factor 2048 bit RSA integers with less than a million noisy qubits, May 2025 (also gives the 2019 figure): [arxiv.org/abs/2505.15917](https://arxiv.org/abs/2505.15917)
- Google Quantum AI and others, Securing Elliptic Curve Cryptocurrencies against Quantum Vulnerabilities, March 2026: [eprint.iacr.org/2026/625](https://eprint.iacr.org/2026/625)
- IonQ, Computing 256-bit elliptic curve discrete logarithms in 26 days, September 2026: [eprint.iacr.org/2026/1916](https://eprint.iacr.org/2026/1916) and the [announcement](https://ionq.com/blog/the-first-full-stack-blueprint-for-breaking-256-bit-elliptic-curve-signatures)
- Google, timeline for its own move to 2029: [blog.google](https://blog.google/innovation-and-ai/technology/safety-security/cryptography-migration-timeline/)
- NSA, 2 December 2026: [press release](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/), [advisory (PDF)](https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF) and the [joint statement with ONCD and CISA](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662453/joint-statement-from-oncd-nsa-and-cisa-on-recent-advances-in-cryptographic-and/)
- Google, Keeping HTTPS connections safe in Chrome, 3 December 2026: [blog.google](https://blog.google/security/keeping-https-connections-safe-in-chrome/)
- Dashlane, on the curve most passkeys use, 9 December 2026: [dashlane.com](https://www.dashlane.com/blog/passkey-updates)
- What a qID signs with, and what is not done yet: [qid.dev/faq](/faq/) and [qid.dev/24-words](/24-words/)

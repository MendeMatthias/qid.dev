---
title: What is Q-Day? What breaks, what does not, and when
seo_title: What is Q-Day? What breaks, what does not, and when | qID
description: Q-Day is the day a quantum computer can break RSA and elliptic curves. What breaks on that day, what holds, and which dates people plan for.
summary: Q-Day is the day a quantum computer becomes strong enough to break RSA and elliptic curves, the math behind most sign-ins and signatures today. From that day, sign-ins built on them can be forged. No such machine is known to exist, and nobody knows the date.
date: 2026-12-22
updated: 2026-12-22
checked: 2026-12-22
card_title: What is Q-Day?
card_text: What breaks, what does not, and when.
---
## What does Q-Day mean?

The Q stands for quantum. Q-Day is not a date in a calendar. It is the name for the first day a quantum computer is strong enough to break the keys we use now.

Most security online works with pairs of keys. One key is public, and anyone may see it. The other is private, and only its owner has it. The private key signs, and the public key checks the signature. All of this rests on one fact: an ordinary computer cannot work out the private key from the public one in any useful time.

A large quantum computer could. The method was published in 1994 and is called [Shor's algorithm](https://postquantum.wiki/shors-algorithm). The method is ready. The machine is not.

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

**Reading** starts today. Someone can record encrypted traffic now, keep it, and open it once the machine exists. Data that must stay secret for ten years is already at risk. The wiki explains this under [harvest now, decrypt later](https://postquantum.wiki/harvest-now-decrypt-later).

**Forging** starts on Q-Day. A sign-in is checked in the moment you make it, so nobody can go back and forge the one you made this morning. NIST, the US standards office, says the same: a login system stays secure as long as its math is secure at the moment of the login.

That sounds like good news, and it has a catch. NIST also says that once such a machine exists, logins on the old math have to switch at once. A switch needs new software on both sides, the site and your device, and sometimes new hardware. That takes years, so it has to be done before the day comes.

## What does not break

- **Hash functions and AES.** These are the other half of modern security. NIST calls them far less exposed to the known quantum attacks and keeps them in use.
- **Stored password hashes.** They are not built on RSA or elliptic curves. Weak passwords are guessed from them with ordinary computers, today and later.
- **The new signature and encryption standards.** NIST published ML-KEM, ML-DSA and SLH-DSA in August 2024. They are built to hold against quantum computers. Nobody can prove that any method holds forever, which is why it helps to be able to change it.

Q-Day also changes nothing about phishing and malware. They work without any quantum computer.

## When is Q-Day?

Nobody knows. What researchers can work out is how big the machine would have to be, and that number keeps falling.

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

These dates say when to be done. They are not forecasts of Q-Day.

## What changed in December 2026

On 2 December 2026 the NSA told the owners of US national security systems to speed up their move at once. It named quantum computers, and it named something new: AI companies had reported discoveries that affect the security of some cryptography in use today. On the same day the NSA, CISA and the White House cyber office said that these discoveries are not an immediate and widespread threat. The details are not public.

One day later Google said that Chrome plans to stop trusting public certificate authorities with keys on the elliptic curve P-256, from 15 March 2027.

Our reading: Q-Day is no longer the only reason to leave the old curves. It is a reason to move with a plan, not a reason to panic.

## What to do now

**For yourself**

- Keep your phone, browser and apps up to date. The new standards reach you through updates.
- Use passkeys where a site offers them. They are safe today, and they are much harder to steal than passwords. [Here is why](/articles/passkey-vs-password/).
- Do not move coins or delete passkeys in a hurry. A message that says you must act today because of Q-Day is more likely a scam than a warning.

**If you run a site or an app**

- List where you use RSA and elliptic curves. The NSA puts this step first.
- Turn on post-quantum key exchange (X25519MLKEM768) for your connections. Google recommends it to every website.
- Let your login accept post-quantum signatures next to the old ones, so that people can move over time.

## Where qID fits

On Q-Day, sign-ins built on RSA and elliptic curves can be forged. A qID sign-in is not built on them. It is signed with ML-DSA-44, and the identity behind it is signed with SLH-DSA. Both are NIST post-quantum standards, and they rest on two different kinds of math.

What qID does not do:

- It does not protect the connection to a site, the passkey that opens your qID, or the cloud account that syncs this passkey. Those are outside qID and still mostly classic. Whoever takes over that account can make your seed.
- The sign-in that is live today uses ML-DSA-44, the smallest of the three strengths in that standard. A hash-based sign-in is built, but not switched on.
- The Bitcoin, Solana and Ethereum wallets of a qID stay on elliptic curves until those chains change.
- The independent human audit has not happened yet. Our own tests and AI-run audits are a good sign, not a proof.

## Read next

- [Passkey vs password: what a site stores, and what a thief gets](/articles/passkey-vs-password/)
- [Are passkeys quantum safe? Which ones are, and what is left](/articles/are-passkeys-quantum-safe/)
- [Your 24 words are not the point](/24-words/), on what post-quantum does and does not protect
- [Post-quantum TLS on postquantum.wiki](https://postquantum.wiki/post-quantum-tls), on how the connection to a site is changing

## Sources

- NIST IR 8547, Transition to Post-Quantum Cryptography Standards, final, October 2026 (sections 3.1.2, 4 and 4.1): [csrc.nist.gov/pubs/ir/8547/final](https://csrc.nist.gov/pubs/ir/8547/final)
- NIST FIPS 203, 204 and 205, August 2024: [ML-KEM](https://csrc.nist.gov/pubs/fips/203/final), [ML-DSA](https://csrc.nist.gov/pubs/fips/204/final), [SLH-DSA](https://csrc.nist.gov/pubs/fips/205/final)
- Peter Shor, Polynomial-Time Algorithms for Prime Factorization and Discrete Logarithms: [arxiv.org/abs/quant-ph/9508027](https://arxiv.org/abs/quant-ph/9508027)
- Craig Gidney, How to factor 2048 bit RSA integers with less than a million noisy qubits, May 2025 (also gives the 2019 figure): [arxiv.org/abs/2505.15917](https://arxiv.org/abs/2505.15917)
- Google Quantum AI and others, Securing Elliptic Curve Cryptocurrencies against Quantum Vulnerabilities, March 2026: [eprint.iacr.org/2026/625](https://eprint.iacr.org/2026/625)
- IonQ, Computing 256-bit elliptic curve discrete logarithms in 26 days, September 2026: [eprint.iacr.org/2026/1916](https://eprint.iacr.org/2026/1916) and the [announcement](https://ionq.com/blog/the-first-full-stack-blueprint-for-breaking-256-bit-elliptic-curve-signatures)
- Google, timeline for its own move to 2029: [blog.google](https://blog.google/innovation-and-ai/technology/safety-security/cryptography-migration-timeline/)
- NSA, 2 December 2026: [press release](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/), [advisory (PDF)](https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF) and the [joint statement with ONCD and CISA](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662453/joint-statement-from-oncd-nsa-and-cisa-on-recent-advances-in-cryptographic-and/)
- Google, Keeping HTTPS connections safe in Chrome, 3 December 2026: [blog.google](https://blog.google/security/keeping-https-connections-safe-in-chrome/)
- Dashlane, on the curve most passkeys use, 9 December 2026: [dashlane.com](https://www.dashlane.com/blog/passkey-updates)
- What a qID signs with, and what is not done yet: [qid.dev/faq](/faq/) and [qid.dev/24-words](/24-words/)

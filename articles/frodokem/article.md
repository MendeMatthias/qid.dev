---
title: FrodoKEM: why qID puts a third lock on encryption
seo_title: FrodoKEM explained: why encrypt with three locks | qID
description: What FrodoKEM is, how it differs from ML-KEM, what NIST, ISO and BSI say about it, and why the core of qID uses it as a third lock. In plain words.
summary: Good encryption today uses two locks, an old one and a new one. On Q-Day the old one opens, and then a single lock is left. FrodoKEM is the third one: a post-quantum method that does without the repeating pattern inside ML-KEM. The core of qID binds all three into one key. No live product uses that encryption yet.
qid: The core of qID encrypts with ML-KEM-1024, X25519 and FrodoKEM-1344 together, and all three have to fall before a message opens. This is built and released, but it is in no live product, so it does not protect anybody's data today. [What qID does, and what not](#what-qid-does-here-and-what-it-does-not)
date: 2026-12-30
updated: 2026-12-30
checked: 2026-12-24
card_title: Why qID puts a third lock on encryption
card_text: FrodoKEM in plain words, and what it costs.
---
## Why are two locks not enough?

Anna sends her sister a scan of her will. It should stay closed for forty years.

The usual advice today is two locks at once. One is old and well tested, X25519. One is new and made for the time after [Q-Day](/articles/what-is-q-day/), ML-KEM. Whoever wants to read the letter has to open both. That is good advice, and many browsers and websites already do it.

But look at the forty years. On Q-Day a quantum computer opens the old lock. From that day on, Anna's letter hangs on ML-KEM alone. And a copy that somebody made today is still around then.

![A table with three locks and three days. Today all three hold. On Q-Day X25519 is open, ML-KEM-1024 and FrodoKEM-1344 hold. If ML-KEM falls as well, only FrodoKEM-1344 holds. The message stays closed in all three cases.](days.svg "The third lock is there for the last column. With two locks, the letter would be open.")

The last column has not happened. ML-KEM is not broken, and nobody knows whether it ever will be. But forty years is a long time to hang on one lock.

> On Q-Day, two locks become one. With a third lock, two are still left.

## What is FrodoKEM?

FrodoKEM is a way for two sides to agree on a secret key, made so that a quantum computer does not help an attacker. It does the same job as ML-KEM and rests on the same puzzle: sums with small errors in them. [How that puzzle works, with numbers for paper](/articles/ml-kem-ml-dsa-slh-dsa/#how-ml-kem-works-agree-on-a-secret-while-everybody-listens).

The difference is in the grid of numbers behind the sums. In ML-KEM the grid is put together from blocks with a pattern: one row is enough, and the rest of the block follows from it. In FrodoKEM there is no pattern at all.

![Two grids of six by six numbers. On the left, every row is the row above, moved by one place, so six numbers make all 36. On the right there is no pattern, and all 36 numbers stand for themselves.](grid.svg "The idea in small. The left grid saves space. The right one gives an attacker no pattern to use.")

Think of wallpaper. If it repeats, one strip tells you the whole wall. That is practical for whoever puts it up. It is also the first thing somebody would look at who wants to find a weak spot.

- **ML-KEM-1024:** 4 096 numbers make a grid of more than one million.
- **FrodoKEM-1344:** the grid has 1 344 rows and 1 344 columns, and no number in it follows from another. That is 1 806 336.

Neither of them sends the grid. Both sides grow it from a short seed.

The name is a joke by its makers. The pattern comes from something that mathematicians call a ring, and the paper from 2016 has the title "Take off the ring!".

### Has the pattern ever been a problem?

Not for ML-KEM as it is used today. But in November 2026 researchers showed a new quantum attack that starts exactly there. A group of cryptographers looked at it and wrote that it falls far short of breaking the current standards. Against grids without a pattern, the researchers themselves found nothing better than before. The advice of the group: go on with the change, take the largest size that fits, and combine methods that rest on different math.

## How do three locks become one key?

Not by locking three times in a row, and not by cutting the key into three parts. If the key were cut into parts, each lock that opens would give away a piece of it.

Instead, each lock produces a secret of 32 bytes. All three go into a hash function together, and out comes one key. Whoever is missing a single one of the three gets a completely different key, and not one that is a third wrong.

![Three boxes on top: X25519 gives secret 1, ML-KEM-1024 gives secret 2, FrodoKEM-1344 gives secret 3. All three go down into one box, SHA3-256, which mixes them. Out of it comes one key. With that key AES-256-GCM closes the letter.](mix.svg "How the core of qID does it. If one of the three secrets is missing, there is no key.")

Three rules belong to it:

1. **No lock is left out.** If the receiver lists three, the sender uses three. If the sender does not know one of them, it does not send at all. Otherwise somebody could talk it into the weaker way.
2. **Everything is mixed in.** The hash also takes in who the letter is for, the public keys and the three locked secrets. If anybody swaps one of them on the way, the key no longer fits.
3. **Never without a new lock.** The core refuses to encrypt with X25519 alone.

### Try it: two of three are worth nothing

This runs as it is with Node.js. It makes three secrets and one key. Then somebody who knows only some of them tries to open it and has to guess the rest.

```Three secrets, one key
import * as c from "node:crypto";
const rnd = () => c.randomBytes(32);
const mix = (secrets) => c
  .createHash("sha3-256")
  .update(Buffer.concat(secrets))
  .digest("hex").slice(0, 16);
const real = [rnd(), rnd(), rnd()];
const knows = (...list) => mix(
  real.map((secret, i) =>
    list.includes(i + 1)
      ? secret : rnd()));
console.log(mix(real));
console.log(knows(1, 2, 3));
console.log(knows(1, 2));
console.log(knows(3));
```

The first two lines are the same. The other two have nothing in common with them, and they are different on every run. In the core the hash takes in more than this, as rule 2 says.

### Is that hybrid encryption?

Yes, in the sense in which people use the word around Q-Day: an old and a new method together. BSI, the German office for security in information technology, warns that the word has a second, older meaning: a slow method locks the key, and a fast one locks the text. The core does that as well. Nearly everybody does.

## What does the third lock cost?

Space, and very little time.

![Bars in bytes, drawn to scale. What travels with each message: X25519 32, ML-KEM-1024 1 568, FrodoKEM-1344 21 696.](size.svg "In bytes, drawn to scale. Nearly all of the extra weight is FrodoKEM.")

With all three locks, every message gets about 23.5 KB longer. For Anna's scan that does not matter, because the scan itself is larger. For a chat message with three words it is a lot.

The reason is the missing pattern. The public key of FrodoKEM-1344 carries 10 752 numbers, the one of ML-KEM-1024 only 1 024.

We measured the time on 3 December 2026. On a Galaxy Note9 from 2018, closing and opening a message took 0.77 seconds in all. On an iPhone 17 Pro Max, a single step of FrodoKEM took 40 milliseconds.

## What do NIST, ISO and BSI say?

We opened these on 24 December 2026.

- **NIST: no standard.** FrodoKEM was in the competition until July 2022. NIST took it out because it is larger and slower, and not because of a weakness. The report even says that it could stay secure if grids with a pattern were ever broken. As a backup for ML-KEM, NIST picked HQC in March 2025, which rests on another kind of math. The finished standard for it was not out yet.
- **BSI: recommended.** Its guideline from January 2026 names the two larger sizes, 976 and 1344, as suitable for protecting confidential data for a long time. It calls FrodoKEM the more cautious choice compared with ML-KEM, which it recommends as well. Both should be used together with a classic method.
- **ISO: a standard since 2026.** It is in the second amendment to ISO/IEC 18033-2. We have this from the FrodoKEM team, because the page of ISO did not open for us.
- **IETF: a draft.** Version 04 is dated 5 December 2026. It is a proposal by its authors and has no formal standing there yet.

The draft adds a sentence that we like. Methods of this kind are still young, so FrodoKEM should be combined with a classic one. That is what the three locks do.

## Do you need a third lock?

- **You read, shop and write on the web.** No. Keep your browser and phone up to date. That is how the two locks come to you.
- **You run a website.** No. Switch on X25519MLKEM768 at your host. With FrodoKEM-1344 on top, more than 43 KB would travel for the keys of every new connection.
- **You keep things that must stay closed for decades,** such as health records, contracts or research. Then it is worth asking for. Here a few kilobytes do not count.
- **You sell to US national security systems.** There the list says ML-KEM-1024. [FrodoKEM is not on it](/articles/cnsa-2-0/).

Three questions for whoever sells you encryption: Which methods, by name? Do all of them have to fall before a message opens? And can one be replaced without starting over?

## What qID does here, and what it does not

- **It does not protect your data today.** The encryption with three locks is in core 0.8.0, released on 20 December 2026. No live product uses it, not even our own sign-in.
- **A sign-in does not need it.** Signing in is about proving who you are, and that takes a signature. The live one is ML-DSA-44. The big key of FrodoKEM never travels with a sign-in.
- **Two of the three locks are related.** ML-KEM and FrodoKEM both rest on sums with small errors. If somebody solved that puzzle itself, both would open. A place for HQC, from another family, is reserved in the core until the standard is finished.
- **One recovery phrase stands behind all three.** Whoever has your 24 words opens every lock. No math helps against that.
- **The FrodoKEM code is our own.** It agrees with all 200 official test values, and with the original C code in 4 020 random cases. In a browser nobody can promise that a program always takes the same time, and time can give something away. This is one more reason why FrodoKEM never replaces ML-KEM here, but stands next to it.
- **The independent human audit has not happened yet.** Our FrodoKEM is the first thing on its list.
- **What was copied stays copied.** A letter that went out with one lock does not get two more later. [Harvest now, decrypt later](/articles/harvest-now-decrypt-later/).

> We do not say that three locks hold forever. We say that a single mistake should not be enough.

## Read next

- [ML-KEM, ML-DSA and SLH-DSA in plain words](/articles/ml-kem-ml-dsa-slh-dsa/)
- [Harvest now, decrypt later: can a recording of your data be opened one day?](/articles/harvest-now-decrypt-later/)
- [We switched off our own signature scheme](/articles/crypto-agility/)
- For technicians, on postquantum.wiki: [FrodoKEM](https://postquantum.wiki/frodokem) with all sizes, and [KEM combiners](https://postquantum.wiki/kem-combiner)

## Sources

- The encryption, the tests and the times, in our paper (sections 5.5 and 6): [the qID paper (PDF)](/qid-paper.pdf)
- FrodoKEM, page of the team, with the ISO standard: [frodokem.org](https://frodokem.org/)
- Bos and others, the paper from 2016: [eprint.iacr.org/2016/659](https://eprint.iacr.org/2016/659)
- NIST IR 8413, on why FrodoKEM was not chosen, sections 2.3 and 4.3.1: [nvlpubs.nist.gov (PDF)](https://nvlpubs.nist.gov/nistpubs/ir/2022/NIST.IR.8413-upd1.pdf)
- NIST, on HQC: [csrc.nist.gov](https://csrc.nist.gov/projects/post-quantum-cryptography)
- NIST, FIPS 203, on ML-KEM: [csrc.nist.gov](https://csrc.nist.gov/pubs/fips/203/final)
- BSI TR-02102-1, version 2026-01, sections 2.1 and 2.4: [bsi.bund.de](https://www.bsi.bund.de/EN/Themen/Unternehmen-und-Organisationen/Standards-und-Zertifizierung/Technische-Richtlinien/TR-nach-Thema-sortiert/tr02102/tr02102_node.html)
- FrodoKEM as an internet draft, version 04: [datatracker.ietf.org](https://datatracker.ietf.org/doc/draft-longa-cfrg-frodokem/)
- CIRG, first statement on the new lattice research, 30 November 2026: [cirg.org](https://cirg.org/statements/1/)

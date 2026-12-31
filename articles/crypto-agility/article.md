---
title: We switched off our own signature scheme. This is what still worked
seo_title: Crypto agility, tested: we switched off our own scheme | qID
description: What crypto agility means, and what happened when we switched off ML-DSA in our own core on a test chain: 30 of 30 checks, what was not tested, and a script.
summary: Crypto agility means that you can replace a broken cryptographic method without rebuilding everything around it. On 3 December 2026 we tested ours: we switched off ML-DSA, the method that qID signs with every day, on a test chain. Signing in, changing keys and moving coins still worked with the second method, 30 of 30 checks.
qid: The core of qID carries a second way to sign, from another family of math, and we have rehearsed the day on which the first one falls. No live product has that layer yet: the live sign-in rests on ML-DSA-44 alone. [What was not tested](#what-was-not-tested)
date: 2026-12-29
updated: 2026-12-29
checked: 2026-12-23
card_title: We switched off our own signature scheme
card_text: This is what still worked, and what we did not test.
---
## What is crypto agility?

Many cars have a spare wheel in the back. Few people have ever taken it out to see if it holds air.

Crypto agility is the spare wheel for locks. A system has it if one method can be taken out and another one put in, while everything keeps running. That is how NIST describes it, in more careful words, in its paper on the topic.

Almost everybody says they have it. The way to find out is to take a wheel off and drive. So we did.

## Why would a method fall at all?

Because it has happened before, and not only on old methods.

- **SIKE** was a candidate for a post-quantum standard. In 2022 two researchers broke its smallest size in about ten minutes, on a single processor core.
- **Rainbow** was one of three finalists for post-quantum signatures. In 2022 a researcher broke its smallest size on a laptop, in 53 hours on average.
- **SHA-1** went more slowly. The first weakness was published in 2005. NIST wants the last uses gone by the end of 2030.

![SHA-1 on a line of years: a standard since 1995, first weakness in 2005, last uses gone by the end of 2030. The stretch from 2005 to 2030 is marked: 25 years.](sha1.svg "The first crack took one paper. Getting rid of it takes 25 years.")

**And ML-DSA, the method we use?** It is not broken. In November 2026 new research on the math behind it became known. A group of cryptographers looked at it and wrote that the attack falls far short of breaking the current standards. They recommend to go on with the change to post-quantum methods, and to build systems in which one method can be replaced quickly. Our drill tests that last point on ourselves.

> The question is not whether your method is good. The question is what you do on the morning after.

## What we switched off, and what stayed on

The core of qID can sign in two ways. ML-DSA is the everyday one, small and fast. SLH-DSA is the second one, larger and slower. ML-DSA rests on lattices. SLH-DSA needs no lattice, only hash functions. So a discovery about lattices, like the one from November, does not touch it. [The three names in plain words](/articles/ml-kem-ml-dsa-slh-dsa/).

![A panel with four switches. Off: signing with ML-DSA, in all three sizes. On: signing with SLH-DSA, the hash functions, and checking old signatures.](switches.svg "Off means: replaced by a part that refuses and counts every attempt.")

```The setup, 3 December 2026
where     a test chain, thrown away
          afterwards
judge 1   a BTX node, v0.34.16
judge 2   a website that takes only
          hash-based sign-ins
off       signing with ML-DSA-44,
          ML-DSA-65 and ML-DSA-87
when      planned, at block 1 200
```

BTX is the blockchain for which qID makes a post-quantum wallet. Coins on it can have two ways out: the everyday one with ML-DSA, and a second one with SLH-DSA. BTX also has an emergency switch for the day ML-DSA falls: from a set block on, it refuses payments signed with it. Its node, the program that checks the payments, stops taking new ones 960 blocks earlier.

## What still worked

![Seven steps, each with a tick. Judged by the website: sign in, change the key, move an older identity. Judged by the node: spend from a vault, spend two addresses, finish or cancel a swap, save a stuck payment.](steps.svg "Every step was signed with SLH-DSA and judged by the node or the website.")

- **Signing in.** The identity signed in at the website with a hash-based key.
- **Changing the key.** It got a new sign-in key. The old one was refused from then on.
- **Moving an older identity.** It got a new root key and kept its ID. The old root was refused.
- **Paying from a vault.** And from two ordinary addresses in one payment, each address through its second way out.
- **Swaps.** One was completed. Another was cancelled after its time was up, and the coins came back.
- **A payment caught in the middle.** We had sent one with ML-DSA just before the node stopped taking them, and left it unconfirmed. The core built it again with the second method and a higher fee, and that one went through.

**30 of 30 checks passed.** Not one attempt to sign with ML-DSA was counted from that point on.

## How do we know that the test does not fool us?

A test that cannot fail proves nothing. A program could sign in the old way somewhere in the background, swallow the error, and look fine.

So we did two things. The part we put in the place of ML-DSA counts every call, even if the error disappears on the way. And we ran the drill once with a mistake on purpose: we took out the rule that stops the core from using ML-DSA near the switch-off. **That run failed three checks,** each because the core had tried to sign with ML-DSA.

> Run your emergency test once with the emergency part taken out. If it still passes, you have tested nothing.

## What was not tested

This is the more important list.

- **The live sign-in.** Today's qID Login signs with ML-DSA-44, and the layer from this drill is in no product yet. If ML-DSA fell tomorrow, a live sign-in could be forged until that layer is in place. Only the root key above it is hash-based already.
- **A break without warning.** Our switch-off had a date. A real one could begin with somebody who tells nobody.
- **The real BTX network.** There, a switch-off needs a new release of BTX. That is a decision of its team, and we do not belong to it.
- **Coins inside an open swap of the everyday kind.** That lock has no second way out. The swaps in the drill used the hash-based kind.
- **People.** A test chain does not call the support line. Nobody had to read a warning, or find 24 words in a drawer.
- **Other eyes.** We ran the drill ourselves. The independent human audit has not happened yet.

And the second method has a price. On BTX, spending with it counts as about 10 000 vbytes, the unit in which the fee is worked out. One input signed with ML-DSA-44 adds 3 818.

## Try it: switch off your own

This is the drill in small. It runs as it is with Node.js 24.8 or newer. It signs with the first method, switches it off, signs with the second one, and then shows the site an old answer.

```Switch off a signature scheme
import * as c from "node:crypto";
const make = (name) =>
  c.generateKeyPairSync(name);
const keys = {
  first: make("ml-dsa-44"),
  second: make("slh-dsa-sha2-128f")
};
let off = false, tried = 0;
const sign = (kind, text) => {
  if (off && kind === "first") {
    tried++;
    throw Error("switched off"); }
  const key = keys[kind].privateKey;
  const s = c.sign(null, text, key);
  return { kind, sig: s }; };
const answer = (text) => sign(
  off ? "second" : "first", text);
const site = (text, a) =>
  !(off && a.kind === "first") &&
  c.verify(null, text,
    keys[a.kind].publicKey, a.sig);
const q1 = c.randomBytes(32);
const old = answer(q1);
console.log(site(q1, old));
off = true;
const q2 = c.randomBytes(32);
console.log(site(q2, answer(q2)));
console.log(site(q1, old));
console.log(tried);
```

It prints `true`, `true`, `false` and `0`. In words: the first method works, the second one takes over, the old answer is refused, and nobody tried the old way.

Now the counter-check. Replace `off ? "second" : "first"` with `"first"` and run it again. It stops with "switched off". Only now do you know that the switch is real.

## Five questions for your own company

1. **Do we know where we sign and with what?** Without a list there is nothing to replace.
2. **Is the second method already in place?** On the day itself it is too late to install it. And is it from another family of math?
3. **Who decides, and how do customers hear of it?** Our plan has four rules. Facts first, confirmed by two independent cryptographers. One voice. Nobody will ever be asked to type their 24 words anywhere new. And every decision is written down.
4. **What happens to things that are half done?** Payments, contracts and sign-ins that are under way in that minute.
5. **Have we ever switched it off?** Not on paper. In a test, with somebody watching the counter.

One thing no spare wheel can do: call back what was recorded. For encrypted data that somebody has copied already, a change comes too late. [Harvest now, decrypt later](/articles/harvest-now-decrypt-later/).

## What qID does here, and what it does not

- **On Q-Day,** sign-ins built on RSA and elliptic curves can be forged. A qID sign-in is not built on them. The drill was about another day: the one on which our own method falls.
- **In the core, built and rehearsed:** a second, hash-based way to sign in, to change keys and to move BTX.
- **Live today:** a sign-in with ML-DSA-44 under a hash-based root key. The second way to sign in is not live.
- **BTX addresses** made by qID have the second way out built in from the start.
- **Not covered:** your passkey and the cloud that syncs it, the certificate of the website, and wallets for Bitcoin, Solana, Ethereum and NEAR. They can use only what their makers and chains accept.
- **The most likely emergency** is not a break in the math at all, but a mistake in our own code. Our emergency plan says so too. The answer to that one is: fix it, release the fix, and say so.

> We do not promise that nothing will ever break. We have tried out what happens when it does.

## Read next

- [ML-KEM, ML-DSA and SLH-DSA in plain words](/articles/ml-kem-ml-dsa-slh-dsa/)
- [Quantum readiness: what Q-Day does to a company's login, and what to do first](/articles/quantum-readiness/)
- [Is your crypto quantum resistant? A chain-by-chain check](/articles/quantum-resistant-crypto/)
- For technicians, on postquantum.wiki: [cryptographic agility](https://postquantum.wiki/cryptographic-agility), with the rules for protocols

## Sources

- The drill, step by step, in our paper (section 4.5), and the emergency plan (section 7.5): [the qID paper (PDF)](/qid-paper.pdf)
- NIST CSWP 39, update 1, on crypto agility and on SHA-1, June 2026: [nvlpubs.nist.gov (PDF)](https://nvlpubs.nist.gov/nistpubs/CSWP/NIST.CSWP.39-upd1.pdf)
- NIST, on the end of SHA-1, December 2022: [nist.gov](https://www.nist.gov/news-events/news/2022/12/nist-retires-sha-1-cryptographic-algorithm)
- Castryck and Decru, on SIKE, 2022: [eprint.iacr.org/2022/975](https://eprint.iacr.org/2022/975)
- Beullens, on Rainbow, 2022: [eprint.iacr.org/2022/214](https://eprint.iacr.org/2022/214)
- CIRG, first statement on the new lattice research, 30 November 2026: [cirg.org](https://cirg.org/statements/1/)
- BTX, on its two signatures: [protocol](https://github.com/btxchain/btx/blob/main/doc/btx-protocol.md)

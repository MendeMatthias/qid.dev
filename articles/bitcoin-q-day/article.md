---
title: Q-Day and Bitcoin: which coins would be at risk, and what holders can do
seo_title: Q-Day and Bitcoin: which coins would be at risk? | qID
description: Which Bitcoin addresses show their public key today, how many coins that is, what BIP 360, 361, 362 and 363 propose, and what holders can do now.
summary: Coins are at risk on Q-Day if their public key is already on the chain. In November 2026 that was true for about one bitcoin in three, mostly because an address had been used again. No quantum computer can use it today. Holders can take a fresh address for every payment and be ready to move once Bitcoin has a new kind of signature.
qid: qID cannot make bitcoin quantum resistant. Only the Bitcoin network can, with a new kind of signature, and it has none yet. The Bitcoin wallet that comes with a qID uses the classic keys of today and is labelled that way. [What qID does, and what not](#what-qid-does-here-and-what-it-does-not)
date: 2026-12-31
updated: 2026-12-31
checked: 2026-12-24
card_title: Q-Day and Bitcoin
card_text: Which coins would be at risk, and what holders can do.
---
## Is Bitcoin in danger because of quantum computers?

Not today. No computer exists that could do it. On [Q-Day](/articles/what-is-q-day/) some coins would be at risk and others not. Bitcoin itself would not stop, and [mining is not the weak spot](https://postquantum.wiki/quantum-mining).

The weak spot is the signature. Coins move when somebody signs with the private key, and the network checks it with the public key. A large quantum computer could work back from the public key to the private one. Its owner could then sign like the holder, and the network could not tell the difference.

So everything depends on one question: **has anybody ever seen your public key?** If not, there is nothing to start from.

[How large that computer would have to be](/articles/what-is-q-day/) is in our first article. This page is not advice to buy, sell or hold anything.

## Which coins show their key today?

Somebody counted. The census looks at all bitcoin that existed at block 975 019, in November 2026. That was 20.1 million.

![Three bars, drawn to scale. No key found on the chain: 12.9 million bitcoin, 64.4 percent. Key shown when the address was used to pay: 5.2 million, 26.0 percent. Key in the chain from the first day: 1.9 million, 9.6 percent.](census.svg "Most of the visible keys are visible because an address was used again.")

The last two bars together are 35.6 percent, or about one bitcoin in three. The count includes addresses with several keys, once their rules for spending are public. A second person counted in another way a few weeks later and came to 36.1 percent. BIP 361, one of the proposals further down, says more than 34 percent for March 2026.

Your address tells you which kind you have:

| Address starts with | Key visible? | Bitcoin there |
|---|---|---|
| `bc1q` | After the first payment out | 10.0 million |
| `1` | After the first payment out | 4.5 million |
| `3` | After the first payment out | 3.7 million |
| `bc1p` | From the first day | 0.2 million |
| No address, early coins | From the first day | 1.7 million |

The first three show only a fingerprint of the key, or of the rules for spending. The key itself comes out when you pay from the address. The last two carry the key openly. The early coins come from the first years, when a payment went straight to a key.

`bc1p` is Taproot, in use since 2021. Its makers put the key into the address on purpose, because that saves space. [Why they decided so](https://postquantum.wiki/taproot-quantum-exposure) is on postquantum.wiki.

### Try it: read the key out of an address

This runs as it is with Node.js and needs no internet. The two addresses are the examples from Bitcoin's own documents, BIP 86 and BIP 84. They belong to a public example, so never send anything to them.

```What is inside a Bitcoin address
const abc =
"qpzry9x8gf2tvdw0s3jn54khce6mua7l";
const inside = (...parts) => {
  const a = parts.join("");
  const bits = [...a.slice(4, -6)]
    .map((c) => abc.indexOf(c)
      .toString(2).padStart(5, "0"))
    .join("");
  const hex = bits.match(/.{8}/g)
    .map((b) => parseInt(b, 2)
      .toString(16)
      .padStart(2, "0"));
  console.log(hex.length, "bytes");
  console.log(hex.join("")); };
inside("bc1p5cyxnuxmeuwuvkwfem96lq",
  "zszd02n6xdcjrs20cac6yqjjwu",
  "dpxqkedrcr");
inside("bc1qcr8te4kr609gcawutmrza0",
  "j4xv80jy8z306fyu");
```

The first one gives 32 bytes that begin with `a60869f0`. That is the public key itself. The second one gives 20 bytes that begin with `c0cebcd6`. That is a fingerprint, and no way leads back from it to the key.

## Why is it a problem to use an address twice?

Because the first payment out shows the public key, and from then on everybody can look it up. Nobody can use it today. After Q-Day, a large quantum computer could work out the private key from it, and whatever still lies on this address, or arrives there later, would be at risk.

It often happens without anybody noticing. You have 1 bitcoin and pay 0.3. The rest comes back to you as change. The question is where to.

![Two rows. In the first, you have 1 bitcoin with a hidden key, you pay 0.3 and the key is shown, and the 0.7 left goes back to the same address, where the key is known. In the second, the 0.7 goes to a fresh address, where the key is hidden.](change.svg "The same payment twice. The only difference is where the rest goes.")

Many wallets take a fresh address for the change by themselves. bitcoin.org recommends new addresses for another reason as well: with a new one each time, not everybody can see what belongs together.

A key can also get out without any payment:

- **You signed a message** with the address, to prove that it is yours. Whoever has the signature can read the public key from it.
- **You gave away your xpub.** That is the long code with which a portfolio app or an accounting tool can watch your wallet. All the public keys of that account follow from it, also those of addresses you have never used.

The census sees neither of these. It only knows the chain.

### Is a fresh address safe, then?

Safer, but not for good. When you pay, the key is visible while the payment waits for its block, usually for around ten minutes. A very fast quantum computer could try to use that moment. No kind of address that Bitcoin has today helps against it. That takes a new kind of signature.

## What do Bitcoin's own proposals say?

BIP stands for Bitcoin Improvement Proposal. We read these on 24 December 2026. **None of them is switched on, and all are drafts.**

![Three questions, each with its proposal and its state. Where do coins go? BIP 360, a new kind of address, draft. How do you sign? BIP 363, a new signature, draft. What about old coins? BIP 361, an end date for old signatures, draft. Below: switched on so far, nothing.](plans.svg "Three questions, and so far no answer that is in force.")

- **BIP 360: a new kind of address.** It works much like Taproot, but without the key in the open. Its authors say plainly that this helps only against attacks on keys that are visible for a long time. It brings no new signature. Such addresses would start with `bc1z`. The text was last changed on 18 December 2026.
- **BIP 363: a new signature.** It is called SHRINCS and rests on hash functions only. It was handed in on 10 December 2026 and has not been accepted into the collection yet. The smallest signature takes 548 bytes, against 64 today.
- **BIP 361: an end for the old signatures.** It has two steps. About three years after the start, nobody could send to old addresses any more. Two years later, old coins could be moved only with an extra proof. It needs a new signature first, and it does not name one.
- **BIP 362: a common language.** It sorts coins by how visible their key is, so that all wallets give the same answer. It changes no rule. It is waiting to be accepted, too.

In December things sped up. On 3 December nine well-known Bitcoin developers wrote that new signatures are now their top priority. They want to have proposals ready by the end of January 2027. A first design followed on 7 December. After many comments the group changed it, and since 17 December it is called Waystone.

The reason they give is not only the quantum computer. They point to discoveries that the US government spoke of on 2 December. Two AI companies, Anthropic and OpenAI, say that their researchers found weaknesses in the math under some of the cryptography that protects the internet. They have not published how, and they say that it is no immediate threat to the public. The nine developers write that they know of no concrete attack.

On 16 and 30 December two Ethereum researchers claimed more attacks on elliptic curves. The second claim is about the curves P-384 and P-521 and comes from a group that works with AI. The details are not published, and nobody has confirmed them. We know of no confirmed attack that breaks Bitcoin's keys today.

### Would Waystone make bitcoin quantum resistant?

It could, but not by itself. Waystone takes the new address from BIP 360 and lets every wallet choose how it signs: with SHRINCS, with a larger elliptic curve called P-521, or with both.

The difference matters. P-521 is there in case today's smaller curve turns out to be weaker than people thought. It does not hold against a large quantum computer, because it is an elliptic curve, too. SHRINCS is made to hold. So a `bc1z` address alone would not tell you that coins are ready for Q-Day. You would have to know which signature your wallet uses.

### Why does Waystone leave out ML-DSA?

ML-DSA is the standard from NIST that a qID sign-in uses today, so the question matters to us. **It is not broken.** In November 2026 new research on the math behind it became known. A group of cryptographers looked at it and wrote that the attack falls far short of breaking the current standards. That includes ML-DSA-44, the smallest size and the one our sign-in uses. They still advise to take the largest size that fits, and to build systems in which one method can be replaced quickly.

Bitcoin's developers are careful because of how a blockchain works. Once Bitcoin relies on a method, it is very hard to get rid of it again. So they do not want to fix the sizes for ML-DSA in a hurry, and for Q-Day they begin with hash functions. They think that other methods will probably follow.

A sign-in is easier to change. The app and the website need an update, and no coin has to move. The core of qID has a second method ready for that day, and it rests on hash functions as well. We have [rehearsed the switch](/articles/crypto-agility/), but no live product has it yet.

### What happens to coins that nobody moves?

This is the hardest question, and it is open. Whoever has lost the key cannot move the coins to a new address. That leaves two bad choices: somebody with a quantum computer takes them one day, or the network locks them.

BIP 361 wants to lock them, with a way back for holders who can prove more than the key. Another idea, called Hourglass, would let the oldest coins out only slowly. The group of developers takes no side on this and works on the new address type alone.

## What can holders do now?

1. **Take a fresh address for every payment you receive.** Many wallets offer one each time. Do not give out the old one again.
2. **Empty an address when you pay from it.** Do not leave a rest behind, and do not send the change back to it. A good wallet does this for you.
3. **Think about who has your xpub.** For coins that are meant to lie for decades, give it to nobody.
4. **Be able to move.** If a new kind of address comes, every holder has to send their coins there themselves. Know where your recovery phrase is, and check that somebody could do it if you cannot.
5. **Ask the maker of your wallet** what they plan, and with which signature. If your coins are at an exchange, it holds the keys, and the question goes there.
6. **Never type your recovery phrase into a website,** whatever it promises. As the drafts stand, the move will be a normal payment to a new address that your own wallet makes. Nobody needs your 12 or 24 words for a "quantum update".

### Do I have to move my coins today?

No. No computer can use a visible key today. BIP 362 does advise moving coins with a visible key, as soon as there is a place you trust. But every payment costs a fee, everybody can see it, and a mistake cannot be undone. If you do it, do it calmly, and with a small amount first.

### Is there already a quantum resistant way to hold bitcoin?

Not on the Bitcoin network. It accepts only signatures that rest on an elliptic curve. An app can store your keys in a better way, but it cannot change what the network accepts. If somebody sells you a "quantum-proof Bitcoin wallet", ask which signature the network checks.

## What qID does here, and what it does not

- **qID does not protect bitcoin from Q-Day.** The Bitcoin wallet that comes from the 24 words of a qID uses the same classic keys as any other. It is in beta on bonuz ID.
- **It has a single address,** always the same one. That is simple, but it is the opposite of the first rule above. To receive often, or to keep coins for a long time, take a wallet that makes fresh addresses.
- **BTX is not Bitcoin.** It is a chain of its own with coins of its own, although the names look alike. It is small and young, and it began in 2026 with the kind of signature that Bitcoin is still discussing: ML-DSA-44. qID makes a wallet for it. That does nothing for your bitcoin. Its addresses start with `btx1z`, not with `bc1z`.
- **What qID is for is the sign-in.** On Q-Day, sign-ins built on RSA and elliptic curves can be forged. A qID sign-in is not built on them.
- **The independent human audit has not happened yet.**

> For your sign-in you can choose a new signature today. For your bitcoin, the network has to choose first.

## Read next

- [Is your crypto quantum resistant? A chain-by-chain check](/articles/quantum-resistant-crypto/)
- [What is Q-Day? What breaks, what does not, and when](/articles/what-is-q-day/)
- On postquantum.wiki: [Is Bitcoin quantum safe?](https://postquantum.wiki/is-bitcoin-quantum-safe), with the sizes of the machines, and more about [BIP 360](https://postquantum.wiki/bip-360) and [BIP 361](https://postquantum.wiki/bip-361)
- On pq-wallet.com: [What is a post-quantum wallet?](https://pq-wallet.com/learn/post-quantum-wallet)

## Sources

- The census at block 975 019, 18 November 2026, and the second count of 5 December in the same thread: [delvingbitcoin.org](https://delvingbitcoin.org/t/how-much-btc-sits-behind-keys-or-scripts-already-on-chain-block-975-019/3088)
- [BIP 360](https://github.com/bitcoin/bips/blob/master/bip-0360.mediawiki), version 0.13.0, with the list of address types, and [BIP 361](https://github.com/bitcoin/bips/blob/master/bip-0361.mediawiki)
- Not accepted into the collection yet: [BIP 362](https://github.com/bitcoin/bips/pull/2294), on visible keys and what to do, and [BIP 363](https://github.com/bitcoin/bips/pull/2407), on SHRINCS
- [BIP 341](https://github.com/bitcoin/bips/blob/master/bip-0341.mediawiki), on why Taproot shows the key, and the example addresses in [BIP 84](https://github.com/bitcoin/bips/blob/master/bip-0084.mediawiki) and [BIP 86](https://github.com/bitcoin/bips/blob/master/bip-0086.mediawiki)
- Statement of nine developers, 3 December 2026: [delvingbitcoin.org](https://delvingbitcoin.org/t/joint-statement-on-post-quantum-signature-prioritization/3166), and the design of 7 December: [delvingbitcoin.org](https://delvingbitcoin.org/t/design-for-a-bitcoin-cryptography-upgrade/3338)
- Waystone, 17 December 2026, with the choice of signatures and the reasons against ML-DSA for now: [delvingbitcoin.org](https://delvingbitcoin.org/t/waystone-bitcoin-cryptography-upgrade-proposal/3789)
- Bitcoin Optech, the year 2026 in review, with the sizes and Hourglass, 18 December 2026: [bitcoinops.org](https://bitcoinops.org/en/newsletters/2026/12/18/)
- CIRG, first statement on the new research on lattices, the math behind ML-DSA, 30 November 2026: [cirg.org](https://cirg.org/statements/1/)
- Anthropic and OpenAI, joint statement, December 2026: [anthropic.com](https://www.anthropic.com/news/joint-statement-cryptography)
- Justin Drake in a webinar on 16 December 2026, as reported, read on 31 December: [theblock.co](https://theblock.co/news/ecosystems/2026-12-17-ethereum-foundation-researchers-found-a-much-more-devastating-attack-on-elliptic-curve-cryptography-justin-drake-says-455926)
- Antonio Sanso, 30 December 2026, read on 31 December: [x.com](https://x.com/asanso/status/2138232605560439034)
- bitcoin.org, on new addresses: [bitcoin.org](https://bitcoin.org/en/protect-your-privacy)
- The Bitcoin wallet of a qID, in our paper (section 10): [the qID paper (PDF)](/qid-paper.pdf)

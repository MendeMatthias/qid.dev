---
title: Is your crypto quantum resistant? A chain-by-chain check
seo_title: Quantum resistant crypto: a chain-by-chain check | qID
description: Thirteen blockchains and what their own documents say about post-quantum signatures, read on 23 and 24 December 2026. With three questions for any other coin.
summary: For most coins the answer today is no. A normal account on Bitcoin, Ethereum, Solana or the XRP Ledger signs with an elliptic curve, and a large quantum computer could forge that. On BTX and QRL the normal signature is already post-quantum. On Algorand, Aptos, NEAR and Sui you can switch your account yourself, and on Zcash you can move your coins to a new kind of address. No such computer exists yet, and the plans change every month.
qid: qID cannot change what a chain accepts. It makes a post-quantum wallet for BTX. Its wallets for Bitcoin, Solana, Ethereum and NEAR use the classic keys of today, and a qID does not make those coins quantum resistant. [What qID does, and what not](#what-qid-does-here-and-what-it-does-not)
date: 2026-12-28
updated: 2026-12-28
checked: 2026-12-24
card_title: Is your crypto quantum resistant?
card_text: Thirteen chains, and what their own documents say.
---
## The check in one table

We opened the documents of thirteen chains on 23 and 24 December 2026 and looked up one thing: which key moves the coins of a normal account? The order is the alphabet, not a ranking.

| Chain | A normal account signs with | A post-quantum key? |
|---|---|---|
| Algorand | Ed25519 | yes, if you switch |
| Aptos | Ed25519 | yes, if you switch |
| Bitcoin | ECDSA, Schnorr | drafts, no date |
| BTX | ML-DSA-44 | yes, always |
| Cardano | Ed25519 | open, no date |
| Ethereum | ECDSA | planned for 2027 |
| NEAR | Ed25519 | yes, if you switch |
| QRL | XMSS | yes, always |
| Solana | Ed25519 | planned, February 2027 |
| Sui | Ed25519, ECDSA | yes, if you switch |
| TON | Ed25519 | you can file a backup |
| XRP Ledger | ECDSA, Ed25519 | planned for 2027 |
| Zcash | ECDSA | yes, at a new address |

Ed25519, ECDSA and Schnorr all rest on an elliptic curve. Those are the ones [Q-Day](/articles/what-is-q-day/) breaks. ML-DSA, SLH-DSA, Falcon and XMSS do not.

Some lists call a coin quantum-proof. We say quantum resistant, because nobody can prove that a method holds forever.

Two things first. We build tools for BTX and we like it, so weigh our words about it. We are not affiliated with its team. And nothing here is advice to buy or sell. A good signature does not make a good investment.

## Three questions for any coin

Your coin is not on the list? Ask these three. The answers are in the documents of the chain, not in its advertising.

![Three questions, one under the other, each with the answer you want. Which key signs? A post-quantum one. Can everyone see my public key? Not yet. Does the old key still work? No, it is switched off.](questions.svg "Only if the third answer is right does the first one count.")

1. **Which key signs?** Look for the names above. "Quantum-ready" is not an answer. The name of a method is.
2. **Can everyone already see your public key?** A quantum computer works from the public key to the private one. As long as nobody has seen the public key, there is nothing to start from.
3. **Does the old key still work?** This is the one that most lists leave out. More on it below.

## Your address may already show your key

On some chains your address is your public key, only written differently. Whoever knows your address has what a quantum computer needs. On others the address is a fingerprint of the key, and the key itself comes out when you first send something.

![Two rows. In the first, the address is the key: it is visible from the first day. In the second, the address is a fingerprint: the key is hidden until the first payment out, and visible after it.](address.svg "Same coins, different start. After the first payment out, both are visible.")

- **The address is the key:** Solana, normal Algorand addresses, and Bitcoin addresses that start with `bc1p`.
- **The address is a fingerprint:** Bitcoin addresses that start with `1`, `3` or `bc1q`, and those of Cardano, Ethereum, Sui and the XRP Ledger.

You can check the first case. This runs as it is with Node.js and reads the key out of a Solana address. We made the address for this article and threw its private key away.

```Read the key out of an address
import * as c from "node:crypto";
const abc = "123456789ABCDEFGHJK" +
  "LMNPQRSTUVWXYZabcdefghijk" +
  "mnopqrstuvwxyz";
const address =
  "4cgyz18WuXEfJpVXV7FFhs" +
  "FLiQbhd1dj1PvYtGXsbhAg";
let n = 0n;
for (const letter of address)
  n = n * 58n +
    BigInt(abc.indexOf(letter));
const key = n.toString(16)
  .padStart(64, "0");
const der = Buffer.from(
  "302a300506032b6570032100" + key,
  "hex");
const read = c.createPublicKey({
  key: der,
  format: "der", type: "spki" });
console.log(read.asymmetricKeyType);
console.log(key);
```

It prints `ed25519` and a key that begins with `35b798ef`. No network, no trick. The address was the key all the time.

**What follows for Bitcoin:** do not use an address a second time. After the first payment out, its key is public, and whatever arrives there later lies behind a key that everybody knows. postquantum.wiki has [the full table of Bitcoin address types](https://postquantum.wiki/is-bitcoin-quantum-safe).

## Chain by chain

Each entry says what the chain's own documents or its code say. The links are under Sources. We read them on 23 and 24 December 2026. They change often, so open the link before you rely on a line.

- **Algorand.** A normal address is an Ed25519 key. Since version 42 of the network rules, a Falcon-1024 key can run an account, and an existing account can be handed over to one and keep its address. The main network was on version 43 when we asked it. The documents also say that for most accounts it is too early, because not every wallet can do it yet. The NIST standard for Falcon is still a draft.
- **Aptos.** Ed25519 is the default. An account can also sign with SLH-DSA-SHA2-128s, which rests on hashes only. The main network has accepted such keys since 21 December 2026. One such signature takes 7 856 bytes, against 64 for Ed25519. ML-DSA-44 is in the code as well, but its switch was still off.
- **Bitcoin.** ECDSA and Schnorr, on the same curve. Two proposals are in the official collection, and both say "Draft". BIP 360 adds an address type that keeps the key hidden until you spend. It brings no new signature. BIP 361 would retire the old signatures step by step, over about five years, once a post-quantum one exists. A proposal for such a signature, SHRINCS, was handed in on 10 December 2026 and is waiting to be accepted into the collection.
- **BTX.** ML-DSA-44 for every payment, and a second key from another family, SLH-DSA, as a way out. It accepts no elliptic-curve signature. **Its limits:** the network is young, and far less computing power protects it than Bitcoin, so somebody could rewrite recent blocks more cheaply. Its hidden payments were closed at block 199 300, and what was still in there counts as lost. And if ML-DSA fell one day, switching it off would need a new release of the BTX software.
- **Cardano.** Ed25519. In its public list of proposals, two problem statements on post-quantum signatures are marked "Open", and one proposal for smart contracts is marked "Proposed". We found no chosen method and no date there. The press reports a new roadmap. We did not find the original, so it does not count here.
- **Ethereum.** ECDSA. The plan is that accounts can choose a quantum-safe signature with an upgrade called Hegotá, the one after the next. The Ethereum Foundation would like it in the first quarter of 2027. The page of the upgrade currently expects it in the second. No date is confirmed.
- **NEAR.** Mostly Ed25519. An account can hold several keys, and since version 85 of the network rules one of them can be ML-DSA-65. The main network was on version 89 when we asked. The chain stores only a fingerprint of the new key.
- **QRL.** XMSS, which rests on hashes, from the first block on. The price: each key signs a limited number of times, 1 024 by default, and never twice from the same place, so the wallet has to keep count. A version 2.0 is announced and was not out yet.
- **Solana.** The address is the Ed25519 key. ML-DSA-44 for normal accounts is planned for February 2027, and the page says "In Development". Some wallets that are programs, such as Squads, already check post-quantum signatures today. The fee for each payment is still signed with Ed25519.
- **Sui.** Ed25519 or ECDSA. Since 9 December 2026, with version 145 of the network rules, an account can sign with ML-DSA-65. An old address can stay as it is: its owner adds the new key and then takes the old one out. Wallets have to support this first.
- **TON.** Ed25519. Since December 2026 two wallets can file the fingerprints of two post-quantum backup keys on the chain. The standard says plainly that it does not define how a recovery would work, and that it guarantees none.
- **XRP Ledger.** ECDSA by default, or Ed25519. On the day we looked, Ripple and the XRPL Foundation wrote that post-quantum signatures should be ready for a vote by the end of March 2027, with the move of the main network through 2027. An account can already change its key and keep its address.
- **Zcash.** ECDSA for open payments. Since 17 December 2026, coins can also go to a new kind of address that opens only with a hash-based signature, called Bonsai. Zcash built it itself from SPHINCS+, the method behind SLH-DSA, and its specification is still marked "Draft". One signature takes 7 812 bytes. Hidden payments still rest on an elliptic curve. The newest pool for them is built so that its coins could be recovered later.

## A new key next to the old one is not enough

Say Anna's account gets a post-quantum key in 2027. She feels safe. But her old key still works. An attacker with a quantum computer does not touch the new one. They take the old one.

![Two accounts. In the first, a new key was added and the old key still works: the attacker uses the old one. In the second, the old key was removed: there is nothing left to forge.](doors.svg "A second door with a better lock does not help while the first one is open.")

Ethereum's own page says it like this: the original key has to be retired as well. Sui's page is just as clear: an address is safe only when every old key has been taken out. Algorand's documents name a trap of the same kind. If you close such an account completely and use the address again later, the old Ed25519 key is back in charge.

> A new key alone does not make an account quantum resistant. It is resistant once the old key no longer works.

On BTX and QRL the question does not come up. There never was an old key.

## BTX, the underdog on this list

You have probably never heard of BTX. When we looked, 53 people had starred its code on GitHub. For Bitcoin it was more than 92 000. And still, on the question of this article, the small one came early. Of all the chains on this list, only QRL gave every account a post-quantum key before BTX did.

BTX started in 2026 from Bitcoin Knots, a version of Bitcoin's own program code, and changed what a quantum computer would break. Its first block carries the fingerprint of a sentence: "BTX P2MR Genesis - Quantum Safe Since Block 0". Three things follow from that start:

- **Nothing to move.** The big chains have to bring their old accounts to new keys, one owner at a time. BTX has never accepted an elliptic-curve key, so nobody has to be asked.
- **Two locks from two families.** A normal BTX address has an ML-DSA key for every day and an SLH-DSA key as a way out. We found no other chain on this list that gives its normal address both.
- **Room for one more.** The rules already keep a place free for a third method, Falcon.

That is a choice for the long run, and it has a price today: a signature takes 2 420 bytes instead of 64, and every payment carries that weight. Early is also not the same as proven. BTX is young, few people watch over it, and its limits stand in the list above.

> With its signatures, BTX began where the big chains want to arrive.

## What this check leaves out

- **How the chain agrees on its blocks.** On many chains the validators sign with elliptic curves too. That is a second piece of work. Ethereum plans it separately. Solana wants a first protection for it in February 2027 as well, and the full change by the end of 2027.
- **Tokens and bridges.** A token is moved with the signature of the chain it lives on. A coin called "quantum" on Ethereum is moved with ECDSA like all others. Bridges and issuers have keys of their own.
- **Coins at an exchange.** There the exchange holds the keys. Ask it, not the chain.
- **The new methods are young.** ML-DSA and SLH-DSA became standards in 2024. Post-quantum does not mean proven for all time. [What falls with what](/articles/ml-kem-ml-dsa-slh-dsa/).

## What to do now

1. **Do not hurry.** No quantum computer can do this today. Ethereum, Solana and the XRP Ledger all write that holders do not need to act now.
2. **Do not fall for helpers.** Nobody needs your 24 words to make your wallet quantum safe. Ethereum's page calls that a scam, and it is one on every chain.
3. **On Bitcoin, use a fresh address each time.** Then the key behind the rest of your coins stays hidden. Our own Bitcoin wallet cannot do that: it has a single address.
4. **Follow your wallet, not the headlines.** When your chain offers a new key, the update comes through your wallet. Then ask the third question: is the old one off?

## What qID does here, and what it does not

- A [qID](/for/) makes many keys from one seed. One of them is a BTX wallet. It signs with ML-DSA-44 and has a second way out with SLH-DSA.
- From the same seed, the core can make wallets for Bitcoin, Solana, Ethereum and its relatives, and NEAR. **All of those are classic keys.** NEAR already takes ML-DSA-65, and our wallet for it does not use that yet.
- Signing in and paying use different keys. The key that signs you in cannot move a coin.
- The independent human audit has not happened yet. Keep amounts small.

> A wallet can be no stronger than the signature its chain accepts. No app can change that, and ours cannot either.

## Read next

- [What is Q-Day? What breaks, what does not, and when](/articles/what-is-q-day/)
- [ML-KEM, ML-DSA and SLH-DSA in plain words](/articles/ml-kem-ml-dsa-slh-dsa/)
- [24 words: what they open, and how to keep them](/24-words/)
- For technicians, on postquantum.wiki: [post-quantum blockchains](https://postquantum.wiki/post-quantum-blockchains) and [BTX](https://postquantum.wiki/btx), with sizes and limits

## Sources

- Algorand: [post-quantum accounts](https://dev.algorand.co/concepts/accounts/post-quantum/), and the [network rules by version](https://github.com/algorand/go-algorand/blob/master/protocol/consensus.go)
- Aptos: [accounts](https://aptos.dev/network/blockchain/accounts), [switches 107 and 133 in the code](https://github.com/aptos-labs/aptos-core/blob/main/types/src/on_chain_config/aptos_features.rs), and [the proposal that turned on 107](https://github.com/aptos-foundation/mainnet-proposals/pull/239)
- Bitcoin: [BIP 360](https://github.com/bitcoin/bips/blob/master/bip-0360.mediawiki) with the table of address types, [BIP 361](https://github.com/bitcoin/bips/blob/master/bip-0361.mediawiki), and the [proposal for SHRINCS](https://github.com/bitcoin/bips/pull/2407)
- BTX: [README](https://github.com/btxchain/btx/blob/main/README.md), [protocol](https://github.com/btxchain/btx/blob/main/doc/btx-protocol.md), and [the first block in the code](https://github.com/btxchain/btx/blob/main/src/kernel/chainparams.cpp)
- Cardano: [CPS-0027](https://github.com/cardano-foundation/CIPs/tree/master/CPS-0027), [CPS-0030](https://github.com/cardano-foundation/CIPs/tree/master/CPS-0030), [CIP-0206](https://github.com/cardano-foundation/CIPs/tree/master/CIP-0206), and [addresses, CIP-0019](https://github.com/cardano-foundation/CIPs/tree/master/CIP-0019)
- Ethereum: [quantum resistance](https://ethereum.org/roadmap/security/quantum-resistance/), [Hegotá](https://ethereum.org/roadmap/hegota/) and [accounts](https://ethereum.org/developers/docs/accounts/)
- NEAR: [access keys](https://docs.near.org/protocol/accounts-contracts/access-keys) and [network rules by version, 2.13.0](https://github.com/near/nearcore/blob/2.13.0/core/primitives-core/src/version.rs)
- QRL: [one-time keys](https://docs.theqrl.org/build/fundamentals/ots-keys), [what QRL is](https://docs.theqrl.org/what-is-qrl), and [the first page](https://www.theqrl.org/) on version 2.0
- Solana: [post-quantum transaction signing](https://solana.com/upgrades/post-quantum-transaction-signing), and the [plan of 17 December 2026](https://solana.com/news/solana-accelerates-post-quantum-roadmap-to-february-including-consensus)
- Sui: [post-quantum signatures](https://docs.sui.io/develop/transactions/transaction-auth/post-quantum-signatures), and the [release with version 145](https://github.com/MystenLabs/sui/releases/tag/mainnet-v1.85.3)
- TON: [TEP-911](https://github.com/ton-blockchain/TEPs/blob/master/text/0911-post-quantum-backup-commitments.md) and [docs.ton.org](https://docs.ton.org/)
- XRP Ledger: [post of 23 December 2026](https://github.com/XRPLF/xrpl-dev-portal/blob/master/blog/2026/accelerating-post-quantum-readiness-on-xrpl.md) and [cryptographic keys](https://xrpl.org/docs/concepts/accounts/cryptographic-keys)
- Zcash: [the upgrade NU8, ZIP 280](https://zips.z.cash/zip-0280), [the new addresses, ZIP 273](https://zips.z.cash/zip-0273), [Bonsai, ZIP 274](https://zips.z.cash/zip-0274), and [recovery of hidden coins, ZIP 2005](https://zips.z.cash/zip-2005)
- What qID protects, and what is not done yet: [qid.dev/faq](/faq/)

---
title: ML-KEM, ML-DSA and SLH-DSA in plain words
seo_title: ML-KEM, ML-DSA and SLH-DSA in plain words | qID
description: What ML-KEM, ML-DSA and SLH-DSA do, which old methods they replace, how big their keys and signatures are, and what each one rests on.
summary: ML-KEM lets two computers agree on a secret key, so that nobody else can read what they send. ML-DSA and SLH-DSA sign, so that the other side can check who it was and that nothing was changed. NIST published all three in August 2024, to take over from RSA and elliptic curves before a quantum computer can break those.
qid: qID signs you in with ML-DSA-44, and a key of the SLH-DSA kind vouches for it. So when RSA and elliptic curves fall, a qID sign-in does not fall with them. ML-KEM is in qID's core, but no live product uses it yet. [What is live, and what is only in the core](#what-qid-uses-today-and-what-is-only-in-the-core)
date: 2026-12-26
updated: 2026-12-26
checked: 2026-12-23
card_title: ML-KEM, ML-DSA and SLH-DSA: who does what?
card_text: The three new standards in plain words.
---
## One sign-in, three jobs

Anna signs in at shop.example, our invented coffee shop. It takes a second. In that second three different things have to go right.

| Job | New | Takes over from |
|---|---|---|
| Browser and shop agree on a secret key, so nobody can read along | ML-KEM | X25519, RSA |
| Anna proves that it is her | ML-DSA | ECDSA, RSA |
| A key that has to last for years vouches for another key | SLH-DSA | The same, when size matters less |

The old methods in the last column all rest on two puzzles that a large quantum computer can solve. The day that happens is called [Q-Day](/articles/what-is-q-day/). The three new ones rest on other puzzles.

## How to read the names

The names look like a wall of letters. They are a small table.

![A table with two columns and two rows. Columns: agree on a key, KEM, and sign, DSA. Rows: noisy sums, ML, and hash functions, SLH. ML-KEM agrees on a key with noisy sums. ML-DSA signs with noisy sums. SLH-DSA signs with hash functions. The fourth field, a key from hash functions, has no standard.](names.svg "The end of the name says the job. The start says the math.")

- **KEM** means key encapsulation mechanism: a way to agree on a key.
- **DSA** means digital signature algorithm: a way to sign.
- **ML** means module lattice. That is a grid of numbers, and the puzzle is a set of sums with small errors in them.
- **SLH** means stateless hash-based. It needs nothing but hash functions, the fingerprints of data.

### What is the difference between Kyber and ML-KEM?

Kyber is the name from NIST's competition, and ML-KEM is the finished standard that was made from it. A few steps were changed on the way, so old Kyber and ML-KEM do not understand each other. The other two have older names as well: ML-DSA comes from Dilithium, and SLH-DSA comes from SPHINCS+.

## How ML-KEM works: agree on a secret while everybody listens

Here is the idea with numbers small enough for paper. Only the last three digits count. The browser keeps two secret numbers, 3 and 5. It shows two sums, and it has put a small error into each: 1 in the first, 2 in the second.

```What the browser shows, and how it was made
417 x 3 + 262 x 5 + 1 = 2562, so 562
138 x 3 + 755 x 5 + 2 = 4191, so 191
```

The shop wants to send a secret 1. It adds up the two lines and puts 500 on top of the result. For a 0 it would leave the result as it is.

```The answer of the shop
417 + 138        =  555
262 + 755        = 1017, so 017
562 + 191 + 500  = 1253, so 253
```

The browser takes out its own part, because only it knows 3 and 5. Only the last three digits count, so it is free to read 253 as 1253.

```What the browser finds
555 x 3 + 17 x 5 = 1750, so 750
1253 - 750 = 503, near 500: it is 1
```

The 3 that is left over is the two small errors. They do not disturb the browser. They disturb everybody else: without errors, two such lines are school math. With them you have to search.

![Four steps. The browser keeps 3 and 5 and shows two sums. The shop adds them and hides a 1. It sends 555, 017, 253. The browser takes its part out and finds the 1. A listener sees both messages, but not 3 and 5.](agree.svg "The idea in small. The real numbers fill a page.")

Two secret numbers are quickly found by trying. ML-KEM-768 has 768 of them, and that is where its number comes from. The real method also mixes the lines at random and adds new errors to the answer. Our small one does not, so a listener could simply add up the two lines as well.

The result is always the same size: 32 bytes that both sides know. ML-KEM does nothing more. It does not encrypt your message. That is done afterwards with these 32 bytes, by a method such as AES.

## ML-DSA: sign with the same kind of sums

ML-DSA turns the idea around. It rests on the same puzzle as ML-KEM and on a close relative of it. Anna's device keeps the secret numbers, and the shop has the sums. When Anna signs in, the shop sends a question that is used only once. Her device answers it in a way that only works with the secret numbers, and that does not give them away.

The question is mixed into the answer. If somebody changes one letter of it, the check fails. That is why a recorded sign-in is worth nothing the next day.

This is the method you will meet most for signing. NIST calls it the primary standard for signatures. The number tells you the size of the grid: ML-DSA-44 is 4 by 4, ML-DSA-87 is 8 by 7. More about the three sizes is in [our article on CNSA 2.0](/articles/cnsa-2-0/#ml-dsa-44-65-and-87-what-is-the-difference).

## SLH-DSA: sign with nothing but fingerprints

A hash function makes a short fingerprint of any text. From the fingerprint nobody gets back to the text. That alone is enough to sign.

Say Anna has to answer yes or no tomorrow, and it must be impossible to fake her answer. Today she writes two notes, keeps them secret, and shows only their fingerprints.

```Two notes and their fingerprints (SHA-256)
yes: 58213   b144e9c14df43a0d...
no: 90467    543b0fbb202ccc73...
```

Tomorrow she shows the first note. Everybody can make the fingerprint and see that it fits. Nobody else could have known the number 58213. You can check it yourself: `printf 'yes: 58213' | shasum -a 256`.

This small key has two weak points. Five digits can be guessed, and it works only once. SLH-DSA uses numbers of at least 16 bytes, and it grows a huge number of such small keys from one seed. The fingerprints are stacked into trees until a single one is left at the top. That one and a second seed are the public key, 32 bytes together in the smallest size.

"Stateless" is the S in the name. The signer does not have to keep a list of the small keys that are used up. With older methods of this kind, a lost list is dangerous. [How that works](https://postquantum.wiki/hash-based-signatures) is on postquantum.wiki.

The price is the size. A signature has to carry many opened notes and the way up the trees.

## How big are the keys and signatures?

![Bars in bytes. P-256, the old kind: key 64, signature 64. ML-KEM-768: key 1 184, answer 1 088. ML-DSA-44: key 1 312, signature 2 420. SLH-DSA-128s: key 32, signature 7 856.](sizes.svg "In bytes, drawn to scale. SLH-DSA has the smallest key and the longest signature.")

The new methods are bigger, and that is the price of the change. Still, all the bars of the new ones together are 13 892 bytes. The share picture of this article is several times larger. These are all sizes in the three standards:

```In bytes. Sent: the answer or the signature
               public key   sent
ML-KEM-512            800    768
ML-KEM-768           1184   1088
ML-KEM-1024          1568   1568
ML-DSA-44            1312   2420
ML-DSA-65            1952   3309
ML-DSA-87            2592   4627
SLH-DSA-128s           32   7856
SLH-DSA-128f           32  17088
SLH-DSA-192s           48  16224
SLH-DSA-192f           48  35664
SLH-DSA-256s           64  29792
SLH-DSA-256f           64  49856
```

The numbers come from table 3 of FIPS 203, table 2 of FIPS 204 and table 2 of FIPS 205. For ML-KEM, NIST recommends 768 as the normal choice.

The letter at the end of SLH-DSA is a choice between size and speed: **s** for small signatures, **f** for fast signing. We measured how much that matters:

```Thousandths of a second for one signature
                       sign    check
ML-DSA-44               0.2     0.04
SLH-DSA-SHAKE-128s      300     0.3
SLH-DSA-SHAKE-128f       15     0.9
```

That was OpenSSL 4.1.0 on one core of a current Mac (M5 Pro), rounded, on 23 December 2026. A third of a second is nothing for a key that signs once in a while. For a server that signs thousands of times a minute it is far too much, and an old phone needs much longer.

## Try all three yourself

This runs as it is with Node.js 24.8 or newer. Save it as `three.mjs` and start it with `node three.mjs`.

```Agree on a key, then sign twice
import * as c from "node:crypto";
const make = c.generateKeyPairSync;
// 1. agree on a secret
const kem = make("ml-kem-768");
const { ciphertext, sharedKey } =
  c.encapsulate(kem.publicKey);
const again = c.decapsulate(
  kem.privateKey, ciphertext);
console.log(ciphertext.length,
  again.equals(sharedKey));
// 2. sign and check
const note = Buffer.from("one coffee");
for (const name of ["ml-dsa-44",
  "slh-dsa-shake-128s"]) {
  const key = make(name);
  const sig = c.sign(null, note,
    key.privateKey);
  console.log(sig.length, c.verify(
    null, note, key.publicKey, sig));
}
```

It prints `1088 true`, `2420 true` and `7856 true`. Those are the sizes from the tables, and each check fits.

## Where you already meet them

**ML-KEM is probably at work while you read this page.** Chrome uses it by default since version 131, Firefox since 132 and Safari since 26. They mix it with the old X25519, so that an attacker has to break both. OpenSSH uses it by default since version 10.0 of April 2025. Cloudflare wrote in April 2026 that over 65% of the traffic it gets from people has post-quantum encryption. On 23 December we asked seven well-known sites and our own, and [all eight took it](/articles/cnsa-2-0/#try-it-who-takes-the-size-on-the-list).

**ML-DSA is just arriving.** It is in the first [post-quantum passkeys](/articles/are-passkeys-quantum-safe/), at 1Password and Appwrite for example, and in the qID sign-in. Google has announced it for Android 17, to check the system when the phone starts. Website certificates still use the old methods.

**SLH-DSA works where you do not see it.** It fits where one signature has to last for long. Trezor says that the first start-up code of its Safe 7 wallet uses it together with an elliptic curve. Google Cloud offers it for signing. In qID it is the root key.

## What if one of them breaks?

Nobody can prove that a method holds forever. But one can know in advance what would fall with what. That is where the start of the name counts.

![Three cases for ML-KEM, ML-DSA and SLH-DSA. A large quantum computer comes: all three hold. Somebody solves the noisy sums: ML-KEM and ML-DSA fall, SLH-DSA holds. Hash functions break: SLH-DSA falls, and the other two are hit as well.](breaks.svg "The first row is what NIST expects, not a proof. In that row RSA and elliptic curves fall.")

1. **A large quantum computer comes.** RSA and elliptic curves fall. The three new ones were made for this day, and NIST says they are believed to be secure even then.
2. **Somebody finds a fast way to solve the noisy sums.** Then ML-KEM and ML-DSA fall together, because both rest on them. SLH-DSA does not use them and stands.
3. **Hash functions break.** Then SLH-DSA falls. The other two are hit as well, because they use hash functions inside. So do software updates, certificates and stored passwords.

The second case was in the news. In November 2026 Anthropic published a new quantum attack on this kind of sums. The review group CIRG says that it falls far short of breaking ML-KEM or ML-DSA. NIST says that it remains confident in its standards. CIRG also advises to combine methods that rest on different math, and to be able to change quickly.

This is why NIST made a third standard that is long and slow. It calls SLH-DSA a backup in case ML-DSA proves vulnerable. For ML-KEM the backup is not ready yet. NIST chose HQC for that in March 2025, which rests on a third kind of math, and plans the standard for 2027.

## Which one do you need?

- **You use websites and apps.** Nothing to choose. Keep your browser and your phone up to date, and ML-KEM comes by itself.
- **You run a website.** Ask your host whether the connection offers X25519MLKEM768. Often it is one switch, or on already. It comes first, because somebody can record today and [open it later](https://postquantum.wiki/harvest-now-decrypt-later).
- **You run a login.** You need a signature, so ML-DSA. ML-KEM alone does not help here: it keeps the line private, but it does not prove who is at the other end.
- **You build something that cannot be changed later,** such as a key that checks updates for twenty years. Look at SLH-DSA.

If you sell to US national security systems, other rules apply. SLH-DSA is [not on that list](/articles/cnsa-2-0/).

## What qID uses today, and what is only in the core

```qID, 23 December 2026
live today
  sign-in     ML-DSA-44
  root key    SLH-DSA-SHAKE-128s
  encryption  none
only in the core, in no live product
  sign-in     SLH-DSA-SHA2-256f
  root key    SLH-DSA-SHA2-256s
  encryption  ML-KEM-1024 + X25519
              + FrodoKEM-1344
```

The root key vouches for the sign-in key. "Only in the core" means built and released, but not switched on anywhere.

What that gives you:

1. **The sign-in is not built on RSA or elliptic curves.** On Q-Day, sign-ins that are built on them can be forged. A qID sign-in is not one of those.
2. **Two kinds of math, one behind the other.** The daily key rests on the noisy sums, the root key on hash functions. If a daily key leaks, the root signs a new one, and Anna keeps the same id at her shop. If the sums themselves are ever solved, the root still stands. The new daily key then has to rest on hash functions too, and that kind is built but not switched on yet.
3. **The slow one has the rare job.** The root key signs rarely, for example when a new daily key is needed. It can be slow: on an old phone, a Galaxy Note9, it took 13.9 seconds in our test. For every single sign-in that would be too much.

> The daily key is ready for Q-Day. The root key is there in case the new math has to go one day as well.

What qID does not do:

- The live sign-in is ML-DSA-44, the smallest of the three sizes. If the noisy sums were solved, it could be forged until it has moved to a new key. A sign-in that rests on hash functions alone is built, but not switched on.
- No live product uses the core's encryption. The connection to qid.dev uses ML-KEM-768 mixed with X25519, but that comes from our host and not from qID.
- It does not change the certificate of your website, the ordinary passkey that opens a qID, or its sync in the cloud.
- The independent human audit has not happened yet. Start with a small group of customers.

If your sign-in service already offers passkeys with ML-DSA, you have the new signature without us, and that is fine.

[Who can use qID, and how to start](/for/)

## Read next

- [Are passkeys quantum safe? Which ones are, and what is left](/articles/are-passkeys-quantum-safe/)
- [CNSA 2.0 timeline: what changes on 1 January 2027, and for whom](/articles/cnsa-2-0/)
- [What is Q-Day? What breaks, what does not, and when](/articles/what-is-q-day/)
- For technicians, on postquantum.wiki: [ML-KEM](https://postquantum.wiki/ml-kem), [ML-DSA](https://postquantum.wiki/ml-dsa), [SLH-DSA](https://postquantum.wiki/slh-dsa) and [all of them compared](https://postquantum.wiki/pqc-algorithm-comparison)

## Sources

- NIST FIPS 203, ML-KEM, August 2024. What it replaces (section 1.1), what changed from Kyber (appendix C), the puzzle (section 3.2), the numbers and sizes (tables 2 and 3): [nvlpubs.nist.gov (PDF)](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.203.pdf)
- NIST FIPS 204, ML-DSA, August 2024. The puzzle (section 3.2), the sizes (tables 1 and 2): [nvlpubs.nist.gov (PDF)](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.204.pdf)
- NIST FIPS 205, SLH-DSA, August 2024. What it rests on (section 1.1), the names and sizes (section 11, table 2): [nvlpubs.nist.gov (PDF)](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.205.pdf)
- NIST, on the three standards and their old names, 13 August 2024: [nist.gov](https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards)
- NIST, on HQC as the backup for ML-KEM, 11 March 2025: [nist.gov](https://www.nist.gov/news-events/news/2025/03/nist-selects-hqc-fifth-algorithm-post-quantum-encryption)
- CIRG, on new research about lattices, 30 November 2026: [cirg.org](https://cirg.org/statements/1/), and NIST's answer, 3 December 2026: [nist.gov](https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security)
- Cloudflare, which browsers use ML-KEM: [developers.cloudflare.com](https://developers.cloudflare.com/ssl/post-quantum-cryptography/pqc-support/)
- OpenSSH, on post-quantum keys: [openssh.com](https://www.openssh.com/pq.html)
- Cloudflare, on its plan and its traffic, 7 April 2026: [blog.cloudflare.com](https://blog.cloudflare.com/post-quantum-roadmap/)
- Google, on ML-DSA in Android 17, 25 March 2026: [blog.google](https://blog.google/security/security-for-the-quantum-era-implementing-post-quantum-cryptography-in-android/)
- Google Cloud, the methods its key service offers: [docs.cloud.google.com](https://docs.cloud.google.com/kms/docs/algorithms)
- Trezor, on the methods in the Safe 7: [trezor.io](https://trezor.io/guides/trezor-devices/trezor-safe-7/going-quantum-our-choices-for-trezor-safe-7-s-quantum-readiness)
- Node.js, from which version it knows the three methods: [nodejs.org](https://nodejs.org/api/crypto.html)
- What qID uses, and what is not done yet: [qid.dev](/#standards) and [qid.dev/faq](/faq/)

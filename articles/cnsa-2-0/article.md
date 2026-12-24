---
title: CNSA 2.0 timeline: what changes on 1 January 2027, and for whom
seo_title: CNSA 2.0 timeline: what changes on 1 January 2027 | qID
description: The CNSA 2.0 timeline from 2027 to 2031 in plain words: who has to follow it, what it asks for, and what an ordinary company can take from it.
summary: From 1 January 2027, new products bought for US national security systems have to use the post-quantum methods on the NSA's list, CNSA 2.0, or come with a contract that promises the update. A shop, a bank or an app outside those systems gets no new duty from it. It is still a good plan to copy.
qid: qID is not a CNSA 2.0 product and not made for such systems. For everybody else it does the part of the move that people see: a sign-in that is not built on RSA or elliptic curves, so it does not fall with them. [What qID meets, and what it does not](#what-qid-does-here-and-what-it-does-not)
date: 2026-12-25
updated: 2026-12-25
checked: 2026-12-23
card_title: 1 January 2027: who has to change?
card_text: The CNSA 2.0 timeline in plain words.
---
## Does Anna's coffee shop have to do anything?

On 1 January 2027 Anna buys coffee at shop.example, our invented shop. That day the first date of CNSA 2.0 arrives, a US rule about cryptography. It changes nothing about her login, and the shop does not have to do anything.

On the same day Ben orders a new VPN box, a device that encrypts network traffic, for a US military network. For Ben there is a new rule. The box has to use the methods on a certain list, or the maker has to promise the update in the contract.

That list is CNSA 2.0, the Commercial National Security Algorithm Suite. The US agency NSA wrote it for the day when a quantum computer can break RSA and elliptic curves. That day is called [Q-Day](/articles/what-is-q-day/).

### The CNSA 2.0 algorithms

This is the list, next to other methods of today. You do not need to know the names. Compare the last two columns: much of what is common today is not on the list.

| Job | On the list | Not on the list |
|---|---|---|
| Sign | ML-DSA-87 | RSA, elliptic curves, ML-DSA-44 and 65 |
| Agree on a key | ML-KEM-1024 | X25519, ML-KEM-768 |
| Encrypt | AES-256 | AES-128 |
| Make a hash | SHA-384, SHA-512 | SHA-256 |
| Sign firmware and software | ML-DSA-87, LMS, XMSS | RSA, elliptic curves, SLH-DSA |

AES-256 is on the list, so a product that encrypts with it has that line done. AES-128 is not enough. Larger RSA keys are no way out. The NSA says that RSA and elliptic curves have to be replaced, whatever their size.

## Who has to follow CNSA 2.0?

![Three rows. US military, intelligence and secret data: must follow it. A company that sells to them: must, for that product. Every other shop, bank or app: no duty from it.](who.svg "The rule follows the system, not the size of the company.")

US law says what a national security system is: one for intelligence, for command of the military, for weapons, or for information that is officially secret. It can be run by an agency or by a company that works for one.

For everybody else the NSA is clear. It sets no requirements outside those systems. It adds that the list can still be useful as guidance, above all for those who want to work together with them.

So the first question is never "are we big enough?". It is "does our product end up in such a system?". If yes, even a small maker of a small part can get the question. If no, nobody can fail CNSA 2.0, because it was never their test.

## The CNSA 2.0 timeline

![A line with five dates. 1 January 2027: new purchases need it, or a promise to update. 1 January 2028: NIAP accepts no product for testing without it. 1 January 2029: NIAP adds no product to its list without it. 31 December 2030: what cannot do it has to go. 31 December 2031: it has to be in use.](dates.svg "Five dates for US national security systems. There are exceptions, and somebody has to grant them.")

NIAP is the US body that certifies products for these systems. The dates for 2028 and 2029 come from its policy letter of 31 August 2026. The others come from the NSA.

Three things are easy to miss:

1. **1 January 2027 is about buying, not about switching off.** Equipment that is already there can stay for now. What cannot learn the new methods has to go by the end of 2030.
2. **There is a way through for things that are not ready.** The NSA knows that some certified products will not exist in time. A purchase can be accepted if the maker promises the update in the contract, and if there is a realistic plan that meets the 2030 date.
3. **Some parts cannot wait.** A device checks its own updates with a key that is often built in for good. If that key is of the old kind, the device may have to be bought again.

> The first date does not ask "are you finished?". It asks "can this still change, and who promised it?"

On 2 December 2026 the NSA told the owners, operators and makers of these systems to speed up. It named no new dates.

## ML-DSA-44, 65 and 87: what is the difference?

It is one method in three sizes. The number is not a year or a version. It says how large the grid of numbers in the key is: 4 by 4, 6 by 5, or 8 by 7. A larger grid is harder to break, and it makes the key and the signature longer.

```One signature and one public key, in bytes
           signature   key   together
P-256             64    64        128
ML-DSA-44       2420  1312       3732
ML-DSA-65       3309  1952       5261
ML-DSA-87       4627  2592       7219
```

P-256 is the old kind that most passkeys use. You can make a key of the largest size yourself, with OpenSSL 3.5 or newer: `openssl genpkey -algorithm ML-DSA-87`.

![Bars for one signature and one public key. P-256, the old kind: 128 bytes. ML-DSA-44: 3 732. ML-DSA-65: 5 261. ML-DSA-87: 7 219.](sizes.svg "Bytes for one signature and one public key. Only the last one is on the NSA's list.")

Speed is not the problem. In our test with OpenSSL 4.1.0, one core of a current Mac (M5 Pro) checked at least 8 000 signatures a second, even of the largest size.

Why does the NSA take only the largest? Because its systems have to hold for a long time, against rich and patient attackers, possibly in a war. NIST, which wrote the standard, allows all three.

There is also newer advice for everybody. On 30 November 2026 the review group CIRG looked at new research on this family of methods. It found that the attack is far from breaking the NIST standards, and that nobody should wait. It also advised taking the highest level that each use can support. That is a point against small sizes, ours too. More on that below.

## Try it: who takes the size on the list?

Before a browser and a site can talk in secret, they agree on a key. The new way in common browsers is a mix called X25519MLKEM768. The NSA's list asks for ML-KEM-1024. We asked eight public sites which of the two they take.

```Asked on 23 December 2026, from one place
site              768 mix   1024
google.com        yes       yes
cloudflare.com    yes       no
microsoft.com     yes       no
apple.com         yes       no
www.amazon.com    yes       no
nist.gov          yes       no
nsa.gov           yes       no
qid.dev           yes       no
```

Look at the line of the NSA. Its public website does not take the size from its own list, and that is no scandal. The list is for national security systems. A public website has to work with the browser of anybody who visits.

You can ask any site yourself: `openssl s_client -connect nsa.gov:443 -groups MLKEM1024`. It needs OpenSSL 3.5 or newer, and the one that comes with a Mac is a different program. If the answer says "handshake failure", the site does not take it.

> Not being on the NSA's list does not mean broken. It means: not made for that job.

## "Are you CNSA 2.0 compliant?"

This question will turn up in more and more forms, also in forms where it does not belong. Three things to know before you answer, or before you believe an answer:

- **Where is it used?** If it is no national security system and no part of one, say so. Then say what you do have.
- **Which sizes?** "We use ML-DSA" is not enough. The list has one size of each. A mix of old and new does not count by itself either.
- **Who checked it?** For the NSA the right methods are not enough. They have to be used in a way it approves, for example tested against a NIAP profile. The words "CNSA 2.0" on a product page are not that test.

We filled in the form for ourselves:

```qID and qid.dev, 23 December 2026
                 we have     list asks
daily sign-in    ML-DSA-44   ML-DSA-87
root key         SLH-DSA     not on it
key exchange     768 mix     ML-KEM-1024
certificate      P-256       ML-DSA-87
NIAP test        none        needed
```

Five lines, and none of them passes. For a US military network that is the end of the talk. For Anna's coffee shop another question counts: does the sign-in fall on Q-Day? [The last part](#what-qid-does-here-and-what-it-does-not) answers that one.

## What an ordinary company can copy

You do not need the list. You can use the way it is built.

### 1. Ask for the promise in the next contract

We find this the most useful idea in the whole timeline. You do not have to wait until your supplier is ready. Next time you sign or renew, ask for one sentence: which part moves to post-quantum methods, by which date, and who tells you how far it is. Start with whoever runs your login.

### 2. Count both halves

The NSA says "partial" when the encryption is new, but the proof of who is who is still old. Many sites are there today, ours too: the key exchange is new, the certificate is old. Encryption comes first, because somebody can record it now and [open it later](https://postquantum.wiki/harvest-now-decrypt-later). But a system is only finished when the logins and certificates have moved as well.

### 3. Buy what can change

The NSA wants devices with enough memory and speed left for methods that come later. For a login that means: store with every key which kind it is, and be ready to accept a second kind. More on this is on postquantum.wiki, under [cryptographic agility](https://postquantum.wiki/cryptographic-agility).

### 4. Take your own dates from the right place

For most companies NIST is the better clock: RSA and elliptic curves are phased out after 2030 and not allowed after 2035. The other dates, from the EU, the UK, Google and Chrome, are in [our article on quantum readiness](/articles/quantum-readiness/#the-dates-others-have-set).

Do you sell to the US government, but not for national security? Then another rule is on its way. An order of June 2026 asks for a proposal that certain contractors follow the NIST standards by the end of 2030. That means the NIST standards, not the NSA's list. The proposal was due on 19 December. On 23 December we did not find it in the Federal Register.

## What qID does here, and what it does not

Three locks stand between Anna and her shop. What counts on Q-Day is which of them are of the old kind. The shop on the left uses classic passkeys or a "Continue with" button.

![A table with three locks for a shop today and a shop with qID. Connection: new and holds in both. Certificate: old and falls in both. Sign-in: old and falls today, ML-DSA and holds with qID.](locks.svg "The first row holds if your host has switched on the new connection. qID changes the last row.")

1. **The sign-in is already on the new side.** On Q-Day, sign-ins built on RSA and elliptic curves can be forged. A qID sign-in is not built on them. It is signed with ML-DSA-44, a NIST standard. It is live today, in qID Login on bonuz ID, marked Beta.
2. **It is the half that takes longest.** At many hosts the connection is one switch, and customers notice nothing. For a new sign-in every customer has to come by once. With qID they can start now.
3. **The key can change and the customer stays.** A root key on a second kind of math, hash functions, can sign a new daily key. The customer keeps the same id at your shop. Should ML-DSA itself fall one day, the new key has to rest on hash functions too. That kind is built, and not switched on yet.

> The NSA's list is for others. The question for a shop is a different one: can our customers still sign in safely on the day after Q-Day? With qID they can start now.

This is what qID does not do:

- It is not a CNSA 2.0 product, it has no national security certificate, and it should not be used in such a system. If you sell to one, look at the [products that NIAP has certified](https://www.niap-ccevs.org/), not here.
- The live sign-in uses the smallest of the three sizes. It is far out of reach of the attacks known today, but CIRG's advice is to go as high as you can, and we are not there yet.
- qID's core can encrypt with ML-KEM-1024, the size on the list, together with two other methods. No live product uses that yet.
- It does not change your certificate, your connection, or the ordinary passkey that opens a qID and its sync in the cloud. Those still have to move. So does the certificate of our own login page. If it were still an old one on Q-Day, somebody on the line could serve a false page that reads the secret behind a qID.
- The independent human audit has not happened yet. Start with a small group of customers.

If your sign-in service already offers post-quantum passkeys, as Appwrite does, that is a good way too. [Here is how they compare](/articles/are-passkeys-quantum-safe/).

[Who can use qID, and how to start](/for/)

## Read next

- [Quantum readiness: what Q-Day does to a company's login](/articles/quantum-readiness/)
- [What is Q-Day? What breaks, what does not, and when](/articles/what-is-q-day/)
- [Are passkeys quantum safe? Which ones are, and what is left](/articles/are-passkeys-quantum-safe/)
- [Security levels on postquantum.wiki](https://postquantum.wiki/security-levels), more on what the sizes mean

## Sources

- NSA, CNSA 2.0 questions and answers, version 2.2, October 2026. Who it is for (page 6), the list (pages 7 and 8), the dates (pages 17 to 19), mixes of old and new (page 28): [media.defense.gov (PDF)](https://media.defense.gov/2022/Sep/07/2003071836/-1/-1/0/CSI_CNSA_2.0_FAQ_.PDF)
- NIAP, Policy Letter 33, Post Quantum Cryptography Implementation, 31 August 2026: [niap-ccevs.org (PDF)](https://www.niap-ccevs.org/Policy/policy-ltr-33.pdf)
- NSA, on moving faster, 2 December 2026: [nsa.gov](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/)
- US law, what a national security system is, 44 U.S.C. 3552(b)(6): [law.cornell.edu](https://www.law.cornell.edu/uscode/text/44/3552)
- Executive Order 14412, 22 June 2026, on contractors in section 6(c): [federalregister.gov](https://www.federalregister.gov/d/2026-12909)
- NIST FIPS 204, ML-DSA, the sizes in tables 1 and 2: [nvlpubs.nist.gov (PDF)](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.204.pdf)
- NIST IR 8547, Transition to Post-Quantum Cryptography Standards, October 2026: [csrc.nist.gov/pubs/ir/8547/final](https://csrc.nist.gov/pubs/ir/8547/final)
- CIRG, on new research about lattices, 30 November 2026: [cirg.org](https://cirg.org/statements/1/)
- What qID stores, and what is not done yet: [qid.dev/faq](/faq/)

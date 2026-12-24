---
title: Quantum readiness: what Q-Day does to a company's login, and what to do first
seo_title: Quantum readiness: Q-Day and your company's login | qID
description: What quantum readiness means for a company's login: which key signs in all your customers, what Q-Day does to it, and what to do first. With real numbers.
summary: A company is quantum ready when Q-Day is no threat to it, because nothing important rests on RSA and elliptic curves any more. For a login, look first at the key that signs in all your customers at once. The slowest part is the customers themselves, because each of them has to come by once.
qid: With qID your customers sign in with a signature that is not built on RSA or elliptic curves, and no key in the middle signs for all of them. [What it does for a company, and what it does not](#what-qid-does-for-your-brand)
date: 2026-12-24
updated: 2026-12-25
checked: 2026-12-23
card_title: Is your login ready for Q-Day?
card_text: What it means for a company, and what to do first.
---
## What does quantum readiness mean?

[Q-Day](/articles/what-is-q-day/) is the day a quantum computer can break RSA and elliptic curves. The US agencies CISA, NSA and NIST call an organisation quantum ready when such a machine is no threat to it.

That is a big goal for a whole company. This article takes the part your customers touch every day, the login, and follows one of them through it.

Anna buys coffee at shop.example, an invented shop with 100 000 customers. She presses "Continue with" and the name of a big service, and she is in. She never made a password for the shop.

## One key for everybody

This is what happened behind the button. The big service wrote a short note, "this is customer 1234", and signed it with its private key. The shop checked the signature with the public key of the service and let her in. The note is called a login token, or ID token.

The public key has to be public, or no shop could check anything. So we downloaded the keys that three big services publish for this:

```Public keys for "Sign in with", downloaded on 23 December 2026
service     keys   kind   size
Apple       3      RSA    617 digits
Google      2      RSA    617 digits
Microsoft   7      RSA    617 digits
```

Twelve keys, all RSA. That is normal and safe today, and the standard behind these buttons asks for RSA support. The services also swap their keys from time to time. But each of these keys, on its own, can sign for every customer of the service.

![Two rows. Login token: one key is broken, and all 36 customers in the picture are open. Passkeys: one key is broken, and one customer of 36 is open.](one-key.svg "A cross is a customer somebody else can sign in as.")

With [passkeys](/articles/passkey-vs-password/), every customer has a key of their own. Whoever breaks one gets one customer. With a login token, whoever breaks the one key can write a note for anybody.

| What lets people in | Who hangs on one key | Who can change it |
|---|---|---|
| Login tokens, "Continue with" | All customers who use it | The service, and no customer notices |
| Sign-on for your staff | All staff, admins too | Your provider or your IT |
| Certificate of your website | Every visitor | Your host |
| Passkeys | One customer | That customer, on the next visit |
| Passwords | No signature in it | Q-Day changes little, thieves do not need it |

## Forge a login with school numbers

An RSA key hides two numbers behind one large one. In a small example the large one is 3 233, and the two behind it are 53 and 61, because 53 × 61 = 3 233. In [What is Q-Day?](/articles/what-is-q-day/#try-the-lock-yourself) you can try how slow the way back is. Here is what the two numbers open.

```A sign-in service with a very small RSA key
public     3233, 17  known to everybody
private    2753      kept by the service
note       1234      the customer number
signature  1512      1234^2753 mod 3233
check      1234      1512^17 mod 3233
```

1234^2753 means 1234 × 1234 × 1234 and so on, until 1234 stands there 2753 times. "mod 3233" means: divide by 3233 and keep only the rest.

The shop does the last line. It gets 1234, the same number as in the note, so the note is real.

Now the thief, who has found 53 and 61. Take 1 off each and multiply: 52 × 60 = 3 120. The private number is the one that, multiplied by 17, leaves a rest of 1 when you divide by 3 120. That is 2 753, because 17 × 2 753 = 46 801, and 15 × 3 120 = 46 800. The thief has the private key.

![Two rows. The real service signs customer 1234 and gets 1512, the shop checks and gets 1234, Anna is in. The thief after Q-Day signs customer 1234 and also gets 1512, the shop checks and gets 1234, the thief is in as Anna.](same-check.svg "The same number, the same check, the same answer.")

You can repeat it in Python: `pow(1234, 2753, 3233)` gives 1512, and `pow(1512, 17, 3233)` gives 1234. A real key has 617 digits and the note is packed first, but the steps are the same.

> A forged signature is not a bad copy. It is a correct signature, and no check at the shop can tell.

## What that looks like for a brand

No password was stolen and no list was copied. The log shows a normal sign-in by a customer. Other signs, such as a new country or a strange order, may still give the thief away. The login itself does not.

From that moment there is one safe move: stop accepting the old signatures. NIST says the same in its report. A login may stay on the old math until such a machine exists, and then it has to switch immediately.

If nothing is prepared, this locks out everybody at once. Take the shop with its 100 000 customers. Say every tenth one needs help from a person, for 10 minutes. That is 1 667 hours, or 42 weeks for one person with a 40 hour week. These are our assumptions. Put in your own.

And it is your name on the page. A customer who finds a stranger's order will not ask which supplier held the key.

## The slow part is your customers

A service can swap its one key without anybody noticing. Passkeys are different. A passkey keeps [the way of signing it was made with](/articles/are-passkeys-quantum-safe/#how-to-tell-what-you-have), so for now every customer has to come by and make a new one.

How long does that take? A simple sum: each month, the same share of those who still have the old key come by and switch.

![Bars. If 30 of 100 come by each month, it takes 9 months until 95 of 100 have switched. If 10 of 100 come by, 29 months. If 3 of 100 come by, 99 months, which is past the end of 2030.](customers.svg "Months until 95 of 100 customers have switched, starting today.")

| Come by each month | Still on the old key after 1 year | After 4 years |
|---|---|---|
| 30 of 100 | 1 384 | 0 |
| 10 of 100 | 28 243 | 636 |
| 3 of 100 | 69 384 | 23 176 |

The numbers are for 100 000 customers. In the first row a customer comes by about every 3 months, in the last row about every 3 years, as at a shop for beds. Four years from now is the end of 2030, and after that NIST wants the old signatures phased out.

> You can change a server in a weekend. You cannot make 100 000 people come by in a weekend.

## What to do first

### 1. Write the list, and give it to one person

Which keys let somebody in? The table above is a start. CISA, NSA and NIST put these two things first: a small team, and a list of where the old math is used.

### 2. Look at your certificate before 15 March 2027

This date has nothing to do with a quantum computer, and it is close. From that day Chrome plans to stop trusting certificate authorities whose own key is on the elliptic curve P-256. Visitors of a site with such a certificate will see a full-page warning. We looked at our own:

```Who signed the certificate of qid.dev? Read on 23 December 2026
qid.dev      P-256  ends on 9 March 2027
WE1          P-256  signed the line above
GTS Root R4  P-384  signed the line above
```

WE1 is an authority, and its key is of the kind that Chrome names. Our certificate runs out six days before the date, so the next one has to come from another authority. Many hosts renew by themselves. Look at yours anyway.

### 3. Turn on the new key exchange

It protects what your customers send. Somebody can record that today and [open it later](https://postquantum.wiki/harvest-now-decrypt-later), so this part cannot wait for Q-Day. At many hosts it is one switch, or on already. To check, with OpenSSL 3.5 or newer:

```openssl s_client -connect qid.dev:443
Peer signature type: ecdsa_secp256r1_sha256
Negotiated TLS1.3 group: X25519MLKEM768
```

These are two lines from the answer for our site. The second one, with MLKEM in it, is new and holds. The first is the certificate, and it is still old. New kinds of certificates for the open web are only being prepared, so for now this half is everybody's open task.

### 4. Ask your sign-in service three questions

- When will you sign login tokens with ML-DSA? The way to write this down is an internet standard since May 2026 (RFC 9964).
- Can our passkey sign-in ask for a post-quantum passkey first and take a classic one if the device cannot?
- If your signing key has to go tomorrow, what do we have to do, and how long does it take?

If your shop runs on standard software, this may be most of your work. The British cyber security centre NCSC expects that small companies get the change through updates from their suppliers.

### 5. Let the login take two kinds of keys

Store with every key which kind it is. Ask for the new kind first, keep accepting the old one, and count once a month how many are left. [Appwrite does this](/articles/are-passkeys-quantum-safe/#which-passkeys-are-quantum-safe) for the apps on its cloud since 9 December 2026.

It costs little. A public key grows from 64 to 1 312 bytes, so 100 000 customers need 131 megabytes in place of 6. In our test one Node.js process on a current Mac checked more than 4 000 ML-DSA-44 signatures a second.

### 6. Set an end date, and practise it

Decide when the old kind stops. Then switch it off in a test system for a day and write down what breaks. Look at the way back in as well. If a lost login is reset by a simple email, that is your real front door.

## The dates others have set

| When | Who | What |
|---|---|---|
| End of 2026 | EU | Every member state should have started |
| 15 March 2027 | Chrome | Plans to stop trusting P-256 authorities |
| 2028 | UK, NCSC | Know what you have, have a first plan |
| 2029 | Google | Wants to be done, with sign-in services first |
| End of 2030 | EU | Uses with a high risk have moved |
| After 2030 | NIST | RSA and elliptic curves are phased out |
| After 2035 | NIST | They are no longer allowed |

Most of these are written for governments and large operators. They are not a law for a coffee shop, but they are good dates to plan with. They may also move closer: on 3 December 2026 NIST told organisations to speed up, and said that a faster timeline comes soon.

## What qID does for your brand

qID is a sign-in built for this. It puts one more button next to your old login.

![Two rows. A login token: Anna shows who she is, one service key signs for all customers, your shop checks it. qID: Anna's own key signs with ML-DSA-44, your server checks it, Anna is in, with no key between.](no-middle.svg "With qID every customer signs with a key of their own, and you check it yourself.")

1. **The sign-in is not built on what breaks.** Your customer signs with ML-DSA-44, a NIST post-quantum standard. This is live today, in qID Login on bonuz ID, marked Beta.
2. **No key in the middle.** Every customer has their own key, and your own server checks the signature. There is no key of ours that signs in all your customers.
3. **No sign-in to steal from you.** Your site keeps an id, a public key and a few counters for the login. No passwords, so no password list and no reset emails.
4. **A key can go, and the customer stays.** Behind the daily key stands a root key on a second kind of math, hash functions. It can sign a new daily key, and the customer keeps the same id at your shop. One limit: a site that has not seen the change can accept the old key for up to 30 days. And if ML-DSA itself falls one day, the new key has to rest on hash functions too. That kind is built, and not switched on yet.
5. **You can start before you must.** Nobody is locked out, and customers move when they come by. So the clock from the drawing above starts running now.

> When the old keys fall, a qID sign-in does not fall with them. Every customer who has moved by then is one you do not have to lock out.

To be fair: if your sign-in service offers ML-DSA for its tokens and passkeys, take that first. It is less work, and for the login it may be all you need.

This is what qID does not do:

- It covers the sign-in of your customers and nothing else. Your certificate, your connection, the sign-on of your staff, other "Continue with" buttons and the data you keep are still your job.
- All your customers pass one place of ours, the login page. It is the largest risk. Behind every qID stands one secret, the seed, and all its keys are made from it. Whoever controlled the page could serve a bad one that reads seeds. The page is reached with an ordinary certificate, like yours, and that one has to be replaced before Q-Day too.
- An ordinary passkey opens a qID. Whoever takes over the account that syncs it can make the seed.
- If a customer loses the passkey and the 24 words, neither you nor we can bring that qID back. Keep a second way in, and make it a strong one.
- It is not for US national security systems. Their list, CNSA 2.0, asks for ML-DSA-87 and ML-KEM-1024. The live qID sign-in is ML-DSA-44, and the encryption in qID's core is in no live product yet.
- The independent human audit has not happened yet. Start with a small group of customers, not with all of them.

[Who can use qID, and how to start](/for/)

## Read next

- [What is Q-Day? What breaks, what does not, and when](/articles/what-is-q-day/)
- [Are passkeys quantum safe? Which ones are, and what is left](/articles/are-passkeys-quantum-safe/)
- [Add qID to a site](/connect/integrate/), the guide for developers
- [Cryptographic inventory on postquantum.wiki](https://postquantum.wiki/crypto-inventory), more on the list in step 1

## Sources

- CISA, NSA and NIST, Quantum-Readiness: Migration to Post-Quantum Cryptography, August 2023: [cisa.gov](https://www.cisa.gov/resources-tools/resources/quantum-readiness-migration-post-quantum-cryptography)
- The published keys: [Apple](https://appleid.apple.com/auth/keys), [Google](https://www.googleapis.com/oauth2/v3/certs), [Microsoft](https://login.microsoftonline.com/common/discovery/v2.0/keys). They change from time to time
- OpenID Connect Core 1.0, on signing ID tokens with RSA and on changing keys (sections 10.1.1 and 15.1): [openid.net](https://openid.net/specs/openid-connect-core-1_0.html)
- NIST IR 8547, Transition to Post-Quantum Cryptography Standards, October 2026, on logins (section 3.1.2) and on dates (section 4.1): [csrc.nist.gov/pubs/ir/8547/final](https://csrc.nist.gov/pubs/ir/8547/final)
- NIST, on moving faster, 3 December 2026: [nist.gov](https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security)
- Google, Keeping HTTPS connections safe in Chrome, December 2026: [blog.google](https://blog.google/security/keeping-https-connections-safe-in-chrome/)
- Google, timeline for its own move to 2029: [blog.google](https://blog.google/innovation-and-ai/technology/safety-security/cryptography-migration-timeline/)
- IETF RFC 9964, ML-DSA for JOSE and COSE: [rfc-editor.org](https://www.rfc-editor.org/rfc/rfc9964.html)
- Appwrite, Announcing post-quantum passkeys, December 2026: [appwrite.io](https://appwrite.io/blog/post/announcing-post-quantum-passkeys)
- EU, Coordinated Implementation Roadmap for the Transition to Post-Quantum Cryptography: [digital-strategy.ec.europa.eu](https://digital-strategy.ec.europa.eu/en/library/coordinated-implementation-roadmap-transition-post-quantum-cryptography)
- UK NCSC, Timelines for migration to post-quantum cryptography: [ncsc.gov.uk](https://www.ncsc.gov.uk/guidance/pqc-migration-timelines)
- NSA, CNSA 2.0 questions and answers, version 2.2, October 2026: [media.defense.gov (PDF)](https://media.defense.gov/2022/Sep/07/2003071836/-1/-1/0/CSI_CNSA_2.0_FAQ_.PDF)
- What a site stores with qID, how a key is changed, and what is not done yet: [qid.dev/faq](/faq/)

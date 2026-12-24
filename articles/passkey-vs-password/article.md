---
title: Passkey vs password: what a site stores, and what a thief gets
seo_title: Passkey vs password: what a thief really gets | qID
description: Is a passkey safer than a password? What a site stores, what a thief gets, how passkeys compare with 2FA and password managers, and where they are weak.
summary: A password is a secret you share with a website, so the website has to keep something a thief can work on. A passkey keeps the secret on your side, and the website holds only a public key. Steal that, and you still cannot sign in. That holds until Q-Day, the day a quantum computer is strong enough to break the math behind most passkeys. This article also says what changes then.
date: 2026-12-22
updated: 2026-12-25
qid: With qID there is no password to steal, nothing at the website that can sign in as you, and no elliptic curve in the signature for Q-Day to break. [Attack by attack, with what stays open](#which-doors-qid-closes)
checked: 2026-12-22
card_title: Passkey vs password
card_text: What a site stores, and what a thief gets.
---
## The difference in one table

| | Password | Passkey |
|---|---|---|
| What you do | Type a secret | Use your fingerprint, face or device PIN |
| What the site stores | A scrambled copy of the secret, called a hash | A public key, which is not a secret |
| What leaves your device | The password itself | A signature over a question that is used once |
| What a thief gets from the site | Hashes to guess against, in peace | Public keys that sign in nowhere |
| What a fake page gets | The password, if you type it | Nothing. The passkey answers only to the real address |
| One for many sites | Often, and that is the problem | Never. Every site gets its own key |
| What Q-Day changes | Little for the hash | Most passkeys of today could be forged |

## What a site stores

Anna opens an account at a website. This is what the website keeps about her sign-in, once with a password and once with a passkey. Anna is invented, the values are real: we made them for this article.

```With the password Summer2026! the site keeps a hash
name   anna
salt   eea4c0199cfbf313fd8d059e69fcaa86
hash   1d5b33c54f1c0fcad4d48065ce57ee71
       7ba8daeef2461e8ccdafbd7d5b440ddf
```

**With a password**, the site has to check a secret, so it has to keep something made from that secret. The rules of NIST, the US standards office, say what a careful site does: mix in a random value (the salt), run the password through a slow one-way function, and store only the result. That result is the hash. The slow function makes every guess cost time. Not every site is careful, and you cannot see from the outside which ones are.

```With a passkey the site keeps a public key
name   anna
public key
npODkBBsjSMObNwtqVYoRNrur1eFtF_X2dKVaRgJxs8
7AWDtd6RhQSRHPz-8ood55zS0mb4FNLgMj5kyj6DpcA
```

**With a passkey**, Anna's device makes a pair of keys for that one site. The private key stays with her, on the device or in her password manager. The site gets the public key. At every sign-in the site sends a fresh question, the device signs it, and the site checks the signature with the public key. Apple says plainly that the public key is not a secret and that the server does not need to protect it.

![Two rows. With a password, you type the secret, the site stores a hash of it, and a thief guesses until one fits. With a passkey, your device signs, the site stores a public key, and a thief gets no way to sign in.](what-is-stored.svg "The same theft, two results. The passkey row holds until Q-Day.")

## What a thief gets

Say someone copies the whole user database, with both of Anna's entries in it.

**The password falls on the thief's own computer.** The thief has no limit on tries, and nobody is watching. The thief takes a guess, runs it through the same function with the same salt, and compares. Common words and small changes go first, because people pick them.

![A stolen hash that starts with 1d5b33c5. Four guesses: password, summer2026 and Summer2026 give other values. Summer2026! gives 1d5b33c5, so it fits.](guessing.svg "Real values, four guesses. A thief lets a computer do this day and night.")

A long random password survives this. Summer2026! does not, even with its capital letter, its number and its exclamation mark. And once it is known, the thief can try it on other sites. It works wherever Anna used it twice.

You can repeat this. The function is scrypt with N 16384, r 8, p 1 and 32 bytes, over the password and the salt above. The salt is written in hex, so turn it into 16 bytes first.

**The passkey gives the thief nothing to do.** There is no secret in the entry, so there is nothing to guess. A public key cannot sign, and it does not help anywhere else, because each one belongs to one site.

One thing stays the same in both cases. The rest of the database, such as names, addresses and orders, is gone either way. A passkey protects the sign-in. It does not protect what the site knows about you.

## What a fake page gets

This is where most people meet the difference. Anna gets a message, "Your account is locked", with a link to a perfect copy of her bank's page.

![Anna is on the fake page bank-login.example. With a password: she types Summer2026!, the fake page keeps it, and the thief signs in. With a passkey: she touches the sensor, the browser spots a wrong address, and nothing is sent.](fake-page.svg "The password depends on Anna noticing. The passkey does not.")

A copy of the page can take her password, and it can take a six-digit code too. NIST does not count passwords or one-time codes as resistant to phishing.

A passkey is tied to the address of the site, and the browser checks that address, not Anna. The address is also part of what gets signed. This is what her device signs over when she is on the real page:

```The question of the site and its address, both under the signature
{
  "type": "webauthn.get",
  "challenge": "82SjvakaHVF6VybnwPeGcb0kdBBNDAGYpCit3C0EBDs",
  "origin": "https://bank.example"
}
```

We tried it: change one part of the address and the signature no longer checks. The question is new every time, so an old answer is worth nothing either. US government agencies have to use this kind of sign-in for their own staff.

## Are passkeys safer than passwords?

Yes. Nobody can guess a passkey, use it again on another site, or collect it with a fake page. The NCSC, the cyber security centre of the UK, recommends passkeys over passwords wherever a site offers them.

### Passkey or password manager?

You do not have to choose. The manager is the place, and the passkey is one of the things you keep in it. Most phones and browsers have a manager built in, and it makes and stores your passkeys for you.

A password from a manager is long and different for every site, and that helps a lot. It is still a password: the site stores a hash of it, and a fake page can take it if you paste it there. So use the manager for both, passkeys where a site offers them and random passwords everywhere else.

### Passkey or 2FA with an authenticator app?

2FA, also called two-step verification, asks for a second proof after the password, often a six-digit code. The NCSC compared the two. It says that passkeys are always as secure or more secure, even against 2FA with the strongest password. One reason is the fake page: it can pass the code on to the real site while the code is still good. That is also why NIST does not count codes from an authenticator app as protection against fake pages.

With a passkey you often do not need the second step. Google skips it for its own accounts, because the passkey already shows that you have the device. If a site has no passkeys, turn 2FA on there and keep a strong password.

### Passkey or security key?

A security key is a small device that you plug in or hold to your phone, such as a YubiKey. It can hold a passkey too, so the real question is where the key lives. A synced passkey has copies on your devices and in a cloud account. A passkey on a security key stays on that one device.

NIST accepts synced keys for its middle level of security, but not for the highest one. There the key must not be able to leave the device.

For most people the synced passkey is the better choice, because a lost phone does not lock them out. For an account that a skilled attacker would go after, such as the admin of a company, take security keys, and register two of them.

On Q-Day the two have the same problem, as long as they sign with an elliptic curve. [Which logins do not](/articles/are-passkeys-quantum-safe/#which-post-quantum-login-can-you-use-today).

### What happens if you lose your phone?

A synced passkey is not lost with the phone. Your password manager has a copy, and Apple says that its users can get their passkeys back even after losing every device. A passkey that lives on one device only, such as a hardware key, is gone with it.

Whoever finds the phone still has to unlock it. Sign in from another device and remove the old passkey in the settings of your account. That only works if you have a second way in, so set one up before you need it.

## What are the downsides of passkeys?

Most weak points are not in the passkey. They are around it.

- **The account that syncs them.** Many passkeys are kept and synced by Apple, Google or a password manager. Whoever takes over that account gets close to all of them, so it needs your best protection. Apple, for example, asks for two-factor sign-in before it syncs passkeys.
- **The way back in.** Many sites still let you reset access by email. Then the email account is the real key. A password that stays active next to the passkey is an open side door too.
- **The strictest use.** NIST does not accept synced passkeys at its highest level, because the private key can leave the device. For that level you need a key that stays in hardware.
- **The unlocked device.** Someone who has your phone and your PIN can use your passkeys.

None of this makes passwords the better choice. It shows where to put your care once you have passkeys.

## What changes on Q-Day

Here the table turns around. A password hash is not built on elliptic curves, so [Q-Day](/articles/what-is-q-day/) changes little for it. A public key is different. It is exactly what a large quantum computer would start from to work out the private key.

So the advice that a site does not need to protect public keys is right today and will not be right forever. After Q-Day, an old list of public keys is a list of accounts that can be forged, for as long as those passkeys are still accepted.

No machine can do this today. The answer is also not to go back to passwords. It is a passkey, or another sign-in, that uses a post-quantum signature. [Some exist already](/articles/are-passkeys-quantum-safe/).

## So which one should you use?

1. Take the passkey wherever a site offers it.
2. For all other sites, let a password manager make a long random password, a new one for every site.
3. Protect the account that syncs your passkeys, and the email account that can reset everything else.
4. Have a second way in that you control, such as a passkey on a second device.
5. Where a site offers a post-quantum sign-in, such as qID or a post-quantum passkey, take that. It keeps what is good about a passkey, and it does not fall with the old curves on Q-Day. [Try qID on bonuz ID](https://bonuz.id/app).

## Which doors qID closes

Go through the ways a sign-in is stolen, one by one. This is where qID stands next to the other two.

| The attack | Password | Passkey of today | qID |
|---|---|---|---|
| Copy the database and guess | Often works | Nothing to guess | Nothing to guess |
| Use it again on another site | Works if you did | No | No |
| Build a fake page | Works | Gets nothing | Gets nothing, unless you type your 24 words into it |
| Forge the signature after Q-Day | There is none | Possible for most | Not signed with the math that breaks |
| Take over the account that syncs | Depends on you | Gets close to all of them | Can make your seed |
| Get in through a virus on your device | Works | Can do harm | Can do harm |

The first four rows are what qID is made for. No password that can leak, no list of sign-ins worth stealing, no proof that works on a second site, and a signature on ML-DSA-44, a NIST post-quantum standard, in place of an elliptic curve. A passkey of today closes three of these doors. qID closes the fourth too. So does a post-quantum passkey, [where your device and the website both support it](/articles/are-passkeys-quantum-safe/).

And you hold the way back yourself: 24 words on paper bring your identity back, without asking a provider.

> No password to steal. Nothing at the site that signs in. No elliptic curve in the signature for Q-Day to break.

The last two rows stay open, with qID as with everything else. Nobody can honestly sell you a login that is never hacked. This is what to know before you use it:

- One seed stands behind everything. It is the secret that all your keys are made from, and your 24 words lead back to it. Whoever gets the words owns the identity for good. If you lose the words and the passkey, nobody can let you back in.
- You open your qID with an ordinary passkey. That passkey and the account that syncs it are outside qID, and whoever takes over that account can make your seed.
- The login page itself is the largest risk. Whoever controls it could serve a bad page that reads seeds.
- qID does not protect the connection to a site or the data the site keeps about you.
- The independent human audit has not happened yet.

A passkey is the right step for today. A sign-in with a post-quantum signature is the same step, made for the years after Q-Day.

## Read next

- [Are passkeys quantum safe? Which ones are, and what is left](/articles/are-passkeys-quantum-safe/)
- [What is Q-Day? What breaks, what does not, and when](/articles/what-is-q-day/)
- [Questions and answers](/faq/), with the weak points of qID named one by one
- [Digital signature on postquantum.wiki](https://postquantum.wiki/digital-signature), a short definition

## Sources

- NIST SP 800-63B-4, Digital Identity Guidelines: storing passwords (section 3.1.1.2), phishing resistance (2.2.2 and 3.2.5, also why codes do not have it), the highest level and synced keys (2.3.2 and appendix B): [pages.nist.gov/800-63-4/sp800-63b.html](https://pages.nist.gov/800-63-4/sp800-63b.html)
- Dashlane, on the curve most passkeys use, 9 December 2026: [dashlane.com](https://www.dashlane.com/blog/passkey-updates)
- W3C, Web Authentication Level 3, Recommendation of 25 August 2026 (what the server stores, what the device signs, how a key is tied to one site, section 13.5.1): [w3.org/TR/webauthn-3](https://www.w3.org/TR/webauthn-3/)
- Apple, About the security of passkeys: [support.apple.com/102195](https://support.apple.com/en-us/102195)
- NCSC, Passkeys: what you need to know (passkeys compared with passwords and two-step verification, the backup in the manager), read on 24 December 2026: [ncsc.gov.uk/passkeys](https://www.ncsc.gov.uk/passkeys)
- Google Account Help, Sign in with a passkey (the second step, a lost device), read on 24 December 2026: [support.google.com](https://support.google.com/accounts/answer/13548313?hl=en)
- Google, where Chrome and Android keep passkeys: [developers.google.com](https://developers.google.com/identity/passkeys/supported-environments)
- Appwrite, on what a quantum computer could do with a stored public key, 14 December 2026: [appwrite.io](https://appwrite.io/blog/post/announcing-post-quantum-passkeys)
- NIST IR 8547, on hash functions and on logins, October 2026: [csrc.nist.gov/pubs/ir/8547/final](https://csrc.nist.gov/pubs/ir/8547/final)
- What a site stores with qID, and what can still be stolen: [qid.dev/faq](/faq/)

---
title: Passkey vs password: what a site stores, and what a thief gets
seo_title: Passkey vs password: what a thief really gets | qID
description: A password leaves a copy with every website. A passkey leaves only a public key. What a site stores, what a thief gets, and where passkeys are weak.
summary: A password is a secret you share with a website, so the website has to keep something a thief can work on. A passkey keeps the secret on your side, and the website holds only a public key. Steal that, and you still cannot sign in. That holds until Q-Day, and this article says what changes then.
date: 2026-12-26
updated: 2026-12-26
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

**With a password**, the site has to check a secret, so it has to keep something made from that secret. The rules of NIST, the US standards office, say what a careful site does: mix in a random value, run the password through a slow one-way function, and store only the result. That result is the hash. The slow function makes every guess cost time. Not every site is careful, and you cannot see from the outside which ones are.

**With a passkey**, your device makes a pair of keys for that one site. The private key stays with you, on the device or in your password manager. The site gets the public key. When you sign in, the site sends a fresh question, your device signs it, and the site checks the signature with the public key. The standard behind this, W3C Web Authentication, notes that the site does not have to store any extra secret. Apple says plainly that the public key is not a secret and that the server does not need to protect it.

![Two rows. With a password, you type the secret, the site stores a hash, and a thief guesses until one fits. With a passkey, your device signs, the site stores a public key, and a thief gets nothing that signs in.](what-is-stored.svg "The same theft, two results. The passkey row holds until Q-Day.")

## What a thief gets

Say someone copies the whole user database.

**Passwords.** The thief takes the hashes home and starts guessing, with no limit on tries and nobody watching. Common words, old leaked passwords and small changes such as "Password1!" go first, because people pick them. A long random password survives this. Many do not look like that. A password that falls can then be tried on other sites, and it works wherever it was used twice.

**Passkeys.** The thief has a list of public keys. They cannot sign anything. They also do not help anywhere else, because each one belongs to one site.

One thing stays the same in both cases. The rest of the database, such as names, addresses and orders, is gone either way. A passkey protects the sign-in. It does not protect what the site knows about you.

## What a fake page gets

This is where most people meet the difference. A copy of your bank's page can take a password, and it can take a six-digit code too. NIST does not count passwords or one-time codes as resistant to phishing.

A passkey is tied to the address of the site, and the browser checks that address, not you. On a false page there is nothing to type and nothing to hand over. US government agencies have to use this kind of sign-in for their own staff.

## Where passkeys are still weak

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

## Where qID fits

A site that uses qID stores your id, a public key and a few counters. As with a passkey, a thief finds nothing there that can sign in. Two things are different. The sign-in is signed with ML-DSA-44, a NIST post-quantum standard, and not with an elliptic curve. And 24 words that you keep on paper bring your identity back, without asking a provider.

What it costs, and what qID does not do:

- One seed stands behind everything. Whoever gets your 24 words owns the identity for good. If you lose the words and the passkey, nobody can let you back in.
- You open your qID with an ordinary passkey. That passkey and the account that syncs it are outside qID, and whoever takes over that account can make your seed.
- The login page itself is the largest risk. Whoever controls it could serve a bad page that reads seeds.
- qID does not protect the connection to a site or the data the site keeps about you.
- The independent human audit has not happened yet.

## Read next

- [Are passkeys quantum safe? Which ones are, and what is left](/articles/are-passkeys-quantum-safe/)
- [What is Q-Day? What breaks, what does not, and when](/articles/what-is-q-day/)
- [Questions and answers](/faq/), with the weak points of qID named one by one
- [Digital signature on postquantum.wiki](https://postquantum.wiki/digital-signature), a short definition

## Sources

- NIST SP 800-63B-4, Digital Identity Guidelines: storing passwords (section 3.1.1.2), phishing resistance (2.2.2 and 3.2.5), synced keys (appendix B): [pages.nist.gov/800-63-4/sp800-63b.html](https://pages.nist.gov/800-63-4/sp800-63b.html)
- Dashlane, on the curve most passkeys use, 9 December 2026: [dashlane.com](https://www.dashlane.com/blog/passkey-updates)
- W3C, Web Authentication Level 3, Recommendation of 25 August 2026 (what the server stores, how a key is tied to one site, section 13.5.1): [w3.org/TR/webauthn-3](https://www.w3.org/TR/webauthn-3/)
- Apple, About the security of passkeys: [support.apple.com/102195](https://support.apple.com/en-us/102195)
- Google, where Chrome and Android keep passkeys: [developers.google.com](https://developers.google.com/identity/passkeys/supported-environments)
- Appwrite, on what a quantum computer could do with a stored public key, 14 December 2026: [appwrite.io](https://appwrite.io/blog/post/announcing-post-quantum-passkeys)
- NIST IR 8547, on hash functions and on logins, October 2026: [csrc.nist.gov/pubs/ir/8547/final](https://csrc.nist.gov/pubs/ir/8547/final)
- What a site stores with qID, and what can still be stolen: [qid.dev/faq](/faq/)

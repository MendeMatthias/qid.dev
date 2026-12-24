---
title: Are passkeys quantum safe? Which ones are, and what is left
seo_title: Are passkeys quantum safe? Which ones are today | qID
description: Most passkeys use the elliptic curve P-256, which a large quantum computer could break. Who offers post-quantum passkeys, and what they leave open.
summary: Most passkeys are not quantum safe yet. They are safe today, because no known quantum computer can break them, but they are signed with an elliptic curve that a large one could break. Post-quantum passkeys exist too, but they work only where both your password manager and the website support them.
date: 2026-12-22
updated: 2026-12-25
qid: qID gives you a post-quantum sign-in today, even if your device can only make a classic passkey. You open it with the passkey you have, and qID signs with the new math. [How it does that, and what it does not cover](#how-qid-gets-you-there-without-waiting)
checked: 2026-12-22
card_title: Are passkeys quantum safe?
card_text: Which ones are, and what is left.
---
## Are passkeys safe today?

Yes. A passkey is one of the best ways to sign in that most people can get. There is no password to steal, and a fake page gets nothing. [We compared the two here](/articles/passkey-vs-password/).

### Can a passkey get hacked?

The key itself is hard to reach. It is not at the website, and the website never learns it. Attacks go for what is around it: the account that syncs your passkeys, a reset by email, or a phone that is already unlocked. [The weak points, one by one](/articles/passkey-vs-password/#what-are-the-downsides-of-passkeys).

### And on Q-Day?

That is a different question. It asks what happens to the same passkey on [Q-Day](/articles/what-is-q-day/), when a machine exists that can break elliptic curves. For most passkeys the answer is that their sign-ins can be forged.

## Why most passkeys are not quantum safe

A passkey is a pair of keys and a way to sign. The private key signs, and only you have it. The public key checks, and the website has it.

The way to sign has a name, and for most passkeys it is ES256. That means the elliptic curve P-256. Dashlane, a password manager, says that most passkeys use this curve today. In the public support table of the passkey community, every manager on the list supports ES256.

A large quantum computer could work out the private key from the public key on that curve. So after Q-Day, whoever has the public key could sign in as you. [Here is how that works, with numbers you can check](/articles/what-is-q-day/#how-a-quantum-computer-gets-through).

> This is a weakness of the curve, not of the passkey idea. Change the math, and the same passkey idea holds.

The passkey standard does not prescribe one way to sign. A new one can be plugged in, and that has started.

## What a post-quantum passkey looks like

You see no difference. You touch the sensor, and you are in. Underneath, the elliptic curve is replaced by ML-DSA, the signature standard NIST published in August 2024. Its keys rest on a puzzle with grids of numbers, called lattices, and not on a curve.

The new keys and signatures are larger. That is the price.

![Bars. Public key: ES256 64 bytes, ML-DSA-44 1 312 bytes. Signature: ES256 64 bytes, ML-DSA-44 2 420 bytes.](sizes.svg "Sizes drawn to scale. A signature of 2 420 bytes is still far smaller than a small photo.")

If you write code, you can make such a signature yourself. This runs as it is with Node.js 24.6 or newer:

```Save as try.mjs and run: node try.mjs
import { generateKeyPairSync, sign, verify } from "node:crypto";
const { publicKey, privateKey } = generateKeyPairSync("ml-dsa-44");
const question = Buffer.from("bank.example, question 4711");
const signature = sign(null, question, privateKey);
console.log(signature.length, verify(null, question, publicKey, signature));
```

It prints `2420 true`: the length of the signature, and the result of the check. Give `verify` a different question than `sign`, and it prints `2420 false`.

## Which passkeys are quantum safe?

Those signed with ML-DSA. Since May 2026 there is an internet standard (RFC 9964) for how ML-DSA keys are written down, which passkeys need. This is what we found on 22 December 2026.

| Who | Post-quantum passkeys | What to know |
|---|---|---|
| 1Password | Yes, from 8.12.44 | Listed as beta. At launch they worked everywhere, but could not be made on iOS or with the built-in autofill of macOS |
| Dashlane | Yes, from 6.2649.1 | Announced on 9 December 2026 |
| KeePassDX (Android) | Yes, from 4.5.4 | Free and open source, since September 2026 |
| Google Password Manager | Planned | No date given |
| Bitwarden | Planned | No date given |
| Apple Passwords | No | Only ES256 listed |
| Samsung Pass | No | Only ES256 listed |
| YubiKey | In a test program | The software on a YubiKey cannot be updated, so it will take a new key |

Your password manager is only half of it. The website has to accept ML-DSA too.

![Three rows. Manager and website both know ML-DSA: you get a post-quantum passkey. Only the manager knows it: you get a classic passkey. Only the website knows it: you get a classic passkey.](both-sides.svg "A new passkey needs both sides. If one is missing, you get the old kind.")

Appwrite, a platform that developers build apps on, turned this on for all apps in its cloud on 9 December 2026. It asks for a post-quantum passkey first and takes a classic one if your device cannot make it. That is a good way to do it, because nobody is locked out.

This is what such a request looks like. The website sends a list with its favourite first, and your device takes the best one it knows:

```What a website asks for, best choice first
"pubKeyCredParams": [
  { "type": "public-key", "alg": -48 },  // ML-DSA-44
  { "type": "public-key", "alg": -7 }    // ES256, classic
]
```

## Which post-quantum login can you use today?

We found three kinds that work today: a post-quantum passkey, a qID sign-in, and a post-quantum SSH key for servers. Each works only where the other side accepts it. We checked this on 24 December 2026.

| Login | What you need | Where it works |
|---|---|---|
| Post-quantum passkey | 1Password, Dashlane or KeePassDX in a new version | Websites that accept ML-DSA |
| qID | The passkey you have, if it has [a feature called PRF](#how-qid-gets-you-there-without-waiting) | Websites with a qID sign-in. It is live on bonuz ID, marked Beta |
| SSH key, for people who run servers | OpenSSH 10.6 or newer | Servers that accept the new key type |

Two more are being tested. HYPR, which makes logins for companies, has a preview in its server and its Android app. Yubico tests a new YubiKey and says that it is not for production use yet.

The difference is what you wait for. A post-quantum passkey waits for your password manager and for the website. A qID sign-in waits only for the website. [Try qID on bonuz ID](https://bonuz.id/app).

## How to tell what you have

Most apps do not show it. Two rules help.

1. **A passkey keeps the way of signing it was made with.** An update of your password manager does not change your old passkeys. For now it takes a new one. 1Password says it is working with the W3C and the FIDO Alliance on a way to update them without any work for you.
2. **Both sides have to support it.** If the website does not have ML-DSA on its list, you get a classic passkey, even from a manager that can do more.

To test your own setup, 1Password points to [webauthn.io](https://webauthn.io), a test page where you can choose ML-DSA in the advanced settings.

## What is left, even with a post-quantum passkey

The passkey is one part of the way between you and a website. The other parts do not change with it.

![A chain of five links. The account that syncs the passkey: classic at Apple. The passkey: post-quantum. The connection: ready where it is turned on. The certificate of the site: classic. The way back in: often just an email.](chain.svg "A new passkey changes one link. The others need their own care.")

- **Your old passkeys.** Every classic passkey that a site still accepts is still a way in. The new one helps fully only when the old one is gone.
- **The account that syncs them.** Passkeys travel between your devices through a cloud account. Apple's published guide describes elliptic curve keys for the sync of its keychain, and the keychain is not on Apple's list of features that are already quantum-secure. The contents are end-to-end encrypted.
- **The certificate of the website.** Your browser checks the site with a certificate signed with RSA or an elliptic curve. 1Password points out that public post-quantum certificates for the web are not available yet. Chrome says it will support them and is working on it with the authorities. The connection itself can use post-quantum keys already, where the site has turned them on.
- **The way back in.** If a site lets you reset your access by email, the email account decides, whatever your passkey is signed with.

None of these is a reason to wait. They show that a post-quantum passkey is one step, and a good one.

## Can the new math break too?

Nobody can prove that it never will. In November 2026 Anthropic published a new quantum attack on the kind of lattices that ML-DSA uses. The Cryptography Incident Review Group looked at it and says that it falls far short of breaking the standard, even at its smallest size. NIST says it remains confident in its standards.

What the group recommends is worth keeping in mind for any login: keep moving to the new standards, combine methods that rest on different math, and be able to replace one quickly.

The old curve is the weaker place by far. The same group says that the systems of today can be broken with far fewer quantum resources than this new attack needs. On 2 December the NSA told the owners of US national security systems to move faster, and to search their systems for any elliptic curve that is not P-384 or P-521. P-256, the curve under most passkeys, is one they would find. A day later Google said that Chrome plans to stop trusting public certificate authorities with P-256 keys from 15 March 2027. Both steps are about government systems and certificates, not about your passkeys, and Dashlane writes that nobody has published an attack on P-256. Still, the direction is clear.

## What to do now

**For yourself**

- Keep your passkeys. 1Password and Dashlane both say there is no need to replace them now. Do not go back to passwords.
- Keep your password manager up to date. When it offers post-quantum passkeys and a site accepts them, you can make a new one there. Check that it works, then delete the old one.
- Start with the accounts that open other accounts, such as email.

**If you run a site**

- Offer ML-DSA first and keep ES256 as the second choice, as Appwrite does.
- Store which kind each passkey is, so that you can ask people to renew the old ones later.
- Allow more than one passkey per person. Moving over is then easy.

## How qID gets you there without waiting

A post-quantum passkey needs a password manager that can make one and a website that accepts it. With qID, only the website has to change.

1. **You use the passkey you have.** A classic one is enough. It needs one extra feature, called PRF, which qID uses to make your seed.
2. **qID signs with the new math.** The website gets a signature made with ML-DSA-44. For the website your sign-in is post-quantum, whatever your device can do.
3. **A second kind of math stands behind it.** The daily key is signed by a root key that uses SLH-DSA, which rests only on hash functions. If the daily key leaks, the root signs a new one and your account stays. If lattices themselves break one day, the root still stands, but the new daily key then has to rest on hash functions too. That kind is built, and not switched on yet.
4. **You hold the way back.** 24 words bring the identity back without a provider.

![From top to bottom. Your passkey or your 24 words make one seed. The seed makes a root key, SLH-DSA, which rests on hash functions. The root signs the daily key, ML-DSA-44, which rests on lattices, and can sign the next one if the first one leaks. The daily key signs you in to the websites you use. They know you by the root, so your account stays.](two-maths.svg "Two kinds of math, and a daily key that can be replaced.")

> Your device may still be waiting for Q-Day updates. Your qID sign-in is not.

To be fair: if your password manager and the website both support ML-DSA passkeys, you have a post-quantum sign-in without qID. For that one job you do not need us.

What qID does not do:

- The passkey that opens your qID is most likely a classic one, and the account that syncs it is outside qID. Whoever takes over that account can make your seed.
- The live sign-in is ML-DSA-44. If lattices break, the sign-in is open until it moves to a new key. A sign-in that rests on hashes alone is built, but not switched on.
- It does not change the certificate or the connection of a website.
- One seed stands behind everything. It is the secret that all your keys are made from. If it is stolen, the identity is gone for good.
- The login page itself is the largest risk. Whoever controls it could serve a bad page that reads seeds. It is reached with an ordinary certificate, still on an elliptic curve. That one has to be replaced before Q-Day, or somebody on the line between you and the page could do the same.
- The independent human audit has not happened yet. Nobody can promise a login that is never hacked.

None of this has to be done today. But every link of the chain that is ready before Q-Day is one you do not have to fix in a hurry afterwards.

## Read next

- [Passkey vs password: what a site stores, and what a thief gets](/articles/passkey-vs-password/)
- [What is Q-Day? What breaks, what does not, and when](/articles/what-is-q-day/)
- [Your 24 words are not the point](/24-words/), on where qID itself is still weak
- [ML-DSA](https://postquantum.wiki/ml-dsa) and [SLH-DSA](https://postquantum.wiki/slh-dsa) on postquantum.wiki

## Sources

- passkeys.dev, algorithm support by credential manager, updated 8 December 2026: [passkeys.dev](https://passkeys.dev/docs/reference/credential-managers/alg-support/)
- 1Password, Post-quantum passkeys, 20 October 2026, and on the NSA guidance, 4 December 2026: [first post](https://1password.com/blog/post-quantum-passkeys), [second post](https://1password.com/blog/what-nsas-post-quantum-guidance-means-for-1password-customers)
- Dashlane, passkey updates, 9 December 2026: [dashlane.com](https://www.dashlane.com/blog/passkey-updates)
- KeePassDX, release 4.5.4, 10 September 2026: [github.com](https://github.com/Kunzisoft/KeePassDX/releases/tag/4.5.4)
- Appwrite, Announcing post-quantum passkeys, 14 December 2026: [appwrite.io](https://appwrite.io/blog/post/announcing-post-quantum-passkeys)
- HYPR, on its preview, read on 24 December 2026: [hypr.com](https://www.hypr.com/blog/post-quantum-passkeys)
- OpenSSH 10.6, 6 October 2026, which turns on a signature made of ML-DSA-44 and Ed25519 together: [release notes](https://www.openssh.com/releasenotes.html)
- Yubico, [post-quantum test program](https://www.yubico.com/pqc-beta-program/) and [why the software on a key cannot be updated](https://docs.yubico.com/hardware/yubikey/yk-tech-manual/yk5-firmware-overview.html)
- W3C, Web Authentication Level 3, 25 August 2026: [w3.org/TR/webauthn-3](https://www.w3.org/TR/webauthn-3/)
- Cryptography Incident Review Group, on the new lattice results, 30 November 2026: [cirg.org](https://cirg.org/statements/1), the [papers](https://github.com/anthropics/formal-math/tree/main/lattices), and NIST, 3 December 2026: [nist.gov](https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security)
- NIST FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA), August 2024: [FIPS 204](https://csrc.nist.gov/pubs/fips/204/final), [FIPS 205](https://csrc.nist.gov/pubs/fips/205/final)
- Node.js, crypto documentation, ML-DSA since version 24.6: [nodejs.org](https://nodejs.org/docs/latest-v24.x/api/crypto.html)
- IETF RFC 9964, ML-DSA for JOSE and COSE, with the numbers a website asks for, May 2026: [rfc-editor.org](https://www.rfc-editor.org/rfc/rfc9964.html)
- Apple, [how keychain syncing works](https://support.apple.com/guide/security/secb-keychain-syncing-sec0a319b35f/web) and [where Apple uses quantum-secure cryptography](https://support.apple.com/guide/security/quantum-secure-cryptography-apple-devices-secc7c82e533/web)
- NSA, 2 December 2026: [press release](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/) and [advisory (PDF)](https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF)
- Google, Keeping HTTPS connections safe in Chrome, 3 December 2026: [blog.google](https://blog.google/security/keeping-https-connections-safe-in-chrome/)
- How qID signs, and its weak points: [qid.dev/faq](/faq/)

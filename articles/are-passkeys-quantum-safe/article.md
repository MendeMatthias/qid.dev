---
title: Are passkeys quantum safe? Which ones are, and what is left
seo_title: Are passkeys quantum safe? Which ones are today | qID
description: Most passkeys use the elliptic curve P-256, which a large quantum computer could break. Who offers post-quantum passkeys, and what they leave open.
summary: Most passkeys are not quantum safe yet. They are safe today, because no known quantum computer can break them, but they are signed with an elliptic curve that a large one could break. Post-quantum passkeys exist too, but they work only where both your password manager and the website support them.
date: 2026-12-28
updated: 2026-12-28
checked: 2026-12-22
card_title: Are passkeys quantum safe?
card_text: Which ones are, and what is left.
---
## Are passkeys safe today?

Yes. A passkey is one of the best ways to sign in that most people can get. There is no password to steal, and a fake page gets nothing. [We compared the two here](/articles/passkey-vs-password/).

The quantum question is a different one. It asks what happens to the same passkey on [Q-Day](/articles/what-is-q-day/), when a machine exists that can break elliptic curves. For most passkeys the answer is that their sign-ins can be forged.

## Why most passkeys are not quantum safe

A passkey is a pair of keys and a way to sign. The way to sign has a name, and for most passkeys it is ES256. That means the elliptic curve P-256. Dashlane, a password manager, says that most passkeys use this curve today. In the public support table of the passkey community, every manager on the list supports ES256.

A large quantum computer could work out the private key from the public key on that curve. The website holds the public key. So after Q-Day, whoever has the public key could sign in as you.

This is a weakness of the curve, not of the passkey idea. The passkey standard does not prescribe one way to sign. A new one can be plugged in, and that has started.

## Which passkeys are quantum safe?

Those signed with ML-DSA, the signature standard NIST published in August 2024. Since May 2026 there is an internet standard (RFC 9964) for how ML-DSA keys are written down, which passkeys need. This is what we found on 22 December 2026.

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

Your password manager is only half of it. The website has to accept ML-DSA too. Appwrite, a platform that developers build apps on, turned this on for all apps in its cloud on 9 December 2026. It asks for a post-quantum passkey first and takes a classic one if your device cannot make it. That is a good way to do it, because nobody is locked out.

## How to tell what you have

Most apps do not show it. Two rules help.

1. **A passkey keeps the way of signing it was made with.** An update of your password manager does not change your old passkeys. For now it takes a new one. 1Password says it is working with the W3C and the FIDO Alliance on a way to update them without any work for you.
2. **Both sides have to support it.** If the website does not ask for ML-DSA, you get a classic passkey, even from a manager that can do more.

To test your own setup, 1Password points to [webauthn.io](https://webauthn.io), a test page where you can choose ML-DSA in the advanced settings.

## What is left, even with a post-quantum passkey

The passkey is one part of the way between you and a website. The other parts do not change with it.

![A chain of five links. The account that syncs the passkey: classic at Apple. The passkey: post-quantum. The connection: ready where it is turned on. The certificate of the site: classic. The way back in: often just an email.](chain.svg "A new passkey changes one link. The others need their own care.")

- **Your old passkeys.** Every classic passkey that a site still accepts is still a way in. The new one helps fully only when the old one is gone.
- **The account that syncs them.** Passkeys travel between your devices through a cloud account. Apple's published guide describes elliptic curve keys for the sync of its keychain, and the keychain is not on Apple's list of features that are already quantum-secure. The contents are end-to-end encrypted.
- **The certificate of the website.** Your browser checks the site with a certificate signed with RSA or an elliptic curve. 1Password points out that public post-quantum certificates for the web are not available yet. Chrome says it will support them and is working on it with the authorities. The connection itself can use post-quantum keys already, where the site has turned them on.
- **The way back in.** If a site lets you reset your access by email, the email account decides, whatever your passkey is signed with.

None of these is a reason to wait. They show that a post-quantum passkey is one step, and a good one.

## What changed in December 2026

On 2 December the NSA told the owners of US national security systems to move faster, and said that AI companies had reported discoveries that affect some cryptography in use. Its advisory tells them to look for elliptic curves other than P-384 and P-521, so P-256 is on that list. A day later Google said that Chrome plans to stop trusting public certificate authorities with P-256 keys from 15 March 2027.

That is about certificates and government systems, not about your passkeys. Dashlane writes that nobody has published an attack on P-256. The NSA, CISA and the White House cyber office say the new discoveries are not an immediate and widespread threat. Still, P-256 is the curve under most passkeys, and the direction is clear.

## What to do now

**For yourself**

- Keep your passkeys. 1Password and Dashlane both say there is no need to replace them now. Do not go back to passwords.
- Keep your password manager up to date. When it offers post-quantum passkeys and a site accepts them, you can make a new one there. Check that it works, then delete the old one.
- Start with the accounts that open other accounts, such as email.

**If you run a site**

- Offer ML-DSA first and keep ES256 as the second choice, as Appwrite does.
- Store which kind each passkey is, so that you can ask people to renew the old ones later.
- Allow more than one passkey per person. Moving over is then easy.

## Where qID fits

If your password manager and the website both support ML-DSA passkeys, you have a post-quantum sign-in without qID. For that one job you do not need us. qID uses the same standard, ML-DSA-44, for its sign-in.

What is different:

- **It does not wait for your password manager.** You open qID with the passkey you have, and qID signs with ML-DSA itself. A site that adds qID gets a post-quantum signature from people whose devices only make classic passkeys.
- **There is a second kind of math behind it.** The daily sign-in key is signed by a root key that uses SLH-DSA, which rests only on hash functions. If the math behind ML-DSA breaks one day, the sign-in is open until it moves to a new key, but the identity under it still stands.
- **You hold the way back.** 24 words bring the identity back without a provider.

What qID does not do:

- The passkey that opens your qID is most likely a classic one, and the account that syncs it is outside qID. Whoever takes over that account can make your seed.
- The live sign-in is ML-DSA-44. It is only as strong as the weaker of its two parts. The sign-in that rests on hashes alone is built, but not switched on.
- It does not change the certificate or the connection of a website.
- One seed stands behind everything. If it is stolen, the identity is gone for good.
- The login page itself is the largest risk. Whoever controls it could serve a bad page that reads seeds.
- The independent human audit has not happened yet.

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
- Yubico, [post-quantum test program](https://www.yubico.com/pqc-beta-program/) and [why the software on a key cannot be updated](https://docs.yubico.com/hardware/yubikey/yk-tech-manual/yk5-firmware-overview.html)
- W3C, Web Authentication Level 3, 25 August 2026: [w3.org/TR/webauthn-3](https://www.w3.org/TR/webauthn-3/)
- NIST FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA), August 2024: [FIPS 204](https://csrc.nist.gov/pubs/fips/204/final), [FIPS 205](https://csrc.nist.gov/pubs/fips/205/final)
- IETF RFC 9964, ML-DSA for JOSE and COSE, May 2026: [rfc-editor.org](https://www.rfc-editor.org/rfc/rfc9964.html)
- Apple, [how keychain syncing works](https://support.apple.com/guide/security/secb-keychain-syncing-sec0a319b35f/web) and [where Apple uses quantum-secure cryptography](https://support.apple.com/guide/security/quantum-secure-cryptography-apple-devices-secc7c82e533/web)
- NSA, 2 December 2026: [press release](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/), [advisory (PDF)](https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF) and the [joint statement with ONCD and CISA](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662453/joint-statement-from-oncd-nsa-and-cisa-on-recent-advances-in-cryptographic-and/)
- Google, Keeping HTTPS connections safe in Chrome, 3 December 2026: [blog.google](https://blog.google/security/keeping-https-connections-safe-in-chrome/)
- How qID signs, and its weak points: [qid.dev/faq](/faq/)

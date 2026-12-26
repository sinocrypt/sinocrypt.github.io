---
title: "Bilingual editions of China's commercial cryptography standards, labelled by provenance"
description: "SinoCrypt publishes the SM2, SM3, SM4 and SM9 families, ZUC and their application specifications as Chinese, English and side-by-side bilingual reference documents — every edition labelled by where its text comes from, and every superseded edition kept beside its replacement."
date: 2026-12-26
author: SinoCrypt
---

## What is available

SinoCrypt publishes China's commercial cryptography standards as reference documents you can read in Chinese, in English, or in both languages side by side. The catalogue covers the SM2, SM3, SM4 and SM9 algorithm families, the ZUC stream cipher, and the application and management specifications built around them — the GM/T cryptography industry standards issued through the cryptography authorities, and the GB/T national standards that later adopted several of the same algorithms.

Three things hold across that catalogue.

Each document is labelled by provenance, so you can tell before you read a single clause whether the English in front of you is the standards committee's own published text or this project's translation of the Chinese.

Where the official publication is known, the record links to it: the entry on the national standards platform, the publication announcement, and, where one exists, the committee's official English text. The authoritative source is one click away, and it is never this site.

And superseded editions stay published beside their replacements. An implementer working against a 2012 contract needs the 2012 text, not a redirect to a document that says something slightly different.

## Why the project exists

China's commercial cryptography standards govern cryptographic software sold into the Chinese market. If you are building a product that must demonstrate conformance — a payment application, a certificate authority, a hardware module, an identity-based scheme — the specifications you are held to are these documents.

For most of the world they were readable only in Chinese.

That is not a small obstacle, and it is not only a language obstacle. A standard that cannot be read cannot be implemented with confidence, cannot be audited independently, and cannot be argued with on its merits. Engineers outside China who needed these algorithms worked from secondary summaries, from word-of-mouth, from old conference papers, or from nothing at all. Reviewers could not check a claim against the clause it cited. The result was a quiet asymmetry: the requirements were binding, but the evidence for what they actually said was out of reach.

Open standards are also a matter of trade fairness. Under the WTO Agreement on Technical Barriers to Trade, standards that cannot be read become technical barriers. The argument is not that the standards are wrong or that they should be different — it is that a legitimate requirement stops functioning as a standard when a large part of the world cannot consult it. Faithful translation, clearly labelled and always pointed back at the official source, lowers that barrier without changing a single requirement.

SinoCrypt exists to lower it.

## What SinoCrypt is

SinoCrypt is an independent, community-supported project. It is not a standards body, it is not a regulator, and it holds no mandate over these documents. It publishes unofficial bilingual reference editions of standards that belong to their publishers, and it is careful to say so on every page.

The practical work is unglamorous and mostly editorial: obtain the official text, transcribe it faithfully, translate it without interpretation, mark which is which, and keep the whole record pointing at the authority that issued it.

That is the entire method. What follows is how each step is done, and why.

## How the documents are produced

### Transcription, not extraction

The source of every document is the official PDF as published on the Chinese government standards platforms. Those PDFs are frequently scans of printed standards, and the obvious shortcut — pulling the embedded text layer — does not work. Where a text layer exists in these scans it extracts with split clause numbers, letter-spaced ideographs, and garbled tables: material that looks like text and is not reliable enough to publish.

So transcriptions are made by reading the rendered page images. A PDF text layer, where one exists, is used only as a cross-check, never as the transcription source. The result of automated extraction is treated as scaffolding and never as publishable text.

This is slow, and it is the point. A cryptographic standard is read by people who will build against it clause by clause; a silently corrupted clause number is worse than a missing document, because it looks authoritative.

### Authored in AsciiDoc, in the open

The transcribed and translated sources are authored in AsciiDoc and kept in the project's document repository, [sinocrypt/docs](https://github.com/sinocrypt/docs). One standard, one directory. The bilingual model is two aligned per-language documents — a `-zh` source and an `-en` source — rather than one document with interleaved translations. Each language stands on its own as a complete, valid standard.

A separate catalog file carries the metadata for each standard: the bilingual titles, the status, the supersession relationship, and the links to the official government source. That catalog is the single source of truth for what the site lists and how each record is labelled.

From those sources the build produces three publications per standard: the Chinese document, the English document, and a bilingual view in which the two are paired section by section and can be read side by side or switched to a single language. Because the pairing is done by section identifier rather than by position, the columns line up even where the two editions differ in paragraph count.

### Editions are kept, not replaced

When a new edition supersedes an old one, the old one does not disappear. Both stay published, the record names the replacement and its implementation date, and the superseded edition is marked as superseded rather than quietly withdrawn.

The reason is that standards have a tail. Products are certified against a specific edition; test suites are written against it; contracts cite it by year. Erasing the superseded text to keep the catalogue tidy would break exactly the readers who most need the document.

A recent example: the SM9 series GM/T 0044.1–.5—2025 was announced by the National Cryptography Administration and has been in force since 2026-07-01, superseding the 2016 editions of those parts. Both sets of records stay published, and each points at the other.

## What the labels mean

Every document page carries a notice bar, and the colour of that bar is the most important thing on it.

**Green — official English text.** Where the Cryptography Standardization Technical Committee (CSTC, 密码行业标准化技术委员会) has published its own English translation of a standard, SinoCrypt hosts that text. The English in a green document is the committee's, not this project's. SinoCrypt is not the authoritative site for it, and in case of doubt the official Chinese text prevails. In the bilingual view of an official English text, the Chinese column is an unofficial transcription for reference only — the official element there is the English one, and the notice says so.

**Yellow — unofficial translation.** Everything else marked yellow is produced by this project: transcribed from the official Chinese, translated by the project, and published for reference only. A yellow document is not a standard. It has no legal status, it confers no conformance, and if it disagrees with the official Chinese text, the official Chinese text wins.

The labelling is deliberately blunt. A reader who ignores every word of prose on this site should still be able to tell, from colour alone, whether the paragraph in front of them was written by the committee or by a volunteer.

## Reading the status

Every record in the catalogue carries a status, and the vocabulary is deliberately small.

- **Current** — the edition is in force.
- **Superseded** — a newer edition has replaced it. The record names the replacement and, where it is known, the date the replacement takes effect.
- **To verify** — the project has not yet confirmed the record against the government platforms. It is published, but it is published with an explicit question mark rather than an implied guarantee.

Status reflects the Chinese government platforms at the time of the last catalogue update, not the state of the world at the time you read it. If a record matters to your work, follow the link to the official record and check.

The government platforms use their own status terms, and it helps to know them: 现行 (current, in force), 即将实施 (published, not yet in force), 被代替 (replaced by a newer edition), and 废止 (abolished). A standard in the second of those states is a standard you will have to meet soon but do not have to meet yet — a distinction that matters a great deal when you are planning a release.

## Who actually makes these standards

Understanding the record means understanding the two systems that produce it.

Cryptography industry standards carry the GM code. The **State Cryptography Administration (OSCCA, 国家密码管理局)** organises their drafting and release, approves them, and publishes the announcements (公告) of new, amended and abolished standards. The **Cryptography Standardization Technical Committee (CSTC, 密码行业标准化技术委员会, 密标委)**, established in October 2011, works under OSCCA: it proposes the industry standards plan, organises the drafting, review and periodic revision of the GM standards, and handles international cryptography standardization. Its site carries the GM catalogue and the official English texts.

National standards carry the GB code. The **Standardization Administration of China (SAC, 国家标准化管理委员会)** administers them — the plan, the numbering, the approval and the announcement — and records industry standards. The information-security national standards, including the GB/T editions of the SM algorithms and their application and evaluation standards, are drafted by the **National Information Security Standardization Technical Committee (TC260, 全国信息安全标准化技术委员会)**.

The letters carry meaning too. GB is a national standard, GM a cryptography industry standard. A `/T` marks a recommended standard, a `/Z` a guidance document, and a national standard with no suffix is mandatory. Only national standards can be mandatory; industry standards are recommended, which is why cryptography industry standards are issued today as GM/T.

Several algorithms exist in both systems, having begun as GM/T industry standards and later been adopted as GB/T national standards: SM2 as GM/T 0003—2012 and GB/T 32918—2016, SM3 as GM/T 0004—2012 and GB/T 32905—2016, SM4 as GM/T 0002—2012 and GB/T 32907—2016. When you cite one, cite the right one — they are not interchangeable documents, even where the algorithm is the same.

The legal framework behind all of this is the Standardization Law of the People's Republic of China (revised 2017, in force 2018-01-01), which sets out the levels of standards and the split between mandatory and recommended, and the Cryptography Law (in force 2020-01-01) together with the Regulations on the Administration of Commercial Cryptography (revised 2023), which establish the commercial cryptography standard system and require compliance with the mandatory national standards while encouraging adoption of the recommended ones.

## What SinoCrypt is not

SinoCrypt is an independent, unofficial project. It is not associated with, endorsed by, or connected to the State Cryptography Administration, the Standardization Administration of China, the Cryptography Standardization Technical Committee, or any other government body.

Nothing on this site has the status of an official standard, and nothing on it is a substitute for one. The translations and transcriptions are published for reference only. The project assumes no responsibility for inaccuracies — not because inaccuracies are expected, but because an unofficial project that promised otherwise would be making a claim it has no standing to make.

Where the official Chinese text and this site disagree, the official Chinese text prevails. Where an official English text exists, the committee's text prevails over anything this project has written about it.

## How to contribute

The document sources live in [sinocrypt/docs](https://github.com/sinocrypt/docs), and corrections are welcome as pull requests there.

Useful contributions, roughly in order of value:

- **Corrections to a transcription or translation.** If a clause is wrong, that is the single most valuable thing anyone can report, and it is checked against the official PDF before it is merged.
- **A verified link to an official record.** Several catalogue entries are marked "to verify" because the project has not yet confirmed them against the government platforms. Confirming one, with the URL, moves a record out of that state.
- **An official English text the project has not found.** Where CSTC has published its own translation, hosting that text instead of a project translation is a strict improvement, and it changes a document from yellow to green.
- **A new bilingual document.** The largest unit of work, and the one with the most rules attached: two aligned per-language sources, the catalog metadata, and a link to the official publication for every record.

Contributions are published under the terms stated in that repository. By contributing a transcription or a translation you are asking for it to be published there, alongside the project's existing work, on those terms.

## What to do with this

If you are implementing, start from the catalogue and check the colour of the document you open. If it is green, you are reading the committee's English; if it is yellow, you are reading a translation that a volunteer made carefully and that you should verify against the official Chinese for anything that carries risk.

If you are auditing, follow the record link before you accept a claim. Pages name their official source precisely so that this step is cheap — and say so plainly when that source has not yet been confirmed.

And if you can read Chinese and English and you have found an error, the repository is open. A standard that belongs to everyone who has to read it is maintained by everyone who can.

# Assessment tab: quarterly rounds, personal passphrases, saved snapshots

Spec agreed with Adi on 19 Dec 2026 (voice discussion). Replaces the single-passphrase, browser-only Assessment tab.

## Goals

- Adi (admin) opens and edits everyone's assessment with one admin passphrase.
- Each team member gets their own passphrase, which opens only their own record.
- Every save is a snapshot stamped with who saved it and when. Nothing is overwritten.
- Assessments run as quarterly rounds; between rounds the tool stays open for people to use on their own.

## Access and privacy

- **Admin passphrase** opens every record. **Personal passphrase** opens one record.
- Each person's record is locked with its own random key. That key is wrapped twice: once with the admin's key and once with the person's key. Keys come from passphrases in the browser (PBKDF2, 250k rounds); the passphrase never leaves the browser.
- The server stores only encrypted data, plus who saved what and when. It never sees names, ratings or notes.
- Sign-in sends a separate token derived from the passphrase; the server keeps only a hash of it and issues a short session.
- Admin issues and resets personal passphrases from an Admin page. A new passphrase is shown once.

## Two states

**Between rounds (draft mode).** Each person can open their record, see what their role needs, rate themselves as a draft, write their development goals and keep private notes. All saved as drafts.

**Round open (quarterly).**
1. Admin opens a round (for example "Q4 2026-27").
2. Admin rates each person. For every cell below or above the role requirement, a one-line reason is required. Mastery still needs two examples from two sources.
3. Each person starts from their latest draft, rates themselves and **submits**. Submitted self-ratings lock.
4. When both are submitted, the person sees the admin's ratings and reasons, with the gaps highlighted. If the admin has not submitted yet, the person sees "Your lead hasn't rated yet."
5. **Gap box** (one text box): prompts list only the cells where the ratings differ. Rated higher than lead: give a real example. Rated lower than lead: what is holding you back.
6. **Development box** (three prompts): the one or two cells to move up next, one JDI focus for the quarter, the support needed from the lead. The person drafts; the admin finalises the agreed version in the one-to-one.
7. Admin closes the round. Everything in it becomes read-only.

Next round opens with the last round's agreed development goals shown at the top.

## What each side sees

| | Person | Admin |
|---|---|---|
| Own self-ratings, notes, gap box, development draft | Yes | Yes |
| Admin ratings and reasons | Only after both have submitted in that round | Yes |
| Agreed development goals | Yes, once saved | Yes (writes them) |
| Private admin notes and role card (KRA, reviews) | No | Yes |
| History of snapshots | Their own (admin ratings only once revealed) | Everyone's |

## Admin page

- Rounds: open a round, close the round, see past rounds.
- People: status per person in the current round (self draft / submitted, lead draft / submitted, agreed), issue or reset passphrase, add a person.
- History: every snapshot with who saved it and when; open any one read-only.

## Storage

- Neon Postgres project `le-competency`. Tables: admins, people, key wraps, rounds, snapshots (append-only).
- Vercel functions under `/api` check sessions and enforce: people write only their own record; closed rounds are read-only; submitted self-ratings cannot change; admin ratings are withheld from the person until both have submitted; admin-only notes never go to a person.
- Role levels stay public in `src/designations.json`.

## Migration

- The current encrypted file (names, roles, 10 Dec notes, role cards) is imported into the new store as each person's admin-only notes. Ratings were already cleared on 17 Dec.
- The admin passphrase stays the same. Personal passphrases are issued from the Admin page.


## Self-assessment-only rounds (added 19 Dec 2026)

When opening a round the admin can tick "Self-assessment only". In that round:
- The admin does not rate; the server rejects lead ratings.
- The person rates themselves, and the gap box compares their ratings with what their role needs: above the role, give a real example; below it, say what is holding you back. Then they fill in the development box and submit, and their ratings lock.
- After submitting they see "Adi will go through it with you in your one-to-one".
- The admin sees their submitted ratings, gap text and development draft, then saves the agreed goals after the one-to-one.

## Two work streams (added 19 Dec 2026)

A person can hold a second role (Notes and role card → second dropdown). Each cell's requirement is the higher of the two roles' levels; one grid, one assessment. First used for Jonathon: S2 Sr Operations Executive + M1 Admissions & Outreach Executive.

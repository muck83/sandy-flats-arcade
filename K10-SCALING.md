# Scaling the warm-up to K–10: discussion draft

This is a draft for discussion, not a decision. It sets out what the Grade 8 warm-up is now, what changes from Kindergarten to Grade 10, and the questions to answer before building more. The numbers are rough estimates unless they say otherwise.

## What we have now (Grade 8)

- **Skills:** 98 skills covering MAP RIT 218 to 264, in four goal areas (Numbers, Algebra, Geometry, Statistics and measurement). Each skill follows the same path: Notes (fill-in, with one virtual manipulative), Guided practice (decide/do steps), then On your own. Everything is auto-graded.
- **Placement and growth:** each student starts from their Fall MAP score in each area. Skills below that level are assumed known and checked with a short review. Students see an estimated score that rises as they reach Developed, and never see a percentile.
- **Teacher tools:** a dashboard with a reporting period, class table, parent reports and a CSV. There's also a co-teacher key.
- **How it runs:** it's a static website (GitHub Pages). Data goes to one Google Sheet through Google Apps Script, signed in with each student's existing Sandy Flats code.
- **How skills are built:** each skill is one file, built by an AI agent from a shared brief. Two automatic tests check every skill: 300 generated problems per level are rechecked a second way, and a robot clicks through the whole skill.

The engine, the skill format and the build-and-test pipeline would carry over. The content, the sign-in and the data storage are what need rethinking.

## What K–10 means

| Grade band | Rough MAP RIT range | MAP test | What changes for the learner |
|---|---|---|---|
| K–2 | about 140–190 | MAP Growth K–2 | Many can't read the notes yet, so they need audio, pictures and drag-and-tap answers. They can't type a student code. |
| 3–5 | about 180–220 | MAP Growth 2–5 | Fractions, place value and area models dominate. Reading load must be low. Typing numbers is fine. |
| 6–8 | about 205–245 | MAP Growth 6+ | The current design fits. Grade 8 is built. |
| 9–10 | about 225–265 | MAP Growth 6+ (or course-specific tests) | Algebra 1 and Geometry. Proof-style reasoning steps and longer problems. |

- **Size:** Grade 8 needed about two skills per RIT point. If that holds, K–10 is roughly **500 to 800 skills**, so Grade 8 is about one-eighth to one-fifth of the job.
- **Grade 8 benefits first:** extending the map below RIT 218 is the quickest win. It gives Grade 8 students with gaps real skills to work on (a fraction skill from Grade 5, for example) instead of only assumed prerequisites. The same prerequisite links that now run inside Grade 8 would simply run across grades.

## What has to change

### 1. Content and teaching
- **One map:** one catalog across K–10, with skill ids namespaced by band (for example `k2-…`, `g35-…`) and prerequisites that can cross grade bands.
- **K–2 needs a different notes style:** read-aloud audio on every card, big touch targets, picture choices instead of typed blanks, and shorter chunks. Audio could be generated in bulk with a text-to-speech service (one is already connected to this workspace), then reviewed.
- **Language support:** many students are learning in English as an additional language. The same audio pipeline could offer a home-language option for notes, but every translation would need a human check.
- **Teacher review is the real bottleneck:** the AI can build skills faster than one teacher can check them. Each grade band needs a teacher who owns its skill list and reviews the screenshots before launch.

### 2. Sign-in
- **Grades 3–10:** the current student codes work.
- **K–2:** these students need a printed QR badge or a picture-password class page that a teacher opens. Typed codes won't work.
- **Teachers:** they need real accounts with roles (teacher, co-teacher, grade lead, admin) instead of shared keys.

### 3. Data and privacy
- **A Google Sheet won't hold the whole school.** Apps Script limits concurrent requests and run time, and a Sheet slows down long before its cell limit. That's fine for a few classes but not for several hundred students at once. Past a pilot of about 3 to 5 classes, the data should move to a proper database the school approves.
- **The school must own the data.** Student records and MAP scores for children under 13 should sit in a school-owned account, under the school's data-protection policy, with an agreed retention period. Nothing about students goes in the public code repository, which is the rule already.
- **MAP data:** placements should come from the school's MAP administrator export, not per-teacher uploads. The school's agreement with NWEA should be checked for this use. The skill map is built from the MAP Learning Continuum without copying NWEA's own statement text, and that should continue.

### 4. Reporting
- **Dashboards at every level:** class, grade and school views, with the reporting period set by an admin.
- **Parent reports in more languages,** and a source for parent emails (the CSV column is empty today).
- **Validate the growth estimate before showing it widely.** Compare it against Winter MAP for the Grade 8 cohort first. If the estimates run high, adjust the method before students in other grades see it.

## A possible order

| Phase | What | Why this order |
|---|---|---|
| 0 | Run Grade 8 to Winter MAP and compare the growth estimate with real results | Proves the model before it spreads |
| 1 | Build Grade 5–7 skills (about RIT 190–218) and pilot with one Grade 6 or 7 class | Gives Grade 8 gap skills straight away, and the format fits as is |
| 2 | Move the data off the Sheet, add teacher accounts and admin dashboards | Has to happen before more than a few classes join |
| 3 | Grades 3–5, then 9–10 | The current notes style mostly fits |
| 4 | K–2 with audio, picture answers and QR sign-in | The biggest design change, best done on a proven system |

## Questions to decide

1. **Ownership:** who owns this at school level (maths lead, tech coordinator, a principal), and who maintains it after this year?
2. **Hosting and data:** which school-approved platform holds the student data, and who signs off on privacy?
3. **Timetable:** is the warm-up a daily 10 to 15 minutes in every maths class, or optional? This decides how many skills each grade needs ready at launch.
4. **Reviewers:** which teachers will review skills for each grade band, and how much time can they give?
5. **MAP:** are MAP scores available for every grade we're targeting, and does the NWEA agreement allow this use?
6. **Families:** are parent reports and home-language support in scope?
7. **Curriculum:** does each grade's skill list follow MAP only, or also the school's own scope and sequence (for example MYP units)?
8. **Measuring success:** MAP growth compared with previous years, time on task, and teacher workload saved?

## Risks

- **Quality drift:** hundreds of AI-built skills with too little teacher review. Keep the two automatic tests mandatory and add sign-off per grade band.
- **Over-trusting the estimate:** families or students could read the growth number as a MAP score. Keep the "estimate" label and validate it first (Phase 0).
- **Students' devices and attention in K–2:** short sessions, audio, and an adult nearby.
- **Data exposure:** moving to a school-owned database fixes the scale limit and the privacy question together.

# Learning in context: the American International School of Riyadh

This course is built for AISR students first. This guide records what that means and how every module puts it into practice. Teacher review checks each module against the checklist at the end.

## Who our learners are

- **International and multilingual:** many nationalities in every class. Many students learn mathematics in English as an additional language, and a large share speak Arabic at home.
  - Narration matters most for these students, but they should never have to decode long English sentences to show they understand mathematics.
- **Mobile:** students join and leave mid-year from many school systems. A continuum that teachers can assign by module, independent of pacing, suits them. A student arriving in February can start where they are.
- **An American curriculum in Saudi Arabia:** the standards, and the MAP tests that measure them, assume US contexts (US coins, inches and feet, Fahrenheit). Students' daily lives use riyals, metres, Celsius, a Sunday–Thursday week and two calendars.

The aim is **mirrors and windows**. Students should see their own city and lives in the mathematics (mirrors), and also meet the wider world the curriculum assumes (windows). Neither should be presented as the default.

## What this changes in the course

### Language
- **Clear, warm English narration on every screen,** slightly slow, with think-pauses (ElevenLabs voice, see `g23/tools/voice.json`). Captions stay to a few words.
- **Key maths words in Arabic** wherever they first appear: آحاد ones, عشرات tens, مئات hundreds, and so on. Teachers can switch on Arabic labels from the module header. A full Arabic narration track is a later option, since the voice model is multilingual, but every line would need review by an Arabic-speaking teacher first.
- **Numbers read the same way:** Arabic text runs right to left, but numerals keep the highest place on the left in both languages. Place-value charts and number lines therefore run left to right, and narration says so plainly at first use.
- **A true story to tell:** the digits we write today reached the wider world through mathematicians working in Arabic. Al-Khwarizmi's book on calculating with these numerals gave us the word "algorithm". Students who know the Eastern Arabic digits ٠١٢٣٤٥٦٧٨٩ already know a place-value system that works exactly the same way. Place-value modules can invite them to show it.

### Real contexts from students' lives
Local contexts that work well, used alongside global ones:

| Strand | Local contexts |
|---|---|
| Place value, grouping | Packing dates (boxes of 10, crates of 100), water bottles in packs, ma'amoul in bags and boxes |
| Addition and subtraction | Visitors to the Boulevard or a museum, Riyadh Metro passengers, books in the school library |
| Multiplication, arrays | Rows of palm trees on a farm, courtyard floor tiles, majlis cushions, egg trays |
| Fractions | Sharing kabsa or flatbread fairly, a pizza for the class, a date-filled cake |
| Measurement | Riyadh heat in °C (a summer day near 45 °C), the height of the Kingdom Centre for large numbers in later grades, desert camping (kashta) supplies |
| Time | The Sunday–Thursday school week, school bus times, the start of the weekend, a family visit timed around a meal |
| Money | Riyals and halalas at a souq or a shop, alongside US coins |
| Data | Class surveys: favourite fruit, how we travel to school, home languages in our class |

**Names** are a balanced mix: Arabic names (Noura, Faisal, Lina, Omar, Reem, Yousef), other names from our community (Ji-woo, Arjun, Sofia, Daniel, Amara, Mateo), and equal numbers of girls and boys.

### Decisions the curriculum has to make for AISR
These need a teacher decision. The current recommendation is given for each.

1. **Money (`me-money`):** the standards and MAP use US coins, but children here handle riyals.
   - **Recommendation:** teach the idea (coin values, counting on, making change) with riyals first, then the same skills with US coins, which the standards and MAP require.
   - Confirm current riyal coins and notes with the business office before artwork is made.
2. **Measurement units:** metric is everyday, customary is in the standards.
   - **Recommendation:** start each measurement module in metric, then use customary as the window, as the standards require. Show temperature in °C with °F alongside.
3. **Calendars and the week (`me-time`):** teach the Gregorian calendar the standards expect, and note the Hijri calendar and the Sunday–Thursday school week as a mirror.
   - Ramadan timetable changes make good real time problems only if the school is comfortable with that. Check with local staff.
4. **Financial literacy (`me-financial`):** if kept, use local examples of saving and spending. Avoid examples about interest-bearing loans; use saving towards a goal instead.

### What we avoid
- **Food and celebrations:** no pork or alcohol in any context. Don't assume Christmas, Halloween or Thanksgiving as shared experiences. The school's own events (International Day, sports days, the National Day holiday) work better.
- **Faith:** don't use religious practice or texts as objects to count, measure or calculate with. A schedule may mention a break, but worship is never the maths problem.
- **Illustrations:** people are dressed modestly. Avoid flags and maps of contested borders. Avoid stereotypes: local contexts are everyday life, not just camels and deserts.
- **Wording:** use "money box" or "savings jar", not "piggy bank".

## How this is built into the work

- **The map:** each module in `CURRICULUM-MAP.md` gets an "AISR context" line with a suggested local context for its challenge and transfer questions.
- **Every module** uses at least one local context and at least one wider-world context, usually local for the challenge and a different setting for the transfer question.
- **Teacher review checklist** for each module:
  - [ ] At least one local and one wider-world context
  - [ ] Names are balanced across cultures and genders
  - [ ] No content from the "avoid" list
  - [ ] Captions are short. Narration is clear and slow, with think-pauses.
  - [ ] Key maths words appear with Arabic labels
  - [ ] Units and money follow the decisions above

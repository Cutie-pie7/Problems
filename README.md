# SubmitEase

A prank assignment portal that tries your patience while a deadline counts down.
Nothing is read, uploaded or submitted.

## Files
- `index.html`: the page
- `style.css`: colors and layout, with light and dark mode
- `script.js`: the timer and all the traps
- `README.md`: this file

## Run it
Keep all four files in the same folder and open `index.html` in a browser.

## The traps
1. A roll number entered one digit at a time on a slider that sometimes slips; one wrong digit restarts it
2. An Upload button that escapes 6 times, then an upload that crashes twice at 99%
3. Autocorrect that rewrites your declaration twice, then a checkbox that unticks itself
4. A captcha, a surprise logout and a hold-still test
5. A Submit button that runs away among decoys, then two confusing confirmations

## Change it (in `script.js`)
- Countdown length: `left=300` (seconds) in `begin()`
- Button escapes: `dodges<12` in `submit()` (up to 12 has matching messages)
- Time lost per mistake: `left-15` in `fail()`

Keep the final “NOT SUBMITTED” screen, so nobody thinks
they really submitted.

# Sona Daily Wisdom

A quote, a Bible verse, a word with its meaning, a joke, a question with three
choices, a song, an animal, a silly holiday and a food, new every day of the
year: none of them repeats within a year, leap years too. Made
for blind and sighted people alike.

Everyone gets the same set on the same day, so you can share them with family
and friends. Everything is inside the app, so it works without the internet. Only the song's
Listen button uses the internet.

## What is inside

- 381 quotes from people like Helen Keller, Louis Braille, Fanny Crosby, Martin
  Luther King Jr., Fred Rogers and C. S. Lewis, old hymns, great books, and
  proverbs from around the world.
- 476 Bible verses from the King James Version, copied word for word from the
  KJV text.
- 386 words, each with how to say it, what kind of word it is, its meaning, an
  example, and its spelling letter by letter.
- 380 clean, family-friendly jokes. The punchline stays hidden until you ask.
- 375 questions about the Bible, science, animals, places, history, books,
  music and more. Each has three choices and a short fact, and the app keeps
  your score. Only your first answer to a question counts.
- 387 songs: hymns, gospel songs, spirituals, folk and children's songs,
  classical pieces, and classic country, jazz, soul and pop. Each has who wrote
  or sang it and a short fact. The Listen button opens a YouTube search for it
  in your web browser. The app itself has no recordings or song words.
- 372 animals, each with a short definition of what it is and what it looks
  like, its group, where it lives, and a fun fact.
- A silly holiday for every date of the year, February 29 too, like Opposite
  Day on January 25 and National Hamburger Day on May 28. The holiday follows
  the calendar, so it is on the same date every year. These fun days are
  informal, and other calendars sometimes list them on other dates.
- 371 foods: fruits, vegetables, dishes from around the world, desserts,
  snacks and drinks, each with where it comes from and a fun fact.

Each day picks one of each, and there are more than 366 of each, so every day
of the year is different. You can also go to the next or previous one, jump
back to today, or pick one at random.

## Made to be accessible

- The app reads every card aloud with its own voice. You can turn this off if
  you use a screen reader. It works with Linda and Orca on Linux, NVDA, JAWS
  and Narrator on Windows, TalkBack on Android and VoiceOver on iPhone.
- Every action has a key and an on-screen button.
- Sounds tell you what opened: wind chimes for a quote, a church bell for a
  verse, a page turning for a word, a drum roll for a joke, a game-show ding for
  a question, a little melody for a song, bird chirps for an animal, and a party
  horn for a silly holiday, and a sizzle and a fork on a plate for a food.
- Large text, high contrast and voice speed are in Settings.

## Keys

- Home: 1 quote, 2 Bible verse, 3 word, 4 joke, 5 question, 6 song, 7 animal,
  8 silly holiday, 9 food, A hear all of today, V favorites.
- On a card: R read again, Right arrow or N next, Left arrow or P previous,
  T today, Z random, F favorite, C copy, S spell the word, Space show the
  punchline, 1, 2 or 3 answer the question, L listen to the song, Escape go back.
- Anywhere: F1 help, F2 voice on or off, F3 sound effects, F4 music.

## Progress

Every card you open counts as read. The home page tells you how many of today's
nine you have read and marks each one as read. My progress shows, for each part,
how many you have read out of how many, with the percent, plus the last seven
days, the days when you read all nine, your streak, your question score, songs
listened to and favorites. Hear all of today counts all nine as read.

## Sign in and saving

Make a profile with your name and an optional password, or continue as a guest.
Your favorites, your streak (days in a row), the words you have learned, the
jokes you have heard, your progress, and your settings are saved for you. The home screen has
"Sign in and save progress": save now, change your password, switch person, or
keep a guest's favorites by making a profile.

## Install on any Linux

    curl -fsSL https://raw.githubusercontent.com/sona-groop/sona-daily-wisdom/main/scripts/build-linux.sh | bash

Or, in a copy of this repo: `bash scripts/build-linux.sh`. With Nix (Sona,
NixOS) it builds with Nix and adds Sona Daily Wisdom to your Nix profile.
Elsewhere it needs GJS with GTK 3 and GStreamer, tells you the install command
if they are missing, and puts the app in your home folder with a menu entry. No
root needed, and your favorites are kept.

## Use it

- Linux (GTK 3 with GJS): `nix-build`, then `result/bin/sona-daily-wisdom`.
- Android: `cd mobile/android && nix-shell sdk.nix --run ./build.sh`.
- Windows: `nix-shell -p curl unzip zip nsis librsvg imagemagick python3 --run windows/build.sh`.
- Any web browser, iPhone and iPad too: https://sona-groop.github.io/sona-daily-wisdom/
  (also https://carol-weeks.github.io/sona-daily-wisdom/). On an iPhone choose
  Share, then Add to Home Screen.

The content and sounds are shared by every version in `www/`. Every sound is
made by the app as 24-bit, 48,000 Hz stereo sound.

## Tests

- `node tests/test_wisdom.js`: checks every quote, verse, word and joke, the
  daily choice (no repeats on any day of a year), streaks, favorites and the
  sound format.
- `electron tests/web_smoke.js`: uses the web app with keys and buttons.
- `SONA_WISDOM_SELFTEST=1 SONA_WISDOM_SILENT=1 result/bin/sona-daily-wisdom`
  opens every page of the Linux app on a hidden screen.

## About the content

Bible verses are from the King James Version, which is in the public domain.
The word meanings and examples were written for this app. Quotes are short
sayings credited to the people named. The jokes are old, well-known riddles
and puns.

## License

Sona Daily Wisdom is free software under the GNU Affero General Public License,
version 3 or later. See LICENSE.
Copyright (C) 2026 Carol and Josh (jhdrummer3).

# Find a text

[Українською](../find-text.md) · English

This page is for the operator: how to choose translations, get to the right place, find a
word or a phrase, and go back to recent passages. How to show what you found is in
[Show a text](show-text.md).

## Choose translations

You choose translations in the **Translations** list at the top left:

- Select one translation or several — up to five. The counter next to the heading shows
  how many are selected, for example **2/5**.
- The first selected translation is the main one. The list of books and chapters, the
  search, and the verse list follow it. To make another translation the main one, click
  the star next to it.
- The other selected translations stand on the slide below the main one, each with its own
  label. If a translation numbers the verses differently, the slide shows the same text, and
  its own place stands by the label: Ohienko's Ps 15:1–2 beside Hyzha's **GYZ 14:1–2**. A **≈**
  before the number means a difference only this module has: check the text.
- The letter **S** next to a name means the translation has Strong's numbers.
- To find a translation in a long list quickly, type part of its name in the
  **Filter translations…** field.
- Translations in the interface language come first in the list. While none is selected, the
  app selects the first of them itself.
- Archive a translation you rarely need: point at its row and click the **Archive** icon (the one
  in a group's heading archives the whole group). It goes into the folded **Archive** at the end of
  the list, and a search of all translations leaves it out. If nothing else has a match, the app
  searches the archive too and says so. No files move, and a running order that uses the
  translation still works. To bring it back, click **Bring back from the archive**.
- On a short screen (under 900 pixels) the list folds as soon as a translation is selected, so
  more books show under it. The folded heading names the selected translations; click it to
  unfold the list.

![The control window with two translations: KJV in the verse list, KJV and Kulish's
Ukrainian one below the other on the preview slide](../img/en/find-parallel.png)

## Go to a book, a chapter, and a verse

To go to a place in the Bible:

1. In the book list, click the book — its first chapter opens. To find a book quickly, type
   part of its name in the **Filter books…** field above the list. The open book, clicked
   again, stays at its chapter.
2. To go to another chapter, click its number above the verses.
3. In the verse list, click the verse. To add more verses, click while holding Ctrl (on
   macOS, ⌘) or Shift.

The chosen passage appears at once on the **Preview** monitor on the right.

If the main translation has section titles (such as “The Creation”), they stand in the list
over their verses. To hide them, turn off **Section titles over the verses** in **Settings** →
**Verse list**.

Section titles also come as module files of their own (`*.subheadings.SQLite3`, such as
«Хом-д» or «KJV-s»; **Modules** downloads them). Choose a set for the main translation in
**App** → **Section titles for …**: **The translation’s own** or one of the sets. A set named
after the translation (KJV-s for KJV) is on by itself. A set stands at the places it holds: one
made for another verse numbering may be off in the Psalms.

To follow a reference, type it in the **Search** field at the top and press Enter. The
field understands references such as `John 3:16`, `Genesis 2 3`, or `John 3:16-18`. A book
name can be in the language of any translation in the library.

To move inside the open book, numbers are enough. When the cursor isn't in a text field,
type them straight into the control window: `16` — a verse of the open chapter, `3:16` —
a chapter and a verse, `3:16-18` — a few verses, `3:` — the start of a chapter. A period,
a comma, or a space works instead of the colon; on a Ukrainian layout the Ю and Б keys do
too (where the English layout has the period and the comma). What you type shows at the
bottom of the window. Enter goes there and the verse becomes the selected one, so Enter
again shows it on screen. ⌘↩ on macOS (Ctrl+Enter elsewhere) or the **To screen** key goes
there and shows it on screen at once. Esc cancels. The **Search** field understands numbers
without a book name too.

## Search the text

To find a word or a phrase:

1. Click the **Search** field at the top, or press `/`, Ctrl+F, or F3 to search the main
   translation, or F4 to search every translation in the library. On macOS, ⌘F and ⇧⌘F. If the
   browser keeps Ctrl+F for itself (Firefox, LibreWolf), press `/`.
2. Type the query. The results appear under the header as you type, with the matches
   highlighted. By default the app searches all translations. If you search the main
   translation and it has nothing, the app searches the others and says so.
3. Click a result, or choose it with ↓ and ↑ and press Enter. The results close, and the verse
   you found becomes the selection.

If the words were found in another translation, Enter opens the same place in the main one,
with its number (Hyzha's Ps 14:1 is Ohienko's Ps 15:1). Ctrl+Enter (⌘↩ on macOS) opens the
translation where the words are: it becomes the main one, and the verse appears on screen at
once. To only open the place in another translation, click that translation's name in the
result's row — it is underlined with dots.

The first Esc closes the results, the second clears the field. You can also switch where to
search above the results: **Current (F3)** or **All (F4)**. When you search all translations,
a verse found in several of them is one row: in the main translation's words, with “also:” and
the names of all the other translations next to it. This holds even when translations number the verse
differently: for example, Psalm 22 of the Synodal translation is Psalm 23 in the KJV, and
Malachi 3:19 in the Hebrew numbering is Malachi 4:1. The app aligns the numberings from the
length of each book's chapters; the verses themselves don't change.

While the field is empty, the arrow keys and PageUp/PageDown in it step through the verses as
usual.

In **Settings** → **Search** you can choose where to search words first, whether to show the
same verse from different translations as one row, and whether to put the cursor in the search
field when you come back to the control window. There, in **Where the search field is**, you can
also put the field **At the top, before the modes** (the default), **At the top, after the
modes**, **At the top, in the middle**, or **Above the verses (in “Bible”)** — then in
**Bible** the field stands above the chapter numbers, and in **Presentations** and **Media** it goes
back to the top. In a narrow window the field at the top hides: then `/`, Ctrl+F, F3, and F4
open the search above the verses with a field of its own.

![A search for the word “love” in the King James Version: below the field, verses with the
matches highlighted](../img/en/find-search.png)

A query can combine these parts:

| Query                      | What it finds                                                   |
| -------------------------- | --------------------------------------------------------------- |
| `love`                     | verses with words that begin like that: “love”, “loved”         |
| `love faith`               | verses that have both words                                     |
| `"light of life"`          | exactly this phrase, word by word                               |
| `light -darkness`          | verses with the word “light” but without the word “darkness”    |
| `John 3:16`, `Genesis 2 3` | this place in the Bible                                         |
| `G2424`, `H0430`           | verses with this Strong's number (in translations marked **S**) |

Uppercase and lowercase letters and accents don't matter.

To keep the words in the order you typed them, turn on **In order** above the results. Then
`love faith` finds verses where “faith” comes after “love”, with other words allowed between
them. The app remembers this choice.

To search less than the whole Bible, choose **Where to look** above the results: **Old Testament**, **New
Testament**, **Gospels**, **This book**, or **Chosen books…**. The choice stays until the app is closed, and the
search field shows it, for example **NT ×**. The cross brings back the whole Bible. For one query, start it with
`nt:`, `ot:`, or `gos:`, for example `nt: love`.

To search one book, start the query with its name and a colon: `Rom: love` looks for the words in Romans only.
Several books go with commas: `John, 1John: light`. The book's name shows above the results. If the app knows no
such book, it says so and searches the query as typed.

### Search by meaning

To find a verse by what it says rather than by its words, start the query with `~` or `!`,
for example `~ love your enemies` or `!about forgiveness`, or type the words and press
Shift+Enter: the app adds the `~` itself. The app finds verses that say the
same thing, even in other words or another language: for `~ God so loved the world` it shows
John 3:16 in Ukrainian too. Above the results it says **By meaning**, the nearest first.

To search one book by meaning, put `!` or `~` after its name: `1John! the last hour` finds 1 John 2:18.

Translations in the query's language come first, other languages after. The query's words
found in a verse count too, the rare ones most, such as names: `~ Paul leaves Athens` finds
Acts 18:1. Three dots by a place show how close it is to the best one: ●●● — very close,
●●○ — close, ●○○ — related. Far places are left out.

This needs a model and the translations' vectors. Set them up once in **Settings** →
**Data** → **Search by meaning**:

1. Choose the model: **Fast** (129 MB, about 5 minutes a translation) or **Precise** (313 MB,
   finds better, about 25 minutes a translation). Both work with many languages.
2. Click **Download the model**. The app downloads it from Hugging Face once.
3. Choose the translations to make vectors for (the main one is chosen first) and click
   **Make them for the chosen**. The app makes the vectors in the background, on half the
   processor, so the show goes on as usual. **Stop** keeps the books already done, and the next
   run goes on from them.

One translation is enough. With its vectors the search finds places for a query in any
language, and Enter opens the place in the main translation, with its numbering. Other
translations' vectors add precision for their own wording, but each translation takes a few
more minutes (about 25 with **Precise**). The most cores they may take is set by the
**Processor cores** slider; how many of those to use the app finds itself: at the start it tries
1, 2, 3 … cores (about twenty seconds with **Fast**, a minute or two with **Precise**), takes the
fewest that give nearly the top speed and remembers it. More cores are not always faster: on a Mac
with Apple Silicon the efficiency cores hold the rest back. One core is always left free and the
vectors are made at the lowest priority, so the computer doesn't freeze. To find it again (say,
after a hardware change), press **Find again**.

If no model is chosen or there are no vectors yet, the line under the search field says what
to do.

To avoid making the vectors again on another computer (or to put them in a data pack), copy
drag the `data/vectors.db` file into that copy's control window (the app adds the sets it lacks)
or copy it into that copy's `data/` folder, and the `data/models/` folder too if
you like — then the model needn't be downloaded. Vectors belong to a translation's text, so
they fit as soon as the same translations are there.

## Use the command palette

The command palette opens anything from one line: a book, a reference, a presentation, or a
command of the app. To open it, press Ctrl+K (on macOS, ⌘K), start typing the name, and
choose a line with the arrow keys and Enter.

## Go back to something recent

Below the book list is **History**: passages you opened, the latest at the top. Under each
reference is a pale line of its text; point at the line or reach it with Tab, and a tooltip
shows the whole chosen text and its translation. Click a line to go back to the passage, or ×
next to it to remove it. To clear the whole history, click **Clear**.

To find something in the history, click the magnifier **Search the history** next to **Clear**
and type part of a reference, for example `John`. To find what you showed on a topic, type `~`
and the topic, for example `~ Christmas`, or just the words and press Shift+Enter. The app then
searches not this list but every show it remembers: the passages and songs that were on screen.
Under each is how many times and when it was last shown, and the dots say how close it is to the
topic. Click a passage to open it, or a song to open it in **Presentations**. This needs a model
from **Search by meaning** and the vectors of a translation or of the presentations.

To keep the current passage for longer, click the bookmark icon to the right of the
**Preview** label above the monitor. Saved passages are on the right under the monitors, on
the **Saved** tab; from there you can also add them to the running order. “John 3:16” and
“John 3:16–18” are two different bookmarks. More in [Running
order](running-order.md#where-the-running-order-is).

## Study the text

On the right, above the monitors, there are tabs for studying the chosen verse. They work
when the library has the matching module files:

- **Strong's** — appears when the main translation has Strong's numbers. Click a word of
  the chosen verse to see its meaning from the dictionary. **To screen with Strong's**
  shows the verse with that word and its meaning, and **Where else it is used** — other
  verses with the same number. When the translation has grammar codes (Greek and Hebrew
  modules marked «+», such as `V-AAI-3S`), a word's code shows in the tooltip over it, and
  the card shows **Grammar**: the code and what it means, from the Strong's dictionary (in
  the dictionary's language).
- **Context** — cross-references and commentaries on the chosen verse.

Cross-references show in the verse list too, at the end of a verse. By default there is a
marker with their count, such as `↗23`: click it to see them all, and click a reference to go
to that place. In **Settings** → **Verse list** → **Cross-references in the verse list** you can choose
otherwise: the main three references at the end of every verse, the references only at the end of
the selected verse, or none.

## What's next

- [Show a text](show-text.md): the preview and the screen, output windows, the stage
  display.
- [VerseOrchestrator documentation](README.md): the contents of all parts.

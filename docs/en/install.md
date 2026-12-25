# Install and start

[Українською](../install.md) · English

This page is for whoever prepares the computer for a show: where to get the app and what it
needs, where to put texts and presentations, how to start it with a shortcut or with the computer,
which browser to open it in, how to update it, make a portable copy, and switch everything
off. The first start step by
step is in the [Quick start](quickstart.md), and the development setup in the
[project README](../../README.md).

## Download the app

To install the app:

1. Download the archive for your system — the links lead to the latest release:

   | System                | Archive                                       |
   | --------------------- | --------------------------------------------- |
   | Windows 10/11 (x64)   | [`VerseOrchestrator-windows-x64.zip`][win]    |
   | macOS (Apple Silicon) | [`VerseOrchestrator-macos-arm64.zip`][mac]    |
   | Linux (x64)           | [`VerseOrchestrator-linux-x64.tar.gz`][linux] |

2. Extract the archive to a folder of your choice, for example Documents.

[win]: https://github.com/MazzDann/VerseOrchestrator/releases/latest/download/VerseOrchestrator-windows-x64.zip
[mac]: https://github.com/MazzDann/VerseOrchestrator/releases/latest/download/VerseOrchestrator-macos-arm64.zip
[linux]: https://github.com/MazzDann/VerseOrchestrator/releases/latest/download/VerseOrchestrator-linux-x64.tar.gz

At the top of the app's folder there is only what you need:

| What                                        | What for                                                        |
| ------------------------------------------- | --------------------------------------------------------------- |
| `VerseOrchestrator.exe`, `start.command`, or `start.sh` | starting the app                                                |
| `modules/`                                  | module files (`.SQLite3`): the app builds its library from them |
| `data/`                                     | your data: settings, library, presentations                             |
| `ЯК ЗАПУСТИТИ.txt`, `HOW TO START.txt`      | how to start and switch off the app                             |
| `app/`                                      | the app itself: code, Node.js, packages, the built interface    |

The archive already contains Node.js, so there is nothing else to install. The archives'
checksums are in the `SHA256SUMS.txt` file on the
[latest release's page](https://github.com/MazzDann/VerseOrchestrator/releases/latest), and
earlier versions are on the [Releases](https://github.com/MazzDann/VerseOrchestrator/releases)
page.

You can also run the app from a clone of the repository — developers do; see the
[project README](../../README.md#run-from-the-source).

## Requirements

- Windows 10 or 11, macOS on Apple Silicon, or Linux (x64). From a clone of the repository
  the app runs on other processors too.
- Chrome or Edge. The app works in other browsers but doesn't open presentation windows on
  the screen you choose.
- Disk space: about 70 MB for the archive and 175 MB for the extracted app, plus the
  library. A library of 20 translations with dictionaries takes about 500 MB.
- To run from a clone of the repository: Node.js 22.18 or later (24 LTS is better) and an
  internet connection on the first start, when the app downloads its parts. The archive and
  a portable copy need neither Node.js nor the internet.

## Add texts and presentations

The app reads texts from module files — `*.SQLite3`, or Bibles in the USFM, OSIS, Zefania, or VPL
format (see [Supported module formats](#supported-module-formats)). You put the files into the app's
`modules/` folder yourself; the app downloads nothing. Whoever adds a file is responsible for the
rights to it.

The **Modules…** window (**Settings** → **Data** → **Modules: choice for the library…**, or the
button in the middle of the window while there is no library yet) shows the files in the
`modules/` folder. Tick the ones to take into the library and click **Build the library**.

### Drag a module into the window

The easiest way is to drag a module file into the control window, anywhere. The app
puts it into the `modules/` folder (a dictionary, commentaries, cross-references or a set of
section titles gets its kind in the name, for example `Strong.dictionary.SQLite3`), takes it into
the library, and rescans the modules. A file with the same name but other content is never
overwritten — rename one of them.

Everything else the app takes is dragged in the same way: documents, presentations with presentations,
pictures, videos, a folder of photos, and the vectors file `vectors.db` from another copy.

### Supported module formats

| Format  | Files                                                                              | What the app takes                                                              |
| ------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| SQLite3 | `*.SQLite3`                                                                        | Bibles, dictionaries, commentaries, cross-references, section titles            |
| USFM    | `*.usfm`, `*.sfm` — one book or several; a folder or a `.zip` of books             | verses, words of Jesus, Strong's numbers, section titles, footnotes, book names |
| OSIS    | `*.osis.xml`, `*.osis`, `*.xml`                                                    | verses, words of Jesus, Strong's numbers and grammar codes, titles, footnotes   |
| Zefania | `*.xml`                                                                            | verses, words of Jesus, Strong's numbers and grammar codes, titles, footnotes   |
| VPL     | `*.vpl.txt`, `*.vpl`, `*.txt` — a line per verse: `GEN 1:1 text`                  | verses                                                                          |

A text file can be inside a `.zip` too. The app tells the format of `.xml`, `.txt`, and `.zip` files
by their content. Several USFM books dragged together, or a folder of them, become one translation.
Footnotes are shown on the **Context** tab under the translation's name. Verse numbering (the Psalms
included) stays as it is in the file: next to a translation that numbers differently, the app matches
the places itself. Books the app doesn't know are left out and named. If a file's name matches a
translation you already have (`abc_usfm.zip` and `abc_vpl.zip`), the second one gets its format in
the name: "abc VPL".

Whoever adds a file is responsible for the rights to it.

### Add module files

1. Copy the modules into the app's `modules/` folder:
   - Bible translations, for example `KJV.SQLite3` or `KJV.osis.xml`;
   - optionally, a Strong's dictionary (`*.dictionary.SQLite3`), cross-references
     (`*.crossreferences.SQLite3`), and commentaries (`*.commentaries.SQLite3`) for the
     **Strong's** and **Context** tabs.
2. Start the app. On start it builds the library from the modules — the
   `data/library.db` file.

To add modules later, copy them into `modules/`, then in the control window open
**Settings** → **Data** and click **Rescan modules**. Below the button you see which module the
app is building and how many are left (for example, **Building… UKRK, 18 of 29**); every control
window shows the rebuild. To interrupt it, click **Stop** — the library stays as it was before
the rebuild.

Put only the modules you need in `modules/`. If there are more than 60 modules of one kind,
for example a whole collection of them, the app doesn't take them into the library until you
list the files you need in `data/settings.json` → `library` (the `bibles`, `dictionaries`,
`commentaries`, and `crossreferences` lists).

Presentations are kept in bundles in the `data/songs/` folder. You can add them from `.pptx` files
with the import in the control window or through the `songs/` folder — see
[Presentations and custom text](songs-and-text.md#import-presentations-from-pptx-files).

## Start the app

To start the app, in its folder:

- on Windows, double-click `VerseOrchestrator.exe` (in a copy of the code — `start.cmd`);
- on macOS, double-click `start.command`;
- on Linux, run `./start.sh` in a terminal.

The first start of the app from the archive builds the library from the modules — from a
few seconds to a few minutes. From a clone of the repository, the first start also installs
the parts and builds the interface. Later starts take a second or two. The start window must
stay open while the app runs.

On the first start from the archive, the system may warn about a file from the internet:

- on Windows, confirm running `VerseOrchestrator.exe`;
- on macOS, the app isn't signed by Apple, so the system blocks `start.command`. Open
  **System Settings** → **Privacy & Security**, click **Open Anyway** next to
  `start.command`, and confirm. Before macOS 15, it's enough to right-click the file and
  choose **Open**. After that the file opens with a normal double-click. Begin with
  `start.command`: after it `VerseOrchestrator.app` opens by itself, with no Terminal window, and
  can stay in the Dock.

When the app is running already and a control window is open, starting it again doesn't
open a second control window: it switches to that one (on Windows; on macOS when it is in
Chrome, Edge, Brave, Chromium, Arc or Safari) or says that it is open. In those browsers, the
first time, macOS asks whether to let Terminal control the browser the control window is open
in — click **Allow**. If on macOS the control window is open in Firefox or a browser built on
it, such as Zen or LibreWolf, nothing is asked: the start file brings that browser forward but
can't pick the window or tab. If the permission wasn't given, see [The start file doesn't
switch to the control window on
macOS](troubleshooting.md#the-start-file-doesnt-switch-to-the-control-window-on-macos).

If the start window shows a message marked ✗ or !, see [Troubleshooting](troubleshooting.md).

## Choose the interface language

The app's interface is in Ukrainian and English. Until you choose a language, the app opens
in the browser's language: Ukrainian or English, whichever the browser ranks higher. If the
browser asks for neither, for example only German, the app opens in English.

To change the language, open **Settings** → **Control window** in the control window and in the
**Interface language** field choose **Українська** or **English**. The choice is saved with
the app's other settings.

The start window speaks the same language from the next start of the app. Viewers' phones
and the speaker remote show their browser's language, as does the page that appears while
the app starts.

## Move to the desktop app

The app can run in its own window, with no browser: output windows go fullscreen on the other
screen by themselves, sound plays with no click, and there is always one control window. A
release copy has it next to the `app` folder (**VerseOrchestrator.app** on macOS, the `shell`
folder on Windows and Linux), and the start file opens it.

A copy updated from a version that ran in the browser doesn't have it yet. Open **Settings** →
**App** → **The desktop app** and press **Install the app**: this version's archive comes from
GitHub, and only the app is kept from it. Then press **Open the app** — it takes over, and the
browser tab closes itself (or says the show is in the app). After **Install the app** it opens by
itself. So that the browser keeps none of the app's data, press **Clear the
data from this browser**: the settings and the running order stay with the app (in the `data`
folder).

If the app is installed but the control window opened in a browser, it says **There is a desktop
app**: **Open in the app** moves control there, **Stay in the browser** stops the reminder.

On macOS, if the app's folder is in Documents, Desktop, Downloads or on a flash drive, macOS asks
the first time whether VerseOrchestrator may use that folder — allow it (or later in **System
Settings** → **Privacy & Security** → **Files & Folders**).

On macOS the app isn't signed: the first time, open it with a right-click → **Open**, or in
**System Settings** → **Privacy & Security** → **Open Anyway**.

## Choose the browser

The start file opens the control window in the system browser. To open it in another
browser — for example, when the system browser is for work and you run the show in Chrome —
open **Settings** → **App** in the control window and in the **Open the control window in…**
field choose the browser. The list holds **System browser** and the browsers the app found on
this computer. The choice works from the next start: the start file and the shortcut open the
control window there.

To open the control window as a separate window — without tabs or an address bar — turn on
**As a separate window**. Browsers built on Chromium can: Chrome, Edge, Brave, Arc, Vivaldi,
and Chromium. Firefox, Zen, and Safari open the control window as a regular window, so the
switch is off there. Opera is built on Chromium too but doesn't open a separate window — it
shows an empty one — so with Opera the control window opens as a regular window as well. A separate window has one tab, so a second start brings exactly
that window forward more reliably.

To move to the other browser at once, without waiting for the next start, click **Open in …
now** under the switch — for example, **Open in Zen now**. The control window opens in the
chosen browser (as a separate window if that is on) and takes charge: remotes and viewers'
phones now listen to it. This window says **The control window moved to …** — close it with
**Close this window** or leave it. Presentation and stage windows opened from this browser stay
here, so if one is open, the app asks first: click **Switch to …** and open the presentation
again in the new control window. The button isn't there when **System browser** is chosen, or
in the chosen browser once the app itself has opened a control window there — by the start
file, the shortcut, or this button. In a window you opened yourself by its address, the button
may stay even in the chosen browser: browsers on one engine often introduce themselves the same
way (Firefox, Zen, and LibreWolf, for one), and a second control window there does no harm.

If the chosen browser is no longer on the computer, the start file opens the control window
as with **System browser** — in the system browser, and from the shortcut in Chrome or Edge as
a separate window — and says so in the start window. The choice is kept in
`data/settings.json` → `launch`.

The choice belongs to the copy of the app in whose control window it was made. If the computer
has two copies — say, a new one unpacked beside an older one that **Start on open** runs — the
new one's start file opens the control window of the older one, which is already running, in
the browser chosen there, and the start window says which copy is running. To run the new one,
switch the older one off (**Switch off completely…**) and start the new one's start file.

Under the field you see the app's version — the same one stands at the top of **Settings**. A
copy from the repository says `dev` and the branch there, for example
`dev 1.4.4.try3 (feat/x · 36f9ddd)`.

## Create a shortcut

When the app is next to the `app` folder, the shortcut opens it: on Windows without a console window,
and a shortcut made earlier to the start file is switched to the app by itself; on macOS without a
Terminal window (**Create shortcut** replaces an earlier `VerseOrchestrator.command`). A copy of the code (git)
has no app: the shortcut runs the start file. Without it, the shortcut starts
the app and opens the control window as a window of its own — without
tabs or an address bar: in the browser chosen in **Open the control window in…** if it is
built on Chromium; with **System browser**, in Chrome or Edge. Firefox, Zen, Safari, and Opera
open it as a regular window.

To create a shortcut, open **Settings** → **App** in the control window and click
**Create shortcut**. The shortcut appears on the desktop; on Linux, in the applications menu
too.

## Start with the computer

For the app to be ready as soon as the computer is on, open **Settings** → **App** in the
control window and turn on **Start on open**.

Then a small process starts with the computer and holds the app's address. The app starts as
soon as someone opens that address — in the computer's browser or from a phone. If nobody
uses the app for 15 minutes, it stops, and the address keeps waiting.

The standard address is `http://localhost:4747`. To change the port, type a new one in the
**Port** field below the switch, click **Change**, and confirm. The new port also applies to
starting with `start.cmd`, `start.command`, or `./start.sh`.

## Update the app

The app finds out about new versions itself: every hour, and when you open **Updates**, it
asks GitHub whether a newer one is out. When there is one, a dot appears on the **Settings** button, and in
**Settings** → **Updates** you see the new version's number and a **What’s new**
link. **Check now** asks at once. To keep the app from contacting GitHub, turn off
**Check for updates**. The app downloads and installs a new version only when you click the
button.

### Choose a channel

From version 1.8.11, **Updates** has a **Channel** switch:

- **Stable** offers stable versions only. Each one gathers several betas that were already
  tested.
- **Beta** offers betas too, such as `1.8.12-beta.1`. New things come sooner, but betas may
  have flaws.

To go back from a beta, switch the channel to **Stable** and pick a stable version in the list
(see [Install another version](#install-another-version)). Until you choose a channel, the app
offers betas only if a beta is already installed. Versions before 1.8.11 don't see betas.

Versions 0.x are previews: while you have a 0.x version, the app offers previews too.

### Update the app from the archive

When a new version is out, the app says so as soon as you start it: “Version … is out” with an
**Update** button. It starts the download and opens **Updates**, where you can see how it goes.
**Later** closes the notice until the next start.

To update an app installed from the archive:

1. In **Settings** → **Updates**, click **Download the update**. The app downloads
   the new version's archive, checks its checksum, and extracts it next to the `app/`
   folder. The show goes on meanwhile.
2. If output windows are open, close them: the app doesn't restart during a show.
3. Click **Restart and update**. In a few seconds the app starts in the new version: the
   control window reloads by itself, and phones reconnect.

The new version runs in the background, as with **Start on open**: the start window closes
with the old version. To stop the app, click **Switch off completely** in **Settings** →
**App**.

If the new version doesn't answer within a minute and a half, the app brings back the
previous one and says so in **Updates**, with the details in `data/updates/swap.log`. The
previous version stays in the `app.previous/` folder until the next update, and a version
that didn't start, in `app.failed/`.

If **Updates** says that another program holds the `app/` folder, close that program and click
the button again. On Windows such a folder can't be renamed while something has it open: an
Explorer window, a terminal, or a browser that the app itself opened when the browser wasn't
running yet (in versions before 1.8.8). If it's a browser, quit it completely (in Chrome and Edge, also its icon by the clock, if it
stays there), open it yourself, and go to the app's address. The previous version keeps running meanwhile.

One copy of the app runs from a folder: started again with another port, it opens the one that
runs already. If **Updates** says that GitHub asks to wait, try again after the time it names:
GitHub answers a limited number of checks an hour from one network.

An update doesn't touch the `data/` and `modules/` folders: settings, the library, presentations,
and modules carry over to the new version.

On Windows and Linux, a version may bring a new engine of the desktop app too (the `shell` folder,
about 145 MB; this is rare). While the app is open, it waits next to it in the `shell.next` folder
and takes its place after the app is closed or before its next start. If the app didn't open twice
with the new engine, the third start brings the one before back.

### Go back to the previous version

If something is wrong with a new version, go back to the one you had before the update:

1. Close the output windows: the app doesn't restart during a show. If an update is
   unpacking, wait until it is ready. A download still under way stops.
2. In **Settings** → **Updates**, click **Go back to version …** with the previous
   version's number, then **Bring back** in the confirmation.

In a few seconds the app runs the previous version, and **Updates** says “Went back to
version …”. The version you left stays next to it, so you can go to it with the same button.
If the previous version doesn't start, the app keeps the one you had. On Windows, the
confirmation warns when the previous version is older than 1.8.8: before you update from it,
close the browser completely. It also warns when the running order holds items the previous
version doesn't know: [remove them](#install-another-version) before you go back.

If the desktop app doesn't start at all, its error window offers **Go back to version …** when the
previous version is still next to it. Settings, the library, and presentations stay.

Versions before 1.4.0 can't go back to another version yet. If you went back to such a
version, it has no **Go back to version …** button, and **Updates** says “Updated from … to
…”. To switch to the newer version again, update the app as described above: this needs the
internet. If you went back from version 1.4.1 or later and it is still the latest, you don't
have to download it again: **Updates** offers **Restart and update** at once. After going
back from 1.4.0, the archive has to be downloaded again.

### Install another version

An app installed from an archive can switch to any regular version from 1.0.0 on, newer or
older; on the **Beta** channel, to a beta too. On Windows, versions older than 1.8.8 are greyed
out in the list: they opened their browser from the app folder, and while that browser is
open, they can't update back.

To switch to another version:

1. In **Settings** → **Updates**, choose the version in the list next to the
   download button. If there is no list yet, click **Check now**.
2. Click **Download version …**. The app downloads its archive, checks the checksum, and
   unpacks it alongside, as for an update.
3. Close the output windows and click **Restart with version …** (for a newer version,
   **Restart and update**).

To change your mind before the restart, choose another version in the list and download it:
it replaces the one downloaded.

An older version doesn't know what came later: it may reset some settings to their defaults.
So [save a backup](#save-a-backup) before you switch: after coming back, you can restore
everything in it.

Versions before 1.9.1 don't open the control window while the running order or a saved
program holds items they don't know: image items for versions before 1.5.0, albums before
1.8.12-beta.1, videos before 1.8.12-beta.3, and items a newer version added for all before
1.9.1. **Updates** warns about it before you switch: remove such items, then switch. To remove
them from a saved program, open it, remove the items, and save the program again. From 1.9.1 on, the app keeps unknown items, shows them greyed out as
“An item of a newer version”, and passes over them during the show.

To come back to the version you switched from, click **Go back to version …**. Versions before
1.4.0 don't have that button yet: from them, you can only update to the newest version, which
needs the internet. If the newest is the one you switched from, it doesn't need downloading
again.

While a version you chose over the newest runs, the app doesn't remind you of updates: the
**Settings** button has no dot, and **Updates** says "You chose version …". The same goes
after **Go back to version …** when it leads to an older version. A release newer than the
newest at that time brings the reminder back. To return to the newest stable version, click **Current release …**, then
**Restart and update**. Versions from 1.6.3 behave this way; older ones always remind you of
the newest.

### Update by hand

Versions before 1.0.0 can't update themselves. To update such a version, or if the update
with the button failed:

1. Stop the app: click **Switch off completely** or close the start window.
2. Download the new version's archive from the
   [Releases](https://github.com/MazzDann/VerseOrchestrator/releases) page and extract it
   to a separate folder.
3. Replace your app's `app/` folder with the `app/` folder of the new version.

### Update a clone of the repository

A clone of the repository started with the start file checks for new changes by itself and
gets them when you ask:

1. In **Settings** → **Updates**, click **Check now**. The app asks the remote
   repository and says how many new changes are on the branch yours tracks (for example,
   `origin/main`). With **Check for updates** on, it also asks by itself twice a day.
2. Click **Get the updates**. The app gets the changes (`git pull`) only when that needs no
   decision from you: no uncommitted changes in the files, and the branch hasn't diverged from
   the remote one. Otherwise it says why — then get the changes by hand.

Once the code has changed — after **Get the updates**, a `git pull` by hand, or a switch to
another branch — the app notices within a minute: a dot appears on the **Settings** icon, and
**Updates** shows a **Restart** button. Click it: the app
installs the new parts, rebuilds the interface, and starts again in the background, and the
page reloads by itself. The start window closes meanwhile. While output windows are open,
the button is unavailable.

After the restart the app runs in the background, as with **Start on open**. To stop it,
click **Switch off completely** in **Settings** → **App**. You can also do without the
button: stop the app and run the start file again.

## Save a backup

A backup is one `.zip` file of what you set up and gathered in the app: the slide look,
presets, hotkeys, bookmarks and history, the running order and saved programs, presentation bundles,
and images, plus the start settings: the browser, the port, and updates. Modules and the
library aren't in it: their large files are in the `modules/` folder. Neither are the speaker
remotes or the choice of modules.

To save a backup, in the control window open **Settings** → **Backups**, and in the **Backup**
section click **Save a backup**. The browser downloads a file such as
`VerseOrchestrator-backup-2026-10-01-1405.zip`. Keep it outside the app's folder, for
example on a flash drive. Safari on a Mac may unpack the downloaded file into a folder: then
compress that folder in Finder (**Compress**), and the app takes that file too.

To restore a backup on this or another computer:

1. In the same section, click **Restore from a backup…** and choose the backup file.
2. Tick what to restore: **Look and keys**, **Programs and the running order**, **Presentations**,
   **Images**, **Start settings**. The app shows only what the backup holds — with its date,
   the number of programs and running-order items, the presentation bundles, and the number of
   images — and ticks all of it first. What you leave unticked stays as it is. Nothing changes
   until you click **Restore**.
3. Click **Restore**. The control window reloads with the restored state.

Other open control windows take the restored settings at once. While a backup is saved or
restored, changes to presentations and images wait until it ends.

The app moves the state the backup replaced into a folder of its own in `data/backups/`: the
presentation and image files stay there as they were. For a day after the restore you can bring it
back: click **Go back to how it was** in the **Backup** section and confirm with
**Bring back**. What was changed after the restore is kept in `data/backups/` too.

A backup with images can be up to 1 GB. If the images take more, the app offers **Save
without images**: everything else goes in, and restoring such a backup keeps the images there
are.

### Automatic backups

The app makes a backup by itself once a day, at the first start, and before every version
change: an update, **Go back to version …**, or installing another version. The backups are in
`data/backups/auto/`; the last 7 daily ones and the last 3 made before a version change are
kept. If the images don't fit in 1 GB, an automatic backup is made without them.

To restore an automatic backup, in the **Backup** section click **Restore…** next to it and then
**Restore**, as for a backup file. The three newest are shown; **Show all** shows the rest. A
backup without images leaves the images there are as they are; versions of the app older than
the one that made it don't accept such a backup. To stop the app from making backups by itself,
turn off **Make backups automatically**.

## Free disk space

Over time the app gathers search-by-meaning models, vectors, small copies of photos for phones,
old backups, and the previous version kept for **Повернути версію** (roll back). To see what takes
how much and remove what you don't need:

1. Open **Налаштування вигляду → Дані** (Settings → Data).
2. At the bottom, in **Disk space**, click **Show what takes the space**. The app counts each
   part — a big folder may take a few seconds.
3. Next to a part that can go, click **Remove**, then **Yes, remove**.

Under each part, the app says what happens without it: small copies and posters are made again
by the app itself, a model downloads again with one click, vectors are computed again, and
without the previous version there is no rolling back to it. **Remove** never touches your own
files — the library, modules, documents, pictures, settings. Of the old backups only the
automatic ones go — the newest of each kind stays — and the states kept before a restore stay too.

**This browser's data** is the library cache for «У браузері» (in the browser) mode in this
browser. **Clear the cache** removes it and reloads the window; the settings stay. Close the app’s
other windows in this browser (presentation, stage) first.

## Carry data over from another copy

If the computer has an older or another copy of the app — say, an old folder that updated
itself and a new one unpacked next to it — carry over what you set up there. A new copy starts
with an empty `data/` folder, and without the carry-over it has no chosen browser, no
remotes, and no presentations.

1. In the new copy's control window, open **Settings** → **Backups**, and in the
   **Another copy** section click **Carry over from another copy…**.
2. Choose the copy from the list. The app shows the copy running at the same address and the
   copies in the folders next to this one, with the version, the time of the last change,
   and what they hold. If the copy you need isn't there, click **Choose a folder…**, open
   its folder — the one that holds `app` and `data` — and click **Choose this folder**.
3. Tick what to carry over:
   - **Look, programs, presentations, pictures, albums and videos** — what a backup holds, plus the
     album and video lists;
   - **Start settings** — the browser, the address and the idle time, updates. The choice of
     modules stays this copy's;
   - **Speaker remotes** — the app names them; they are added to this copy's remotes, so the
     phones need no pairing again. A remote paired after the carry-over stays paired after
     **Go back to how it was** too.
4. Click **Carry over**. If you carried over the look and presentations, the control window reloads.

The other copy stays as it is. The app keeps the state of this copy that the carry-over
replaced in `data/backups/`, and for a day you can bring it back with **Go back to how it
was** in the **Backup** section. New start settings take effect at the next start.

Remotes are carried over only this way, from an app copy's folder on this computer: a `.zip`
backup doesn't hold them, so phones never pair with a computer they haven't seen. For a folder
you chose yourself, **Speaker remotes** starts unticked — tick it if the copy is yours. If the copy is
newer than this one, the app warns that this version may not read some of its data — better
update this copy first.

When a new copy starts for the first time next to another one that holds data, the start
window names that copy and points to **Carry over from another copy…**.

## Make a portable copy

A portable copy is a folder with the app and Node.js inside. You run it on another computer
with the same system and processor without installing anything and without the internet,
for example from a flash drive.

To make a portable copy, run in the app's folder:

```bash
npm run portable
```

It needs Node.js from [nodejs.org](https://nodejs.org) or installed with fnm or nvm: that
Node.js goes into the copy. Node.js from Homebrew depends on Homebrew's libraries, so its copy
wouldn't start, and `npm run portable` refuses to make it.

The copy appears in the `portable/` folder, in a subfolder named with the version, system,
and processor, for example `VerseOrchestrator-VERSION-windows-x64`. The appearance settings
and the running order go into it. To add the library too, run
`npm run portable -- --with-library`.

At the top of the copy there is only what a user needs:

| What                                        | What for                                                              |
| ------------------------------------------- | --------------------------------------------------------------------- |
| `VerseOrchestrator.exe`, `start.command`, or `start.sh` | starting: the file for the system the copy was made for               |
| `modules/`                                  | module files (`.SQLite3`): the app builds its library from them       |
| `data/`                                     | your data: settings, library, presentations                                   |
| `HOW TO START.txt`                          | how to start and switch off the copy (in the start window's language) |
| `app/`                                      | the app itself: code, Node.js, packages, the built interface          |

To update the copy to a new version, replace its `app/` folder with the `app/` folder of a
new copy. The `data/` and `modules/` folders stay as they are.

## Switch the app off completely

Closing the start window stops the app, but with **Start on open** turned on, the address
keeps waiting and starts with the computer. To switch everything off, open **Settings** →
**App** in the control window, click **Switch off completely…**, and confirm with
**Switch off**. To also erase the app's data in the browser, first select **Also erase the
browser's data**.

If the control window doesn't open, run `.\app\start.cmd --off` in a terminal in the app's
folder (on macOS and Linux, `./start.sh --off`). This switches off everything except the
browser's data.

After that nothing runs in the background or starts with the computer, and you can delete
the app's folder.

## What's next

- [Quick start](quickstart.md): the first verse on a second screen.
- [Troubleshooting](troubleshooting.md): messages of the start window and other problems.
- [VerseOrchestrator documentation](README.md): the contents of all parts.

"use strict";
/* =====================================================================
   WORLD WATCHER – Sprache / Language (Deutsch · English)
   Das Spiel erzeugt seine Texte auf Deutsch; im englischen Modus werden
   alle sichtbaren Texte beim Anzeigen übersetzt (Saves bleiben gleich).
   ===================================================================== */
const LANG = (() => { try { const l = localStorage.getItem('ww_lang'); if (l === 'de' || l === 'en') return l; } catch (e) { } return /^de/i.test(navigator.language || '') ? 'de' : 'en'; })();
function setLang(l) { try { localStorage.setItem('ww_lang', l); } catch (e) { } location.reload(); }
function langButtonLabel() { return LANG === 'en' ? '🇩🇪 Deutsch' : '🇬🇧 English'; }
function toggleLang() { setLang(LANG === 'en' ? 'de' : 'en'); }

// Format: Deutsch | English   ({1}, {2} … = Platzhalter)
const I18N_RAW = `
# ---------- Menü / Launcher ----------
Eine Gott-Simulation · Erschaffe Welten, setze ihre Gesetze und sieh zu, wie die Geschichte von selbst entsteht. | A god simulation · Create worlds, set their laws and watch history unfold on its own.
Neue Welt erschaffen | Create new world
Zum Launcher | To launcher
Welt-Datei importieren | Import world file
Deine Welten | Your worlds
Noch keine gespeicherten Welten. | No saved worlds yet.
Spielen | Play
Als Datei speichern | Save as file
Löschen | Delete
Behalten | Keep
Diese Welt wirklich löschen? | Really delete this world?
{1} · {2} Menschen · {3} Städte · gespeichert {4} | {1} · {2} people · {3} towns · saved {4}
PC: Ziehen = Karte bewegen · Mausrad = Zoom · Klick = Person/Stadt ansehen · Rechtsklick = Anpassen · Leertaste = Pause · Tasten 1–8 = Tempo | PC: Drag = move map · Mouse wheel = zoom · Click = view person/town · Right click = customize · Space = pause · Keys 1–8 = speed
iPhone: Wischen = bewegen · Zwei Finger = Zoom · Tippen = ansehen · Lange drücken = Anpassen · 💬 = mit der Person sprechen | iPhone: Swipe = move · Two fingers = zoom · Tap = view · Long press = customize · 💬 = talk to the person
Auf dem iPhone installieren: | Install on iPhone:
In Safari öffnen → Teilen-Knopf ⬆ → „Zum Home-Bildschirm“. | Open in Safari → Share button ⬆ → “Add to Home Screen”.
Spielstand nicht gefunden. | Save not found.
Diese Datei konnte nicht geladen werden: {1} | This file could not be loaded: {1}
Fehler: {1} | Error: {1}
Der Speicher ist voll. Soll die Welt stattdessen als Datei gespeichert werden? | Storage is full. Save the world as a file instead?
Ja | Yes
Nein | No
OK | OK
Abbrechen | Cancel
✕ Abbrechen | ✕ Cancel
Schließen | Close
# ---------- Launcher ----------
Gott-Simulation · Erschaffe Welten und sieh zu, wie Geschichte entsteht | God simulation · Create worlds and watch history unfold
▶ SPIELEN | ▶ PLAY
prüfe Updates… | checking for updates…
Nach Updates suchen | Check for updates
Spielstände bleiben bei jedem Update erhalten. Vor jedem Update wird automatisch eine Sicherung angelegt. | Saves are kept with every update. A backup is made automatically before each update.
Alle sichern (Datei) | Back up all (file)
Datei laden | Load file
Letzte Auto-Sicherung | Last auto backup
Musik an | Music on
Musik aus | Music off
iPhone: Teilen → „Zum Home-Bildschirm“, dann startet der Launcher wie eine App. | iPhone: Share → “Add to Home Screen”, then the launcher starts like an app.
Neu in {1}: | New in {1}:
neu | new
Update wird installiert… | Installing update…
Update installiert ✔ | Update installed ✔
Aktuell ✔ | Up to date ✔
Offline – spiele mit der gespeicherten Version | Offline – playing the saved version
Offline | Offline
({1} Welt) | ({1} world)
({1} Welten) | ({1} worlds)
(noch keine) | (none yet)
Speicher voll – nicht alles konnte geladen werden. | Storage full – not everything could be loaded.
Sicherung geladen! | Backup loaded!
Welt wird beim Spielen importiert. | The world will be imported when you play.
Datei konnte nicht gelesen werden. | File could not be read.
Noch keine Auto-Sicherung vorhanden. | No auto backup yet.
Sicherung vom {1} laden? Aktuelle Welten mit gleichem Namen werden ersetzt. | Load the backup from {1}? Current worlds with the same name will be replaced.
Wiederhergestellt! | Restored!
Keine Sicherung gefunden. | No backup found.
# ---------- Welt erstellen ----------
Wähle eine Vorlage oder stelle alles selbst ein. Du bist der Gott – du bestimmst die Regeln, danach schaust du nur noch zu. | Pick a template or set everything yourself. You are the god – you make the rules, then you just watch.
Vorschau der Welt | World preview
Name der Welt | World name
Seed (gleicher Seed = gleiche Landkarte) | Seed (same seed = same map)
Zufällige Karte | Random map
Startjahr (auch negativ möglich, z. B. -3000) | Start year (negative works too, e.g. -3000)
Dein Name als Gott (so sprechen die Menschen von dir) | Your name as god (how people speak of you)
Die Simulation läuft ab dem Startjahr endlos weiter – bis ins Jahr 50.000 und darüber hinaus. Du stellst nur | The simulation runs on forever from the start year – to the year 50,000 and beyond. You only set
Chancen | chances
ein: Wie oft etwas wirklich passiert, entscheidet das Schicksal. | – how often something really happens is up to fate.
World Watcher – Gott-Simulation | World Watcher – God simulation
World Watcher – Launcher | World Watcher – Launcher
Die ersten Menschen | The first humans
Mit wem beginnt deine Welt? Stell oben bei „Erste Menschen“ die Anzahl ein (z. B. 2 wie Adam & Eva). Die ersten bis zu 6 kannst du hier gestalten – alle weiteren entstehen zufällig. | Who does your world start with? Set the number at “First humans” above (e.g. 2 like Adam & Eve). You can design up to the first 6 here – all others are random.
Adam & Eva | Adam & Eve
Nur ein Mensch | Just one human
Bart | Beard
Kleid | Dress
Umhang | Cape
Aussehen der Bevölkerung | Appearance of the population
Wie die Hautfarben am Anfang verteilt sind. Kinder mischen später die Farben ihrer Eltern. (Das ist nur das Aussehen – alle Menschen haben die gleichen Chancen.) | How skin tones are spread at the start. Children later mix their parents' colors. (This is only looks – all people have the same chances.)
Vorlage | Template
Bunt gemischt | Colorful mix
Überwiegend hell | Mostly light
Überwiegend dunkel | Mostly dark
Überwiegend mittel | Mostly medium
Hell und dunkel | Light and dark
Eigene | Custom
{1} anpassen | Customize {1}
Angepasste Personen werden ⭐ Favoriten: Alles, was ihnen passiert, erscheint in der Chronik. | Customized people become ⭐ favorites: everything that happens to them shows up in the chronicle.
Nachname | Last name
Spitzname / Heldenname | Nickname / hero name
Hautfarbe | Skin color
Haarfarbe | Hair color
Oberteil | Top
Hose | Pants
Stärke (1–10) | Strength (1–10)
Normalbürger | Ordinary citizen
Held(in) | Hero
Schurk(in) | Villain
Favorit (Leben in der Chronik verfolgen) | Favorite (follow their life in the chronicle)
✔ Übernehmen | ✔ Apply
Übernehmen | Apply
Welt erschaffen | Create world
← Zurück | ← Back
Zufällig | Random
Vorlage: {1} | Template: {1}
Landkarte | Map
Größe der Welt | World size
Klein | Small
Mittel | Medium
Groß | Large
Riesig | Huge
Form der Welt | World shape
Kontinente | Continents
Ein Riesenkontinent | One giant continent
Zwei Kontinente | Two continents
Inselwelt | Island world
Ringwelt mit Innenmeer | Ring world with inner sea
Flachland (kaum Berge) | Flatland (hardly any mountains)
Landmasse | Land mass
wenig = Inselwelt, viel = Kontinent | little = islands, lots = continent
Start-Siedlungen | Starting settlements
Wie viele Orte es am Anfang gibt | How many places exist at the start
Erste Menschen | First humans
1 oder 2 = wie Adam & Eva. Die ersten 6 kannst du unten gestalten | 1 or 2 = like Adam & Eve. You can design the first 6 below
Zeitalter & Fortschritt | Eras & progress
Start-Zeitalter | Starting era
Chance auf Fortschritt | Chance of progress
wie leicht Erfindungen gelingen | how easily inventions succeed
Leben & Familie | Life & family
Normale Lebenserwartung | Normal life expectancy
wann genau jemand stirbt, entscheidet das Schicksal | exactly when someone dies is up to fate
Unsterblich | Immortal
Niemand stirbt an Altersschwäche | Nobody dies of old age
Chance auf Kinder | Chance of children
wie gern Paare Kinder wollen | how much couples want children
Chance auf gleichgeschl. Liebe | Chance of same-sex love
kann vorkommen – wie oft, entscheidet das Schicksal | can happen – fate decides how often
Chance auf Trennungen | Chance of breakups
kann passieren – muss aber nicht | can happen – but doesn't have to
Gesellschaft | Society
Gesetze & Ordnung | Law & order
0 = Welt ohne Gesetze (Anarchie) | 0 = world without laws (anarchy)
Chance auf Streit & Kriege | Chance of fights & wars
ob es Kriege gibt, entscheidet das Schicksal | whether wars happen is up to fate
Chance auf Ereignisse | Chance of events
Feste, Bestien, Attentate, Räuber, Expeditionen, Dramen | Festivals, beasts, assassinations, bandits, expeditions, drama
Chance auf Glauben | Chance of faith
wie leicht Menschen an Götter (an dich!) glauben | how easily people believe in gods (in you!)
Superkräfte | Superpowers
Chance auf Superkräfte | Chance of superpowers
ob bei einer Geburt Kräfte erwachen können | whether powers can awaken at birth
Chance auf Vererbung | Chance of inheritance
ob Kinder die Kraft erben können | whether children can inherit the power
Natur | Nature
Nahrung & Rohstoffe | Food & resources
wie fruchtbar das Land ist | how fertile the land is
Chance auf Katastrophen | Chance of disasters
Seuchen, Beben, Fluten, Meteoriten, Weltkatastrophen | Plagues, quakes, floods, meteors, world disasters
Technik | Technical
Max. Bevölkerung | Max. population
Obergrenze, damit der PC flüssig bleibt | Limit so your device stays smooth
keine | none
kaum | barely
wenig | little
streng | strict
sehr streng | very strict
karg | barren
mager | poor
normal | normal
reich | rich
üppig | lush
nie | never
selten | rare
sehr selten | very rare
manchmal | sometimes
oft | often
sehr oft | very often
Vorname | First name
Nachname (leer = zufällig) | Last name (empty = random)
Mann | Man
Frau | Woman
Kind | Child
Kleidung | Clothes
Kleidung aus Fell | Fur clothes
Haut | Skin
Haare | Hair
Frisur | Hairstyle
Hautfarben der Welt | Skin tones of the world
Gemischt | Mixed
hellUndDunkel | light and dark
# ---------- Vorlagen ----------
🌍 Wie die Erde | 🌍 Like Earth
🦸 Superhelden-Welt | 🦸 Superhero world
💀 Ohne Gesetze | 💀 Lawless
♾️ Unsterbliche | ♾️ Immortals
⏳ Kurzes Leben | ⏳ Short lives
🕊️ Utopie | 🕊️ Utopia
🙏 Welt der Gläubigen | 🙏 World of believers
🚀 Bis in die Zukunft | 🚀 Into the future
☢️ Postapokalypse | ☢️ Post-apocalypse
🔥 Chaos pur | 🔥 Pure chaos
🌀 Anime-Welt | 🌀 Anime world
🩸 Blutige Welt | 🩸 Bloody world
⚔️ Ewiger Krieg | ⚔️ Eternal war
🏝️ Inselreich | 🏝️ Island kingdom
🌍 Pangäa | 🌍 Pangaea
🌗 Zwei Kontinente | 🌗 Two continents
💍 Ringwelt | 💍 Ring world
🌾 Flaches Paradies | 🌾 Flat paradise
❄️ Eiszeit | ❄️ Ice age
👑 Königreiche | 👑 Kingdoms
🎲 Zufällig | 🎲 Random
# ---------- Spiel-Leiste ----------
Speichern & zum Menü | Save & back to menu
Speichern | Save
Menschen, die an dich glauben | People who believe in you
Zeitsprung: 100 Jahre vorspulen | Time skip: fast-forward 100 years
{1} J. | {1} y
Namen anzeigen | Show names
Musik an/aus | Music on/off
Gottes-Werkzeuge | God tools
Chronik | Chronicle
Statistik | Stats
Auswahl | Selected
Welt | World
Jahr {1} | Year {1}
{1} v. Z. | {1} BC
{1} (Taste {2}) | {1} (key {2})
Pause | Pause
1 Jahr ≈ 1 Stunde | 1 year ≈ 1 hour
1 Jahr ≈ 12 Minuten | 1 year ≈ 12 minutes
1 Jahr ≈ 3 Minuten | 1 year ≈ 3 minutes
1 Jahr ≈ 30 Sekunden | 1 year ≈ 30 seconds
Zeitraffer: 1 Jahr ≈ 3 Sek. | Fast: 1 year ≈ 3 sec.
Zeitraffer: so schnell es geht | Fast: as fast as possible
Welt gespeichert | World saved
{1} geladen – {2} | {1} loaded – {2}
Die Zeit rast 100 Jahre voran … | Time races 100 years ahead …
Zeitsprung beendet – {1} | Time skip done – {1}
Kamera folgt {1} | Camera follows {1}
Kamera frei | Free camera
Hier ist kein Platz für Menschen. | There is no room for people here.
Sprache | Language
# ---------- Jahreszeiten / Monate ----------
Frühling | Spring
Sommer | Summer
Herbst | Autumn
Winter | Winter
{1} · {2}. {3} | {1} · {3} {2}
Januar | January
Februar | February
März | March
April | April
Mai | May
Juni | June
Juli | July
August | August
September | September
Oktober | October
November | November
Dezember | December
# ---------- Zeitalter ----------
Steinzeit | Stone Age
Mittelalter | Middle Ages
Industriezeit | Industrial Age
Moderne | Modern Age
Zukunft | Future
Raumfahrt-Zeitalter | Space Age
Sternenzeitalter | Star Age
Kosmische Ära | Cosmic Era
Transzendenz | Transcendence
# ---------- Chronik / Statistik ----------
Klicke auf einen Eintrag, um hinzuspringen. ⭐ Personen, die du anpasst, werden zu Favoriten – ihr ganzes Leben erscheint hier. | Click an entry to jump there. ⭐ People you customize become favorites – their whole life shows up here.
Daten nach dem ersten Jahr… | Data after the first year…
Bevölkerung | Population
davon Kinder | of which children
Haushalte | Households
Helden / Schurken | Heroes / villains
Geburten letztes Jahr | Births last year
Todesfälle letztes Jahr | Deaths last year
Morde letztes Jahr | Murders last year
Kriege gerade | Wars right now
Weitestes Zeitalter | Most advanced era
Stimmung der Epoche | Mood of the epoch
Ältester Mensch je | Oldest human ever
Städte | Towns
Siedlungen | Settlements
Superkräfte & Helden | Superpowers & heroes
Glaube | Faith
Gläubige | Believers
{1} Ew. | {1} pop.
{1} Ew. · {2} | {1} pop. · {2}
{1} · ⚔️ | {1} · ⚔️
kriegerisch | warlike
friedlich | peaceful
erfinderisch | inventive
fromm | devout
zweifelnd | doubting
gefährlich | dangerous
verliebt | in love
ruhig | calm
mit Superkräften | with superpowers
Glauben an {1} | Believe in {1}
Propheten | Prophets
Erfindungen | Inventions
mittel | medium
{1} von {2} | {1} of {2}
Weltgesetze | World laws
Als Gott darfst du die Regeln jederzeit ändern. Die Welt reagiert ab sofort darauf. | As god you may change the rules any time. The world reacts right away.
Über diese Welt | About this world
Du stellst nur Chancen ein. Das Schicksal würfelt alle paar Jahrzehnte neu, ob eine Epoche friedlich, kriegerisch, fromm oder erfinderisch wird. | You only set chances. Every few decades fate rolls again whether an epoch becomes peaceful, warlike, devout or inventive.
Göttliche Macht | Divine power
Erschaffe einen neuen Menschen. Er erscheint in der Mitte des Bildes (oder im nächsten Ort), und du kannst ihn sofort gestalten. | Create a new human. They appear in the middle of the screen (or in the nearest town), and you can design them right away.
Mann erschaffen | Create man
Frau erschaffen | Create woman
{1} · {2} Jahre | {1} · {2} years
{1} Jahre | {1} years
# ---------- Auswahl: Stadt ----------
Status | Status
bewohnt | inhabited
verlassen | abandoned
erobert von {1} | conquered by {1}
Einwohner | Inhabitants
Zeitalter | Era
{1} ({2}%) | {1} ({2}%)
Gegründet | Founded
Vorräte | Supplies
reichlich | plenty
genug | enough
knapp | scarce
Überfüllt | Overcrowded
ja | yes
nein | no
Anführer | Leader
Krieg mit | At war with
niemandem | nobody
Alter Glaube | Old faith
verehrt {1} | worships {1}
die Ahnen | the ancestors
den Donnergott | the thunder god
die Erdmutter | the Earth Mother
den Großen Bären | the Great Bear
die Sonne | the sun
den Mond | the moon
die Sterne | the stars
den Geist des Meeres | the spirit of the sea
die Einheit mit allem | oneness with everything
der Wildnis | the wilderness
# ---------- Auswahl: Person ----------
Klicke/tippe auf eine Person oder eine Stadt. | Click/tap a person or a town.
Mit | With
💬 Sprechen | 💬 Talk
redest du als Gott mit einem Menschen – frag, ob er an dich glaubt, zeig ein Wunder oder mach ihn zu deinem Propheten. | you talk to a human as god – ask if they believe in you, show a miracle or make them your prophet.
Rechtsklick | Right click
(iPhone: lange drücken) öffnet das Anpassen-Fenster. | (iPhone: long press) opens the customize window.
Sprechen | Talk
Anpassen | Customize
Folgen | Follow
Auftrag | Mission
Will Rache an | Wants revenge on
Glaube an dich | Faith in you
Prophet(in) | Prophet
Wohnort | Home
Familie | Family
Superkraft | Superpower
{1} (Stufe {2}) | {1} (level {2})
Geist-Gefährte | Spirit companion
Rolle | Role
🦸 Held(in) | 🦸 Hero
🦹 Schurk(in) | 🦹 Villain
Charakter | Character
gütig | kind
kaltherzig | cold-hearted
aggressiv | aggressive
ausgeglichen | balanced
{1}, {2} | {1}, {2}
Getötet | Killed
Amt | Office
Partner(in) | Partner
verwitwet von | widowed from
Eltern | Parents
Adoptiveltern | Adoptive parents
Geschwister | Siblings
Kinder: | Children:
Kinder | Children
(vergessen) | (forgotten)
Alter | Age
Geschlecht | Sex
Beruf | Job
Tod | Death
Todesursache | Cause of death
tief gläubig 🙏 | deeply devout 🙏
gläubig | believer
unsicher | unsure
zweifelt | doubts
glaubt nicht an dich | doesn't believe in you
Waisenkind | Orphan
lebt bei einem Elternteil | lives with one parent
adoptiert | adopted
lebt bei den Eltern | lives with parents
Paar mit {1} Kind | Couple with {1} child
Paar mit {1} Kindern | Couple with {1} children
Paar, Kinder sind erwachsen | Couple, children grown up
Paar ohne Kinder | Couple without children
alleinerziehend mit {1} Kind | Single parent with {1} child
alleinerziehend mit {1} Kindern | Single parent with {1} children
verwitwet | widowed
single | single
Göttlicher Blitz – tötet diese Person | Divine lightning – kills this person
⚡ Blitz | ⚡ Lightning
Heilen und länger leben lassen | Heal and let live longer
💚 Heilen | 💚 Heal
👁️ Körper übernehmen | 👁️ Possess body
💫 Kraft geben | 💫 Give power
Willst du wirklich einen Blitz auf | Really strike
schleudern? | with lightning?
⚡ Ja, Blitz! | ⚡ Yes, strike!
Welche Kraft bekommt {1}? | Which power does {1} get?
# ---------- Welt-Tab ----------
Seed | Seed
Startjahr | Start year
Größe | Size
Dein Göttername | Your god name
Gesetze der Welt (live änderbar) | Laws of the world (change live)
Einstellungen | Settings
Musik | Music
Lautstärke | Volume
# ---------- Personen-Daten ----------
Sehr hell | Very light
Hell | Light
Gebräunt | Tanned
Dunkel | Dark
Sehr dunkel | Very dark
Schwarz | Black
Dunkelbraun | Dark brown
Braun | Brown
Hellbraun | Light brown
Blond | Blond
Rot | Red
Grau | Grey
Blau | Blue
Pink | Pink
Grün | Green
Kurz | Short
Lang | Long
Glatze | Bald
Pferdeschwanz | Ponytail
Afro | Afro
Irokese | Mohawk
Dutt | Bun
Locken | Curls
Häuptling | Chief
Häuptlingin | Chieftess
König | King
Königin | Queen
Fürst | Prince
Fürstin | Princess
Bürgermeister | Mayor
Bürgermeisterin | Mayor
Präsident | President
Präsidentin | President
Kommandant | Commander
Kommandantin | Commander
Sternenregent | Star Regent
Sternenregentin | Star Regent
Erleuchteter | Enlightened One
Erleuchtete | Enlightened One
Hüter | Keeper
Hüterin | Keeper
Kriegsherr | Warlord
Kriegsherrin | Warlord
Superheld | superhero
Schurke | villain
# ---------- Kräfte ----------
Feuer | Fire
Eis | Ice
Blitz | Lightning
Fliegen | Flight
Superstärke | Super strength
Heilung | Healing
Teleportation | Teleportation
Unsichtbarkeit | Invisibility
Telekinese | Telekinesis
Unverwundbarkeit | Invulnerability
Wasserkontrolle | Water control
Erdbeben | Earthquake
Windkontrolle | Wind control
Gift | Poison
Schallschrei | Sonic scream
Lichtstrahlen | Light beams
Schattenwandeln | Shadow walking
Zeitstopp | Time stop
Gedankenkontrolle | Mind control
Gestaltwandeln | Shapeshifting
Pflanzenmacht | Plant power
Magnetismus | Magnetism
Laseraugen | Laser eyes
Riesenwuchs | Giant growth
Supergeschwindigkeit | Super speed
Lava | Lava
Regeneration | Regeneration
Totenbeschwörung | Necromancy
Schwerkraft | Gravity
Kristallpanzer | Crystal armor
Blutmagie | Blood magic
Gewittersturm | Thunderstorm
Tiersprache | Animal speech
Glück | Luck
Klonen | Cloning
Hellsehen | Clairvoyance
Leere | Void
Domäne | Domain
Fluchenergie | Curse energy
Schattenbestien | Shadow beasts
Ki-Strahl | Ki blast
Schattenklone | Shadow clones
Kopierauge | Copy eye
Geisterketten | Spirit chains
Seelenklinge | Soul blade
Bestienform | Beast form
Bannkreis | Barrier
Umkehrheilung | Reverse healing
Kraftaufhebung | Power nullify
Unberührbarkeit | Untouchable
Flammenfaust | Flame fist
Donnerschritt | Thunder step
Gummikörper | Rubber body
Titanenverwandlung | Titan shift
Schwarzes Feuer | Black fire
Faustsalve | Fist barrage
Zeitsprung | Time skip
Heilberührung | Healing touch
Wandelhand | Changing hand
Seelenraub | Soul theft
Spiegelung | Reflection
Explosionsberührung | Explosive touch
Geisterpfeile | Spirit arrows
Rückspulen | Rewind
schlägt hundertmal in einer Sekunde zu | strikes a hundred times in one second
hält für einen Herzschlag die Zeit an | stops time for one heartbeat
setzt Wunden wieder zusammen | puts wounds back together
verwandelt alles, was sie berührt | transforms everything it touches
reißt Seelen aus Körpern | tears souls out of bodies
wirft jeden Angriff zurück | throws back every attack
lässt Dinge explodieren | makes things explode
feuert Pfeile aus Licht | fires arrows of light
dreht Ereignisse zurück | turns events back
{1}: {2} | {1}: {2}
# Geist-Namen (Wort für Wort)
Goldene | Golden
Silberne | Silver
Purpurne | Purple
Kristallene | Crystal
Scharlachrote | Scarlet
Stille | Silent
Ewige | Eternal
Brüllende | Roaring
Lachende | Laughing
Gläserne | Glass
Eiserne | Iron
Verrückte | Crazy
Tanzende | Dancing
Weinende | Weeping
Leuchtende | Shining
Schwarze | Black
Faust | Fist
Krone | Crown
Sonate | Sonata
Uhr | Clock
Maske | Mask
Rüstung | Armor
Hymne | Hymn
Klinge | Blade
Puppe | Doll
Sphinx | Sphinx
Dame | Lady
Ballade | Ballad
Bestie | Beast
Melodie | Melody
Göttin | Goddess
Statue | Statue
# ---------- Landschaft ----------
Tiefsee | deep sea
Meer | sea
Strand | beach
Wiese | meadow
Wald | forest
Hügel | hills
Gebirge | mountains
Gipfel | peaks
Wüste | desert
Savanne | savanna
Dschungel | jungle
Nadelwald | taiga
Tundra | tundra
Sumpf | swamp
Fluss | river
Blumenwiese | Flowers
# ---------- Gottes-Werkzeuge ----------
Berge abtragen | Dig
Berg erschaffen | Mountain
Land erschaffen | Land
Wasser | Water
Wald pflanzen | Forest
Meteor | Meteor
Mensch erschaffen | Human
Superkraft schenken | Power
Körper übernehmen | Possess
Wunder | Miracles
Alle glauben an mich | Everyone believes in me
Weltfrieden | World peace
Weltkrieg | World war
Überfluss | Abundance
Zeitalter +1 | Era +1
Liebe für alle | Love for all
20 Menschen erschaffen | Create 20 humans
Alle Berge abtragen | Flatten all mountains
Seuche | Plague
Weltuntergang | Apocalypse
Apokalypse | Apocalypse
Tippe auf die Karte | Tap the map
: tippe auf die Karte | : tap the map
Tippe auf einen Menschen. | Tap a human.
Dort kannst du nicht hin. | You can't go there.
Körper verlassen | Leave body
Du bist | You are
– tippe zum Laufen, tippe Menschen an | – tap to walk, tap people
Du bist jetzt {1}. Tippe auf die Karte, um zu laufen. | You are now {1}. Tap the map to walk.
Du bist {1}. Was tust du mit | You are {1}. What do you do with
⚔️ Angreifen | ⚔️ Attack
💘 Liebe gestehen | 💘 Confess love
💬 Ansprechen | 💬 Talk to
🔍 Ansehen | 🔍 View
Wirklich | Really
alle | all
Berge der Welt in Hügel verwandeln? | mountains in the world into hills?
Eine Seuche über die Welt schicken? Viele werden sterben. | Send a plague over the world? Many will die.
Wirklich die Apokalypse auslösen? Fast alle sterben. | Really start the apocalypse? Almost everyone dies.
# ---------- Chat ----------
Du sprichst als {1} zu {2}. Gläubige gehorchen eher – überzeuge mit Wundern und Nachdruck. | You speak to {2} as {1}. Believers obey more easily – convince with miracles and insistence.
Sprich als Gott zu {1}… (Namen nennen für Befehle) | Speak to {1} as god… (name people for commands)
Senden | Send
Glaubst du an mich? | Do you believe in me?
Ich zeige dir ein Wunder! | I'll show you a miracle!
Sei mein Prophet! | Be my prophet!
Ich segne dich | I bless you
Vertrau mir. Ich befehle es dir. | Trust me. I command you.
Werde Anführer! | Become leader!
Greif {1} an! | Attack {1}!
Gründe eine Familie mit {1} | Start a family with {1}
… (keine Antwort mehr) | … (no more answers)
Überzeugt: {1} | Convinced: {1}
Wie geht es dir? | How are you?
Hallo! | Hello!
{1}: | {1}:
# Antworten
{1}! Du sprichst zu mir! Was für eine Ehre! | {1}! You speak to me! What an honor!
{1}!! *fällt auf die Knie* Was soll ich tun? Ich tue alles. | {1}!! *falls to their knees* What shall I do? I'll do anything.
Ach ja? Und du bist nur eine Stimme in meinem Kopf. | Oh yeah? And you're just a voice in my head.
Alt werden mit {1}. | Growing old with {1}.
An dich? Ich bete zu {1}. Wer bist du überhaupt? | In you? I pray to {1}. Who are you anyway?
Beten? Zu dir? Ich bete höchstens zu {1}. | Pray? To you? I pray to {1} at most.
Bist du es wirklich, {1}? Ich höre dich! | Is it really you, {1}? I hear you!
Dafür bräuchte ich erst jemanden an meiner Seite. | For that I'd need someone by my side first.
Danke… glaube ich? | Thanks… I think?
Das ist eine schwere Bitte. Warum {1}? | That's a heavy request. Why {1}?
Das ist meine Familie! Das kann nicht dein Wille sein… | That's my family! That can't be your will…
Das weiß ich nicht, {1}. Du weißt doch alles? | I don't know, {1}. Don't you know everything?
Stimme | voice
Dass meine Kinder in Frieden leben. | That my children live in peace.
Dass alle in Frieden leben. | That everyone lives in peace.
Dein Wille geschehe, {1}. {2} wird für seine Sünden bezahlen. | Thy will be done, {1}. {2} will pay for their sins.
Deine Worte sind heilig, {1}. | Your words are holy, {1}.
Den Anführer stürzen? Das ist gefährlich… Bist du sicher? | Overthrow the leader? That's dangerous… Are you sure?
Diese Stimme… bist du es, {1}? | This voice… is that you, {1}?
Du bist kein Gott – du bist ein Dämon! Ich höre nicht auf dich. | You're no god – you're a demon! I won't listen to you.
Ein Baby? Mal sehen… | A baby? We'll see…
Ein Kind als Segen von dir? Ja! {1} wird sich freuen. | A child as your blessing? Yes! {1} will be so happy.
Ein Lob von {1}! Das ist der schönste Tag meines Lebens! | Praise from {1}! This is the best day of my life!
Eine Stimme, die Mord befiehlt? Raus aus meinem Kopf! | A voice that orders murder? Get out of my head!
Eine Stimme, die sagt, sie sei Gott… Dann zeig mir ein Zeichen! | A voice that claims to be god… Then show me a sign!
Es ist schiefgegangen… Sie jagen mich! | It went wrong… They're hunting me!
Es ist vollbracht. {1} gehört jetzt {2} – und mir. | It is done. {1} now belongs to {2} – and me.
Für {1}! | For {1}!
Gepriesen sei {1}! Niemand kann jetzt noch zweifeln! Befiehl, und ich gehorche. | Praised be {1}! Nobody can doubt now! Command, and I obey.
Gepriesen sei {1}! | Praised be {1}!
Gerade herrscht Frieden in {1}. | Right now there is peace in {1}.
Gott? Ich bin hier der Anführer von {1}, ich brauche keinen Gott. | God? I'm the leader of {1} here, I don't need a god.
Gut, danke. Das Leben in {1} ist schön. | Good, thanks. Life in {1} is nice.
Götter? Das ist Aberglaube. Wir leben im {1}. | Gods? That's superstition. We live in the {1}.
Habe ich dich enttäuscht, {1}? Es tut mir leid! | Did I disappoint you, {1}? I'm sorry!
Hallo…? Das ist unheimlich. | Hello…? This is creepy.
Heute gibt es gebratenes Mammut! | Today there's roast mammoth!
Heute gibt es Brot und Suppe! | Today there's bread and soup!
Heute gibt es Pizza! | Today there's pizza!
Heute gibt es Nährpaste mit Sternengeschmack! | Today there's star-flavored nutrient paste!
Hm… darüber muss ich nachdenken. | Hm… I have to think about that.
Ich beherrsche {1} (Stufe {2}). Ich beschütze die Schwachen. | I master {1} (level {2}). I protect the weak.
Ich beherrsche {1} (Stufe {2}). Und alle werden vor mir zittern! | I master {1} (level {2}). And everyone will tremble before me!
Ich beherrsche {1} (Stufe {2}). | I master {1} (level {2}).
Ich bin {1} Jahre alt. | I am {1} years old.
Ich bin {1} {2}, {3} Jahre alt, aus {4}. Ich spiele am liebsten draußen. | I'm {1} {2}, {3} years old, from {4}. I love playing outside.
Ich bin {1} {2}, {3} Jahre alt, aus {4}. Ich arbeite als {5}. | I'm {1} {2}, {3} years old, from {4}. I work as a {5}.
Ich bin {1} {2}, {3} Jahre alt, aus {4}. Ich arbeite als {5}. Man nennt mich „{6}“. | I'm {1} {2}, {3} years old, from {4}. I work as a {5}. They call me “{6}”.
Ich bin dein Gott, {1}. | I am your god, {1}.
Ich bin doch noch ein Kind! Ich kann niemanden angreifen… | I'm just a kid! I can't attack anyone…
Ich bin mit {1} zusammen. | I'm together with {1}.
Ich bin nicht der Anführer von {1}. Sprich mit {2}. | I'm not the leader of {1}. Talk to {2}.
unserem Anführer | our leader
Ich bin satt, danke. | I'm full, thanks.
Ich bin zu klein dafür! | I'm too little for that!
Ich fühle mich plötzlich ganz warm… und stark. Danke, {1}. | I suddenly feel so warm… and strong. Thank you, {1}.
Ich führe {1} jetzt an! | I lead {1} now!
Ich führe {1} doch schon! | I already lead {1}!
Ich fürchte mich vor dem Tod. | I'm afraid of death.
Ich gehe hinaus und erzähle allen von dir, {1}. | I'll go out and tell everyone about you, {1}.
Ich glaube an dich, {1}. Auch wenn ich nicht immer verstehe, was du tust. | I believe in you, {1}. Even if I don't always understand what you do.
Ich habe {1} sowieso nie gemocht. Für {2}! | I never liked {1} anyway. For {2}!
Ich habe Angst vor Seuchen und Hunger. | I'm afraid of plagues and hunger.
Ich habe Angst vor dem Krieg mit {1}. | I'm afraid of the war with {1}.
Ich habe dir zu danken, {1}. | I am the one who must thank you, {1}.
Ich habe es gesehen! Du bist wirklich da, {1}! | I saw it! You're really there, {1}!
Ich habe keine Eltern mehr… *schnief* | I have no parents anymore… *sniff*
Ich habe noch niemanden gefunden. | I haven't found anyone yet.
Ich habe so einen Hunger… Die Vorräte sind fast leer. | I'm so hungry… The supplies are almost empty.
Ich hoffe, ich darf nach dem Tod bei dir sein, {1}. | I hope I may be with you after death, {1}.
Ich hole meine Waffe. {1} wird die Macht von {2} spüren! | I'll get my weapon. {1} will feel the might of {2}!
Ich höre Stimmen… Ich glaube, ich muss mich hinlegen. | I hear voices… I think I need to lie down.
Ich höre dir zu, {1}. | I'm listening, {1}.
Ich lebe in {1}, mitten in {2}. Hier ist überall {3}. | I live in {1}, right in {2}. There's {3} everywhere here.
Ich lebe in {1}. Hier ist überall {2}. | I live in {1}. There's {2} everywhere here.
Ich lebe in {1}, mitten in {2}. | I live in {1}, right in {2}.
Ich lebe in {1}. | I live in {1}.
Ich lebe in {1}. Wir sind {2} Menschen, und {3} {4} führt uns. Ich würde es besser machen. | I live in {1}. We are {2} people, and {3} {4} leads us. I'd do it better.
Ich lebe in {1}. Wir sind {2} Menschen, und {3} {4} führt uns. | I live in {1}. We are {2} people, and {3} {4} leads us.
Ich lebe in {1}. Wir sind {2} Menschen. | I live in {1}. We are {2} people.
Ich liebe {1}! Das kannst du nicht von mir verlangen. | I love {1}! You can't ask that of me.
Ich packe meine Sachen und gehe nach {1}. | I'll pack my things and go to {1}.
Ich predige jeden Tag von dir, {1}. In {2} glauben schon {3} Menschen an dich. | I preach about you every day, {1}. In {2}, {3} people already believe in you.
Ich soll {1} angreifen? Ich weiß nicht… Überzeug mich. Zeig mir ein Wunder. | I should attack {1}? I don't know… Convince me. Show me a miracle.
Ich verstehe nicht, was du meinst. | I don't understand what you mean.
Ich weiß nicht… Was ist ein Gott? | I don't know… What is a god?
Ich weiß nicht… Wenn es dich gibt, warum gibt es dann so viel Leid? | I don't know… If you exist, why is there so much suffering?
Ich werde {1} nicht verlassen! | I won't leave {1}!
Ich wohne bei {1}. | I live with {1}.
{1} und {2} | {1} and {2}
Ich… ich verlasse {1}, wenn du es willst. Ich gehe zu {2}. | I… I'll leave {1} if you want me to. I'll go to {2}.
Ich… ich will dir gehorchen, {1}. Aber {2} hat mir nichts getan. Gib mir ein Zeichen, dass es richtig ist. | I… I want to obey you, {1}. But {2} never did anything to me. Give me a sign that it's right.
Iiih! Ich bin doch noch ein Kind! | Ewww! I'm just a kid!
Ja! Oma erzählt immer von {1}. Bist du das wirklich?! | Yes! Grandma always talks about {1}. Is that really you?!
Ja, {1}! Ich werde dein Bote sein. Alle in {2} sollen von dir erfahren! | Yes, {1}! I will be your messenger. Everyone in {2} shall learn of you!
Ja, {1}. Befiehl mir. | Yes, {1}. Command me.
Ja, {1}. Ich gehe sofort. | Yes, {1}. I'll go at once.
Ja… Wer deinen Blitz gesehen hat, fürchtet dich. | Yes… Whoever saw your lightning fears you.
Ja… ich glaube schon. Manchmal spüre ich, dass du über uns wachst. | Yes… I think so. Sometimes I feel you watching over us.
Klar. Und ich bin der Kaiser von {1}. | Sure. And I'm the emperor of {1}.
Krieg gegen {1}? Das kostet viele Leben… Bist du dir sicher? | War against {1}? That costs many lives… Are you sure?
Leb wohl, {1}. Ich weiß, du wachst über uns. | Farewell, {1}. I know you watch over us.
Manchmal ja, manchmal nein. Zeig mir ein Zeichen. | Sometimes yes, sometimes no. Show me a sign.
Mein Herz zögert. Sag es mir noch einmal – befiehlst du es wirklich? | My heart hesitates. Tell me again – do you really command it?
Mein Nachbar sagt, er glaubt an nichts. Ich sag: Dann glaubt er ja doch an etwas! | My neighbor says he believes in nothing. I say: then he does believe in something!
Mein Partner ist gestorben. | My partner died.
Mein eigenes Blut… Aber wer bin ich, mich einem Gott zu widersetzen? | My own blood… But who am I to defy a god?
Meine Schmerzen sind weg! Danke! | My pain is gone! Thank you!
Mir geht es gut! | I'm fine!
Mir geht es gut! Ich habe {1} und {2} Kind. | I'm fine! I have {1} and {2} child.
Mir geht es gut! Ich habe {1} und {2} Kinder. | I'm fine! I have {1} and {2} children.
Mir geht es gut! Ich habe {1}. | I'm fine! I have {1}.
Mir geht es gut! Die Sonne scheint. | I'm fine! The sun is shining.
Mir geht es gut! Die Sonne scheint und {1} Kind. | I'm fine! The sun is shining, and I have {1} child.
Mir geht es gut! Die Sonne scheint und {1} Kinder. | I'm fine! The sun is shining, and I have {1} children.
{1} J. · {2} · | {1} y · {2} ·
Prophet | prophet
Prophetin | prophet
Mit {1} rede ich manchmal am Brunnen. | I sometimes talk with {1} at the well.
Mit ganzem Herzen. Du hast diese Welt erschaffen – und uns alle. | With all my heart. You created this world – and all of us.
Mit wem denn? Sag mir einen Namen. | With whom? Tell me a name.
Nach {1}? Aber hier ist mein Zuhause… | To {1}? But my home is here…
Natürlich glaube ich an dich, {1}! Jeden Morgen danke ich dir. | Of course I believe in you, {1}! Every morning I thank you.
Nein, {1}. Du hast mir dieses Leben geschenkt – ich werde es nicht wegwerfen. | No, {1}. You gave me this life – I won't throw it away.
Nein… nicht {1}! Bitte verlang das nicht von mir! | No… not {1}! Please don't ask that of me!
Nicht so gut… {1}. | Not so good… {1}.
Nicht so gut… {1}. Aber du bist bei uns, {2}. | Not so good… {1}. But you are with us, {2}.
{1}, und {2} | {1}, and {2}
Weltwunder | World wonders
✨ Weltwunder | ✨ World wonders
Reich werden! | Get rich!
Die große Liebe finden. | Find true love.
Seltsam… diese Stimme kommt mir bekannt vor. | Strange… this voice sounds familiar.
Sprich weiter, ich höre dich. | Go on, I hear you.
Superkräfte? Ich bin ganz normal. Leider. | Superpowers? I'm totally normal. Sadly.
Treffen sich zwei Jäger. Beide tot. Haha! | Two hunters meet. Both dead. Haha!
Tschüss, Stimme. | Bye, voice.
Ugh! Stimme… aus Himmel?! | Ugh! Voice… from sky?!
Vor einer Stimme? Nein. | Of a voice? No.
Warum ausgerechnet ich? Frag mich noch einmal, wenn ich bereit bin. | Why me of all people? Ask me again when I'm ready.
Warum fragst du mich das? | Why are you asking me that?
Warum hat der Bauer einen Preis gewonnen? Weil er herausragend auf seinem Feld war! | Why did the farmer win an award? Because he was outstanding in his field!
Warum sagst du so etwas? … | Why do you say something like that? …
Was kommt nach dem Tod? Weißt du es? | What comes after death? Do you know?
Was willst du mir sagen? | What do you want to tell me?
Was?! Niemals. Du bist wirklich ein Dämon. | What?! Never. You really are a demon.
Was… was war DAS?! Die anderen haben es auch gesehen! Vielleicht gibt es dich wirklich. | What… what was THAT?! The others saw it too! Maybe you really exist.
Was… was war DAS?!  Vielleicht gibt es dich wirklich. | What… what was THAT?! Maybe you really exist.
Wen meinst du, {1}? Sag mir einen Namen. | Who do you mean, {1}? Tell me a name.
Wenn du sagst, {1} ist die richtige Person für mich, dann glaube ich dir! | If you say {1} is the right person for me, then I believe you!
Wenn ich groß bin, erzähle ich allen von dir, {1}! Versprochen! | When I grow up I'll tell everyone about you, {1}! Promise!
Wenn man tot ist, ist man tot. | When you're dead, you're dead.
Wer spricht da?! Ich höre Stimmen… | Who's there?! I hear voices…
Wer… wer spricht da? Ich sehe niemanden! | Who… who's speaking? I don't see anyone!
Wir kämpfen gegen {1}. Und wir werden sie zermalmen! | We're fighting {1}. And we will crush them!
Wir kämpfen gegen {1}. Ich wünschte, es wäre vorbei. | We're fighting {1}. I wish it were over.
Wir leben im {1}, {2}. Irgendwann kommt das Zeitalter „{3}“. | We live in the {1}, {2}. Someday the era “{3}” will come.
Wir leben im {1}, {2}. Wir sind eins mit dem Universum. | We live in the {1}, {2}. We are one with the universe.
Äh… gern geschehen? | Uh… you're welcome?
…Es tut mir leid, {1}. {2} hat es so gewollt. | …I'm sorry, {1}. {2} wanted it this way.
*{1} faltet die Hände* „Oh {2}, beschütze {3}.“ | *{1} folds their hands* “Oh {2}, protect {3}.”
*{1} faltet die Hände* „Oh {2}, beschütze {3} und schenke uns den Sieg gegen {4}.“ | *{1} folds their hands* “Oh {2}, protect {3} and grant us victory over {4}.”
meine Kinder | my children
alle in {1} | everyone in {1}
*weint* Vergib mir, {1}. Ich werde mich bessern. | *cries* Forgive me, {1}. I'll do better.
*zittert* …Wenn es wirklich dein Wille ist, {1}… dann tue ich es. Vergib mir. | *trembles* …If it really is your will, {1}… then I'll do it. Forgive me.
{1} gehört zur Familie. | {1} is family.
{1} hat mich großgezogen. | {1} raised me.
{1} ist doch noch ein Kind! Niemals. | {1} is just a child! Never.
{1} ist mein Kind. Ich würde alles für ihn tun. | {1} is my child. I would do anything for him.
{1} ist mein Kind. Ich würde alles für sie tun. | {1} is my child. I would do anything for her.
{1} ist meine Familie! Das geht nicht. | {1} is my family! I can't.
{1} und ich sind doch schon zusammen! ❤ | {1} and I are already together! ❤
{1} wohnt hier in {2}. Ziemlich hitzköpfig. | {1} lives here in {2}. Quite hot-headed.
{1} wohnt hier in {2}. Ein guter Mensch. | {1} lives here in {2}. A good person.
{1} wohnt hier in {2}. Ganz okay. | {1} lives here in {2}. Pretty okay.
{1}? *wird rot* Na gut… ich gehe hin und frage. | {1}? *blushes* Alright… I'll go and ask.
{1}? Das ist die Liebe meines Lebens. | {1}? That's the love of my life.
{1}? Hmm… ich weiß nicht. Vielleicht später. | {1}? Hmm… I don't know. Maybe later.
{1}? Kenne ich nicht. Lebt wohl in {2}. | {1}? Don't know them. Probably lives in {2}.
der Ferne | far away
{1}? Niemals. Verschwinde, böser Geist. | {1}? Never. Begone, evil spirit.
{1}?! Den hasse ich. Er hat meiner Familie Leid angetan. | {1}?! I hate them. They hurt my family.
meine Knochen werden alt | my bones are getting old
wir haben kaum noch zu essen | we barely have food left
ich vermisse {1} | I miss {1}
meinen Liebsten | my beloved
ich will Rache an {1} | I want revenge on {1}
wir sind im Krieg mit {1} | we are at war with {1}
# ---------- Sprechblasen ----------
Alle werden vor mir knien! | All will kneel before me!
Aus dem Weg! | Out of the way!
Buh! | Boo!
Der Krieg macht mir Angst. | The war scares me.
Der Zorn der Götter! | The wrath of the gods!
Die Vorräte sind leer! | The supplies are empty!
Du bist so schön. | You are so beautiful.
Du wirst bezahlen… | You will pay…
Er ist schon tot… | He's already dead…
Fang mich doch! | Catch me!
Gerechtigkeit! | Justice!
Gnade! | Mercy!
Grrr! | Grrr!
Götter gibt es nicht. | Gods don't exist.
Hahaha! | Hahaha!
Hand in Hand ♥ | Hand in hand ♥
Hast du gebetet? | Have you prayed?
Hast du schon gehört? | Have you heard?
Hihi! | Hehe!
Hmm… | Hmm…
Ich beschütze euch! | I'll protect you!
Ich bin schneller! | I'm faster!
Ich bin schon vergeben! | I'm already taken!
Ich bin so müde… | I'm so tired…
Ich fühle mich wie neu geboren! | I feel reborn!
Ich hab Hunger. | I'm hungry.
Ich liebe dich! | I love you!
Ich räche mich! | I'll get revenge!
Ich spüre {1} heute. | I feel {1} today.
Ich will fliegen können! | I want to be able to fly!
Ich will mal ganz stark werden! | I want to be really strong one day!
Ich will nicht kämpfen… | I don't want to fight…
Ja! Ich will! | Yes! I do!
Juhu! | Yay!
Keine Angst! | Don't be afraid!
Lauft! | Run!
Mama! | Mom!
Mein Magen knurrt… | My stomach is growling…
Na, alles gut? | Hey, all good?
Nein danke… | No thanks…
Pass auf, wo du hinläufst! | Watch where you're going!
Prost! | Cheers!
Schönes Wetter heute! | Nice weather today!
Spielen wir? | Wanna play?
Tod unseren Feinden! | Death to our enemies!
Was für ein Fest! | What a party!
Was für ein Tag! | What a day!
Was gibt es zu essen? | What's for dinner?
Was hat er getan?! | What did he do?!
Wer glaubt noch an {1}? | Who still believes in {1}?
{1} wacht über uns. | {1} watches over us.
# ---------- Update 5: Kämpfe, Turnier, Liebe, Kräfte im Alltag ----------
Turnier der Kräfte | Tournament of Might
alle 10 Jahre kämpfen die Stärksten der Welt gegeneinander | every 10 years the world's strongest fight each other
⚔️ Kampf! | ⚔️ Fight!
Überspringen ⏭ | Skip ⏭
{1} ist gefallen! | {1} has fallen!
{1} gewinnt! | {1} wins!

🏟️ Turnier der Kräfte – Finale | 🏟️ Tournament of Might – Final
Das {1}. Turnier der Kräfte beginnt! {2} Kämpfer aus aller Welt treten an. | Tournament of Might #{1} begins! {2} fighters from all over the world compete.
{1} stirbt im Turnier durch {2}. | {1} dies in the tournament at the hands of {2}.
{1} aus {2} gewinnt das Turnier der Kräfte und besiegt {3} im Finale! ({4}. Sieg) | {1} from {2} wins the Tournament of Might, defeating {3} in the final! (win #{4})
{1} aus {2} gewinnt das Turnier der Kräfte und besiegt {3} im Finale! | {1} from {2} wins the Tournament of Might, defeating {3} in the final!
{1} gewinnt das Turnier der Kräfte und besiegt {2} im Finale! ({3}. Sieg) | {1} wins the Tournament of Might, defeating {2} in the final! (win #{3})
{1} gewinnt das Turnier der Kräfte und besiegt {2} im Finale! | {1} wins the Tournament of Might, defeating {2} in the final!
{1} stirbt im Finale. | {1} dies in the final.
im Turnier gefallen gegen {1} | fell in the tournament against {1}
Die Zeiten ändern sich: Große Altersunterschiede bei Paaren gelten jetzt als unüblich. | Times are changing: big age gaps between partners are now seen as unusual.
🌹 Date | 🌹 Date
{1} und {2} haben ein romantisches Date: {3}. | {1} and {2} have a romantic date: {3}.
Date mit {1}: {2}. Leider nur Freundschaft. | Date with {1}: {2}. Sadly, just friends.
Date mit {1}: {2}. Es läuft gut! (Zuneigung {3}/3) | Date with {1}: {2}. It's going well! (affection {3}/3)
Date mit {1}: {2}. Es wird eher peinlich… | Date with {1}: {2}. It gets rather awkward…
ein Picknick am See | a picnic by the lake
ein Spaziergang unter den Sternen | a walk under the stars
ein Abend am Lagerfeuer | an evening by the campfire
ein Tanz auf dem Dorffest | a dance at the village fair
ein Ausflug ins Kino | a trip to the movies
ein Essen im Restaurant | dinner at a restaurant
ein Abend im Café | an evening at a café
eine Fahrt durch die Stadt | a ride through the city
{1} mag dich sehr. Wollt ihr zusammenkommen? | {1} really likes you. Do you want to be together?
💍 Ja, zusammenkommen | 💍 Yes, be together
Noch nicht | Not yet
{1} bleibt bei {2}. | {1} stays with {2}.
{1} und {2} sind jetzt ein Paar! | {1} and {2} are a couple now!
Ich liebe dich! | I love you!
Mit dir ist jeder Tag schön. | Every day with you is beautiful.
Für immer? | Forever?
Ich mag dich… aber nur als Freund. | I like you… but just as a friend.
Das war schön! | That was lovely!
Gerne wieder! | Let's do it again!
Du bist süß… | You're cute…
Ich hatte lange nicht so viel Spaß. | I haven't had this much fun in ages.
Ich kann nicht… ich bin schon vergeben. | I can't… I'm already taken.
Hmm… das war seltsam. | Hmm… that was weird.
Ich muss jetzt nach Hause. | I have to go home now.
Vielleicht ein andermal. | Maybe another time.
Kraft einsetzen | Use power
{1}: {2} (Stufe {3}) – was willst du tun? | {1}: {2} (level {3}) – what do you want to do?
Tippe auf einen Ort auf der Karte. | Tap a spot on the map.
Tippe auf Wasser. | Tap on water.
Tippe auf einen Berg oder Hügel. | Tap a mountain or hill.
Hier ist kein Platz für ein Haus. | There's no room for a house here.
🔥 Lagerfeuer anzünden | 🔥 Light a campfire
🎆 Feuerwerk | 🎆 Fireworks
❄️ Wasser gefrieren lassen | ❄️ Freeze water
💧 Teich erschaffen | 💧 Create a pond
🌧️ Regen für die Felder | 🌧️ Rain for the fields
⚡ Blitz in den Himmel | ⚡ Lightning into the sky
💡 Stadt mit Strom versorgen | 💡 Power the town
🌪️ Mit dem Wind springen | 🌪️ Leap with the wind
🌀 Teleportieren | 🌀 Teleport
💥 Berg zertrümmern | 💥 Shatter a mountain
🏗️ Beim Hausbau helfen | 🏗️ Help build a house
🌳 Wald wachsen lassen | 🌳 Grow a forest
🌸 Blumen blühen lassen | 🌸 Make flowers bloom
🪨 Mit Telekinese hochheben | 🪨 Lift with telekinesis
🌀 Gedankenkontrolle: folge mir | 🌀 Mind control: follow me
😌 Beruhigen | 😌 Calm down
😱 Furcht verbreiten | 😱 Spread fear
✨ Hell erstrahlen | ✨ Shine bright
💚 Heilen | 💚 Heal
⚙️ Eine Erfindung bauen | ⚙️ Build an invention
👻 Geist erscheinen lassen | 👻 Summon a spirit
💪 Kraft vorführen | 💪 Show off your power
Ein Feuer! Wie gemütlich. | A fire! How cozy.
Setzt euch ans Feuer! | Sit by the fire!
Das Wasser ist gefroren! | The water froze!
Frisches Wasser! | Fresh water!
Regen! Die Ernte ist gerettet! | Rain! The harvest is saved!
Licht! Überall Licht! | Light! Light everywhere!
Er hat den Berg zertrümmert! | He shattered the mountain!
Ein Haus in Sekunden! | A house in seconds!
Hiilfe! Lass mich runter! | Heeelp! Put me down!
Ich fliege?! | I'm flying?!
Wahnsinn! | Insane!
Ja, Meister… | Yes, master…
Ich… bin plötzlich ganz ruhig. | I… suddenly feel so calm.
Ein Engel! | An angel!
Ich fühle mich wie neu! | I feel brand new!
Ein Geist?! | A ghost?!
Wow! | Wow!
Unglaublich! | Unbelievable!
Wie macht er das?! | How does he do that?!
Magie! | Magic!
{1} baut mit der Kraft „{2}“ eine neue Erfindung für {3}. | {1} uses the power "{2}" to build a new invention for {3}.
{1} baut mit der Kraft „{2}“ eine neue Erfindung. | {1} uses the power "{2}" to build a new invention.
# ---------- Chronik-Meldungen ----------
Die Welt {1} erwacht. {2} Menschen in {3} Stämmen beginnen ihre Geschichte. | The world {1} awakens. {2} people in {3} tribes begin their story.
Die ersten Menschen erwachen: {1}. | The first humans awaken: {1}.
{1} und {2} werden ein Paar. | {1} and {2} become a couple.
{1} und {2} trennen sich. | {1} and {2} break up.
{1} und {2} bekommen ein Kind: {3}. | {1} and {2} have a child: {3}.
Zwillinge! {1} und {2} bekommen {3} und {4}. | Twins! {1} and {2} have {3} and {4}.
{1} und {2} adoptieren das Waisenkind {3}. | {1} and {2} adopt the orphan {3}.
{1} und {2} schließen Frieden. | {1} and {2} make peace.
{1} erklärt {2} den Krieg! | {1} declares war on {2}!
{1} ist gestorben ({2} Jahre, {3}). | {1} has died ({2} years, {3}).
{1} stirbt mit {2} Jahren – älter als jeder Mensch zuvor. | {1} dies at {2} – older than any human before.
{1} wird {2} von {3}. | {1} becomes {2} of {3}.
{1} übernimmt die Führung von {2}. | {1} takes over the leadership of {2}.
{1} zieht von {2} nach {3}. | {1} moves from {2} to {3}.
{1} verlässt {2} mit {3} Angehörigen und gründet die Siedlung {4}. | {1} leaves {2} with {3} relatives and founds the settlement {4}.
{1} verlässt {2} und gründet die Siedlung {3}. | {1} leaves {2} and founds the settlement {3}.
{1} verlässt {2} mit der Familie und gründet die Siedlung {3}. | {1} leaves {2} with the family and founds the settlement {3}.
{1} verlässt {2} für {3}. | {1} leaves {2} for {3}.
{1} kommt als Fremder aus der Wildnis nach {2}. | {1} comes to {2} as a stranger from the wilderness.
{1} kommt als Fremde aus der Wildnis nach {2}. | {1} comes to {2} as a stranger from the wilderness.
{1} wird verbannt und zieht nach {2}. | {1} is banished and moves to {2}.
{1} erreicht ein neues Zeitalter: {2}! | {1} reaches a new era: {2}!
Zum ersten Mal in der Geschichte beginnt {1}! | For the first time in history, the {1} begins!
{1} ist verlassen. Nur Ruinen bleiben. | {1} is abandoned. Only ruins remain.
{1} aus {2} erfindet {3}! | {1} from {2} invents {3}!
In {1} wird erfunden: {2}! | Invented in {1}: {2}!
Die Weltbevölkerung erreicht {1} Menschen! | The world population reaches {1} people!
{1} Jahre sind seit dem Erwachen der Welt vergangen. | {1} years have passed since the world awoke.
Das erste Kind der neuen Zeit wird geboren: {1} in {2}. | The first child of the new age is born: {1} in {2}.
{1} erhebt sich als Superheld ({2}, Stufe {3}). | {1} rises as a superhero ({2}, level {3}).
{1} erhebt sich als Schurke ({2}, Stufe {3}). | {1} rises as a villain ({2}, level {3}).
Ein neuer Superheld erhebt sich in {1}: {2+} ({3}, Stufe {4}). | A new superhero rises in {1}: {2} ({3}, level {4}).
Ein gefährlicher Schurke erhebt sich in {1}: {2+} ({3}, Stufe {4}). | A dangerous villain rises in {1}: {2} ({3}, level {4}).
Der Held {1} ist tot ({2}). | The hero {1} is dead ({2}).
Der Schurke {1} ist tot ({2}). | The villain {1} is dead ({2}).
In {1} wird ein Kind mit gewaltiger Kraft geboren: {2} ({3}). | In {1} a child with tremendous power is born: {2} ({3}).
{1} besiegt {2} – für immer. | {1} defeats {2} – forever.
{1} besiegt {2}. | {1} defeats {2}.
{1} ermordet {2}. | {1} murders {2}.
Der erste Mord der Geschichte: {1} tötet {2} in {3}. | The first murder in history: {1} kills {2} in {3}.
{1} erschlägt {2} in der Schlacht. | {1} slays {2} in battle.
{1} aus {2} hat bereits {3} Menschen getötet. | {1} from {2} has already killed {3} people.
{1} gewinnt den Kampf gegen {2}, aber beide überleben. | {1} wins the fight against {2}, but both survive.
Schlacht zwischen {1} und {2}: {3} verliert {4}, {5} verliert {6}. | Battle between {1} and {2}: {3} loses {4}, {5} loses {6}.
Die Heere von {1} und {2} ziehen in die Schlacht! | The armies of {1} and {2} march into battle!
Die Leute aus {1} überfallen {2}! | The people of {1} raid {2}!
{1} erobert {2}! Die Überlebenden müssen sich unterwerfen. | {1} conquers {2}! The survivors must submit.
Die Sieger aus {1} richten {2} Gefangene hin. | The victors from {1} execute {2} prisoners.
Die Leute von {1} sprengen einen Pass durch die Berge. | The people of {1} blast a pass through the mountains.
Die Leute von {1} tragen den Berg Stein für Stein ab. | The people of {1} tear down the mountain stone by stone.
Attentat in {1}! {2} ermordet {3} {4}. | Assassination in {1}! {2} murders {3} {4}.
Ein Attentat auf {1} in {2} scheitert. {3} wird gefasst. | An assassination attempt on {1} in {2} fails. {3} is caught.
Putsch in {1}! {2} stürzt {3}. | Coup in {1}! {2} overthrows {3}.
Putsch in {1}! {2} stürzt {3} und tötet ihn. | Coup in {1}! {2} overthrows and kills {3}.
Putsch in {1}! {2} stürzt {3} und tötet sie. | Coup in {1}! {2} overthrows and kills {3}.
{1} versucht, {2} zu stürzen, und scheitert. | {1} tries to overthrow {2} and fails.
{1} erwischt {2} mit {3}! Es kommt zum Kampf. | {1} catches {2} with {3}! A fight breaks out.
Aus Eifersucht stirbt {1}. | Out of jealousy, {1} dies.
{1} schwört Rache an {2} und zieht los! | {1} swears revenge on {2} and sets out!
{1} wollte {2} töten – und ist selbst gestorben. | {1} wanted to kill {2} – and died instead.
{1} weist {2} zurück. | {1} rejects {2}.
Liebe liegt in der Luft: {1} neue Paare finden sich. | Love is in the air: {1} new couples get together.
In {1} wird ein großes Fest gefeiert! Es wird getanzt bis in die Nacht. | A big festival is held in {1}! People dance into the night.
Großes Turnier in {1}: {2} gewinnt gegen {3}! | Great tournament in {1}: {2} wins against {3}!
Rekordernte in {1}! {2} wird als Held gefeiert. | Record harvest in {1}! {2} is celebrated as a hero.
{1} findet Gold in den Hügeln bei {2}! Die Stadt blüht auf. | {1} finds gold in the hills near {2}! The town flourishes.
{1} aus {2} ist ein Wunderkind und bringt allen neue Ideen bei! | {1} from {2} is a child prodigy and teaches everyone new ideas!
{1} heilt in {2} eine ganze Familie von einer schweren Krankheit. | {1} heals a whole family in {2} from a serious illness.
Eine Expedition aus {1} bricht auf und gründet {2} in {3}. | An expedition from {1} sets out and founds {2} in {3}.
Eine Expedition aus {1} bricht auf und gründet {2} in fernem Land. | An expedition from {1} sets out and founds {2} in a distant land.
Hungersnot in {1}! Die Felder reichen nicht für alle. | Famine in {1}! The fields aren't enough for everyone.
Eine Dürre trifft {1}. Die Ernte bleibt aus. | A drought hits {1}. The harvest fails.
Ein Fieber geht in {1} um. {2} stirbt daran. | A fever goes around in {1}. {2} dies of it.
Dunkle Zeiten in {1}: Viel Wissen geht verloren. | Dark times in {1}: much knowledge is lost.
Eine Seuche wütet in {1}: {2} Tote.{3} | A plague rages in {1}: {2} dead.{3}
Eine Seuche wütet in {1}: {2} Tote. | A plague rages in {1}: {2} dead.
Eine Flut überschwemmt {1}: {2} Tote.{3} | A flood swamps {1}: {2} dead.{3}
Eine Flut überschwemmt {1}: {2} Tote. | A flood swamps {1}: {2} dead.
Ein Erdbeben erschüttert {1}: {2} Tote, {3} Häuser zerstört.{4} | An earthquake shakes {1}: {2} dead, {3} houses destroyed.{4}
Ein Erdbeben erschüttert {1}: {2} Tote, {3} Häuser zerstört. | An earthquake shakes {1}: {2} dead, {3} houses destroyed.
{1} rettet viele Leben. | {1} saves many lives.
Ein Meteorit schlägt bei {1} ein: {2} Tote. | A meteorite strikes near {1}: {2} dead.
Ein Meteorit schlägt bei {1} ein. | A meteorite strikes near {1}.
Räuber überfallen {1}! {2} werden in die Flucht geschlagen. | Bandits raid {1}! {2} are driven off.
Räuber überfallen {1}! {2} werden in die Flucht geschlagen, {3} Tote. Die Vorräte sind geplündert. | Bandits raid {1}! {2} are driven off, {3} dead. The supplies are looted.
Räuber überfallen {1}!{2}. Die Vorräte sind geplündert. | Bandits raid {1}!{2}. The supplies are looted.
{1} greift {2} an – doch {3} stellt sich in den Weg und besiegt es! | {1} attacks {2} – but {3} stands in the way and defeats it!
{1} greift {2} an! {3} Menschen sterben, bevor {4} es vertreibt. | {1} attacks {2}! {3} people die before {4} drives it away.
{1} greift {2} an! {3} Menschen sterben, bevor die Wachen es vertreiben. | {1} attacks {2}! {3} people die before the guards drive it away.
WELTKATASTROPHE: Ein Supervulkan bricht aus! Asche verdunkelt den Himmel. {1} Tote. | WORLD DISASTER: A supervolcano erupts! Ash darkens the sky. {1} dead.
WELTKATASTROPHE: Ein riesiger Meteorit trifft die Welt! {1} Tote. | WORLD DISASTER: A giant meteorite hits the world! {1} dead.
WELTKATASTROPHE: Eine Seuche breitet sich über die ganze Welt aus! {1} Menschen sterben. | WORLD DISASTER: A plague spreads over the whole world! {1} people die.
WELTKATASTROPHE: Eine Eiszeit beginnt! Überall erfrieren die Ernten. | WORLD DISASTER: An ice age begins! Harvests freeze everywhere.
WELTKRIEG! {1} Kriege brechen gleichzeitig aus. | WORLD WAR! {1} wars break out at once.
Die Menschheit ist ausgestorben. Die Welt ist still. | Humanity has died out. The world is silent.
Eine unruhige Zeit beginnt. Die Menschen sind gereizt. | A restless time begins. People are on edge.
Eine friedliche Epoche beginnt. | A peaceful epoch begins.
Ein Zeitalter der Erfinder bricht an! | An age of inventors dawns!
Eine Welle der Frömmigkeit erfasst die Welt. | A wave of piety sweeps the world.
Immer mehr Menschen zweifeln an den Göttern. | More and more people doubt the gods.
Die Menschen dieser Welt altern nicht bis zum Tod. | The people of this world never age to death.
Es gibt keine Gesetze. Jeder tut, was er will. | There are no laws. Everyone does what they want.
In dieser Welt können Superkräfte erwachen – wann und bei wem, weiß niemand. | Superpowers can awaken in this world – nobody knows when or in whom.
{1} hat eine Vision von {2}. | {1} has a vision of {2}.
{1} wird zum Propheten von {2} und beginnt zu predigen! | {1} becomes the prophet of {2} and starts preaching!
Der Prophet {1} zieht nach {2}, um von {3} zu erzählen. | The prophet {1} travels to {2} to tell of {3}.
Der Prophet {1} ist gestorben. Seine Lehre von {2} lebt weiter. | The prophet {1} has died. Their teachings of {2} live on.
Der Prophet {1} wurde in {2} von Ungläubigen getötet. Seine Anhänger trauern. | The prophet {1} was killed by unbelievers in {2}. Their followers mourn.
{1} beginnt durch {2} an {3} zu glauben. | {1} starts to believe in {3} through {2}.
{1} predigt in {2} gegen {3} und verehrt {4}. Viele beginnen zu zweifeln! | {1} preaches in {2} against {3} and worships {4}. Many begin to doubt!
Ein Wunder in {1}! Ein Licht erscheint bei {2}. {3} Menschen haben es gesehen. | A miracle in {1}! A light appears near {2}. {3} people saw it.
Ein Gott berührt das Schicksal von {1}. | A god touches the fate of {1}.
{1} hat den Befehl ausgeführt: {2} ist tot. | {1} has carried out the order: {2} is dead.
{1} und {2} gründen eine Familie – so wie {3} es wollte. | {1} and {2} start a family – just as {3} wanted.
{1} zieht auf Befehl von {2} nach {3}. | {1} moves to {3} on the orders of {2}.
Auf Befehl von {1} erklärt {2} {3} den Krieg! | On the orders of {1}, {2} declares war on {3}!
Auf Befehl von {1} macht sich {2} auf den Weg zu {3}. | On the orders of {1}, {2} sets off to {3}.
Auf Befehl von {1} zieht {2} los, um {3} anzugreifen! | On the orders of {1}, {2} sets out to attack {3}!
Zu den Waffen! {1} marschiert gegen {2} – für {3}! | To arms! {1} marches against {2} – for {3}!
{1} schleudert einen Blitz: {2} ist tot. Alle, die es sahen, zittern. | {1} hurls a lightning bolt: {2} is dead. Everyone who saw it trembles.
{1} heilt {2}. | {1} heals {2}.
{1} schenkt {2} die Kraft „{3}“. | {1} grants {2} the power “{3}”.
{1} erschafft einen neuen Menschen: {2}. | {1} creates a new human: {2}.
{1} erschafft {2}. | {1} creates {2}.
{1} erschafft 20 neue Menschen. | {1} creates 20 new humans.
{1} ebnet alle Gebirge der Welt ein. | {1} levels all the mountains of the world.
{1} befiehlt Frieden. Alle Kriege enden. | {1} commands peace. All wars end.
{1} sät Zwietracht. Die Völker greifen zu den Waffen! | {1} sows discord. The peoples take up arms!
{1} schenkt allen Städten volle Speicher. | {1} fills every town's storehouses.
{1} schenkt den Menschen neues Wissen! | {1} gives humans new knowledge!
{1} schickt eine Seuche. {2} Menschen sterben. | {1} sends a plague. {2} people die.
Die Apokalypse! {1} Menschen sterben. | The apocalypse! {1} people die.
Ein Licht erscheint am Himmel. Alle Menschen glauben an {1}. | A light appears in the sky. Everyone believes in {1}.
{1} lässt einen Meteor einschlagen. | {1} sends down a meteor.
{1} lässt einen Meteor einschlagen: {2} Tote. | {1} sends down a meteor: {2} dead.
{1} baut etwas Seltsames aus Holz. | {1} builds something strange out of wood.
{1} erzählt den Kindern Geschichten von früher. | {1} tells the children stories of the old days.
{1} findet eine alte Münze im Gras. | {1} finds an old coin in the grass.
{1} hat das beste Essen der Stadt gekocht. | {1} cooked the best food in town.
{1} hat einen riesigen Fisch gefangen. | {1} caught a giant fish.
{1} hat sich beim Arbeiten verletzt. | {1} got hurt at work.
{1} singt am Abend ein Lied für alle. | {1} sings a song for everyone in the evening.
{1} streitet sich laut mit den Nachbarn. | {1} argues loudly with the neighbors.
{1} verirrt sich und findet erst nachts heim. | {1} gets lost and only finds the way home at night.
# Todesursachen
Altersschwäche | old age
Krankheit | illness
Hunger | hunger
Unfall | accident
Eifersucht | jealousy
Fieber | fever
Flut | flood
Seuche des Gottes | the god's plague
Weltseuche | world plague
Riesenmeteorit | giant meteorite
Supervulkan | supervolcano
Meteoriteneinschlag | meteorite impact
Putsch | coup
erschlagen von Räubern | slain by bandits
hingerichtet als Attentäter | executed as an assassin
hingerichtet für Mord | executed for murder
vom Meteor des Gottes getroffen | hit by the god's meteor
von Ungläubigen getötet | killed by unbelievers
ermordet von {1} | murdered by {1}
gefallen im Kampf gegen {1} | fell fighting {1}
gefallen in der Schlacht gegen {1} (durch {2}) | fell in battle against {1} (by {2})
den Feind | the enemy
getötet von {1} | killed by {1}
hingerichtet von den Eroberern aus {1} | executed by the conquerors from {1}
vom Blitz von {1} erschlagen | struck down by the lightning of {1}
# Bestien
Bär | bear
Drache | dragon
Troll | troll
Rudel Wölfe | wolf pack
Säbelzahntiger | sabre-toothed tiger
wütendes Mammut | raging mammoth
entlaufener Tiger | escaped tiger
Werwolf | werewolf
Mutant | mutant
Killerroboter | killer robot
Alien-Spähtrupp | alien scout party
Sternenkraken | star kraken
Weltraumparasit | space parasite
Lichtfresser | light eater
Riss im Raum | rift in space
Echo aus der Leere | echo from the void
Bande Gesetzloser | gang of outlaws
Gang | gang
Schattenflotte | shadow fleet
Ein Bär | A bear
Ein Drache | A dragon
Ein Troll | A troll
Ein Rudel Wölfe | A wolf pack
Ein Säbelzahntiger | A sabre-toothed tiger
Ein wütendes Mammut | A raging mammoth
Ein entlaufener Tiger | An escaped tiger
Ein Werwolf | A werewolf
Ein Mutant | A mutant
Ein Killerroboter | A killer robot
Ein Alien-Spähtrupp | An alien scout party
Ein Sternenkraken | A star kraken
Ein Weltraumparasit | A space parasite
Ein Lichtfresser | A light eater
Ein Riss im Raum | A rift in space
Ein Echo aus der Leere | An echo from the void
Eine Bande Gesetzloser | A gang of outlaws
Eine Gang | A gang
Eine Schattenflotte | A shadow fleet
# Erfindungen
das Feuer | fire
den Speer | the spear
die Höhlenmalerei | cave painting
den Bogen | the bow
die Töpferei | pottery
den Ackerbau | farming
das Rad | the wheel
die Schrift | writing
die Eisenschmiede | the iron forge
die Wassermühle | the water mill
den Kompass | the compass
die Brille | glasses
den Buchdruck | the printing press
das Fernrohr | the telescope
die Dampfmaschine | the steam engine
die Eisenbahn | the railway
die Fotografie | photography
das Telefon | the telephone
die Glühbirne | the light bulb
die Elektrizität | electricity
das Auto | the car
das Flugzeug | the airplane
das Radio | the radio
das Fernsehen | television
den Computer | the computer
das Internet | the internet
das Smartphone | the smartphone
die Künstliche Intelligenz | artificial intelligence
die Genheilung | gene therapy
fliegende Autos | flying cars
die Fusionsenergie | fusion power
die Raumstation | the space station
die Mondbasis | the moon base
die Marskolonie | the Mars colony
den Ionenantrieb | the ion drive
den Asteroidenbergbau | asteroid mining
den Kälteschlaf | cryosleep
den Weltraumaufzug | the space elevator
den Warp-Antrieb | the warp drive
das Terraforming | terraforming
den Dyson-Schwarm | the Dyson swarm
den Teleporter | the teleporter
die Sternenschmiede | the star forge
den Kontakt mit Sternenwesen | contact with star beings
das Hochladen des Bewusstseins | mind uploading
Zeitkristalle | time crystals
Reisen durch Gedanken | travel by thought
Materie aus Licht | matter from light
Städte im All | cities in space
die Erschaffung neuer Universen | the creation of new universes
# Berufe
Jäger/Jägerin | hunter
Sammler/Sammlerin | gatherer
Feuermacher/Feuermacherin | firemaker
Fellnäher/Fellnäherin | fur sewer
Bauer/Bäuerin | farmer
Schmied/Schmiedin | blacksmith
Bäcker/Bäckerin | baker
Weber/Weberin | weaver
Wache/Wache | guard
Fabrikarbeiter/Fabrikarbeiterin | factory worker
Eisenbahner/Eisenbahnerin | railway worker
Bergmann/Bergarbeiterin | miner
Schneider/Schneiderin | tailor
Lehrer/Lehrerin | teacher
Arzt/Ärztin | doctor
Programmierer/Programmiererin | programmer
Verkäufer/Verkäuferin | salesperson
Polizist/Polizistin | police officer
Robotertechniker/Robotertechnikerin | robot technician
Drohnenpilot/Drohnenpilotin | drone pilot
KI-Trainer/KI-Trainerin | AI trainer
Genforscher/Genforscherin | geneticist
Raumpilot/Raumpilotin | space pilot
Mondingenieur/Mondingenieurin | moon engineer
Stationsarzt/Stationsärztin | station doctor
Sternenkartograf/Sternenkartografin | star cartographer
Warp-Navigator/Warp-Navigatorin | warp navigator
Terraformer/Terraformerin | terraformer
Planetenformer/Planetenformerin | planet shaper
Zeitgärtner/Zeitgärtnerin | time gardener
Lichtweber/Lichtweberin | light weaver
Erinnerungshüter/Erinnerungshüterin | memory keeper
Traumwächter/Traumwächterin | dream warden
Sternenseele/Sternenseele | star soul
reiner Gedanke/reiner Gedanke | pure thought
singendes Licht/singendes Licht | singing light
Astronaut/Astronautin | astronaut
Haushaltsroboter | household robot
Schulkind | schoolkid
# Regionen
Wald von {1} | Forest of {1}
Ebene von {1} | Plain of {1}
Hügel von {1} | Hills of {1}
Wüste {1} | {1} Desert
Sandmeer von {1} | Sand Sea of {1}
Savanne von {1} | Savanna of {1}
Dschungel von {1} | Jungle of {1}
Nordwald {1} | North Woods of {1}
Eiswüste {1} | Ice Waste of {1}
Frostland {1} | Frostland of {1}
Sumpf von {1} | Swamp of {1}
Der Grüne Schlund | The Green Maw
Die {1} Auen | The {1} Meadows
Die {1} Gipfel | The {1} Peaks
Die {1} Dünen | The {1} Dunes
Das {1} Eis | The {1} Ice
Das {1} Moor | The {1} Moor
Ewigen | Eternal
Flüsternden | Whispering
Roten | Red
Verlorenen | Lost
Weißen | White
Stillen | Silent
Wilden | Wild
Alten | Old
Goldenen | Golden
Schwarzen | Black
`;

// Wortbausteine für Regionen (Nebelwald) und Heldennamen (Flammenwächter)
const I18N_PRE = { Nebel: 'Mist', Schatten: 'Shadow', Gold: 'Gold', Silber: 'Silver', Wolfs: 'Wolf', Raben: 'Raven', Drachen: 'Dragon', Sturm: 'Storm', Dorn: 'Thorn', Eichen: 'Oak', Kristall: 'Crystal', Ur: 'Elder', Mond: 'Moon', Sonnen: 'Sun', Asch: 'Ash', Glut: 'Ember', Frost: 'Frost', Blut: 'Blood',
  Flammen: 'Flame', Donner: 'Thunder', Himmels: 'Sky', Eisen: 'Iron', Licht: 'Light', Phasen: 'Phase', Geister: 'Ghost', Diamant: 'Diamond', Wogen: 'Wave', Fels: 'Rock', Gift: 'Venom', Echo: 'Echo', Nacht: 'Night', Chrono: 'Chrono', Geist: 'Mind', Masken: 'Mask', Dornen: 'Thorn', Stahl: 'Steel', Laser: 'Laser', Titanen: 'Titan', Blitz: 'Flash', Magma: 'Magma', Phönix: 'Phoenix', Grab: 'Grave', Gravitations: 'Gravity', Gewitter: 'Tempest', Glücks: 'Lucky', Spiegel: 'Mirror', Seher: 'Seer', Abgrund: 'Abyss',
  Domänen: 'Domain', Fluch: 'Curse', Bestien: 'Beast', Ki: 'Ki', Ninja: 'Ninja', Augen: 'Eye', Ketten: 'Chain', Seelen: 'Soul', Bann: 'Ward', Umkehr: 'Reverse', Null: 'Null', Unendlich: 'Infinity', Gummi: 'Rubber', Höllen: 'Hell' };
const I18N_RSUF = { wald: 'Woods', feld: 'Fields', hügel: 'Hills', gebirge: 'Mountains', berge: 'Peaks', steppe: 'Steppe', dickicht: 'Thicket', tannen: 'Pines', moor: 'Moor' };
const I18N_SUF = {
  wächter: 'Warden', phönix: 'Phoenix', falke: 'Hawk', klinge: 'Blade', komet: 'Comet', titan: 'Titan', sturm: 'Storm', engel: 'Angel', ritter: 'Knight', stern: 'Star', herz: 'Heart', schild: 'Shield', löwe: 'Lion', funke: 'Spark',
  fürst: 'Lord', dämon: 'Demon', tyrann: 'Tyrant', viper: 'Viper', schrecken: 'Terror', schlächter: 'Butcher', hexer: 'Warlock', wolf: 'Wolf', könig: 'King', fluch: 'Curse', würger: 'Strangler', kaiser: 'Emperor', bestie: 'Beast', zorn: 'Wrath' };

const I18N_D = new Map(), I18N_P = [];
(function buildI18n() {
  let jobs = false;
  for (const line of I18N_RAW.split('\n')) {
    if (line[0] === '#') { jobs = /Berufe/.test(line); continue; }
    if (!line.trim()) continue;
    const i = line.indexOf(' | '); if (i < 0) continue;
    const de = line.slice(0, i).trim(), en = line.slice(i + 3).trim();
    if (jobs && de.includes('/')) for (const part of de.split('/')) I18N_D.set(part, en);
    if (!/\{\d\+?\}/.test(de)) { I18N_D.set(de, en); continue; }
    const order = []; let lit = 0;
    const src = de.split(/(\{\d\+?\})/).map(part => { const m = part.match(/^\{(\d)(\+?)\}$/); if (m) { order.push(+m[1]); return m[2] ? '(.+)' : '(.+?)'; } lit += part.length; return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('');
    I18N_P.push({ re: new RegExp('^' + src + '$'), order, en, lit });
  }
  I18N_P.sort((a, b) => b.lit - a.lit); // genaueste Muster zuerst
})();

const I18N_CACHE = new Map();
const I18N_LEAD = /^(?:[\uD83C-\uDBFF][\uDC00-\uDFFF]|\s|[·■•✝⭐▶⬇]|[←-⯿]|️|‍)*/;
// Name, Zahl oder schon übersetzt? (für sehr allgemeine Muster wie „{1}, {2}“)
function trOkPart(orig, t) { return t !== orig || /^[\d\s.,%:–-]*$/.test(orig) || /^(\p{Lu}[\p{L}'-]*)( \p{Lu}[\p{L}'-]*){0,2}$/u.test(orig.trim()); }
function trCompound(w, reg) {
  for (const pre of Object.keys(I18N_PRE).sort((a, b) => b.length - a.length)) {
    if (w.length > pre.length && w.startsWith(pre)) { const k = w.slice(pre.length).toLowerCase(), suf = (reg && I18N_RSUF[k]) || I18N_SUF[k]; if (suf) return I18N_PRE[pre] + ' ' + suf; }
  }
  return null;
}
function trCore(s, depth) {
  if (I18N_D.has(s)) return I18N_D.get(s);
  for (const p of I18N_P) {
    const m = s.match(p.re); if (!m) continue;
    const parts = {}; let ok = true;
    for (const n of p.order) { const g = m[p.order.indexOf(n) + 1]; const t = depth < 3 ? tr(g, depth + 1) : g; parts[n] = t; if (p.lit <= 6 && !trOkPart(g, t)) ok = false; }
    if (!ok) continue;
    return p.en.replace(/\{(\d)\}/g, (_, n) => parts[n] == null ? '' : parts[n]);
  }
  // „Alias“ (Vorname Nachname)
  let m = s.match(/^„([^“]+)“(.*)$/); if (m) return '“' + (trCompound(m[1]) || m[1]) + '”' + (m[2] ? tr(m[2], depth + 1) : '');
  m = s.match(/^「(.+)」$/); if (m) return '「' + tr(m[1], depth + 1) + '」';
  const c = trCompound(s, true); if (c) return c;
  // Wort für Wort (Geist-Namen wie „Goldene Faust“)
  const words = s.split(' ');
  if (words.length > 1 && words.length <= 3 && words.every(w => I18N_D.has(w))) return words.map(w => I18N_D.get(w)).join(' ');
  // Artikel + Substantiv („ein Drache“)
  m = s.match(/^(ein|eine) (.+)$/i); if (m && I18N_D.has(m[2])) { const n = I18N_D.get(m[2]); return (/^[aeiou]/i.test(n) ? 'an ' : 'a ') + n; }
  return s;
}
function tr(s, depth = 0) {
  if (LANG !== 'en' || s == null) return s;
  s = String(s);
  if (!/[A-Za-zÄÖÜäöüß]/.test(s)) return s;
  const hit = I18N_CACHE.get(s); if (hit !== undefined) return hit;
  const lead = s.match(I18N_LEAD)[0], rest = s.slice(lead.length), tail = rest.match(/\s*$/)[0], core = rest.slice(0, rest.length - tail.length);
  let out = s; const st = s.trim();
  if (I18N_D.has(st)) out = s.replace(st, I18N_D.get(st));
  else if (core) { const t = trCore(core, depth); if (t !== core) out = lead + t + tail; }
  if (I18N_CACHE.size > 6000) I18N_CACHE.clear();
  I18N_CACHE.set(s, out);
  return out;
}
// Regionen auf der Karte („Nebelwald“, „Wald von Karak“)
function trRegion(s) {
  if (LANG !== 'en') return s;
  const c = trCompound(s, true); if (c) return c;
  const m = s.match(/^Der Dunkle (.+)hain$/); if (m && I18N_PRE[m[1]]) return 'The Dark ' + I18N_PRE[m[1]] + ' Grove';
  return tr(s);
}

// ---------- Alles Sichtbare automatisch übersetzen ----------
function trNode(n) {
  if (n.nodeType === 3) { const v = n.data; if (v.length > 1 || /\w/.test(v)) { const t = tr(v); if (t !== v) n.data = t; } return; }
  if (n.nodeType !== 1) return;
  const tag = n.tagName; if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'CANVAS') return;
  for (const a of ['title', 'placeholder']) { const v = n.getAttribute(a); if (v) { const t = tr(v); if (t !== v) n.setAttribute(a, t); } }
  for (let c = n.firstChild; c; c = c.nextSibling) trNode(c);
}
if (LANG === 'en') {
  document.documentElement.lang = 'en';
  const startObs = () => {
    trNode(document.body);
    new MutationObserver(list => {
      for (const r of list) {
        if (r.type === 'characterData') trNode(r.target);
        else if (r.type === 'attributes') trNode(r.target);
        else r.addedNodes.forEach(trNode);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['title', 'placeholder'] });
  };
  document.title = tr(document.title);
  if (document.body) startObs(); else document.addEventListener('DOMContentLoaded', startObs);
}

// ---------- Englische Befehle im Chat verstehen ----------
// Wandelt englische Sätze in die deutschen Schlüsselwörter um, die der Chat versteht. Namen bleiben erhalten.
const CHAT_EN = [
  [/\b(kill|hurt) yourself\b|\bsuicide\b/gi, 'töte dich selbst'],
  [/\bi love you\b/gi, 'ich liebe dich'],
  [/\bi like you\b/gi, 'ich mag dich'],
  [/\bi hate you\b/gi, 'hasse dich'],
  [/\b(i am|i'm) (your |the )?(god|creator|lord)\b|\bi created (you|the world|everything)\b/gi, 'ich bin dein gott'],
  [/\b(trust me|i command( you)?|do it|obey|you must|i want it|it is my will|listen to me|please)\b/gi, 'vertrau mir'],
  [/\b(fall in love with|marry|start a family with|get together with|go out with|date|kiss|love)\b/gi, 'verlieb dich in'],
  [/\b(break up|leave your (partner|husband|wife|boyfriend|girlfriend))\b/gi, 'trenn dich'],
  [/\b(attack|kill|murder|destroy|fight|beat up|punish|take revenge on|slay|assassinate)\b/gi, 'greif'],
  [/\b(move to|go to|travel to|walk to|migrate to)\b/gi, 'geh nach'],
  [/\b(become (the )?(leader|king|queen|chief|ruler)|overthrow|rebel|take over|coup)\b/gi, 'werde anführer'],
  [/\b(have|make|get) a (baby|child|kid)\b/gi, 'bekomm ein kind'],
  [/\b(declare war|go to war|war against|war on|conquer|invade|raid)\b/gi, 'krieg'],
  [/\b(prophet|messenger|preach|spread the word|apostle|disciple|tell everyone)\b/gi, 'prophet'],
  [/\b(miracle|sign|proof|show yourself|show me)\b/gi, 'wunder'],
  [/\b(bless|blessing|heal|protect|help)\b/gi, 'segne'],
  [/\b(pray|prayer)\b/gi, 'bete'],
  [/\b(what do you think (of|about)|do you like|do you know|who is|what about|how do you like)\b/gi, 'was hältst du von'],
  [/\b(believe|faith|religion|gods|god|worship)\b/gi, 'glaub'],
  [/^\s*(hello|hi|hey|greetings|good (morning|evening|day)|yo)\b/gi, 'hallo'],
  [/\b(how are you|how do you feel|are you ok(ay)?|all good)\b/gi, 'wie geht es dir'],
  [/\b(who are you|what('s| is) your name|your name|what do you do|job|work)\b/gi, 'wer bist du'],
  [/\b(where do you live|where are you|region|area|land)\b/gi, 'wo wohnst du'],
  [/\b(how old|age)\b/gi, 'wie alt'],
  [/\b(afraid|fear|scared|worry)\b/gi, 'angst'],
  [/\bof me\b/gi, 'vor mir'],
  [/\b(wish|dream|goal|what do you want)\b/gi, 'wunsch'],
  [/\b(power|powers|superpower|magic|hero|villain)\b/gi, 'kraft'],
  [/\b(death|die|afterlife|heaven|hell)\b/gi, 'tod'],
  [/\b(stupid|idiot|ugly|loser|useless|ridiculous)\b/gi, 'dumm'],
  [/\b(great|awesome|proud|well done|good job|you are beautiful|you're beautiful)\b/gi, 'super'],
  [/\b(joke|funny|laugh)\b/gi, 'witz'],
  [/\b(hungry|hunger|food|eat)\b/gi, 'hunger'],
  [/\b(thanks|thank you)\b/gi, 'danke'],
  [/\b(bye|goodbye|farewell|see you)\b/gi, 'tschüss'],
  [/\b(family|children|child|kids|daughter|son|wife|husband|partner|parents|mother|father|mom|dad)\b/gi, 'familie'],
  [/\b(peace|enemy|army|battle|war)\b/gi, 'krieg'],
  [/\b(town|city|village|home|leader|king)\b/gi, 'stadt'],
  [/\b(what year|year|era|future|technology|invent)\b/gi, 'jahr']
];
function chatToDe(raw) {
  if (LANG !== 'en') return raw;
  let s = String(raw);
  for (const [re, de] of CHAT_EN) s = s.replace(re, de);
  return s;
}
// Sprachknopf beschriften (Menü / Launcher)
(function () { const b = document.getElementById('btnLang'); if (b) b.textContent = langButtonLabel(); })();

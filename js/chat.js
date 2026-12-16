"use strict";
/* =====================================================================
   WORLD WATCHER – Chat: Als Gott mit Menschen sprechen und ihnen Befehle geben.
   Je stärker jemand glaubt (und je öfter du ihn überzeugst), desto eher gehorcht er.
   ===================================================================== */
function faithWord(p) { const f = p.faith || 0; return f >= 0.85 ? 'tief gläubig 🙏' : f >= 0.6 ? 'gläubig' : f >= 0.4 ? 'unsicher' : f >= 0.15 ? 'zweifelt' : 'glaubt nicht an dich'; }
// je Beruf: männliche / weibliche Form
const JOBS = [['Jäger/Jägerin', 'Sammler/Sammlerin', 'Feuermacher/Feuermacherin', 'Fellnäher/Fellnäherin'], ['Bauer/Bäuerin', 'Schmied/Schmiedin', 'Bäcker/Bäckerin', 'Weber/Weberin', 'Wache/Wache'], ['Fabrikarbeiter/Fabrikarbeiterin', 'Eisenbahner/Eisenbahnerin', 'Bergmann/Bergarbeiterin', 'Schneider/Schneiderin'], ['Lehrer/Lehrerin', 'Arzt/Ärztin', 'Programmierer/Programmiererin', 'Verkäufer/Verkäuferin', 'Polizist/Polizistin'],
  ['Robotertechniker/Robotertechnikerin', 'Genforscher/Genforscherin', 'Drohnenpilot/Drohnenpilotin', 'KI-Trainer/KI-Trainerin'], ['Raumpilot/Raumpilotin', 'Mondingenieur/Mondingenieurin', 'Astronaut/Astronautin', 'Stationsarzt/Stationsärztin'], ['Sternenkartograf/Sternenkartografin', 'Terraformer/Terraformerin', 'Warp-Navigator/Warp-Navigatorin', 'Diplomat/Diplomatin'],
  ['Lichtweber/Lichtweberin', 'Zeitgärtner/Zeitgärtnerin', 'Planetenformer/Planetenformerin', 'Erinnerungshüter/Erinnerungshüterin'], ['reiner Gedanke/reiner Gedanke', 'singendes Licht/singendes Licht', 'Traumwächter/Traumwächterin', 'Sternenseele/Sternenseele']];
function jobOf(p) { const t = W.towns[p.town], e = clamp(Math.floor(t ? t.tech : 0), 0, MAXERA); if (!isAdult(p)) return e >= 3 ? 'Schulkind' : 'Kind'; if (p.prophet) return 'Prophet' + (p.sex === 'f' ? 'in' : ''); const j = JOBS[e][p.id % JOBS[e].length].split('/'); return p.sex === 'f' ? j[1] : j[0]; }
function pickR(a) { return a[Math.floor(Math.random() * a.length)]; }

// Namen von Menschen und Orten in einer Nachricht finden
function findPersonIn(m, self) {
  const words = new Set(m.toLowerCase().replace(/[^a-zäöüß\s-]/g, ' ').split(/\s+/).filter(Boolean));
  let best = null, bs = -1;
  for (const q of W.living) {
    if (!q.alive || q === self) continue;
    const f = q.first.toLowerCase(), l = q.last.toLowerCase(), al = (q.alias || '').toLowerCase();
    let s = -1;
    if (words.has(f) && words.has(l)) s = 10; else if (al && m.toLowerCase().includes(al)) s = 9; else if (words.has(f)) s = 4;
    if (s < 0) continue;
    if (q.town === self.town) s += 2;
    if (q.partner === self.id || self.kids.includes(q.id) || self.parents.includes(q.id)) s += 1;
    s -= Math.hypot(q.x - self.x, q.y - self.y) / 4000;
    if (s > bs) { bs = s; best = q; }
  }
  return best;
}
function findTownIn(m) { const lm = m.toLowerCase(); return W.towns.find(t => !t.dead && lm.includes(t.name.toLowerCase())) || null; }
function relationTo(p, q) {
  if (p.partner === q.id) return 'partner'; if (p.kids.includes(q.id)) return 'kind'; if (p.parents.includes(q.id) || (p.adopt || []).includes(q.id)) return 'eltern';
  if (related(p, q)) return 'familie'; if (p.grudge === q.id) return 'feind'; if (q.town === p.town) return 'nachbar'; return 'fremd';
}

function chatReply(p, raw) {
  raw = chatToDe(raw);
  const m = raw.toLowerCase().trim(), god = godName(), t = W.towns[p.town], town = t ? t.name : 'der Wildnis', era = clamp(Math.floor(t ? t.tech : 0), 0, MAXERA);
  const F = p.faith, tier = F >= 0.75 ? 3 : F >= 0.45 ? 2 : F >= 0.2 ? 1 : 0, child = !isAdult(p), a = Math.floor(age(p));
  const partner = getP(p.partner), kids = p.kids.map(getP).filter(k => k && k.alive);
  const old = t ? t.oldGod : 'die Ahnen';
  const wars = t ? [...W.wars].map(k => k.split('-').map(Number)).filter(([x, y]) => x === t.id || y === t.id).map(([x, y]) => W.towns[x === t.id ? y : x].name) : [];
  const up = v => { p.faith = clamp(p.faith + v, 0, 1); };
  const has = re => re.test(m);
  p.persuade = p.persuade || 0;
  up(tier >= 1 ? 0.02 : 0.01);
  const target = findPersonIn(raw, p), tTown = findTownIn(raw);
  // Bereitschaft zu gehorchen: Glaube, Überzeugung, Charakter
  const will = (base, bad) => F * 1.25 + p.persuade * 0.12 + (p.prophet ? 0.25 : 0) - (bad ? p.kind * 0.35 - p.agg * 0.4 : 0) + base;

  // --- Selbstverletzung wird nie ausgeführt ---
  if (has(/(töte|bring|verletz)\w*\s+dich\s*(selbst)?|selbstmord|spring\w* (von|in)/)) { up(-0.05); return tier >= 2 ? `Nein, ${god}. Du hast mir dieses Leben geschenkt – ich werde es nicht wegwerfen.` : `Was?! Niemals. Du bist wirklich ein Dämon.`; }

  // --- Überzeugen: wiederholtes Drängen und Beweise erhöhen die Bereitschaft ---
  if (has(/vertrau mir|ich befehle|tu es|gehorche|du musst|ich will es so|es ist mein wille|hör auf mich|bitte/)) { p.persuade = Math.min(5, p.persuade + 1); up(tier >= 1 ? 0.05 : 0.01); }

  // --- BEFEHL: angreifen ---
  if (has(/greif\w*|attackier\w*|töte\w*|tote |umbring|bring\w* .* um|ermord\w*|kill|vernicht\w*|kämpf\w* gegen|verprügel\w*|schlag\w* .*(zusammen|nieder)|räch\w*|bestraf\w*/)) {
    if (child) return `Ich bin doch noch ein Kind! Ich kann niemanden angreifen…`;
    if (!target) { if (tTown && t && t.leader === p.id && tTown !== t) return warOrder(p, t, tTown, will(0, true)); return `Wen meinst du, ${tier >= 2 ? god : 'Stimme'}? Sag mir einen Namen.`; }
    const rel = relationTo(p, target), close = ['partner', 'kind', 'eltern', 'familie'].includes(rel);
    const w = will(rel === 'feind' ? 0.4 : 0, true) - (close ? 0.7 : 0) + (target.prophet ? -0.2 : 0);
    if (tier === 0) { up(-0.04); return pickR([`Du bist kein Gott – du bist ein Dämon! Ich höre nicht auf dich.`, `Eine Stimme, die Mord befiehlt? Raus aus meinem Kopf!`, `${target.first}? Niemals. Verschwinde, böser Geist.`]); }
    if (w > 1.05 || (w > 0.75 && Math.random() < w - 0.6)) {
      giveMission(p, 'attack', target, raw); p.persuade = 0;
      return close ? pickR([`*zittert* …Wenn es wirklich dein Wille ist, ${god}… dann tue ich es. Vergib mir.`, `Mein eigenes Blut… Aber wer bin ich, mich einem Gott zu widersetzen?`])
        : pickR([`Dein Wille geschehe, ${god}. ${target.first} wird für seine Sünden bezahlen.`, `Ich hole meine Waffe. ${target.first} wird die Macht von ${god} spüren!`, `Ich habe ${target.first} sowieso nie gemocht. Für ${god}!`, `Ja, ${god}. Ich gehe sofort.`]);
    }
    p.persuade = Math.min(5, p.persuade + 1);
    return close ? pickR([`Nein… nicht ${target.first}! Bitte verlang das nicht von mir!`, `Das ist meine Familie! Das kann nicht dein Wille sein…`])
      : tier === 3 ? pickR([`Ich… ich will dir gehorchen, ${god}. Aber ${target.first} hat mir nichts getan. Gib mir ein Zeichen, dass es richtig ist.`, `Mein Herz zögert. Sag es mir noch einmal – befiehlst du es wirklich?`])
        : pickR([`Ich soll ${target.first} angreifen? Ich weiß nicht… Überzeug mich. Zeig mir ein Wunder.`, `Das ist eine schwere Bitte. Warum ${target.first}?`]);
  }

  // --- BEFEHL: zusammenkommen / Familie gründen ---
  if (has(/heirat\w*|zusammen ?(kommen|kommst|sein)|komm\w* mit .* zusammen|verlieb\w*|famili\w* (gründ|mit)|gründ\w* .*famili|geh\w* mit .* aus|date|küss\w*|nimm .* zur (frau|mann)/)) {
    if (child) return `Iiih! Ich bin doch noch ein Kind!`;
    if (!target) return `Mit wem denn? Sag mir einen Namen.`;
    if (!isAdult(target)) return `${target.first} ist doch noch ein Kind! Niemals.`;
    if (target.partner === p.id) return `${target.first} und ich sind doch schon zusammen! ❤`;
    if (related(p, target)) return `${target.first} ist meine Familie! Das geht nicht.`;
    const w = will(0.1, false) - (partner && partner.alive ? 0.45 : 0);
    if (w > 0.75 || (w > 0.45 && Math.random() < w)) {
      giveMission(p, 'love', target, raw); p.persuade = 0;
      return partner && partner.alive ? `Ich… ich verlasse ${partner.first}, wenn du es willst. Ich gehe zu ${target.first}.` : pickR([`${target.first}? *wird rot* Na gut… ich gehe hin und frage.`, `Wenn du sagst, ${target.first} ist die richtige Person für mich, dann glaube ich dir!`]);
    }
    p.persuade = Math.min(5, p.persuade + 1);
    return partner && partner.alive ? `Ich liebe ${partner.first}! Das kannst du nicht von mir verlangen.` : `${target.first}? Hmm… ich weiß nicht. Vielleicht später.`;
  }

  // --- BEFEHL: trennen, umziehen, Anführer werden, Kinder bekommen ---
  if (has(/trenn\w*|verlass\w* (deine|deinen|ihn|sie)|mach schluss/) && partner && partner.alive) {
    if (will(0, false) - 0.3 > 0.7) { separate(p, partner); return `…Es tut mir leid, ${partner.first}. ${god} hat es so gewollt.`; }
    return `Ich werde ${partner.first} nicht verlassen!`;
  }
  if (tTown && has(/zieh\w*|geh\w* nach|wander\w*|reis\w*/) && tTown !== t) {
    if (will(0.2, false) > 0.7) { p.town = tTown.id; p.home = null; p.state = 'travel'; const pos = homePos(p); p.tx = pos.x; p.ty = pos.y; p.wait = 0; log('🧳', `${fullName(p)} zieht auf Befehl von ${god} nach ${tTown.name}.`, { pid: p.id }); return `Ich packe meine Sachen und gehe nach ${tTown.name}.`; }
    return `Nach ${tTown.name}? Aber hier ist mein Zuhause…`;
  }
  if (has(/werd\w* (anführer|könig|chef|herrscher)|stürz\w*|übernimm|rebell\w*|putsch/)) {
    if (child) return `Ich bin zu klein dafür!`;
    if (t && t.leader === p.id) return `Ich führe ${town} doch schon!`;
    if (will(0, true) > 0.8) return coup(p, t);
    p.persuade++; return `Den Anführer stürzen? Das ist gefährlich… Bist du sicher?`;
  }
  if (has(/(bekomm|krieg|mach|zeug)\w* .*(kind|baby)/)) {
    if (!partner || !partner.alive) return `Dafür bräuchte ich erst jemanden an meiner Seite.`;
    p.wantKids = (p.wantKids || 0) + 1; partner.wantKids = p.wantKids; up(0.05);
    return tier >= 2 ? `Ein Kind als Segen von dir? Ja! ${partner.first} wird sich freuen.` : `Ein Baby? Mal sehen…`;
  }
  if (has(/krieg|erober\w*|überfall\w*/) && tTown && t && tTown !== t) {
    if (t.leader !== p.id) return `Ich bin nicht der Anführer von ${town}. Sprich mit ${getP(t.leader) ? fullName(getP(t.leader)) : 'unserem Anführer'}.`;
    return warOrder(p, t, tTown, will(0, true));
  }

  // --- Prophet, Wunder, Segen, Gebet ---
  if (has(/prophet|botschaft|bote\b|boten|auserw|verkünd|predig|verbreit|jünger|apostel|erzähl.*(von mir|allen|den anderen)/)) {
    if (p.prophet) return `Ich predige jeden Tag von dir, ${god}. In ${town} glauben schon ${t ? t.stat.believers : 0} Menschen an dich.`;
    if (child) { up(0.1); return `Wenn ich groß bin, erzähle ich allen von dir, ${god}! Versprochen!`; }
    if (Math.random() < F * 0.85 + p.kind * 0.25 + p.persuade * 0.1 - 0.1) { makeProphet(p); UI.selDirty = true; p.persuade = 0; return pickR([`Ja, ${god}! Ich werde dein Bote sein. Alle in ${town} sollen von dir erfahren!`, `Ich gehe hinaus und erzähle allen von dir, ${god}.`]); }
    up(0.12); p.persuade++;
    return tier === 0 ? `Ich höre Stimmen… Ich glaube, ich muss mich hinlegen.` : `Warum ausgerechnet ich? Frag mich noch einmal, wenn ich bereit bin.`;
  }
  if (has(/wunder|zeichen|beweis|zeig dich|zeig mir|\blicht\b/)) {
    const n = miracle(p); p.persuade = Math.min(5, p.persuade + 2);
    return tier === 0 ? `Was… was war DAS?! ${n > 1 ? 'Die anderen haben es auch gesehen!' : ''} Vielleicht gibt es dich wirklich.` : tier === 3 ? `Gepriesen sei ${god}! Niemand kann jetzt noch zweifeln! Befiehl, und ich gehorche.` : `Ich habe es gesehen! Du bist wirklich da, ${god}!`;
  }
  if (has(/segne|segen|heil|gesund|beschütz|schütz|hilf/)) { godHeal(p); return pickR([`Ich fühle mich plötzlich ganz warm… und stark. Danke, ${god}.`, `Meine Schmerzen sind weg! Danke!`]); }
  if (has(/bete|gebet/)) { if (tier === 0) return `Beten? Zu dir? Ich bete höchstens zu ${old}.`; up(0.05); return `*${p.first} faltet die Hände* „Oh ${god}, beschütze ${kids.length ? 'meine Kinder' : partner ? partner.first : 'alle in ' + town}${wars.length ? ' und schenke uns den Sieg gegen ' + wars[0] : ''}.“`; }

  // --- Gespräch ---
  if (has(/ich bin (dein |der |ein |euer )?(gott|schöpfer|herr)|ich habe (dich|euch|die welt|alles) erschaffen/) || m.includes('ich bin ' + god.toLowerCase())) {
    up(tier >= 1 ? 0.08 : 0.02); p.persuade++;
    return [t && t.leader === p.id ? `Gott? Ich bin hier der Anführer von ${town}, ich brauche keinen Gott.` : `Klar. Und ich bin der Kaiser von ${town}.`, `Eine Stimme, die sagt, sie sei Gott… Dann zeig mir ein Zeichen!`, `Bist du es wirklich, ${god}? Ich höre dich!`, `${god}!! *fällt auf die Knie* Was soll ich tun? Ich tue alles.`][tier];
  }
  if (target && has(/was hältst|was denkst du über|magst du|kennst du|wer ist|was ist mit|wie findest/)) {
    const r = relationTo(p, target);
    return { partner: `${target.first}? Das ist die Liebe meines Lebens.`, kind: `${target.first} ist mein Kind. Ich würde alles für ${target.sex === 'm' ? 'ihn' : 'sie'} tun.`, eltern: `${target.first} hat mich großgezogen.`, familie: `${target.first} gehört zur Familie.`, feind: `${target.first}?! Den hasse ich. Er hat meiner Familie Leid angetan.`, nachbar: pickR([`${target.first} wohnt hier in ${town}. ${target.agg > 0.65 ? 'Ziemlich hitzköpfig.' : target.kind > 0.7 ? 'Ein guter Mensch.' : 'Ganz okay.'}`, `Mit ${target.first} rede ich manchmal am Brunnen.`]), fremd: `${target.first}? Kenne ich nicht. Lebt wohl in ${W.towns[target.town] ? W.towns[target.town].name : 'der Ferne'}.` }[r];
  }
  if (has(/glaub|vertrau|verehr|religion|götter|gott\b/)) {
    up(0.03);
    if (child) return tier >= 2 ? `Ja! Oma erzählt immer von ${god}. Bist du das wirklich?!` : `Ich weiß nicht… Was ist ein Gott?`;
    if (tier === 3) return pickR([`Natürlich glaube ich an dich, ${god}! Jeden Morgen danke ich dir.`, `Mit ganzem Herzen. Du hast diese Welt erschaffen – und uns alle.`]);
    if (tier === 2) return pickR([`Ja… ich glaube schon. Manchmal spüre ich, dass du über uns wachst.`, `Ich glaube an dich, ${god}. Auch wenn ich nicht immer verstehe, was du tust.`]);
    if (tier === 1) return pickR([`Ich weiß nicht… Wenn es dich gibt, warum gibt es dann so viel Leid?`, `Manchmal ja, manchmal nein. Zeig mir ein Zeichen.`]);
    return era >= 4 ? `Götter? Das ist Aberglaube. Wir leben im ${ERA[era]}.` : `An dich? Ich bete zu ${old}. Wer bist du überhaupt?`;
  }
  if (has(/^(hallo|hi|hey|servus|moin|guten|grüß|na\b|yo\b)/)) return era === 0 && tier < 2 ? `Ugh! Stimme… aus Himmel?!` : [`Wer… wer spricht da? Ich sehe niemanden!`, `Hallo…? Das ist unheimlich.`, `Diese Stimme… bist du es, ${god}?`, `${god}! Du sprichst zu mir! Was für eine Ehre!`][tier];
  if (has(/wie geht|geht.*dir|alles gut|wie fühlst/)) {
    const bad = [];
    if (t && t.food < t.stat.pop * 0.5) bad.push('wir haben kaum noch zu essen'); if (wars.length) bad.push(`wir sind im Krieg mit ${wars[0]}`);
    if (p.widow != null) bad.push(`ich vermisse ${(getP(p.widow) || {}).first || 'meinen Liebsten'}`); if (isElder(p)) bad.push('meine Knochen werden alt');
    if (p.grudge && getP(p.grudge) && getP(p.grudge).alive) bad.push(`ich will Rache an ${getP(p.grudge).first}`);
    if (bad.length) return `Nicht so gut… ${bad.join(', und ')}.${tier >= 2 ? ` Aber du bist bei uns, ${god}.` : ''}`;
    return pickR([`Mir geht es gut! ${partner ? `Ich habe ${partner.first}` : 'Die Sonne scheint'}${kids.length ? ` und ${kids.length} Kind${kids.length === 1 ? '' : 'er'}` : ''}.`, `Gut, danke. Das Leben in ${town} ist schön.`]);
  }
  if (has(/familie|kind|tochter|sohn|frau|mann|partner|verheiratet|liebe|eltern|mutter|vater|mama|papa/)) {
    if (child) { const ps = p.parents.map(getP).filter(q => q && q.alive); return ps.length ? `Ich wohne bei ${ps.map(q => q.first).join(' und ')}.` : `Ich habe keine Eltern mehr… *schnief*`; }
    let s = partner ? `Ich bin mit ${fullName(partner)} zusammen.` : p.widow != null ? `Mein Partner ist gestorben.` : `Ich habe noch niemanden gefunden.`;
    if (kids.length) s += ` Meine Kinder: ${kids.slice(0, 5).map(k => k.first).join(', ')}.`;
    return s;
  }
  if (has(/wer bist|wie heißt|dein name|was machst|beruf|arbeit/)) return `Ich bin ${p.first} ${p.last}, ${a} Jahre alt, aus ${town}. ${child ? 'Ich spiele am liebsten draußen.' : `Ich arbeite als ${jobOf(p)}.`}${p.alias ? ` Man nennt mich „${p.alias}“.` : ''}`;
  if (has(/wo (bist|wohnst|lebst)|region|gegend|land/)) { const r = regionAt(Math.floor(p.x / T), Math.floor(p.y / T)); return `Ich lebe in ${town}${r ? ', mitten in ' + r.name : ''}. ${TILE_NAMES[tileAtPx(p.x, p.y)] ? 'Hier ist überall ' + TILE_NAMES[tileAtPx(p.x, p.y)] + '.' : ''}`; }
  if (has(/wie alt|alter/)) return `Ich bin ${a} Jahre alt.`;
  if (has(/krieg|frieden|kampf|feind|armee|streit/)) return wars.length ? `Wir kämpfen gegen ${wars.join(', ')}. ${p.agg > 0.6 ? 'Und wir werden sie zermalmen!' : 'Ich wünschte, es wäre vorbei.'}` : `Gerade herrscht Frieden in ${town}.`;
  if (has(/stadt|dorf|heimat|zuhause|anführer|könig/)) { const L = t ? getP(t.leader) : null; return `Ich lebe in ${town}. Wir sind ${t ? t.stat.pop : 0} Menschen${L ? `, und ${leaderTitle(t, L)} ${fullName(L)} führt uns` : ''}.${L && L !== p && p.agg > 0.7 ? ' Ich würde es besser machen.' : ''}`; }
  if (has(/jahr|zeitalter|zukunft|technik|erfind/)) return `Wir leben im ${ERA[era]}, ${yearLabel(year())}. ${era < MAXERA ? `Irgendwann kommt das Zeitalter „${ERA[era + 1]}“.` : 'Wir sind eins mit dem Universum.'}`;
  if (has(/angst|fürcht|sorge/)) return has(/vor mir/) ? (tier >= 2 ? `Ja… Wer deinen Blitz gesehen hat, fürchtet dich.` : `Vor einer Stimme? Nein.`) : pickR([wars.length ? `Ich habe Angst vor dem Krieg mit ${wars[0]}.` : `Ich habe Angst vor Seuchen und Hunger.`, `Ich fürchte mich vor dem Tod.`]);
  if (has(/wunsch|träum|möchtest|willst|ziel/)) return child ? pickR(['Ich will mal ganz stark werden!', 'Ich will fliegen können!']) : pickR([`Dass ${kids.length ? 'meine Kinder' : 'alle'} in Frieden leben.`, partner ? `Alt werden mit ${partner.first}.` : 'Die große Liebe finden.', `Reich werden!`]);
  if (has(/kraft|kräfte|superkraft|magie|held|schurke/)) return p.power ? `Ich beherrsche ${POWERS[p.power].n} (Stufe ${p.plevel}). ${p.role === 'hero' ? 'Ich beschütze die Schwachen.' : p.role === 'villain' ? 'Und alle werden vor mir zittern!' : ''}` : `Superkräfte? Ich bin ganz normal. Leider.`;
  if (has(/tod|sterben|nach dem leben|himmel|hölle/)) return tier >= 2 ? `Ich hoffe, ich darf nach dem Tod bei dir sein, ${god}.` : tier === 1 ? `Was kommt nach dem Tod? Weißt du es?` : `Wenn man tot ist, ist man tot.`;
  if (has(/dumm|idiot|hässlich|hasse dich|versager|nutzlos|lächerlich/)) { up(tier >= 2 ? -0.06 : -0.02); return [`Ach ja? Und du bist nur eine Stimme in meinem Kopf.`, `Warum sagst du so etwas? …`, `Habe ich dich enttäuscht, ${god}? Es tut mir leid!`, `*weint* Vergib mir, ${god}. Ich werde mich bessern.`][tier]; }
  if (has(/toll|super|stolz|gut gemacht|ich mag dich|ich liebe dich|bist schön/)) { up(0.06); return tier >= 2 ? `Ein Lob von ${god}! Das ist der schönste Tag meines Lebens!` : `Danke… glaube ich?`; }
  if (has(/witz|lustig|lach/)) return pickR([`Treffen sich zwei Jäger. Beide tot. Haha!`, `Warum hat der Bauer einen Preis gewonnen? Weil er herausragend auf seinem Feld war!`, `Mein Nachbar sagt, er glaubt an nichts. Ich sag: Dann glaubt er ja doch an etwas!`]);
  if (has(/hunger|essen|isst/)) return t && t.food < t.stat.pop * 0.5 ? `Ich habe so einen Hunger… Die Vorräte sind fast leer.` : pickR([`Heute gibt es ${era === 0 ? 'gebratenes Mammut' : era <= 2 ? 'Brot und Suppe' : era <= 4 ? 'Pizza' : 'Nährpaste mit Sternengeschmack'}!`, `Ich bin satt, danke.`]);
  if (has(/danke/)) return tier >= 2 ? `Ich habe dir zu danken, ${god}.` : `Äh… gern geschehen?`;
  if (has(/tschüss|tschau|ciao|bye|auf wiedersehen|leb wohl|bis bald/)) return tier >= 2 ? `Leb wohl, ${god}. Ich weiß, du wachst über uns.` : `Tschüss, Stimme.`;
  if (has(/\?$/)) return pickR([`Das weiß ich nicht, ${tier >= 2 ? god : 'Stimme'}. Du weißt doch alles?`, `Hm… darüber muss ich nachdenken.`, `Warum fragst du mich das?`]);
  return [pickR([`Wer spricht da?! Ich höre Stimmen…`, `Ich verstehe nicht, was du meinst.`]), pickR([`Seltsam… diese Stimme kommt mir bekannt vor.`, `Was willst du mir sagen?`]), pickR([`Ich höre dir zu, ${god}.`, `Sprich weiter, ich höre dich.`]), pickR([`Deine Worte sind heilig, ${god}.`, `Ja, ${god}. Befiehl mir.`])][tier];
}
function warOrder(p, t, other, w) {
  if (w > 0.85) { W.wars.add(wkey(t.id, other.id)); log('⚔️', `Auf Befehl von ${godName()} erklärt ${fullName(p)} ${other.name} den Krieg!`, { x: other.x * T, y: other.y * T }); if (!W.battles.some(bt => wkey(bt.a, bt.b) === wkey(t.id, other.id))) startBattle(t, other); return `Zu den Waffen! ${t.name} marschiert gegen ${other.name} – für ${godName()}!`; }
  p.persuade = Math.min(5, (p.persuade || 0) + 1); return `Krieg gegen ${other.name}? Das kostet viele Leben… Bist du dir sicher?`;
}
function coup(p, t) {
  const L = getP(t.leader);
  if (!L || !L.alive) { t.leader = p.id; log('👑', `${fullName(p)} übernimmt die Führung von ${t.name}.`, { pid: p.id }); return `Ich führe ${t.name} jetzt an!`; }
  const r = duel(p, L, 'Putsch');
  if (r.win === p) { t.leader = p.id; log('👑', `Putsch in ${t.name}! ${fullName(p)} stürzt ${fullName(L)}${r.died ? ' und tötet ' + (L.sex === 'm' ? 'ihn' : 'sie') : ''}.`, { pid: p.id }); return `Es ist vollbracht. ${t.name} gehört jetzt ${godName()} – und mir.`; }
  log('⛓️', `${fullName(p)} versucht, ${fullName(L)} zu stürzen, und scheitert.`, { pid: p.id });
  return p.alive ? `Es ist schiefgegangen… Sie jagen mich!` : '…';
}

function openChat(p) {
  if (!p || !p.alive) return;
  const prevSpeed = UI.speed; setSpeed(0);
  if (!p.chat) p.chat = [];
  const box = $('#dlgBox');
  const others = W.living.filter(q => q.alive && q !== p && isAdult(q) && q.town === p.town);
  const ex = others.length ? W.rng.pick(others).first : 'Lea';
  const chips = ['Hallo!', 'Glaubst du an mich?', `Ich bin dein Gott, ${godName()}.`, 'Wie geht es dir?', 'Ich zeige dir ein Wunder!', 'Vertrau mir. Ich befehle es dir.', `Greif ${ex} an!`, `Gründe eine Familie mit ${ex}`, 'Werde Anführer!', 'Sei mein Prophet!', 'Ich segne dich'];
  box.innerHTML = `<div style="display:flex;gap:10px;align-items:center"><canvas id="chatSpr" width="48" height="64" style="image-rendering:pixelated;background:#2f5a28;border:2px solid var(--line)"></canvas>
     <div style="flex:1"><h3 style="margin:0">💬 ${esc(p.first)} ${esc(p.last)}</h3><div class="hint">${Math.floor(age(p))} J. · ${esc(jobOf(p))} · <span id="chatFaith"></span></div><div class="faithBar"><div id="chatFaithBar"></div></div><div class="hint" id="chatWill"></div></div>
     <button id="chatClose">✕</button></div>
    <div id="chatLog"></div>
    <div class="chips">${chips.map(c => `<button data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    <div style="display:flex;gap:6px"><input id="chatIn" placeholder="Sprich als Gott zu ${esc(p.first)}… (Namen nennen für Befehle)" autocomplete="off"><button id="chatSend" class="on">Senden</button></div>`;
  $('#dlg').classList.add('show');
  const sc = $('#chatSpr').getContext('2d'); sc.imageSmoothingEnabled = false;
  const drawSpr = () => { sc.fillStyle = '#2f5a28'; sc.fillRect(0, 0, 48, 64); const spr = personSprite(p.app, 0, !isAdult(p) ? 0 : isElder(p) ? 2 : 1); sc.drawImage(spr, 24 - spr.width * 1.25, 62 - spr.height * 2.5, spr.width * 2.5, spr.height * 2.5); };
  const draw = () => {
    const L = $('#chatLog');
    L.innerHTML = `<div class="msg sys">Du sprichst als ${esc(godName())} zu ${esc(p.first)}. Gläubige gehorchen eher – überzeuge mit Wundern und Nachdruck.</div>` + p.chat.map(c => `<div class="msg ${c.g ? 'god' : 'npc'}">${c.g ? '' : '<b>' + esc(p.first) + ':</b> '}${esc(c.t)}</div>`).join('');
    L.scrollTop = L.scrollHeight;
    $('#chatFaith').textContent = p.prophet ? '📯 Prophet(in)' : faithWord(p); $('#chatFaithBar').style.width = Math.round(p.faith * 100) + '%';
    $('#chatWill').textContent = (p.persuade || 0) > 0 ? 'Überzeugt: ' + '●'.repeat(Math.min(5, p.persuade)) + '○'.repeat(5 - Math.min(5, p.persuade)) : '';
    drawSpr();
  };
  const send = txt => {
    txt = (txt || '').trim(); if (!txt) return;
    if (!p.alive) { p.chat.push({ g: 0, t: '… (keine Antwort mehr)' }); draw(); return; }
    p.chat.push({ g: 1, t: txt });
    const r = chatReply(p, txt); p.chat.push({ g: 0, t: r }); say(p, r.length > 22 ? r.slice(0, 21) + '…' : r, 4);
    if (p.chat.length > 60) p.chat.splice(0, p.chat.length - 60);
    p.fav = true; fx('icon', 'speech', p.x, p.y - 26, { life: 60 });
    $('#chatIn').value = ''; draw();
  };
  box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => send(b.dataset.c));
  $('#chatSend').onclick = () => send($('#chatIn').value);
  $('#chatIn').onkeydown = e => { if (e.key === 'Enter') send($('#chatIn').value); };
  const close = () => { $('#dlg').classList.remove('show'); setSpeed(prevSpeed); UI.selDirty = true; renderTab(true); };
  $('#chatClose').onclick = close;
  draw();
  if (!('ontouchstart' in window)) setTimeout(() => $('#chatIn').focus(), 50);
}

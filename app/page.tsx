"use client";

import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import { useTabNumber } from "./tab-speicher";

const turnSteps = [
  {
    short: "Enttappen",
    title: "1. Enttappsegment",
    text: "Drehe deine getappten Karten wieder gerade. In diesem Segment wird normalerweise nichts gespielt.",
    cue: "Alles bereit machen",
  },
  {
    short: "Versorgung",
    title: "2. Versorgungssegment",
    text: "Jetzt passieren Effekte mit „zu Beginn deines Versorgungssegments“. Danach können alle reagieren.",
    cue: "Auslöser prüfen",
  },
  {
    short: "Ziehen",
    title: "3. Ziehsegment",
    text: "Ziehe eine Karte. Wer beginnt, überspringt im allerersten Zug einer Partie zu zweit diesen Kartenziehvorgang.",
    cue: "Eine Karte ziehen",
  },
  {
    short: "Haupt 1",
    title: "4. Erste Hauptphase",
    text: "Spiele ein Land (höchstens eines pro Zug) und wirke Kreaturen, Hexereien oder andere Karten.",
    cue: "Aufbauen & planen",
  },
  {
    short: "Kampfstart",
    title: "5. Beginn des Kampfes",
    text: "Letzte Gelegenheit für Effekte, bevor Angreifer bestimmt werden.",
    cue: "Kampf ankündigen",
  },
  {
    short: "Angreifen",
    title: "6. Angreifer deklarieren",
    text: "Wähle gleichzeitig deine Angreifer und wen sie angreifen. Ohne Wachsamkeit werden sie dabei getappt.",
    cue: "Angreifer wählen",
  },
  {
    short: "Blocken",
    title: "7. Blocker deklarieren",
    text: "Die verteidigende Person ordnet ungetappte Kreaturen als Blocker zu. Danach können wieder Effekte gespielt werden.",
    cue: "Blocker wählen",
  },
  {
    short: "Schaden",
    title: "8. Kampfschaden",
    text: "Angreifer und Blocker fügen ihren Schaden gleichzeitig zu. Erstschlag kann ein zusätzliches Schadenssegment erzeugen. Danach endet der Kampf.",
    cue: "Schaden verrechnen",
  },
  {
    short: "Haupt 2",
    title: "9. Zweite Hauptphase",
    text: "Falls du in diesem Zug noch kein Land gespielt hast, kannst du es jetzt tun. Du darfst auch weitere Karten wirken.",
    cue: "Nach dem Kampf",
  },
  {
    short: "Zugende",
    title: "10. Endsegment & Aufräumen",
    text: "Effekte „zu Beginn des Endsegments“ passieren. Danach bis auf sieben Handkarten abwerfen; Schaden auf Kreaturen verschwindet.",
    cue: "Zug übergeben",
  },
];

const keywordRules = [
  { icon: "↟", term: "Fliegend", en: "Flying", tag: "Ausweichen", text: "Kann nur von Kreaturen mit Fliegend oder Reichweite geblockt werden." },
  { icon: "⌁", term: "Reichweite", en: "Reach", tag: "Blocken", text: "Darf Kreaturen mit Fliegend blocken, fliegt aber nicht selbst." },
  { icon: "→", term: "Trampelschaden", en: "Trample", tag: "Kampf", text: "Tödlichen Schaden den Blockern zuweisen; überschüssiger Schaden geht zum angegriffenen Ziel." },
  { icon: "Ⅰ", term: "Erstschlag", en: "First strike", tag: "Kampf", text: "Fügt Kampfschaden vor Kreaturen ohne Erst- oder Doppelschlag zu." },
  { icon: "Ⅱ", term: "Doppelschlag", en: "Double strike", tag: "Kampf", text: "Fügt im Erstschlagsegment und im normalen Schadenssegment Kampfschaden zu." },
  { icon: "✦", term: "Todesberührung", en: "Deathtouch", tag: "Schaden", text: "Schon 1 Schaden dieser Quelle gilt für eine Kreatur als tödlich." },
  { icon: "♥", term: "Lebensverknüpfung", en: "Lifelink", tag: "Leben", text: "Wenn diese Quelle Schaden zufügt, erhält ihre kontrollierende Person ebenso viele Lebenspunkte." },
  { icon: "◉", term: "Wachsamkeit", en: "Vigilance", tag: "Angriff", text: "Die Kreatur wird beim Angreifen nicht getappt." },
  { icon: "»", term: "Eile", en: "Haste", tag: "Tempo", text: "Ignoriert Einsatzverzögerung: Sie darf sofort angreifen und Fähigkeiten mit dem Tappen-Symbol aktivieren." },
  { icon: "⊘", term: "Verteidiger", en: "Defender", tag: "Grenze", text: "Diese Kreatur kann nicht angreifen. Blocken darf sie ganz normal." },
  { icon: "◇", term: "Unzerstörbar", en: "Indestructible", tag: "Schutz", text: "Wird nicht durch tödlichen Schaden oder Effekte mit „zerstöre“ zerstört. Opfern und Exil wirken trotzdem." },
  { icon: "⬡", term: "Fluchsicher", en: "Hexproof", tag: "Schutz", text: "Kann nicht Ziel von Zaubersprüchen oder Fähigkeiten sein, die Gegner kontrollieren." },
  { icon: "◈", term: "Abwehr", en: "Ward", tag: "Schutz", text: "Wählt ein Gegner sie als Ziel, muss er die angegebenen Abwehrkosten bezahlen – sonst wird sein Zauberspruch oder seine Fähigkeit neutralisiert." },
  { icon: "☍", term: "Bedrohlich", en: "Menace", tag: "Blocken", text: "Kann nicht von nur einer Kreatur geblockt werden; mindestens zwei Blocker sind nötig." },
  { icon: "✧", term: "Aufblitzen", en: "Flash", tag: "Timing", text: "Die Karte darf gewirkt werden, als wäre sie ein Spontanzauber – also fast jederzeit bei eigener Priorität." },
  { icon: "+1", term: "Bravour", en: "Prowess", tag: "Bonus", text: "Immer wenn du einen Nichtkreatur-Zauberspruch wirkst, erhält sie bis zum Zugende +1/+1." },
];

const basicRules = [
  {
    n: "01",
    title: "Ziel",
    text: "Bringe die gegnerischen Lebenspunkte von 20 auf 0. Auch wer aus einer leeren Bibliothek ziehen muss oder mindestens 10 Giftmarken hat, verliert.",
  },
  {
    n: "02",
    title: "Start",
    text: "Bestimmt zuerst, wer beginnt. Dann mischen alle und ziehen sieben Karten. Bei einem Mulligan mischst du die Hand zurück, ziehst erneut sieben und legst danach je Mulligan eine Karte unter die Bibliothek.",
  },
  {
    n: "03",
    title: "Mana & Länder",
    text: "Tippe Länder, um Mana zu erzeugen und Kosten zu bezahlen. Das Mana verschwindet am Ende jedes Segments und jeder Phase.",
  },
  {
    n: "04",
    title: "Karten wirken",
    text: "Lege die Karte auf den Stapel, wähle nötige Ziele und bezahle die Manakosten. Spontanzauber gehen fast jederzeit, andere Karten normalerweise nur in deiner Hauptphase bei leerem Stapel.",
  },
  {
    n: "05",
    title: "Antworten",
    text: "Wer Priorität hat, darf handeln. Antworten liegen oben auf dem Stapel und werden von oben nach unten verrechnet.",
  },
  {
    n: "06",
    title: "Kreaturen",
    text: "Stärke ist der zugefügte Schaden, Widerstandskraft die Belastungsgrenze. Tödlicher Schaden zerstört die Kreatur.",
  },
];

function LifeCounter({
  id,
  name,
  accent,
}: {
  id: string;
  name: string;
  accent: "sun" | "mint";
}) {
  const [life, setLife] = useTabNumber(id, 20);
  // Werte unter 0 bleiben stehen, damit ein Vertippen mit der Gegentaste aufgeht.
  const change = (amount: number) => setLife((value) => value + amount);

  return (
    <div className={`life-card ${accent}`}>
      <div className="life-head">
        <span>{name}</span>
        <button className="reset-mini" onClick={() => setLife(() => 20)} aria-label={`Zurücksetzen auf 20 für ${name}`}>
          <span aria-hidden="true">↻</span> Zurücksetzen
        </button>
      </div>
      <output className="life-value" aria-live="polite">{life < 0 ? `−${-life}` : life}</output>
      <p className="life-note">{life <= 0 ? "0 oder weniger Leben: verloren" : ""}</p>
      <div className="life-controls" role="group" aria-label={`Lebenspunkte für ${name}`}>
        <button onClick={() => change(-5)} aria-label="Fünf Lebenspunkte abziehen">−5</button>
        <button onClick={() => change(-1)} aria-label="Einen Lebenspunkt abziehen">−1</button>
        <button onClick={() => change(1)} aria-label="Einen Lebenspunkt hinzufügen">+1</button>
        <button onClick={() => change(5)} aria-label="Fünf Lebenspunkte hinzufügen">+5</button>
      </div>
    </div>
  );
}

export default function Home() {
  const [storedTurn, setTurnIndex] = useTabNumber("schritt", 0);
  const turnIndex = turnSteps[storedTurn] ? storedTurn : 0;
  const railRef = useRef<HTMLDivElement>(null);
  const [ruleSearch, setRuleSearch] = useState("");

  const filteredKeywords = useMemo(() => {
    const query = ruleSearch.trim().toLocaleLowerCase("de");
    if (!query) return keywordRules;
    return keywordRules.filter((rule) =>
      `${rule.term} ${rule.en} ${rule.tag} ${rule.text}`.toLocaleLowerCase("de").includes(query),
    );
  }, [ruleSearch]);

  const nextStep = () => setTurnIndex((value) => (value + 1) % turnSteps.length);
  const previousStep = () =>
    setTurnIndex((value) => (value - 1 + turnSteps.length) % turnSteps.length);

  // Auf dem Handy passt die Schrittleiste nicht ganz ins Bild: Der aktive
  // Schritt wird waagerecht mitgeführt, ohne die Seite zu verschieben.
  useEffect(() => {
    const rail = railRef.current;
    const tab = rail?.children[turnIndex] as HTMLElement | undefined;
    if (!rail || !tab) return;
    rail.scrollLeft = tab.offsetLeft - (rail.clientWidth - tab.offsetWidth) / 2;
  }, [turnIndex]);

  const onRailKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = turnSteps.length - 1;
    const target = {
      ArrowRight: turnIndex === last ? 0 : turnIndex + 1,
      ArrowLeft: turnIndex === 0 ? last : turnIndex - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    setTurnIndex(() => target);
    (railRef.current?.children[target] as HTMLElement | undefined)?.focus();
  };

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#start" aria-label="Zauberstart – nach oben">
          <span className="brand-mark">Z</span>
          <span>ZAUBERSTART</span>
        </a>
        <nav aria-label="Seitennavigation">
          <a href="#zaehler">Leben</a>
          <a href="#zug">Zug</a>
          <a href="#grundlagen">Grundlagen</a>
          <a href="#begriffe">Kartenregeln</a>
        </nav>
        <button className="quick-link print-trigger" onClick={() => window.print()}>
          Drucken
        </button>
      </header>

      <section className="hero" id="start">
        <div className="hero-copy">
          <div className="eyebrow"><span />Dein Begleiter für die erste Partie</div>
          <h1>Magic lernen.<br /><em>Zug für Zug.</em></h1>
          <p className="hero-lead">
            Die wichtigsten Regeln ohne Regelbuch-Dschungel. Offen auf den Tisch legen,
            gemeinsam spielen und bei Fragen kurz nachsehen.
          </p>
          <div className="hero-actions">
            <a className="primary-button" href="#zug">Zug starten <span>→</span></a>
            <button className="text-link print-trigger-inline" onClick={() => window.print()}>
              Lernhilfe drucken
            </button>
          </div>
        </div>
        <div className="hero-card" aria-label="Merksatz">
          <div className="arcane-ring" aria-hidden="true">
            <span>✦</span>
          </div>
          <div className="card-inner">
            <div className="mana-row" aria-hidden="true">
              <i className="mana-white" />
              <i className="mana-blue" />
              <i className="mana-black" />
              <i className="mana-red" />
              <i className="mana-green" />
            </div>
            <span className="card-kicker">GRUNDGESETZ DER MAGIE</span>
            <strong>Lesen schlägt Erinnern.</strong>
            <p>Der Text auf einer Karte darf die normalen Regeln verändern. Was auf der Karte steht, gilt.</p>
            <div className="card-rule" />
            <small>Sagt ein Text „darf“ und ein anderer „kann nicht“, gilt „kann nicht“.</small>
          </div>
        </div>
      </section>

      <section className="counter-section" id="zaehler">
        <div className="section-heading compact">
          <div>
            <span className="section-number">00</span>
            <h2>Spieltisch</h2>
          </div>
          <p>Standardstart: 20 Leben. Commander startet meist mit 40.</p>
        </div>
        <div className="counter-grid">
          <LifeCounter id="leben-1" name="Spieler:in 1" accent="sun" />
          <div className="versus">VS</div>
          <LifeCounter id="leben-2" name="Spieler:in 2" accent="mint" />
        </div>
      </section>

      <section className="turn-section" id="zug">
        <div className="section-heading">
          <div>
            <span className="section-number">01</span>
            <h2>Ein Zug in<br />zehn Schritten</h2>
          </div>
          <p>Tippe auf einen Schritt oder führe die Runde mit den Pfeilen. Nach Schritt zehn beginnt die nächste Person wieder beim Enttappen.</p>
        </div>

        <div className="turn-board">
          <div className="phase-rail" role="tablist" aria-label="Zugschritte" ref={railRef} onKeyDown={onRailKey}>
            {turnSteps.map((step, index) => (
              <button
                key={step.short}
                className={turnIndex === index ? "active" : ""}
                onClick={() => setTurnIndex(() => index)}
                role="tab"
                id={`schritt-${index + 1}`}
                aria-controls="schritt-text"
                tabIndex={turnIndex === index ? 0 : -1}
                aria-selected={turnIndex === index}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                {step.short}
              </button>
            ))}
          </div>

          <div className="phase-detail">
            <div className="phase-meta">AKTUELLER SCHRITT · {String(turnIndex + 1).padStart(2, "0")}/{turnSteps.length}</div>
            <div className="phase-detail-grid" role="tabpanel" id="schritt-text" aria-labelledby={`schritt-${turnIndex + 1}`} aria-live="polite">
              <div>
                <h3>{turnSteps[turnIndex].title}</h3>
                <p>{turnSteps[turnIndex].text}</p>
              </div>
              <div className="phase-cue">
                <span>JETZT</span>
                <strong>{turnSteps[turnIndex].cue}</strong>
              </div>
            </div>
            <div className="phase-navigation">
              <button onClick={previousStep}>← Zurück</button>
              <div className="progress-dots" aria-hidden="true">
                {turnSteps.map((step, index) => <i key={step.short} className={index === turnIndex ? "active" : ""} />)}
              </div>
              <button className="next" onClick={nextStep}>Weiter →</button>
            </div>
          </div>
        </div>
      </section>

      <section className="basics-section" id="grundlagen">
        <div className="section-heading">
          <div>
            <span className="section-number">02</span>
            <h2>Das Spiel<br />in sechs Regeln</h2>
          </div>
          <p>Damit könnt ihr eine erste offene Lernpartie beginnen. Bei Sonderfällen hilft immer der genaue Kartentext.</p>
        </div>
        <div className="basics-grid">
          {basicRules.map((rule) => (
            <article className="basic-card" key={rule.n}>
              <span>{rule.n}</span>
              <h3>{rule.title}</h3>
              <p>{rule.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="keywords-section" id="begriffe">
        <div className="section-heading">
          <div>
            <span className="section-number">03</span>
            <h2>Kartenwörter<br />schnell erklärt</h2>
          </div>
          <div className="search-wrap">
            <label htmlFor="rule-search">Begriff suchen</label>
            <input
              id="rule-search"
              type="search"
              value={ruleSearch}
              onChange={(event) => setRuleSearch(event.target.value)}
              placeholder="z. B. Fliegend oder Flying"
            />
          </div>
        </div>
        <div className="keyword-grid">
          {filteredKeywords.map((rule) => (
            <article className="keyword-card" key={rule.term}>
              <div className="keyword-icon">{rule.icon}</div>
              <div>
                <span>{rule.tag} · engl. <i lang="en">{rule.en}</i></span>
                <h3>{rule.term}</h3>
                <p>{rule.text}</p>
              </div>
            </article>
          ))}
        </div>
        {filteredKeywords.length === 0 && (
          <div className="empty-state" role="status">Kein Treffer. Probiere „Kampf“, „Schutz“ oder „Fliegend“.</div>
        )}
      </section>

      <section className="missing-section">
        <div className="missing-title">
          <span>GUT ZU WISSEN</span>
          <h2>Was sonst noch oft fehlt</h2>
        </div>
        <div className="missing-grid">
          <article>
            <span>60+</span>
            <h3>Deckbau</h3>
            <p>Ein normales Constructed-Deck hat mindestens 60 Karten. Außer Standardländern höchstens vier Karten mit gleichem Namen.</p>
          </article>
          <article>
            <span>⌛</span>
            <h3>Einsatzverzögerung</h3>
            <p>Eine Kreatur kann erst ab deinem nächsten Zug angreifen oder Fähigkeiten mit dem Tappen-Symbol nutzen. Blocken darf sie sofort.</p>
          </article>
          <article>
            <span>↧</span>
            <h3>Blockiert bleibt blockiert</h3>
            <p>Verschwindet ein Blocker, bleibt der Angreifer blockiert. Ohne Trampelschaden trifft er die angegriffene Person dann nicht.</p>
          </article>
          <article>
            <span>?</span>
            <h3>Offen spielen</h3>
            <p>Für Lernpartien: Hände offen zeigen, Entscheidungen erklären und Fehler zurücknehmen. Das macht Regeln schneller verständlich.</p>
          </article>
        </div>
      </section>

      <section className="print-only" aria-label="Druckbare Magic-Lernhilfe">
        <header className="print-header">
          <div>
            <span className="print-kicker">ZAUBERSTART · SPIELTISCH-HILFE</span>
            <h1>Magic lernen.<br />Zug für Zug.</h1>
          </div>
          <div className="print-rule">
            <strong>Goldene Regel</strong>
            <p>Widerspricht ein Kartentext den normalen Regeln, gilt der Kartentext. „Kann nicht“ schlägt „darf“.</p>
          </div>
        </header>

        <div className="print-page">
          <div className="print-section-title">
            <span>01</span>
            <h2>Der Zug</h2>
          </div>
          <div className="print-turn-grid">
            {turnSteps.map((step, index) => (
              <article key={step.short}>
                <b>{String(index + 1).padStart(2, "0")}</b>
                <div>
                  <h3>{step.short}</h3>
                  <p>{step.text}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="print-section-title">
            <span>02</span>
            <h2>Sechs Grundregeln</h2>
          </div>
          <div className="print-basics-grid">
            {basicRules.map((rule) => (
              <article key={rule.n}>
                <b>{rule.n}</b>
                <h3>{rule.title}</h3>
                <p>{rule.text}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="print-page print-break">
          <div className="print-section-title">
            <span>03</span>
            <h2>Kartenwörter</h2>
          </div>
          <div className="print-keyword-grid">
            {keywordRules.map((rule) => (
              <article key={rule.term}>
                <span className="print-icon">{rule.icon}</span>
                <div>
                  <h3>{rule.term} <small lang="en">{rule.en}</small></h3>
                  <p>{rule.text}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="print-reminders">
            <h2>Vier Merksätze</h2>
            <div>
              <p><strong>Deckbau:</strong> mindestens 60 Karten, höchstens vier mit gleichem Namen – außer Standardländern.</p>
              <p><strong>Einsatzverzögerung:</strong> Neu gespielte Kreaturen dürfen sofort blocken, aber meist noch nicht angreifen oder Fähigkeiten mit dem Tappen-Symbol nutzen.</p>
              <p><strong>Blockiert bleibt blockiert:</strong> Verschwindet der Blocker, trifft der Angreifer ohne Trampelschaden trotzdem nicht durch.</p>
              <p><strong>Lernpartie:</strong> Hände offen zeigen, Entscheidungen erklären und Fehler gemeinsam zurücknehmen.</p>
            </div>
          </div>

          <div className="print-life">
            <h2>Lebenspunkte notieren</h2>
            <div className="print-life-grid">
              <div><strong>Spieler:in 1</strong><span>20</span><i /><i /><i /></div>
              <div><strong>Spieler:in 2</strong><span>20</span><i /><i /><i /></div>
            </div>
          </div>
        </div>
      </section>

      <footer>
        <div className="brand footer-brand">
          <span className="brand-mark">Z</span>
          <span>ZAUBERSTART</span>
        </div>
        <p>Inoffizielle, kostenlose Lernhilfe für Magic: The Gathering, nicht von Wizards of the Coast erstellt oder geprüft. Bei Turnieren und Detailfragen gelten die aktuellen <a href="https://magic.wizards.com/en/rules" rel="noopener noreferrer">offiziellen Regeln (englisch)</a>.</p>
        <a href="#start">Nach oben ↑</a>
      </footer>
    </main>
  );
}

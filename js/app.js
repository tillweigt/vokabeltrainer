// Oberfläche: verbindet die Seite (DOM) mit der Logik aus logic.js.
import {
  MASTERY_TARGET,
  PORTION_SIZE,
  addStars,
  answerEntry,
  answerTest,
  appendHistory,
  appendToProtocol,
  backfillProtocol,
  backupFileName,
  balance,
  buildBackup,
  buildCards,
  cardRef,
  countByHits,
  countMastered,
  drawPortion,
  formatShortDate,
  isBackupDue,
  isCorrect,
  isProtocolNearlyFull,
  lastBackupText,
  lastRedemptions,
  lastTestText,
  localIsoDate,
  overviewRows,
  packTest,
  parseBackup,
  parseRedemption,
  protocolText,
  pruneAfterBackup,
  recordAnswer,
  redeem,
  redemptionEntry,
  registerTap,
  restartQuestion,
  restoreQueue,
  roundBonus,
  roundEntry,
  speechText,
  starsFor,
  startRetry,
  startRound,
  startTest,
  testButtonText,
  testTotal,
  unpackTest,
  weight,
} from "./logic.js";
import {
  clearPortion,
  clearTest,
  exportEntries,
  isBackfillDone,
  ledgerFromEntries,
  loadHistory,
  loadLastBackup,
  loadPortion,
  loadProgress,
  loadProtocol,
  loadProtocolSaved,
  loadRounds,
  loadStars,
  loadTest,
  loadTestResult,
  markBackfillDone,
  replaceAllEntries,
  saveHistory,
  saveLastBackup,
  savePortion,
  saveProgress,
  saveProtocol,
  saveProtocolSaved,
  saveRounds,
  saveStars,
  saveTest,
  saveTestResult,
} from "./storage.js";

const MIX_SUBJECT = "Englisch"; // die Super-Liste mischt alle Listen dieses Fachs
const SPEECH_LANG = "en-GB"; // britisches Englisch, passend zum Schulbuch
const SPEECH_RESTART_MS = 150; // Pause zwischen Abbrechen und neuer Ausgabe, siehe speak()
const KEYBOARD_MIN_HEIGHT = 150; // so stark ändert sich die sichtbare Höhe, wenn die Tastatur aufgeht
const KEYBOARD_SETTLE_MS = 300; // bis dahin hat iOS die Seite nach dem Öffnen der Tastatur verschoben

const $ = (selector) => document.querySelector(selector);

const screens = {
  start: $("#start"),
  view: $("#view"),
  quiz: $("#quiz"),
  done: $("#done"),
  mixDone: $("#mix-done"),
  testDone: $("#test-done"),
};
const form = $("#answer-form");
const input = $("#answer");
const submitButton = $("#submit");
const feedback = $("#feedback");
const redeemInput = $("#redeem-amount");

let lists = []; // alle Vokabellisten aus lists/

// Die laufende Abfrage. Drei Arten:
// - mode "list": eine einzelne Liste, siehe startList()
// - mode "mix":  eine Portion der Super-Liste, siehe startMix()
// - mode "test": alle Vokabeln einer Liste einmal, siehe openTest()
let session = null;

let pendingRedemption = null; // Anzahl Sterne, die auf „Ja“ zum Einlösen wartet
let pendingBackup = null; // eingelesene Sicherung, die auf „Ja, einspielen“ wartet
let titleTaps = []; // Zeitpunkte der letzten Tipps auf die Überschrift (Geheimzugang)
let speechTimer = null; // wartende Ausgabe nach einem Abbruch, siehe speak()
let startScroll = 0; // wo die Startseite stand, als „Ansehen“ geöffnet wurde

// ---------- Hilfsfunktionen ----------

function showScreen(name) {
  for (const [key, screen] of Object.entries(screens)) {
    screen.hidden = key !== name;
  }
}

function element(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

/** z. B. 2 Treffer → "●●○" */
function dotsFor(hits) {
  return "●".repeat(hits) + "○".repeat(MASTERY_TARGET - hits);
}

function roundsText(rounds) {
  return `🏆 ${rounds}× komplett geschafft`;
}

/** 1 → "1 Liste", 2 → "2 Listen" */
function plural(count, singular, pluralForm) {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

async function loadJson(path) {
  // no-cache: nach einem Update sofort die neuen Listen holen
  const response = await fetch(path, { cache: "no-cache" });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.json();
}

function mixLists() {
  return lists.filter((list) => list.fach === MIX_SUBJECT);
}

/** Karten einer Liste. Erlaubt sind auch Lösungen aus anderen Listen desselben Fachs. */
function cardsFor(list) {
  return buildCards(list, lists);
}

function mixCards() {
  // Bewusst mit Pfeilfunktion: flatMap übergibt (Liste, Index, Array), der Index darf
  // nicht als zweites Argument bei buildCards landen.
  return mixLists().flatMap((list) => cardsFor(list));
}

/** Jede Antwort landet im Verlauf der Vokabel, egal ob aus Liste, Super-Liste oder Test. */
function rememberAnswer(card, correct) {
  saveHistory(card.listId, appendHistory(loadHistory(card.listId), card.key, correct));
}

/** Sterne, die die nächste richtige Antwort auf diese Karte bringt */
function starsForCard(card) {
  return starsFor(loadHistory(card.listId)[card.key]);
}

function earnStars(stars) {
  if (stars > 0) saveStars(addStars(loadStars(), stars));
}

/** Schreibt einen Eintrag ins Antwortprotokoll (für die Auswertung). */
function logEntry(entry) {
  const { entries, saved } = appendToProtocol(loadProtocol(), loadProtocolSaved(), entry);
  saveProtocol(entries);
  saveProtocolSaved(saved);
}

/** Einmalig: den alten Verlauf (R/F ohne Zeitpunkt) ins Protokoll nachtragen. */
function backfillOnce() {
  if (isBackfillDone()) return;
  const entries = backfillProtocol(lists, loadHistory);
  if (entries.length > 0) saveProtocol([...entries, ...loadProtocol()]);
  markBackfillDone();
}

/**
 * Liest einen englischen Text mit der eingebauten Sprachausgabe des Geräts vor.
 *
 * Läuft nichts, startet die Ausgabe sofort: iOS erlaubt sie nur direkt im Tipp-Handler.
 * Läuft noch etwas, wird es abgebrochen und kurz gewartet, denn in Safari wirkt cancel()
 * verzögert und verschluckt sonst die neue Ausgabe (WebKit-Fehler 191745).
 */
function speak(text) {
  const utterance = new SpeechSynthesisUtterance(speechText(text));
  utterance.lang = SPEECH_LANG;
  clearTimeout(speechTimer); // bei mehrfachem Tippen zählt nur das letzte
  if (speechSynthesis.paused) speechSynthesis.resume(); // z. B. nach einem Wechsel der App
  if (!speechSynthesis.speaking && !speechSynthesis.pending && speechTimer === null) {
    speechSynthesis.speak(utterance);
    return;
  }
  speechSynthesis.cancel();
  speechTimer = setTimeout(() => {
    speechTimer = null;
    speechSynthesis.speak(utterance);
  }, SPEECH_RESTART_MS);
}

/** Knopf „🔊 Anhören“, oder null, wenn das Gerät keine Sprachausgabe hat */
function speakButton(text) {
  if (!("speechSynthesis" in window)) return null;
  const button = element("button", "speak-button", "🔊 Anhören");
  button.type = "button";
  button.setAttribute("aria-label", "Aussprache anhören");
  // Antippen soll dem Eingabefeld nicht den Fokus nehmen (Tastatur bleibt offen).
  button.addEventListener("mousedown", (event) => event.preventDefault());
  button.addEventListener("click", () => speak(text));
  return button;
}

/** Gespeicherte, angefangene Portion der Super-Liste, oder null */
function savedPortion() {
  const saved = loadPortion();
  const valid =
    saved &&
    Array.isArray(saved.refs) &&
    [saved.answered, saved.correct, saved.stars].every(Number.isInteger);
  if (!valid) return null;
  const queue = restoreQueue(saved.refs, mixCards());
  return queue.length > 0 ? { ...saved, queue } : null;
}

// ---------- Startseite ----------

function renderStart() {
  renderStars();
  const container = $("#lists");
  container.replaceChildren();
  if (mixLists().length > 0) container.append(renderMixButton());
  const subjects = [...new Set(lists.map((list) => list.fach))];
  for (const subject of subjects) {
    container.append(element("h2", "", subject));
    for (const list of lists.filter((l) => l.fach === subject)) {
      const actions = element("div", "unit-actions");
      actions.append(renderViewButton(list), renderTestButton(list));
      const started = savedTest(list, cardsFor(list));
      if (started) actions.append(renderTestRestart(list, started));
      container.append(renderListButton(list), actions);
    }
  }
}

/** Kontostand, Einlöse-Feld (zurückgesetzt) und die letzten 3 Einlösungen */
function renderStars() {
  const ledger = loadStars();
  $("#stars-balance").textContent = `⭐ ${plural(balance(ledger), "Stern", "Sterne")}`;
  pendingRedemption = null;
  $("#redeem-confirm").hidden = true;
  $("#redeem-error").hidden = true;
  const items = lastRedemptions(ledger).map((r) =>
    element("li", "", `${r.amount} ⭐ eingelöst am ${formatShortDate(r.date)}`),
  );
  $("#redemptions").replaceChildren(...items);
}

function renderMixButton() {
  const sources = mixLists();
  const count = sources.reduce((sum, list) => sum + list.items.length, 0);
  const saved = savedPortion();
  const subtitle = saved
    ? `weiter bei Karte ${saved.answered + 1} von ${saved.answered + saved.queue.length}`
    : `${plural(count, "Vokabel", "Vokabeln")} aus ${plural(sources.length, "Liste", "Listen")}` +
      ` · immer ${PORTION_SIZE} Karten`;
  const button = element("button", "list-button mix-button");
  button.type = "button";
  button.append(
    element("span", "list-title", `🔀 Alle ${MIX_SUBJECT}-Vokabeln`),
    element("span", "list-progress", subtitle),
  );
  button.addEventListener("click", startMix);
  return button;
}

function renderListButton(list) {
  const cards = cardsFor(list);
  const progress = loadProgress(list);
  const mastered = countMastered(cards, progress);
  const button = element("button", "list-button");
  button.type = "button";
  button.append(
    element("span", "list-title", list.titel),
    element("span", "list-rounds", roundsText(loadRounds(list))),
    element("span", "list-progress", `${mastered} von ${cards.length} geschafft`),
    renderLevels(cards, progress),
  );
  if (mastered === cards.length) button.classList.add("complete");
  button.addEventListener("click", () => startList(list));
  return button;
}

/** Knopf „📖 Ansehen“ unter einer Liste */
function renderViewButton(list) {
  const button = element("button", "view-button", "📖 Ansehen");
  button.type = "button";
  button.dataset.list = list.id;
  button.addEventListener("click", () => openView(list));
  return button;
}

/** Knopf „📝 Alle 58 testen“ unter einer Liste, dazu das letzte Ergebnis */
function renderTestButton(list) {
  const cards = cardsFor(list);
  const button = element("button", "test-button");
  button.type = "button";
  button.dataset.list = list.id;
  button.append(element("span", "test-title", testButtonText(cards.length, savedTest(list, cards))));
  const result = loadTestResult(list.id);
  if (result) button.append(element("span", "test-last", lastTestText(result)));
  button.addEventListener("click", () => openTest(list));
  return button;
}

/**
 * „↺ Test neu starten“ unter einem angefangenen Test (oder „Fehler nochmal“), mit Rückfrage.
 * Das letzte Ergebnis bleibt stehen; die schon gegebenen Antworten zählen weiter für Verlauf und Sterne.
 */
function renderTestRestart(list, started) {
  const box = element("div", "test-restart");
  const button = element("button", "restart-button", "↺ Test neu starten");
  button.type = "button";
  button.dataset.list = list.id;
  const confirm = element("div", "restart-confirm");
  confirm.hidden = true;
  const yes = element("button", "restart-yes", "Ja");
  const no = element("button", "restart-no", "Abbrechen");
  yes.type = "button";
  no.type = "button";
  confirm.append(element("span", "restart-question", restartQuestion(started)), yes, no);

  button.addEventListener("click", () => {
    button.hidden = true;
    confirm.hidden = false;
  });
  no.addEventListener("click", () => {
    confirm.hidden = true;
    button.hidden = false;
  });
  yes.addEventListener("click", () => {
    clearTest(list.id);
    openTest(list); // fokussiert synchron im Tipp, damit iOS die Tastatur öffnet
  });
  box.append(button, confirm);
  return box;
}

/** Zeile „○○○ 9   ●○○ 8   ●●○ 5   ●●● 2“: wie viele Karten auf welchem Stand sind */
function renderLevels(cards, progress) {
  const levels = element("span", "list-levels");
  countByHits(cards, progress).forEach((count, hits) => {
    const level = element("span", "level");
    level.append(element("span", "level-dots", dotsFor(hits)), ` ${count}`);
    levels.append(level);
  });
  return levels;
}

// ---------- Ansehen: alle Vokabeln einer Liste mit Übersetzung ----------

const viewList = $("#view-list");

function openView(list) {
  $("#view-title").textContent = list.titel;
  viewList.replaceChildren(...overviewRows(list).map(renderViewRow));
  setCovered(false);
  startScroll = window.scrollY;
  showScreen("view");
  window.scrollTo(0, 0);
}

/** Zurück zur Startseite, und zwar dorthin, wo sie vorher stand. */
function closeView() {
  showScreen("start");
  window.scrollTo(0, startScroll);
}

/** Antippen liest das Englische vor. Ist es verdeckt, deckt der erste Tipp die Zeile auf. */
function renderViewRow({ key, english, german }) {
  const row = element("button", "view-row");
  row.type = "button";
  const englishCell = element("span", "view-en");
  englishCell.lang = "en";
  englishCell.append(...breakable(english));
  const germanCell = element("span", "view-de");
  germanCell.append(...breakable(german));
  row.append(englishCell, germanCell);
  row.addEventListener("click", () => {
    const covered = viewList.classList.contains("covered") && !row.classList.contains("open");
    if (covered) row.classList.add("open");
    else if ("speechSynthesis" in window) speak(key);
  });
  return row;
}

/** Lange Wörter dürfen nach einem Schrägstrich umbrechen: „hundert/“ + „einhundert“ */
function breakable(text) {
  return text.split("/").flatMap((part, i) => (i === 0 ? [part] : ["/", element("wbr"), part]));
}

/** Verdeckt die englische Spalte (auch schon aufgedeckte Zeilen) oder zeigt sie wieder. */
function setCovered(covered) {
  viewList.classList.toggle("covered", covered);
  for (const row of viewList.children) row.classList.remove("open");
  $("#view-cover").textContent = covered ? "Englisch zeigen" : "Englisch verdecken";
}

// ---------- Abfrage starten ----------

function startList(list) {
  const cards = cardsFor(list);
  const progress = loadProgress(list);
  session = { mode: "list", list, cards, progress, queue: startRound(cards, progress) };
  if (session.queue.length === 0) {
    // Nur möglich, wenn die Liste noch aus der Zeit vor dem Runden-Zähler komplett geschafft ist
    finishRound();
    showDone();
    return;
  }
  beginQuiz();
}

/** Setzt eine angefangene Portion fort oder zieht eine neue. */
function startMix() {
  const saved = savedPortion();
  if (saved) {
    const { queue, answered, correct, stars } = saved;
    session = { mode: "mix", queue, answered, correct, stars, total: answered + queue.length };
  } else {
    const histories = Object.fromEntries(
      mixLists().map((list) => [list.id, loadHistory(list.id)]),
    );
    const portion = drawPortion(mixCards(), (card) => weight(histories[card.listId][card.key]));
    if (portion.length === 0) return;
    session = { mode: "mix", queue: portion, answered: 0, correct: 0, stars: 0, total: portion.length };
    saveMixPortion();
  }
  beginQuiz();
}

function startNewMix() {
  clearPortion();
  startMix();
}

/** Angefangener Test dieser Liste, oder null */
function savedTest(list, cards) {
  return unpackTest(loadTest(list.id), cards);
}

/** Setzt einen angefangenen Test fort oder beginnt einen neuen mit allen Vokabeln der Liste. */
function openTest(list) {
  const cards = cardsFor(list);
  beginTest(list, savedTest(list, cards) ?? startTest(cards));
}

function beginTest(list, test) {
  if (test.queue.length === 0) return;
  session = { mode: "test", list, ...test };
  saveTestState();
  beginQuiz();
}

/**
 * Speichert den Stand des Tests (damit es nach einer Pause weitergeht). Nach der letzten Karte
 * steht sofort das Ergebnis fest, auch wenn die App danach geschlossen wird. „Fehler nochmal“
 * ändert das gespeicherte Ergebnis nicht.
 */
function saveTestState() {
  const { list, correct, retry } = session;
  if (session.queue.length > 0) {
    saveTest(list.id, packTest(session));
    return;
  }
  clearTest(list.id);
  if (retry) return;
  saveTestResult(list.id, { date: localIsoDate(new Date()), correct, total: testTotal(session) });
}

/** Speichert, was von der Portion noch übrig ist (damit es nach einer Pause weitergeht). */
function saveMixPortion() {
  if (session.queue.length === 0) {
    clearPortion();
    return;
  }
  const { answered, correct, stars } = session;
  savePortion({ refs: session.queue.map(cardRef), answered, correct, stars });
}

function beginQuiz() {
  showScreen("quiz");
  window.scrollTo(0, 0); // die Startseite kann weit nach unten gescrollt gewesen sein
  showCard();
  // Synchron im Tipp-Handler fokussieren, nur dann öffnet iOS die Tastatur.
  input.focus();
}

// ---------- Abfrage ----------

function showCard() {
  const card = session.queue[0];
  session.showingFeedback = false;
  session.cardStars = starsForCard(card);
  $("#question").textContent = card.frage;
  $("#card-stars").textContent = `⭐ ${session.cardStars}`;
  input.value = "";
  input.className = "";
  feedback.hidden = true;
  submitButton.textContent = "Prüfen";
  updateStatus(card);
}

function updateStatus(card) {
  $("#quiz-balance").textContent = `⭐ ${balance(loadStars())}`;
  const status = $("#quiz-status");
  const dots = $("#dots");
  if (session.mode !== "list") {
    const total = session.mode === "mix" ? session.total : testTotal(session);
    status.textContent = `Karte ${session.answered + (session.showingFeedback ? 0 : 1)} von ${total}`;
    dots.hidden = true;
    return;
  }
  const mastered = countMastered(session.cards, session.progress);
  status.textContent = `${mastered} von ${session.cards.length} geschafft`;
  const hits = Math.min(session.progress[card.key] ?? 0, MASTERY_TARGET);
  dots.textContent = dotsFor(hits);
  dots.setAttribute("aria-label", `${hits} von ${MASTERY_TARGET} Mal richtig`);
  dots.hidden = false;
}

function checkAnswer() {
  if (input.value.trim() === "") return; // leere Eingabe zählt nicht als Fehler
  const card = session.queue[0];
  const correct = isCorrect(input.value, card.antworten);
  const earned = correct ? session.cardStars : 0;
  earnStars(earned);
  rememberAnswer(card, correct);
  logEntry(answerEntry(card, input.value, correct, session.mode, earned, new Date()));
  if (session.mode === "test") {
    session = answerTest(session, correct, earned);
    saveTestState();
  } else if (session.mode === "list") {
    session.queue = session.queue.slice(1); // jede Karte nur einmal pro Durchgang
    clearPortion(); // in einer normalen Liste geantwortet: angefangene Portion verwerfen
    session.progress = recordAnswer(session.progress, card, correct);
    saveProgress(session.list, session.progress);
  } else {
    session.queue = session.queue.slice(1);
    session.answered += 1;
    if (correct) session.correct += 1;
    session.stars += earned;
    saveMixPortion();
  }
  session.showingFeedback = true;
  showFeedback(card, correct, earned, input.value);
  updateStatus(card);
  submitButton.textContent = "Weiter";
}

function showFeedback(card, correct, earned, typed) {
  feedback.replaceChildren();
  feedback.className = correct ? "correct" : "wrong";
  input.classList.add(correct ? "correct" : "wrong");
  if (correct) {
    feedback.append(element("strong", "", `Richtig! +${earned} ⭐`));
    // Nur eine Lösung muss getippt werden; die übrigen gültigen werden danach gezeigt.
    const others = card.antworten.filter((answer) => !isCorrect(typed, [answer]));
    if (others.length > 0) {
      feedback.append(element("span", "also", `Auch richtig: ${others.join(" / ")}`));
    }
    const justMastered =
      session.mode === "list" && (session.progress[card.key] ?? 0) >= MASTERY_TARGET;
    if (justMastered) {
      feedback.append(element("span", "also", "Diese Vokabel hast du geschafft! 🎉"));
    }
  } else {
    const [solution, ...others] = card.antworten;
    feedback.append(
      element("strong", "", "Leider falsch. Richtig wäre:"),
      element("span", "solution", solution),
    );
    if (others.length > 0) {
      feedback.append(element("span", "also", `Auch richtig: ${others.join(" / ")}`));
    }
  }
  // Vorgelesen wird immer die eigentliche Lösung der Karte, auch wenn eine Alternative getippt wurde.
  const button = speakButton(card.antworten[0]);
  if (button) feedback.append(button);
  feedback.hidden = false;
}

function nextCard() {
  if (session.queue.length === 0) {
    if (session.mode === "mix") {
      showMixDone();
      return;
    }
    if (session.mode === "test") {
      showTestDone();
      return;
    }
    // Durchgang zu Ende: neuer Durchgang mit allen noch offenen Karten
    session.queue = startRound(session.cards, session.progress);
    if (session.queue.length === 0) {
      finishRound();
      showDone();
      return;
    }
  }
  showCard();
  input.focus();
}

// ---------- Ende ----------

/** Alle Vokabeln geschafft: Runde zählen, 🏆-Bonus gutschreiben, Fortschritt leeren. */
function finishRound() {
  session.rounds = loadRounds(session.list) + 1;
  saveRounds(session.list, session.rounds);
  session.bonus = roundBonus(session.cards.length);
  earnStars(session.bonus);
  logEntry(roundEntry(session.list.id, session.bonus, new Date()));
  session.progress = {};
  saveProgress(session.list, session.progress);
}

function showDone() {
  input.blur();
  $("#done-text").textContent =
    `Alle ${session.cards.length} Vokabeln ${MASTERY_TARGET}× richtig. Super!`;
  $("#done-rounds").textContent = roundsText(session.rounds);
  $("#done-bonus").textContent = `+${session.bonus} ⭐ Bonus`;
  showScreen("done");
}

function showMixDone() {
  input.blur();
  $("#mix-result").textContent = `${session.correct} von ${session.total} richtig`;
  $("#mix-stars").textContent = `+${session.stars} ⭐`;
  showScreen("mixDone");
}

function showTestDone() {
  input.blur();
  $("#test-result").textContent = `${session.correct} von ${testTotal(session)} richtig`;
  $("#test-stars").textContent = `+${session.stars} ⭐`;
  $("#test-again").hidden = session.wrong.length === 0;
  showScreen("testDone");
}

function backToStart() {
  input.blur();
  session = null;
  renderStart();
  showScreen("start");
}

// ---------- Ereignisse: Abfrage ----------

form.addEventListener("submit", (event) => {
  event.preventDefault(); // sonst würde der Browser die Seite neu laden
  if (session.showingFeedback) nextCard();
  else checkAnswer();
});

// Während die Rückmeldung zu sehen ist, soll man nichts mehr eintippen können.
// Bewusst nicht `disabled`: Das nimmt dem Feld den Fokus und iOS schließt die Tastatur.
// Return (insertLineBreak) muss durch, sonst wird das Formular nicht abgeschickt.
input.addEventListener("beforeinput", (event) => {
  if (session?.showingFeedback && event.inputType !== "insertLineBreak") {
    event.preventDefault();
  }
});

// Antippen des Knopfs soll dem Eingabefeld nicht den Fokus nehmen (Tastatur bleibt offen).
submitButton.addEventListener("mousedown", (event) => event.preventDefault());

// iOS schiebt beim Öffnen und Schließen der Tastatur die ganze Seite nach oben, auch wenn Frage
// und Eingabefeld über der Tastatur Platz hätten (auf kleinen iPhones wie dem 12 mini).
// Dann zurück an den Anfang: sofort und noch einmal kurz danach, falls iOS erst nach der
// Meldung schiebt. Als Tastatur zählt, wenn die sichtbare Höhe mindestens KEYBOARD_MIN_HEIGHT
// unter der vollen liegt; die Safari-Leisten beim Scrollen ändern sie nur wenig.
const viewport = window.visualViewport;
let fullHeight = viewport?.height ?? 0; // sichtbare Höhe ohne Tastatur
let viewportWidth = viewport?.width ?? 0;
let keyboardOpen = false;

function keepQuizAtTop() {
  if (screens.quiz.hidden) return;
  // Nur wenn das Eingabefeld ganz oben über der Tastatur sichtbar bleibt
  const formBottom = form.getBoundingClientRect().bottom + window.scrollY;
  if (formBottom <= viewport.height) window.scrollTo(0, 0);
}

viewport?.addEventListener("resize", () => {
  if (viewport.width !== viewportWidth) {
    // Gedreht oder gezoomt: neu messen, das ist keine Tastatur
    viewportWidth = viewport.width;
    fullHeight = viewport.height;
    keyboardOpen = false;
    return;
  }
  fullHeight = Math.max(fullHeight, viewport.height);
  const open = fullHeight - viewport.height >= KEYBOARD_MIN_HEIGHT;
  if (open === keyboardOpen) return; // nur beim Auf- und Zugehen eingreifen
  keyboardOpen = open;
  keepQuizAtTop();
  setTimeout(keepQuizAtTop, KEYBOARD_SETTLE_MS);
});

$("#back").addEventListener("click", backToStart);
$("#done-back").addEventListener("click", backToStart);
$("#mix-again").addEventListener("click", startNewMix);
$("#mix-back").addEventListener("click", backToStart);
$("#test-again").addEventListener("click", () => beginTest(session.list, startRetry(session)));
$("#test-back").addEventListener("click", backToStart);

// ---------- Ereignisse: Ansehen ----------

$("#view-back").addEventListener("click", closeView);
$("#view-end").addEventListener("click", closeView);
$("#view-cover").addEventListener("click", () => setCovered(!viewList.classList.contains("covered")));

// ---------- Ereignisse: Sterne einlösen ----------

$("#redeem-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const result = parseRedemption(redeemInput.value, balance(loadStars()));
  const error = $("#redeem-error");
  if (result.error) {
    error.textContent = result.error;
    error.hidden = false;
    return;
  }
  error.hidden = true;
  pendingRedemption = result.amount;
  $("#redeem-question").textContent = `${result.amount} ⭐ wirklich einlösen?`;
  $("#redeem-confirm").hidden = false;
  redeemInput.blur(); // Tastatur schließen, damit die Rückfrage zu sehen ist
});

$("#redeem-yes").addEventListener("click", () => {
  const now = new Date();
  saveStars(redeem(loadStars(), pendingRedemption, localIsoDate(now)));
  logEntry(redemptionEntry(pendingRedemption, now));
  redeemInput.value = "";
  renderStars();
});

$("#redeem-no").addEventListener("click", renderStars);

// ---------- Eltern-Bereich: Sichern und Wiederherstellen ----------

const parentArea = $("#parent-area");
const backupFile = $("#backup-file");

function renderParentArea() {
  const last = loadLastBackup();
  const today = localIsoDate(new Date());
  const reminder = $("#last-backup");
  reminder.textContent = lastBackupText(last, today);
  reminder.classList.toggle("due", isBackupDue(last, today));
  const count = loadProtocol().length;
  const protocolInfo = $("#protocol-count");
  protocolInfo.textContent = protocolText(count);
  protocolInfo.classList.toggle("due", isProtocolNearlyFull(count));
  pendingBackup = null;
  $("#restore-confirm").hidden = true;
}

function showBackupMessage(text, ok) {
  const message = $("#backup-message");
  message.textContent = text;
  message.className = ok ? "success" : "error";
  message.hidden = false;
}

$("#app-title").addEventListener("click", () => {
  const result = registerTap(titleTaps, Date.now());
  titleTaps = result.taps;
  if (!result.unlocked) return;
  renderParentArea();
  $("#backup-message").hidden = true;
  parentArea.hidden = false;
  parentArea.scrollIntoView({ behavior: "smooth" });
});

$("#parent-close").addEventListener("click", () => {
  parentArea.hidden = true;
});

/** Am Rechner gibt es kein Teilen-Menü: dann die Datei einfach herunterladen. */
function downloadFile(file) {
  const url = URL.createObjectURL(file);
  const link = element("a");
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000); // erst freigeben, wenn der Download läuft
}

$("#backup-save").addEventListener("click", async () => {
  $("#backup-message").hidden = true;
  const now = new Date();
  const backup = buildBackup(exportEntries(), now);
  const inBackup = loadProtocol().length; // so viele Protokolleinträge stehen in dieser Datei
  const file = new File([JSON.stringify(backup, null, 2)], backupFileName(now), {
    type: "application/json",
  });
  try {
    // Teilen-Menü (iPhone): „In Dateien sichern“ → geteilter iCloud-Ordner
    if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] });
    else downloadFile(file);
  } catch (error) {
    if (error.name === "AbortError") return; // abgebrochen: zählt nicht als Sicherung
    showBackupMessage(`Sichern hat nicht geklappt: ${error.message}`, false);
    return;
  }
  saveLastBackup(localIsoDate(now));
  // Was schon in der vorletzten Sicherung stand, kann jetzt vom Gerät (Überlappung um eine Sicherung).
  const pruned = pruneAfterBackup(loadProtocol(), loadProtocolSaved(), inBackup);
  saveProtocol(pruned.entries);
  saveProtocolSaved(pruned.saved);
  renderParentArea();
  showBackupMessage(`Gesichert als ${file.name}`, true);
});

backupFile.addEventListener("change", async () => {
  const file = backupFile.files[0];
  backupFile.value = ""; // damit dieselbe Datei später noch einmal gewählt werden kann
  if (!file) return;
  $("#backup-message").hidden = true;
  const result = parseBackup(await file.text());
  if (result.error) {
    renderParentArea();
    showBackupMessage(result.error, false);
    return;
  }
  pendingBackup = result.backup;
  const inBackup = balance(ledgerFromEntries(result.backup.daten));
  const onDevice = balance(loadStars());
  $("#restore-question").textContent =
    `Sicherung vom ${formatShortDate(result.backup.exportiert.slice(0, 10))} einspielen?`;
  $("#restore-compare").textContent =
    `In der Sicherung: ${inBackup} ⭐ · jetzt auf dem Gerät: ${onDevice} ⭐`;
  $("#restore-confirm").hidden = false;
});

$("#restore-yes").addEventListener("click", () => {
  if (!pendingBackup) return;
  const date = formatShortDate(pendingBackup.exportiert.slice(0, 10));
  replaceAllEntries(pendingBackup.daten);
  saveProtocolSaved(0); // eingespieltes Protokoll gilt erst nach der nächsten Sicherung als gesichert
  renderStart(); // Startseite mit dem eingespielten Stand neu aufbauen
  renderParentArea();
  showBackupMessage(`Sicherung vom ${date} eingespielt.`, true);
});

$("#restore-no").addEventListener("click", renderParentArea);

// ---------- Start ----------

async function init() {
  renderStars(); // der Kontostand ist auch zu sehen, wenn die Listen nicht laden
  try {
    const ids = await loadJson("lists/index.json");
    lists = await Promise.all(ids.map((id) => loadJson(`lists/${id}.json`)));
    backfillOnce();
    renderStart();
  } catch (error) {
    console.error(error);
    const message = $("#load-error");
    message.textContent = `Die Vokabellisten konnten nicht geladen werden. (${error.message})`;
    message.hidden = false;
  }
}

init();

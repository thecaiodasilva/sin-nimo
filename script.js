const GAME_DURATION = 180;
const SYNONYMS_PER_WORD = 3;
const WORDS_PER_LEVEL = 3;

const normalizeText = value =>
    value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');
const lettersOf = value => normalizeText(value).replace(/[^a-z]/g, '').toUpperCase();
const pick = list => list[Math.floor(Math.random() * list.length)];
const byId = id => document.getElementById(id);

function shuffled(list) {
    const result = [...list];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

let level = 'facil';
let activeMode = 'classic';
let classicInterval = null;
let classicWord = null;
let accepted = new Set();
let usedWordsByLevel = { facil: new Set(), medio: new Set(), dificil: new Set() };
let completedWords = 0;
let points = 0;
let deadline = 0;

function chooseWord(filter = () => true) {
    const candidates = words[level].filter(filter);
    return pick(candidates.length ? candidates : words[level]);
}

function nextClassicWord() {
    const used = usedWordsByLevel[level];
    if (used.size >= words[level].length) used.clear();
    classicWord = chooseWord(item => !used.has(item.word));
    used.add(classicWord.word);
    accepted = new Set();
    byId('word').textContent = classicWord.word;
}

function stopClassic() {
    clearInterval(classicInterval);
    byId('classic-game').hidden = true;
    byId('classic-start').hidden = false;
}

function startClassic() {
    clearInterval(classicInterval);
    points = 0;
    completedWords = 0;
    usedWordsByLevel = { facil: new Set(), medio: new Set(), dificil: new Set() };
    byId('score').textContent = '0';
    byId('classic-feedback').textContent = '';
    byId('synonym-input').value = '';
    byId('classic-start').hidden = true;
    byId('classic-game').hidden = false;
    deadline = Date.now() + GAME_DURATION * 1000;
    nextClassicWord();

    const tick = () => {
        const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
        byId('timer').textContent = `Tempo restante: ${remaining}s`;
        if (!remaining) {
            stopClassic();
            byId('classic-feedback').textContent = `Tempo encerrado! Pontuação: ${points} | Palavras concluídas: ${completedWords}.`;
            byId('start-button').focus();
        }
    };
    tick();
    classicInterval = setInterval(tick, 250);
    byId('synonym-input').focus();
}

function submitClassic(event) {
    event.preventDefault();
    const input = byId('synonym-input');
    const feedback = byId('classic-feedback');
    const answer = normalizeText(input.value);

    if (!answer) {
        feedback.textContent = 'Digite um sinônimo primeiro.';
    } else if (!classicWord) {
        feedback.textContent = 'Inicie o jogo primeiro.';
    } else if (answer === normalizeText(classicWord.word)) {
        feedback.textContent = 'Você não pode repetir a própria palavra!';
        input.value = '';
    } else if (accepted.has(answer)) {
        feedback.textContent = 'Você já encontrou esse sinônimo.';
        input.value = '';
    } else if (!classicWord.synonyms.some(word => normalizeText(word) === answer)) {
        feedback.textContent = 'Tente outro sinônimo.';
    } else {
        accepted.add(answer);
        points += 10;
        byId('score').textContent = String(points);
        input.value = '';
        if (accepted.size >= SYNONYMS_PER_WORD) {
            completedWords += 1;
            if (completedWords % WORDS_PER_LEVEL === 0) {
                if (level === 'facil') level = 'medio';
                else if (level === 'medio') level = 'dificil';
                byId('level').value = level;
            }
            feedback.textContent = `Palavra concluída! (3/3)`;
            nextClassicWord();
        } else {
            feedback.textContent = `Correto! (${accepted.size}/${SYNONYMS_PER_WORD})`;
        }
    }
    input.focus();
}

document.addEventListener('DOMContentLoaded', () => {
    const tabs = [...document.querySelectorAll('[role="tab"]')];

    function activate(tab, focus = false) {
        const mode = tab.getAttribute('aria-controls');
        if (mode !== activeMode && activeMode === 'classic' && !byId('classic-game').hidden) {
            stopClassic();
            byId('classic-feedback').textContent = 'Partida encerrada ao trocar de modo.';
        }
        activeMode = mode;
        tabs.forEach(item => {
            const selected = item === tab;
            item.setAttribute('aria-selected', String(selected));
            item.tabIndex = selected ? 0 : -1;
            byId(item.getAttribute('aria-controls')).hidden = !selected;
        });
        if (mode === 'search' && typeof ensureSearch === 'function') ensureSearch();
        if (mode === 'cross' && typeof ensureCross === 'function') ensureCross();
        if (focus) tab.focus();
    }

    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => activate(tab));
        tab.addEventListener('keydown', event => {
            let next;
            if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
            else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
            else if (event.key === 'Home') next = 0;
            else if (event.key === 'End') next = tabs.length - 1;
            else return;
            event.preventDefault();
            activate(tabs[next], true);
        });
    });

    byId('level').addEventListener('change', event => {
        level = event.target.value;
        stopClassic();
        byId('classic-feedback').textContent = '';
        if (typeof resetSearch === 'function') resetSearch();
        if (typeof resetCross === 'function') resetCross();
        if (activeMode === 'search' && typeof ensureSearch === 'function') ensureSearch();
        if (activeMode === 'cross' && typeof ensureCross === 'function') ensureCross();
    });

    byId('start-button').addEventListener('click', startClassic);
    byId('answer-form').addEventListener('submit', submitClassic);

    if (typeof bindSearch === 'function') bindSearch();
    if (typeof bindCross === 'function') bindCross();
});
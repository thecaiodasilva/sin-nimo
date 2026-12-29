const GAME_DURATION = 180;
const SYNONYMS_PER_WORD = 3;
const WORDS_PER_LEVEL = 3;

const LEVEL_LABELS = {
    facil: 'Fácil',
    medio: 'Médio',
    dificil: 'Difícil'
};

const words = {
    facil: [
        { word: 'feliz', synonyms: ['alegre', 'contente', 'satisfeito', 'jubiloso', 'radiante', 'animado', 'eufórico', 'sorridente'] },
        { word: 'rápido', synonyms: ['veloz', 'ligeiro', 'ágil', 'pronto', 'apressado', 'acelerado', 'célere', 'expedito'] },
        { word: 'triste', synonyms: ['melancólico', 'infeliz', 'deprimido', 'desanimado', 'abatido', 'desgostoso', 'choroso', 'desencorajado'] },
        { word: 'bonito', synonyms: ['belo', 'lindo', 'atraente', 'charmoso', 'agradável', 'gracioso', 'formoso', 'deslumbrante'] },
        { word: 'fácil', synonyms: ['simples', 'descomplicado', 'acessível', 'elementar', 'óbvio', 'intuitivo', 'claro', 'tranquilo'] },
        { word: 'felicidade', synonyms: ['alegria', 'contentamento', 'satisfação', 'prazer', 'regozijo', 'júbilo', 'bem-estar', 'euforia'] },
        { word: 'medo', synonyms: ['receio', 'temor', 'pavor', 'fobia', 'angústia', 'terror', 'insegurança', 'ansiedade'] },
        { word: 'grande', synonyms: ['enorme', 'vasto', 'amplo', 'gigante', 'extenso', 'massivo', 'maior', 'imenso'] },
        { word: 'pequeno', synonyms: ['miúdo', 'reduzido', 'exíguo', 'modesto', 'curto', 'estreito', 'diminuto', 'menor'] },
        { word: 'forte', synonyms: ['robusto', 'resistente', 'poderoso', 'vigoroso', 'saudável', 'musculoso', 'intenso', 'enérgico'] }
    ],
    medio: [
        { word: 'obstinado', synonyms: ['teimoso', 'persistente', 'firme', 'resoluto', 'inflexível', 'insistente', 'decidido', 'convicto'] },
        { word: 'gigante', synonyms: ['enorme', 'imenso', 'colossal', 'vasto', 'monstruoso', 'descomunal', 'tremendo', 'grande'] },
        { word: 'gentil', synonyms: ['amável', 'cortês', 'educado', 'delicado', 'cordial', 'atencioso', 'carinhoso', 'prestativo'] },
        { word: 'misterioso', synonyms: ['enigmático', 'oculto', 'secreto', 'obscuro', 'místico', 'arcano', 'inexplicável', 'sigiloso'] },
        { word: 'efêmero', synonyms: ['passageiro', 'temporário', 'transitório', 'fugaz', 'breve', 'momentâneo', 'curto', 'perecível'] },
        { word: 'abundante', synonyms: ['farto', 'copioso', 'exuberante', 'próspero', 'rico', 'prolífero', 'generoso', 'vasto'] },
        { word: 'antiquado', synonyms: ['antigo', 'velho', 'obsoleto', 'ultrapassado', 'arcaico', 'retrógrado', 'vencido', 'desatualizado'] },
        { word: 'cauteloso', synonyms: ['prudente', 'atento', 'cuidadoso', 'precavido', 'vigilante', 'sensato', 'reservado', 'comedido'] },
        { word: 'brilhante', synonyms: ['genial', 'inteligente', 'radiante', 'esplêndido', 'luminoso', 'vibrante', 'lúcido', 'notável'] },
        { word: 'inovador', synonyms: ['criativo', 'revolucionário', 'pioneiro', 'avançado', 'moderno', 'original', 'progressivo', 'diferente'] }
    ],
    dificil: [
        { word: 'sagaz', synonyms: ['perspicaz', 'astuto', 'esperto', 'arguto', 'sutil', 'habilidoso', 'inteligente', 'visionário'] },
        { word: 'inócuo', synonyms: ['inofensivo', 'seguro', 'insípido', 'neutro', 'irrelevante', 'suave', 'benigno', 'inexpressivo'] },
        { word: 'loquaz', synonyms: ['falador', 'eloquente', 'tagarela', 'verbal', 'conversador', 'comunicativo', 'falante', 'expressivo'] },
        { word: 'idiossincrático', synonyms: ['peculiar', 'particular', 'único', 'individual', 'exclusivo', 'característico', 'específico', 'especial'] },
        { word: 'elucidar', synonyms: ['esclarecer', 'explicar', 'iluminar', 'interpretar', 'detalhar', 'elaborar', 'esmiuçar', 'explicitar'] },
        { word: 'perfunctório', synonyms: ['superficial', 'leviano', 'desinteressado', 'apático', 'negligente', 'automático', 'descompromissado', 'frio'] },
        { word: 'prolixo', synonyms: ['verboso', 'extenso', 'detalhado', 'minucioso', 'redundante', 'verborrágico', 'prolongado', 'excessivo'] },
        { word: 'epítome', synonyms: ['exemplo', 'modelo', 'síntese', 'essência', 'personificação', 'representação', 'padrão', 'imagem'] },
        { word: 'assíduo', synonyms: ['frequente', 'constante', 'contínuo', 'diligente', 'dedicado', 'persistente', 'regular', 'habitual'] },
        { word: 'magnânimo', synonyms: ['generoso', 'nobre', 'bondoso', 'altruísta', 'compassivo', 'benevolente', 'abnegado', 'tolerante'] }
    ]
};

let currentLevel = 'facil';
let currentWord = null;
let usedWordsByLevel = { facil: new Set(), medio: new Set(), dificil: new Set() };
let foundSynonyms = new Set();
let completedWords = 0;
let currentScore = 0;
let timer = GAME_DURATION;
let interval = null;

const normalize = (text) =>
    text.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

document.addEventListener('DOMContentLoaded', () => {
    const synonymInput = document.getElementById('synonym-input');

    synonymInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            event.preventDefault();
            submitSynonym();
        }
    });
});

function startGame() {
    clearInterval(interval);

    document.getElementById('welcome').style.display = 'none';
    document.getElementById('game-container').style.display = 'block';

    currentLevel = 'facil';
    completedWords = 0;
    currentScore = 0;
    timer = GAME_DURATION;
    usedWordsByLevel = { facil: new Set(), medio: new Set(), dificil: new Set() };

    document.getElementById('score').innerText = String(currentScore);
    document.getElementById('feedback').innerText = '';

    startTimer();
    loadNewWord();
    document.getElementById('synonym-input').focus();
}

function startTimer() {
    const timerEl = document.getElementById('timer');
    timerEl.innerText = `Tempo restante: ${timer}s`;

    interval = setInterval(() => {
        timer--;
        timerEl.innerText = `Tempo restante: ${timer}s`;

        if (timer <= 0) {
            clearInterval(interval);
            endGame();
        }
    }, 1000);
}

function loadNewWord() {
    const levelWords = words[currentLevel];
    const used = usedWordsByLevel[currentLevel];

    if (used.size >= levelWords.length) {
        used.clear();
    }

    const available = levelWords.filter((item) => !used.has(item.word));
    currentWord = available[Math.floor(Math.random() * available.length)];
    used.add(currentWord.word);

    foundSynonyms = new Set();
    document.getElementById('word').innerText = currentWord.word;
}

function submitSynonym() {
    const input = document.getElementById('synonym-input');
    const feedback = document.getElementById('feedback');
    const rawValue = input.value.trim();

    if (!rawValue) {
        feedback.innerText = 'Digite um sinônimo primeiro.';
        input.focus();
        return;
    }

    const normalizedInput = normalize(rawValue);
    const normalizedWord = normalize(currentWord.word);

    if (normalizedInput === normalizedWord) {
        feedback.innerText = 'Você não pode repetir a própria palavra!';
        input.value = '';
        input.focus();
        return;
    }

    if (foundSynonyms.has(normalizedInput)) {
        feedback.innerText = 'Você já usou esse sinônimo!';
        input.value = '';
        input.focus();
        return;
    }

    const validNormalized = currentWord.synonyms.map(normalize);

    if (validNormalized.includes(normalizedInput)) {
        foundSynonyms.add(normalizedInput);
        currentScore += 10;
        document.getElementById('score').innerText = String(currentScore);
        input.value = '';

        if (foundSynonyms.size >= SYNONYMS_PER_WORD) {
            completedWords += 1;
            const previousLevel = currentLevel;

            if (completedWords % WORDS_PER_LEVEL === 0) {
                if (currentLevel === 'facil') currentLevel = 'medio';
                else if (currentLevel === 'medio') currentLevel = 'dificil';
            }

            const levelMsg = currentLevel !== previousLevel
                ? ` Boa! Você subiu para o nível ${LEVEL_LABELS[currentLevel]}.`
                : '';

            feedback.innerText = `Palavra concluída! (3/3)${levelMsg}`;
            loadNewWord();
        } else {
            feedback.innerText = `Correto! (${foundSynonyms.size}/${SYNONYMS_PER_WORD})`;
        }
    } else {
        feedback.innerText = 'Tente novamente!';
    }

    input.focus();
}

function endGame() {
    clearInterval(interval);
    alert(`Jogo finalizado! Pontuação: ${currentScore} | Palavras concluídas: ${completedWords}`);

    document.getElementById('game-container').style.display = 'none';
    document.getElementById('welcome').style.display = 'block';

    timer = GAME_DURATION;
    currentScore = 0;
    completedWords = 0;
    currentLevel = 'facil';
}

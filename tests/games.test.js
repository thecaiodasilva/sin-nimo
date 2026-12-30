const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = vm.createContext({ document: { addEventListener() {} }, console, Math });
for (const file of ['words.js', 'script.js', 'search.js', 'crossword.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context, { filename: file });
}

vm.runInContext(`
for (const [name, entries] of Object.entries(words)) {
    level = name;
    for (const entry of entries) {
        const eligible = entry.synonyms.filter(w => lettersOf(w).length >= 2 && lettersOf(w).length <= SEARCH_SIZE).length >= 4;
        const search = makeSearch(entry);
        if (eligible && !search) throw Error('Busca indisponível: ' + entry.word);
        if (search) {
            if (search.placed.length < 4 || search.placed.length > 6) throw Error('Quantidade inválida');
            for (const item of search.placed) {
                if (item.cells.map(([r,c]) => search.grid[r][c]).join('') !== lettersOf(item.word)) throw Error('Trilha inválida');
            }
        }
        const cross = makeCross(entry);
        if (!cross || cross.rows > 9 || cross.cols > 9 || cross.entries.length < 2) throw Error('Cruzada inválida: ' + entry.word);
        for (const item of cross.entries) {
            if (item.cells.map(key => cross.board.get(key).letter).join('') !== item.word) throw Error('Letras inválidas');
        }
    }
}
`, context);
assert.equal(vm.runInContext("normalizeText('  RÁPIDO  ')", context), 'rapido');
console.log('Geradores e normalização validados.');

const SEARCH_SIZE = 9;
let searchRound = null;
let searchStart = null;
let searchPointer = null;
let searchHint = null;

function makeSearch(entry) {
    const candidates = [...new Set(entry.synonyms)].filter(w => lettersOf(w).length >= 2 && lettersOf(w).length <= SEARCH_SIZE);
    for (let count = Math.min(6,candidates.length); count >= 4; count--) {
        for (let attempt = 0; attempt < 8; attempt++) {
            const selected = (attempt ? shuffled(candidates) : [...candidates].sort((a,b) => lettersOf(a).length-lettersOf(b).length))
                .slice(0,count).sort((a,b) => lettersOf(a).length-lettersOf(b).length);
            const grid = Array.from({length:SEARCH_SIZE}, () => Array(SEARCH_SIZE).fill(''));
            const placed = [];
            let visits = 0;
            function place(index) {
                if (index === count) return true;
                if (++visits > 600) return false;
                const word = selected[index], letters = lettersOf(word);
                const dirs = index === 0 ? [[1,1],[1,-1]] : index === 1 ? [[0,1]] :
                    index === 2 ? [[1,0]] : [[0,1],[1,0],[1,1],[1,-1]];
                const options = [];
                for (const [dr,dc] of dirs) for (let r=0;r<SEARCH_SIZE;r++) for (let c=0;c<SEARCH_SIZE;c++) {
                    const cells = [...letters].map((_,i) => [r+dr*i,c+dc*i]);
                    if (cells.every(([y,x],i) => y>=0 && y<SEARCH_SIZE && x>=0 && x<SEARCH_SIZE &&
                        (!grid[y][x] || grid[y][x] === letters[i]))) options.push(cells);
                }
                for (const cells of shuffled(options)) {
                    const old = cells.map(([r,c]) => grid[r][c]);
                    cells.forEach(([r,c],i) => { grid[r][c] = letters[i]; });
                    placed.push({word,cells,found:false});
                    if (place(index+1)) return true;
                    placed.pop();
                    cells.forEach(([r,c],i) => { grid[r][c] = old[i]; });
                    if (visits > 600) break;
                }
                return false;
            }
            if (place(0)) {
                grid.forEach(row => row.forEach((v,c) => { if (!v) row[c] = pick('ABCDEFGHIJKLMNOPQRSTUVWXYZ'); }));
                return {entry,grid,placed};
            }
        }
    }
    return null;
}

function resetSearch() {
    searchRound = searchStart = searchPointer = searchHint = null;
}
function ensureSearch() { if (!searchRound) newSearch(); }
function newSearch() {
    resetSearch();
    const entries = shuffled(words[level].filter(e => e.synonyms.filter(w => lettersOf(w).length <= SEARCH_SIZE && lettersOf(w).length >= 2).length >= 4));
    for (const entry of entries) { searchRound = makeSearch(entry); if (searchRound) break; }
    const grid = byId('search-grid');
    grid.replaceChildren();
    byId('search-feedback').textContent = searchRound ? '' : 'Tente uma nova rodada.';
    byId('search-target').textContent = searchRound ? searchRound.entry.word : '—';
    if (!searchRound) return;
    searchRound.grid.forEach((row,r) => row.forEach((letter,c) => {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.tabIndex = r === 0 && c === 0 ? 0 : -1;
        cell.className = 'search-cell';
        cell.dataset.r = r; cell.dataset.c = c;
        cell.textContent = letter;
        cell.setAttribute('aria-label', letter + ', linha ' + (r+1) + ', coluna ' + (c+1));
        grid.append(cell);
    }));
    renderSearch();
}
function searchCellAt(target) {
    const cell = target && target.closest && target.closest('.search-cell');
    return cell && byId('search-grid').contains(cell) ? [+cell.dataset.r,+cell.dataset.c] : null;
}
function lineCells(start,end) {
    if (!start || !end) return [];
    const dr=end[0]-start[0], dc=end[1]-start[1];
    if (dr && dc && Math.abs(dr)!==Math.abs(dc)) return [];
    return Array.from({length:Math.max(Math.abs(dr),Math.abs(dc))+1},(_,i) =>
        [start[0]+Math.sign(dr)*i,start[1]+Math.sign(dc)*i]);
}
function markSearch(cells,cls) {
    cells.forEach(([r,c]) => byId('search-grid').children[r*SEARCH_SIZE+c]?.classList.add(cls));
}
function renderSearch() {
    if (!searchRound) return;
    [...byId('search-grid').children].forEach(cell => cell.classList.remove('selecting','hinted'));
    searchRound.placed.filter(w => w.found).forEach(w => markSearch(w.cells,'found'));
    if (searchStart) markSearch([searchStart],'selecting');
    if (searchHint) markSearch([searchHint],'hinted');
    const count = searchRound.placed.filter(w => w.found).length;
    byId('search-progress').textContent = count + ' de ' + searchRound.placed.length + ' encontrados';
    const list = byId('search-list');
    list.replaceChildren();
    searchRound.placed.forEach(w => {
        const li = document.createElement('li');
        li.className = w.found ? 'found-label' : 'empty-slot';
        li.textContent = w.found ? w.word : '•••';
        if (!w.found) li.setAttribute('aria-label','Sinônimo não encontrado');
        list.append(li);
    });
}
function selectSearch(end) {
    if (!searchRound || !end) return;
    if (!searchStart) { searchStart=end; renderSearch(); return; }
    const path = lineCells(searchStart,end);
    const equal = (a,b) => a[0]===b[0] && a[1]===b[1];
    const match = searchRound.placed.find(w => !w.found && w.cells.length===path.length &&
        (w.cells.every((p,i) => equal(p,path[i])) || w.cells.every((p,i) => equal(p,path[path.length-1-i]))));
    searchStart = null;
    if (match) {
        match.found = true; searchHint = null;
        byId('search-feedback').textContent = searchRound.placed.every(w => w.found)
            ? 'Parabéns! Você encontrou todos os sinônimos.' : 'Correto! ' + match.word;
    } else byId('search-feedback').textContent = 'Trilha não encontrada. Tente novamente.';
    renderSearch();
}
function bindSearch() {
    const grid = byId('search-grid');
    let down = null, moved = false;
    grid.addEventListener('pointerdown', event => {
        const cell = searchCellAt(event.target);
        if (!cell || !event.isPrimary || event.button!==0) return;
        event.preventDefault(); down=cell; moved=false; searchPointer=event.pointerId;
        grid.setPointerCapture(event.pointerId);
    });
    grid.addEventListener('pointermove', event => {
        if (event.pointerId!==searchPointer || !down) return;
        const cell = searchCellAt(document.elementFromPoint(event.clientX,event.clientY));
        if (!cell || (cell[0]===down[0] && cell[1]===down[1] && !moved)) return;
        moved=true; searchStart=down; renderSearch(); markSearch(lineCells(down,cell),'selecting');
    });
    grid.addEventListener('pointerup', event => {
        if (event.pointerId!==searchPointer || !down) return;
        const end = searchCellAt(document.elementFromPoint(event.clientX,event.clientY));
        if (moved || (end && (end[0]!==down[0] || end[1]!==down[1]))) searchStart=down;
        if (end) selectSearch(end); else { searchStart=null; renderSearch(); }
        down=searchPointer=null;
    });
    grid.addEventListener('pointercancel', () => { down=searchPointer=searchStart=null; renderSearch(); });
    grid.addEventListener('keydown', event => {
        const cell = searchCellAt(event.target);
        if (!cell) return;
        const steps = {ArrowRight:[0,1], ArrowLeft:[0,-1], ArrowDown:[1,0], ArrowUp:[-1,0]};
        const step = steps[event.key];
        if (!step) return;
        event.preventDefault();
        const r = Math.max(0,Math.min(SEARCH_SIZE-1,cell[0]+step[0]));
        const c = Math.max(0,Math.min(SEARCH_SIZE-1,cell[1]+step[1]));
        const next = grid.children[r*SEARCH_SIZE+c];
        event.target.tabIndex = -1;
        next.tabIndex = 0;
        next.focus();
    });
    grid.addEventListener('click', event => { if (event.detail===0) selectSearch(searchCellAt(event.target)); });
    byId('search-new').addEventListener('click',newSearch);
    byId('search-hint').addEventListener('click', () => {
        const next = searchRound?.placed.find(w => !w.found);
        if (!next) return;
        searchHint=next.cells[0]; searchStart=null; renderSearch();
        byId('search-feedback').textContent='Dica marcada na primeira letra.';
    });
}

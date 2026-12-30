let crossRound = null;
let activeCrossWord = 0;
let selectedCrossCell = null;
const crossKey = (r,c) => r + ',' + c;
const crossStep = dir => dir === 'H' ? [0,1] : [1,0];

function canPlaceCross(board,word,r,c,dir) {
    const [dr,dc] = crossStep(dir);
    if (board.has(crossKey(r-dr,c-dc)) || board.has(crossKey(r+dr*word.length,c+dc*word.length))) return false;
    let intersections = 0;
    for (let i=0;i<word.length;i++) {
        const y=r+dr*i, x=c+dc*i, cell=board.get(crossKey(y,x));
        if (cell) {
            if (cell.letter!==word[i] || cell.dirs.includes(dir)) return false;
            intersections++;
        } else if (board.has(crossKey(y+dc,x+dr)) || board.has(crossKey(y-dc,x-dr))) return false;
    }
    return intersections>0;
}
function addCrossWord(board,entries,word,label,r,c,dir) {
    const [dr,dc]=crossStep(dir), cells=[];
    [...word].forEach((letter,i) => {
        const y=r+dr*i, x=c+dc*i, key=crossKey(y,x), old=board.get(key);
        if (old) old.dirs.push(dir);
        else board.set(key,{letter,dirs:[dir],r:y,c:x});
        cells.push(key);
    });
    entries.push({word,label,dir,cells});
}
function crossBounds(board) {
    const cells=[...board.values()];
    const minR=Math.min(...cells.map(v=>v.r)), minC=Math.min(...cells.map(v=>v.c));
    return {minR,minC,rows:Math.max(...cells.map(v=>v.r))-minR+1,cols:Math.max(...cells.map(v=>v.c))-minC+1};
}
function makeCross(entry) {
    const candidates=shuffled(entry.synonyms).filter(w=>lettersOf(w).length>=3 && lettersOf(w).length<=9);
    const unique=candidates.filter((w,i)=>candidates.findIndex(v=>lettersOf(v)===lettersOf(w))===i);
    let best=null;
    if (unique.length<2) return null;
    for (let attempt=0;attempt<80;attempt++) {
        const pool=shuffled(unique), board=new Map(), entries=[];
        addCrossWord(board,entries,lettersOf(pool[0]),pool[0],0,0,'H');
        for (const label of pool.slice(1)) {
            const word=lettersOf(label), options=[];
            for (const cell of board.values()) for (const dir of ['H','V']) {
                if (cell.dirs.includes(dir)) continue;
                const [dr,dc]=crossStep(dir);
                for (let i=0;i<word.length;i++) {
                    if (word[i]!==cell.letter) continue;
                    const r=cell.r-dr*i, c=cell.c-dc*i;
                    if (!canPlaceCross(board,word,r,c,dir)) continue;
                    const coords=[...board.values(),{r,c},{r:r+dr*(word.length-1),c:c+dc*(word.length-1)}];
                    const rows=Math.max(...coords.map(v=>v.r))-Math.min(...coords.map(v=>v.r))+1;
                    const cols=Math.max(...coords.map(v=>v.c))-Math.min(...coords.map(v=>v.c))+1;
                    if (rows<=9 && cols<=9) options.push({r,c,dir});
                }
            }
            if (options.length) {
                const {r,c,dir}=pick(options);
                addCrossWord(board,entries,word,label,r,c,dir);
            }
            if (entries.length===4) break;
        }
        if (entries.length>=2 && (!best || entries.length>best.entries.length)) best={entry,board,entries,...crossBounds(board)};
        if (best?.entries.length===4) break;
    }
    return best;
}
function resetCross() { crossRound=null; activeCrossWord=0; selectedCrossCell=null; }
function ensureCross() { if (!crossRound) newCross(); }
function newCross() {
    resetCross();
    for (const entry of shuffled(words[level])) {
        crossRound=makeCross(entry);
        if (crossRound) break;
    }
    const grid=byId('cross-grid'), clues=byId('cross-clues');
    grid.replaceChildren(); clues.replaceChildren();
    byId('cross-feedback').textContent='';
    if (!crossRound) { byId('cross-feedback').textContent='Tente uma nova cruzada.'; return; }
    const {rows,cols,minR,minC,board,entries}=crossRound;
    grid.style.setProperty('--cols',cols);
    for (let r=minR;r<minR+rows;r++) for (let c=minC;c<minC+cols;c++) {
        const key=crossKey(r,c);
        if (!board.has(key)) {
            const blank=document.createElement('span');
            blank.className='cross-block'; blank.setAttribute('aria-hidden','true'); grid.append(blank);
        } else {
            const input=document.createElement('input');
            input.className='cross-cell'; input.dataset.key=key; input.maxLength=1; input.autocomplete='off';
            input.setAttribute('autocapitalize','characters');
            input.setAttribute('aria-label','Linha '+(r-minR+1)+', coluna '+(c-minC+1));
            grid.append(input);
        }
    }
    const spare=crossRound.entry.synonyms.filter(w=>!entries.some(e=>e.word===lettersOf(w)));
    entries.forEach((entry,i) => {
        const button=document.createElement('button');
        button.className='clue';
        const hint=i===0 || !spare.length ? crossRound.entry.word : spare[(i-1)%spare.length];
        button.textContent=(entry.dir==='H'?'Horizontal':'Vertical')+' '+(i+1)+' · Sinônimo de “'+hint+'” ('+entry.word.length+' letras)';
        button.addEventListener('click',() => {
            activeCrossWord=i; selectedCrossCell=entry.cells[0]; highlightCross(); focusCross(selectedCrossCell);
        });
        clues.append(button);
    });
    selectedCrossCell=entries[0].cells[0]; highlightCross();
}
function crossInput(key) {
    return [...byId('cross-grid').querySelectorAll('input')].find(input=>input.dataset.key===key);
}
function highlightCross() {
    if (!crossRound) return;
    const entry=crossRound.entries[activeCrossWord];
    byId('cross-grid').querySelectorAll('input').forEach(input=>{
        input.classList.toggle('in-word',entry.cells.includes(input.dataset.key));
        input.classList.toggle('current-cell',input.dataset.key===selectedCrossCell);
    });
    byId('cross-clues').querySelectorAll('button').forEach((button,i)=>{
        button.classList.toggle('active-clue',i===activeCrossWord);
        button.setAttribute('aria-pressed',String(i===activeCrossWord));
    });
}
function focusCross(key) { const input=crossInput(key); if (input) { input.focus(); input.select(); } }
function updateCrossSelection(key,cycle=false) {
    if (!crossRound) return;
    const matching=crossRound.entries.map((e,i)=>e.cells.includes(key)?i:-1).filter(i=>i>=0);
    if (!matching.length) return;
    if (cycle && selectedCrossCell===key && matching.includes(activeCrossWord))
        activeCrossWord=matching[(matching.indexOf(activeCrossWord)+1)%matching.length];
    else if (!matching.includes(activeCrossWord)) activeCrossWord=matching[0];
    selectedCrossCell=key; highlightCross();
}
function checkCross() {
    if (!crossRound) return;
    let correct=0;
    byId('cross-grid').querySelectorAll('input').forEach(input=>input.classList.remove('solved'));
    crossRound.entries.forEach((entry,i)=>{
        const solved=entry.cells.every((key,n)=>crossInput(key).value===entry.word[n]);
        if (solved) correct++;
        byId('cross-clues').children[i].classList.toggle('solved-clue',solved);
        if (solved) entry.cells.forEach(key=>crossInput(key).classList.add('solved'));
    });
    byId('cross-feedback').textContent=correct===crossRound.entries.length ? 'Parabéns! Cruzada completa.' :
        correct+' de '+crossRound.entries.length+' palavras corretas.';
}
function bindCross() {
    const grid=byId('cross-grid');
    let pointerPrevious=null;
    grid.addEventListener('pointerdown',event=>{ pointerPrevious=selectedCrossCell; });
    grid.addEventListener('focusin',event=>{
        if (event.target.matches('input')) { updateCrossSelection(event.target.dataset.key); event.target.select(); }
    });
    grid.addEventListener('click',event=>{
        if (event.target.matches('input')) {
            updateCrossSelection(event.target.dataset.key,pointerPrevious===event.target.dataset.key);
            pointerPrevious=null;
        }
    });
    grid.addEventListener('input',event=>{
        const input=event.target;
        if (!input.matches('input') || !crossRound) return;
        input.value=lettersOf(input.value).slice(-1);
        grid.querySelectorAll('.solved').forEach(cell => cell.classList.remove('solved')); 
        byId('cross-clues').querySelectorAll('.solved-clue').forEach(clue => clue.classList.remove('solved-clue'));
        if (input.value) {
            const cells=crossRound.entries[activeCrossWord].cells;
            const next=cells[cells.indexOf(input.dataset.key)+1];
            if (next) focusCross(next);
        }
    });
    grid.addEventListener('keydown',event=>{
        if (!event.target.matches('input') || !crossRound) return;
        const cells=crossRound.entries[activeCrossWord].cells, index=cells.indexOf(event.target.dataset.key);
        if (event.key==='Backspace' && !event.target.value && index>0) {
            event.preventDefault(); focusCross(cells[index-1]);
        } else if (['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(event.key)) {
            const dir=['ArrowRight','ArrowLeft'].includes(event.key)?'H':'V';
            const step=['ArrowRight','ArrowDown'].includes(event.key)?1:-1;
            const n=crossRound.entries.findIndex(e=>e.dir===dir && e.cells.includes(event.target.dataset.key));
            if (n>=0) {
                activeCrossWord=n;
                const list=crossRound.entries[n].cells, next=list[list.indexOf(event.target.dataset.key)+step];
                event.preventDefault(); highlightCross(); if (next) focusCross(next);
            }
        }
    });
    byId('cross-check').addEventListener('click',checkCross);
    byId('cross-new').addEventListener('click',newCross);
    byId('cross-hint').addEventListener('click',()=>{
        if (!crossRound || !selectedCrossCell) return;
        const input=crossInput(selectedCrossCell);
        input.value=crossRound.board.get(selectedCrossCell).letter;
        input.classList.add('revealed');
        byId('cross-feedback').textContent='Letra revelada.';
        focusCross(selectedCrossCell);
    });
}

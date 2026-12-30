# Jogo de Sinônimos

Três modos de treino de vocabulário em HTML, CSS e JavaScript puro. Abra `index.html` no navegador. Não há instalação ou dependências externas.

## Modos

- **Sinônimos** — encontre três respostas distintas por palavra durante uma partida de três minutos. O nível avança após três palavras concluídas.
- **Caça-Palavras** — encontre de quatro a seis sinônimos. Arraste sobre as letras ou selecione as duas extremidades. Pelo teclado, use as setas para percorrer a grade e Enter ou Espaço para selecionar. Dica destaca uma letra inicial.
- **Palavras Cruzadas** — selecione uma célula ou uma dica para preencher palavras que se cruzam. Use as setas para mudar de direção e Dica para revelar a célula selecionada.

O seletor de nível altera o banco usado em todos os modos. As abas aceitam as setas, Home e End. As comparações ignoram acentos, caixa e espaços extras nas extremidades.

## Arquivos

- `words.js` contém o banco compartilhado.
- `script.js` contém a navegação, a normalização e o jogo clássico.
- `search.js` e `crossword.js` geram e controlam suas grades.
- `styles.css` reúne o tema e os estilos responsivos.

## Verificação

Com Node.js instalado, execute `node tests/games.test.js` para verificar os geradores e a normalização.

/*
 * Pac‑Liceo: gioco in stile Pac‑Man ambientato nell'aula docenti del liceo.
 * Questo script gestisce la logica del gioco, il rendering e l'interazione con l'utente.
 */

(function () {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  // Dimensioni griglia
  const cellSize = 32;
  const rows = 15;
  const cols = 20;

  // Costanti per il contenuto delle celle
  const WALL = 1;
  const DICT = 2;
  const COFFEE = 3;
  const BALL = 4;

  // Stato della partita
  let grid = [];
  let items = [];
  let player = { x: 1, y: 1 };
  let enemy = { x: cols - 2, y: rows - 2 };
  let score = 0;
  let maxScore = 0;
  let gameOver = false;

  // Carica le immagini dei personaggi
  const playerImg = new Image();
  playerImg.src = 'assets/vittorio.png';
  const enemyImg = new Image();
  enemyImg.src = 'assets/alessia.png';

  // Immagini per gli oggetti (icone personalizzate)
  const coffeeImg = new Image();
  coffeeImg.src = 'assets/coffee_icon.png';
  const dictImg = new Image();
  dictImg.src = 'assets/dictionary_icon.png';
  const ballImg = new Image();
  ballImg.src = 'assets/basketball_icon.png';

  // Direzioni per gli spostamenti (destra, sinistra, giù, su)
  const dirs = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 },
  ];

  // Inizializza la griglia con muri e ostacoli
  function buildGrid() {
    grid = new Array(rows).fill(null).map(() => new Array(cols).fill(0));
    // Bordi
    for (let c = 0; c < cols; c++) {
      grid[0][c] = WALL;
      grid[rows - 1][c] = WALL;
    }
    for (let r = 0; r < rows; r++) {
      grid[r][0] = WALL;
      grid[r][cols - 1] = WALL;
    }
    // Tavolo centrale (più ampio)
    addRect(7, 4, 6, 6);
    // Libreria "libri borenti" (verticale a destra)
    addRect(15, 3, 2, 9);
    // Postazioni PC: due scrivanie orizzontali a sinistra
    addRect(1, 2, 3, 2); // scrivania superiore
    addRect(1, 7, 3, 2); // scrivania inferiore
    // Area dizionari a sinistra in basso
    addRect(1, 12, 5, 2);
    // Distributore sopra i dizionari
    addRect(2, 11, 2, 1);
    // Armadietti a destra in basso: tre colonne separate
    addRect(16, 10, 1, 4);
    addRect(18, 10, 1, 4);
  }

  // Aggiunge un rettangolo di muri alla griglia
  function addRect(x, y, w, h) {
    for (let r = y; r < y + h; r++) {
      for (let c = x; c < x + w; c++) {
        if (r >= 0 && r < rows && c >= 0 && c < cols) {
          grid[r][c] = WALL;
        }
      }
    }
  }

  // Posiziona gli oggetti (dizionari e caffè) in posizioni predefinite
  function placeItems() {
    items = [];
    // Nuove posizioni per dizionari, caffè e palloni (regolate per la nuova mappa)
    const dictionaries = [
      { x: 3, y: 3 },
      { x: 4, y: 5 },
      { x: 7, y: 5 },
      { x: 10, y: 3 },
      { x: 6, y: 10 },
      { x: 4, y: 12 },
      { x: 5, y: 13 },
      { x: 12, y: 4 },
      { x: 9, y: 12 },
      { x: 14, y: 6 },
    ];
    const coffees = [
      { x: 10, y: 8 },
      { x: 8, y: 12 },
      { x: 14, y: 4 },
      { x: 13, y: 10 },
      { x: 6, y: 6 },
    ];
    const balls = [
      { x: 8, y: 5 },
      { x: 12, y: 8 },
      { x: 5, y: 9 },
    ];
    // Filtro: colloca solo se non è muro
    dictionaries.forEach((pos) => {
      if (grid[pos.y] && grid[pos.y][pos.x] === 0) {
        items.push({ x: pos.x, y: pos.y, type: DICT });
      }
    });
    coffees.forEach((pos) => {
      if (grid[pos.y] && grid[pos.y][pos.x] === 0) {
        items.push({ x: pos.x, y: pos.y, type: COFFEE });
      }
    });
    balls.forEach((pos) => {
      if (grid[pos.y] && grid[pos.y][pos.x] === 0) {
        items.push({ x: pos.x, y: pos.y, type: BALL });
      }
    });
    maxScore = items.length;
    document.getElementById('maxScore').textContent = maxScore;
  }

  // Disegna l'intera scena
  function draw() {
    // Sfondo nero
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Disegna le celle
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = grid[r][c];
        if (cell === WALL) {
          ctx.fillStyle = '#444444';
          ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
        }
      }
    }
    // Disegna gli oggetti
    items.forEach((obj) => {
      if (obj.type === DICT) {
        // Dizionario: disegna l'icona del libro
        ctx.drawImage(dictImg, obj.x * cellSize, obj.y * cellSize, cellSize, cellSize);
      } else if (obj.type === COFFEE) {
        // Caffè: disegna la tazzina
        ctx.drawImage(coffeeImg, obj.x * cellSize, obj.y * cellSize, cellSize, cellSize);
      } else if (obj.type === BALL) {
        // Palla da basket: disegna l'icona del pallone
        ctx.drawImage(ballImg, obj.x * cellSize, obj.y * cellSize, cellSize, cellSize);
      }
    });
    // Disegna il giocatore
    ctx.drawImage(
      playerImg,
      player.x * cellSize,
      player.y * cellSize,
      cellSize,
      cellSize
    );
    // Disegna il nemico
    ctx.drawImage(
      enemyImg,
      enemy.x * cellSize,
      enemy.y * cellSize,
      cellSize,
      cellSize
    );
  }

  // Gestisce l'input da tastiera per il movimento del giocatore
  function handleKey(e) {
    if (gameOver) return;
    let nx = player.x;
    let ny = player.y;
    if (e.key === 'ArrowUp') {
      ny -= 1;
    } else if (e.key === 'ArrowDown') {
      ny += 1;
    } else if (e.key === 'ArrowLeft') {
      nx -= 1;
    } else if (e.key === 'ArrowRight') {
      nx += 1;
    } else {
      return;
    }
    // Verifica se la nuova posizione è libera
    if (grid[ny] && grid[ny][nx] !== WALL) {
      player.x = nx;
      player.y = ny;
      // Controlla raccolta oggetti
      for (let i = 0; i < items.length; i++) {
        const obj = items[i];
        if (obj.x === player.x && obj.y === player.y) {
          items.splice(i, 1);
          score++;
          document.getElementById('score').textContent = score;
          break;
        }
      }
      // Controlla vittoria
      if (score >= maxScore) {
        gameOver = true;
        document.getElementById('status').textContent = ' – Hai vinto!';
      }
      // Controlla se il nemico ha catturato il giocatore dopo il movimento
      if (player.x === enemy.x && player.y === enemy.y) {
        gameOver = true;
        document.getElementById('status').textContent = ' – Alessia ti ha preso!';
      }
    }
  }

  // Trova la cella successiva per l'inseguimento del nemico con logica semplice:
  // Il nemico prova a ridurre la distanza di manhattan muovendosi prima lungo
  // l'asse con differenza maggiore. Se il movimento è bloccato da un muro, prova
  // l'altra direzione, altrimenti si muove casualmente.
  function getNextEnemyStep() {
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const preferences = [];
    // Calcola l'ordine delle priorità di spostamento
    if (Math.abs(dx) > Math.abs(dy)) {
      // Più distanza in x, muoviti orizzontalmente prima
      preferences.push({ x: Math.sign(dx), y: 0 });
      preferences.push({ x: 0, y: Math.sign(dy) });
    } else {
      // Più distanza in y, muoviti verticalmente prima
      preferences.push({ x: 0, y: Math.sign(dy) });
      preferences.push({ x: Math.sign(dx), y: 0 });
    }
    // Aggiungi le altre direzioni come backup (per evitare stalli)
    preferences.push({ x: -preferences[0].x, y: -preferences[0].y });
    preferences.push({ x: -preferences[1].x, y: -preferences[1].y });
    // Trova la prima direzione valida
    for (const dir of preferences) {
      const nx = enemy.x + dir.x;
      const ny = enemy.y + dir.y;
      if (
        nx >= 0 &&
        nx < cols &&
        ny >= 0 &&
        ny < rows &&
        grid[ny][nx] !== WALL
      ) {
        return { x: nx, y: ny };
      }
    }
    // Se tutte le direzioni sono bloccate, rimani fermo
    return { x: enemy.x, y: enemy.y };
  }

  // Ciclo principale di gioco: muove il nemico e ridisegna
  function gameLoop() {
    if (gameOver) {
      draw();
      return;
    }
    // Muove il nemico verso il giocatore
    const next = getNextEnemyStep();
    if (grid[next.y][next.x] !== WALL) {
      enemy.x = next.x;
      enemy.y = next.y;
    }
    // Controlla se il nemico ha catturato il giocatore
    if (enemy.x === player.x && enemy.y === player.y) {
      gameOver = true;
      document.getElementById('status').textContent = ' – Alessia ti ha preso!';
    }
    draw();
  }

  // Inizializza il gioco
  function init() {
    buildGrid();
    placeItems();
    // Aggiorna punteggio iniziale
    document.getElementById('score').textContent = score;
    // Avvia il loop di gioco a intervalli regolari
    setInterval(gameLoop, 300);
  }

  window.addEventListener('keydown', handleKey);
  // Avvia dopo che le immagini sono caricate
  let imagesLoaded = 0;
  [playerImg, enemyImg].forEach((img) => {
    img.onload = () => {
      imagesLoaded++;
      if (imagesLoaded === 2) {
        init();
      }
    };
  });
})();
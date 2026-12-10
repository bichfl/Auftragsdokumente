  function showEasterEgg() {
  const popup = document.getElementById('readme-popup');

  // Hintergrundfarbe merken
  const popupBackground = window.getComputedStyle(popup).backgroundColor;

  // Größe & Stil anpassen, Position bleibt
  popup.style.width = '800px';
  popup.style.height = 'auto';
  popup.style.maxWidth = 'none';

  // Spielfeld HTML einfügen
  popup.innerHTML = `
    <style>
      * { box-sizing: border-box; }

      #game {
        position: relative;
        width: 650px;
        height: 200px;
        border: 3px solid var(--button-color); /* optional: Rahmen auch grau */
        overflow: hidden;
        background: ${popupBackground};
        margin: 10px auto;
      }

      #player {
        position: absolute;
        width: 40px;
        height: 40px;
        background: var(--button-color); /* grau wie Buttons */
        bottom: 0;
        left: 50px;
        transition: bottom 0.3s, height 0.1s;
        display: flex;
        justify-content: center;
        align-items: center;
      }
      #player .logo { width: 16px; height: 16px; }

      .obstacle {
        position: absolute;
        right: -30px;
        animation-name: moveLeft;
        animation-timing-function: linear;
        animation-fill-mode: forwards;
        background: var(--button-color); /* grau wie Buttons */
      }

      @keyframes moveLeft {
        from { right: -30px; }
        to { right: 100%; }
      }

      /* --- Wichtig: höhere Spezifität, damit globale Button-Regeln NICHT gewinnen --- */
      #readme-popup .controls {
        margin-top: 10px;
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 12px;
        text-align: center;
        flex-wrap: nowrap;
      }

      #readme-popup .controls button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: auto !important;         /* globale width:100% überstimmen */
        padding: 20px 30px !important;  /* höher/breiter */
        font-size: 28px !important;     /* größere Pfeile */
        line-height: 1;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        background-color: var(--button-color);
        color: var(--button-text);
        transition: background-color 0.3s;
      }

      #readme-popup .controls button:hover {
        background-color: var(--button-hover);
      }

      #score {
        margin-top: 10px;
        font-size: 18px;
        text-align: center;
        color: black;
      }
    </style>

    <div id="game">
      <div id="player">
        <img src="https://www.peneder.com/assets/favicons/favicon-16x16.png" alt="Logo" class="logo">
      </div>
    </div>

    <div class="controls">
      <button onclick="jump()">↑</button>
      <button onclick="duck()">↓</button>
    </div>

    <div id="score">Punkte: 0</div>
  `;

  popup.style.display = 'block';

  // Spiellogik starten
  initGame();
}


function initGame() {
  const player = document.getElementById("player");
  const game = document.getElementById("game");
  const scoreDisplay = document.getElementById("score");

  let isJumping = false;
  let isDucking = false;
  let score = 0;

  window.jump = function() {
    if (isJumping || isDucking) return;
    isJumping = true;
    player.style.bottom = "100px";
    setTimeout(() => {
      player.style.bottom = "0";
      setTimeout(() => { isJumping = false; }, 300);
    }, 300);
  };

  window.duck = function() {
    if (isJumping || isDucking) return;
    isDucking = true;
    player.style.height = "20px";
    player.style.alignItems = "flex-end";
    setTimeout(() => {
      player.style.height = "40px";
      player.style.alignItems = "center";
      isDucking = false;
    }, 500);
  };

  function getSpeed() {
    const baseDuration = 3.0;
    const minDuration = 1.2;
    const speedUp = Math.min(score * 0.05, baseDuration - minDuration);
    return (baseDuration - speedUp).toFixed(2) + 's';
  }

  function spawnObstacle() {
    const obs = document.createElement("div");
    obs.classList.add("obstacle");

    const isHigh = Math.random() < 0.5;
    if (isHigh) {
      obs.style.height = "30px";
      obs.style.width = "30px";
      obs.style.bottom = "25px";
      obs.style.background = "var(--button-color)";
    } else {
      obs.style.height = "30px";
      obs.style.width = "20px";
      obs.style.bottom = "0";
      obs.style.background = "var(--button-color)";
    }

    obs.style.animationDuration = getSpeed();
    game.appendChild(obs);

    const obsInterval = setInterval(() => {
      const obsRect = obs.getBoundingClientRect();
      const playerRect = player.getBoundingClientRect();

      const verticalOverlap = playerRect.bottom > obsRect.top && playerRect.top < obsRect.bottom;
      const horizontalOverlap = obsRect.left < playerRect.right && obsRect.right > playerRect.left;

      if (horizontalOverlap && verticalOverlap) {
        alert("Game Over! Dein Punktestand: " + score);
        location.reload();
      }
    }, 20);

    obs.addEventListener("animationend", () => {
      clearInterval(obsInterval);
      obs.remove();
      score++;
      scoreDisplay.textContent = "Punkte: " + score;
    });
  }

  function startObstacleLoop() {
    const minDelay = 2000;
    const maxDelay = 3500;
    function loop() {
      spawnObstacle();
      const nextDelay = Math.random() * (maxDelay - minDelay) + minDelay;
      setTimeout(loop, nextDelay);
    }
    loop();
  }

  document.addEventListener("keydown", (e) => {
    if (e.code === "ArrowUp") jump();
    if (e.code === "ArrowDown") duck();
  });

  startObstacleLoop();
}


	let changelogClickCount = 0;
  let clickTimeout;

  document.addEventListener("click", function(e) {
    if (e.target.closest("#readme-popup h2")) {
      changelogClickCount++;
      clearTimeout(clickTimeout);
      clickTimeout = setTimeout(() => { changelogClickCount = 0; }, 2000);

      if (changelogClickCount >= 8) {
        showEasterEgg();
        changelogClickCount = 0;
      }
    } else if (!e.target.closest("#readme-popup")) {
      changelogClickCount = 0;
    }
  });
/**
   * Juego "¿Quién quiere ser erudito?" - Core Logic
   */

class QuienQuiereSerErudito {
  constructor() {
    this.games = [];
    this.currentEditingGameId = null;
    this.currentCreatorQuestions = [];
    
    // Gameplay States
    this.activeGame = null;
    this.gameSession = {
      players: [],
      timeLimit: 30,
      currentQuestionIndex: 0,
      currentPlayerIndex: 0,
      shuffledAnswers: [],
      correctAnswerIndex: -1,
      timerInterval: null,
      timeLeft: 0,
      wildcard5050UsedThisTurn: false,
      wildcardLlamadaUsedThisTurn: false,
      wildcardTiempoExtraUsedThisTurn: false
    };
    
    // Call Wildcard State
    this.callTimerSession = {
      timeLeft: 60,
      interval: null,
      isPaused: false
    };
    
    // Audios Setup
    this.audios = {
      pregunta: new Audio('Audios/Pregunta.mp3'),
      llamada: new Audio('Audios/Llamada.mp3'),
      correcta: new Audio('Audios/respuesta correcta.mp3'),
      incorrecta: new Audio('Audios/respuesta incorrecta.mp3'),
      final: new Audio('Audios/Final del juego.mp3')
    };
    this.isMuted = false;
    
    this.audios.pregunta.loop = true;
    this.audios.final.loop = true;
    
    // Tutorial slides configuration
    this.tutorialSlides = [
      {
        image: 'Tutorial/Imagen 1.png',
        text: 'Cuando empiece el juego, aparecerá un cuadro con la pregunta, y también las 4 opciones de respuestas que podrás escoger'
      },
      {
        image: 'Tutorial/Imagen 2.png',
        text: 'También aparecerá en la parte superior la siguiente información\n1.\tLa pregunta en la que están, el jugador que tiene el turno y los puntajes\n2.\tEl contador con el tiempo que tienes para responder\n3.\tLos comodines y los usos que tienen los comodines para cada jugador'
      },
      {
        image: 'Tutorial/Imagen 3.png',
        text: 'En cuanto los comodines, tenemos 3\n1.\t50/50: eliminara 2 opciones de respuesta para que puedas responder más fácil\n2.\tLlamada: tendrás 1 minuto para poder preguntar a una persona para pedir ayuda sobre la pregunta\n3.\tTiempo extra: Permite sumar 30 segundos al contador actual para tener más tiempo para responder'
      },
      {
        image: 'Tutorial/Imagen 4.png',
        text: 'Para la puntuación, funcionara de la siguiente manera: \n1.\tSi respondes correctamente sin usar comodines obtendrás 100 puntos\n2.\tSi responder correctamente, pero usando comodines la puntuación será la siguiente:\na.\t50/50: 75 puntos\nb.\tLlamada: 85 Puntos\nc.\tTiempo extra: 60 Puntos\n3.\tSi se usa más de un comodín, la puntuación será la del comodín con menos puntos\n4.\tSi se responde incorrectamente no tendrá puntos'
      }
    ];
    this.currentTutorialIndex = 0;
    
    this.init();
  }

  // Audio Playback Helpers
  playAudio(key, loop = false, restart = true) {
    const audio = this.audios[key];
    if (!audio) return;
    if (restart) {
      audio.currentTime = 0;
    }
    audio.loop = loop;
    audio.muted = this.isMuted;
    audio.play().catch(err => {
      console.warn(`Audio playback blocked or failed for ${key}:`, err);
    });
  }

  pauseAudio(key) {
    const audio = this.audios[key];
    if (audio) {
      audio.pause();
    }
  }

  stopAllAudios() {
    Object.values(this.audios).forEach(audio => {
      audio.pause();
      audio.currentTime = 0;
    });
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    
    // Update all audio elements muted property
    Object.values(this.audios).forEach(audio => {
      audio.muted = this.isMuted;
    });
    
    // Update the button icon/content
    const muteIcon = document.getElementById('mute-icon');
    if (muteIcon) {
      muteIcon.textContent = this.isMuted ? '🔇' : '🔊';
    }
  }

  showMenuConfirm() {
    // Pause main gameplay timer and question audio
    this.stopGameplayTimer();
    this.pauseAudio('pregunta');

    this.showConfirmModal(
      '¿Regresar al Menú Principal?',
      '<p style="font-size:1.1rem; text-align:center; line-height:1.5;">Si sales al menú principal, perderás la partida actual y todo tu progreso.</p>',
      () => {
        this.showMenu();
      },
      false,
      'Salir al Menú',
      'Continuar Jugando',
      false,
      () => {
        // Resume gameplay if they cancel
        this.playAudio('pregunta', true, false);
        if (this.gameSession.timeLeft > 0) {
          this.startGameplayTimer();
        }
      }
    );
  }

  init() {
    this.loadFromStorage();
    
    // Seed database if empty so the user can play right away
    if (this.games.length === 0) {
      this.seedDefaultGame();
    }
    
    // Initial view rendering
    this.renderSavedGames();
    this.renderTrashBin();
  }

  // LocalStorage helper methods
  loadFromStorage() {
    try {
      const stored = localStorage.getItem('erudito_games');
      if (stored) {
        this.games = JSON.parse(stored);
      } else {
        this.games = [];
      }
    } catch (e) {
      console.error("Error reading from localStorage:", e);
      this.games = [];
    }
  }

  saveToStorage() {
    try {
      localStorage.setItem('erudito_games', JSON.stringify(this.games));
    } catch (e) {
      console.error("Error writing to localStorage:", e);
    }
  }

  seedDefaultGame() {
    const defaultGame = {
      id: 'default_game_1',
      title: 'Cultura General (Demo)',
      questions: [
        {
          question: '¿Cuál es el lugar más frío de la Tierra?',
          correct: 'La Antártida',
          incorrect: ['El Desierto de Sahara', 'Rusia (Siberia)', 'El Polo Norte']
        },
        {
          question: '¿Quién escribió la célebre novela colombiana "Cien años de soledad"?',
          correct: 'Gabriel García Márquez',
          incorrect: ['Mario Vargas Llosa', 'Julio Cortázar', 'Jorge Luis Borges']
        },
        {
          question: '¿Qué país tiene una forma geográfica similar a una bota?',
          correct: 'Italia',
          incorrect: ['España', 'Grecia', 'Portugal']
        },
        {
          question: '¿Cuál es el río más largo y caudaloso del mundo?',
          correct: 'El Amazonas',
          incorrect: ['El Nilo', 'El Misisipi', 'El Yangtsé']
        },
        {
          question: '¿Qué elemento químico de la tabla periódica tiene el símbolo Au?',
          correct: 'Oro',
          incorrect: ['Plata', 'Cobre', 'Aluminio']
        }
      ],
      limit5050: 1,
      limitLlamada: 1,
      limitTiempoExtra: 1,
      deleted: false,
      createdAt: new Date().toISOString()
    };
    
    this.games.push(defaultGame);
    this.saveToStorage();
  }

  // Navigation / Views Routing
  switchView(viewId) {
    // Hide all views
    document.querySelectorAll('.view').forEach(view => {
      view.classList.remove('active');
    });
    
    // Show target view
    const target = document.getElementById(viewId);
    if (target) {
      target.classList.add('active');
    }
    
    // Window scroll to top
    window.scrollTo(0, 0);
  }

  showMenu() {
    this.stopAllAudios();
    this.switchView('view-menu');
    this.stopGameplayTimer();
    this.closeCallTimer(false);
  }

  // --- GAME CREATOR ENGINE ---
  showCreator(gameId = null) {
    const titleInput = document.getElementById('input-game-title');
    const heading = document.getElementById('creator-title-heading');
    const questionsContainer = document.getElementById('creator-questions-list');
    
    questionsContainer.innerHTML = '';
    
    if (gameId) {
      // Edit mode
      this.currentEditingGameId = gameId;
      const game = this.games.find(g => g.id === gameId);
      heading.textContent = 'Editar juego';
      titleInput.value = game.title;
      
      // Load questions
      game.questions.forEach((q, idx) => {
        this.addQuestionDOM(idx + 1, q.question, q.correct, q.incorrect);
      });
      
      // Setup limits in spinners
      document.getElementById('spinner-5050').textContent = game.limit5050;
      document.getElementById('spinner-llamada').textContent = game.limitLlamada;
      document.getElementById('spinner-tiempo-extra').textContent = game.limitTiempoExtra !== undefined ? game.limitTiempoExtra : 1;
    } else {
      // Create mode
      this.currentEditingGameId = null;
      heading.textContent = 'Crear juego';
      titleInput.value = '';
      
      // Set defaults for spinners
      document.getElementById('spinner-5050').textContent = '1';
      document.getElementById('spinner-llamada').textContent = '1';
      document.getElementById('spinner-tiempo-extra').textContent = '1';
      
      // Add first empty question card
      this.addQuestionDOM(1);
    }
    
    this.switchView('view-creator-questions');
    this.updateCreatorRemoveButtons();
  }

  addQuestionDOM(number, question = '', correct = '', incorrects = ['', '', '']) {
    const container = document.getElementById('creator-questions-list');
    
    const card = document.createElement('div');
    card.className = 'question-card';
    card.dataset.index = number;
    card.innerHTML = `
      <div class="question-card-header">
        <span class="question-card-title">Pregunta <span class="q-num">${number}</span></span>
        <button class="btn-remove-q" onclick="app.creatorRemoveQuestion(this)">
          &#128465; Eliminar
        </button>
      </div>
      <div class="form-group">
        <label>Pregunta</label>
        <input type="text" class="form-control q-text" placeholder="Escribe la pregunta..." value="${this.escapeHtml(question)}" required>
      </div>
      <div class="form-group" style="margin-left: 15px;">
        <label style="color: var(--accent-success);">Respuesta Correcta</label>
        <input type="text" class="form-control q-correct" placeholder="Escribe la respuesta correcta..." value="${this.escapeHtml(correct)}" required>
      </div>
      <div class="form-group" style="margin-left: 15px;">
        <label style="color: var(--text-muted);">Respuesta Incorrecta 1</label>
        <input type="text" class="form-control q-inc-1" placeholder="Opción incorrecta 1..." value="${this.escapeHtml(incorrects[0])}" required>
      </div>
      <div class="form-group" style="margin-left: 15px;">
        <label style="color: var(--text-muted);">Respuesta Incorrecta 2</label>
        <input type="text" class="form-control q-inc-2" placeholder="Opción incorrecta 2..." value="${this.escapeHtml(incorrects[1])}" required>
      </div>
      <div class="form-group" style="margin-left: 15px;">
        <label style="color: var(--text-muted);">Respuesta Incorrecta 3</label>
        <input type="text" class="form-control q-inc-3" placeholder="Opción incorrecta 3..." value="${this.escapeHtml(incorrects[2])}" required>
      </div>
    `;
    
    container.appendChild(card);
    container.scrollTop = container.scrollHeight;
    this.updateCreatorRemoveButtons();
  }

  creatorAddQuestion() {
    const list = document.getElementById('creator-questions-list');
    const nextNum = list.children.length + 1;
    this.addQuestionDOM(nextNum);
  }

  creatorRemoveQuestion(button) {
    const card = button.closest('.question-card');
    card.remove();
    this.renumberCreatorQuestions();
    this.updateCreatorRemoveButtons();
  }

  renumberCreatorQuestions() {
    const cards = document.querySelectorAll('#creator-questions-list .question-card');
    cards.forEach((card, idx) => {
      const number = idx + 1;
      card.dataset.index = number;
      card.querySelector('.q-num').textContent = number;
    });
  }

  updateCreatorRemoveButtons() {
    const cards = document.querySelectorAll('#creator-questions-list .question-card');
    cards.forEach(card => {
      const removeBtn = card.querySelector('.btn-remove-q');
      if (cards.length <= 1) {
        removeBtn.style.display = 'none';
      } else {
        removeBtn.style.display = 'flex';
      }
    });
  }

  creatorGoToWildcards() {
    const title = document.getElementById('input-game-title').value.trim();
    if (!title) {
      alert('Por favor, escribe un título para el juego.');
      document.getElementById('input-game-title').focus();
      return;
    }

    const cards = document.querySelectorAll('#creator-questions-list .question-card');
    const parsedQuestions = [];
    let isValid = true;

    cards.forEach(card => {
      const question = card.querySelector('.q-text').value.trim();
      const correct = card.querySelector('.q-correct').value.trim();
      const inc1 = card.querySelector('.q-inc-1').value.trim();
      const inc2 = card.querySelector('.q-inc-2').value.trim();
      const inc3 = card.querySelector('.q-inc-3').value.trim();

      if (!question || !correct || !inc1 || !inc2 || !inc3) {
        isValid = false;
        card.style.border = '2px solid var(--accent-error)';
      } else {
        card.style.border = '1px solid rgba(255, 255, 255, 0.08)';
        parsedQuestions.push({
          question,
          correct,
          incorrect: [inc1, inc2, inc3]
        });
      }
    });

    if (!isValid) {
      alert('Por favor, completa todos los campos de las preguntas antes de continuar. Las incompletas han sido resaltadas en rojo.');
      return;
    }

    this.currentCreatorQuestions = parsedQuestions;
    this.switchView('view-creator-wildcards');
  }

  creatorBackToQuestions() {
    this.switchView('view-creator-questions');
  }

  changeWildcardLimit(field, change) {
    let spanId;
    if (field === 'limit5050') {
      spanId = 'spinner-5050';
    } else if (field === 'limitLlamada') {
      spanId = 'spinner-llamada';
    } else if (field === 'limitTiempoExtra') {
      spanId = 'spinner-tiempo-extra';
    }
    const span = document.getElementById(spanId);
    let val = parseInt(span.textContent, 10);
    val += change;
    if (val < 0) val = 0;
    if (val > 10) val = 10;
    span.textContent = val;
  }

  saveGame() {
    const title = document.getElementById('input-game-title').value.trim();
    const limit5050 = parseInt(document.getElementById('spinner-5050').textContent, 10);
    const limitLlamada = parseInt(document.getElementById('spinner-llamada').textContent, 10);
    const limitTiempoExtra = parseInt(document.getElementById('spinner-tiempo-extra').textContent, 10);
    
    if (this.currentEditingGameId) {
      // Update existing
      const gameIdx = this.games.findIndex(g => g.id === this.currentEditingGameId);
      if (gameIdx !== -1) {
        this.games[gameIdx].title = title;
        this.games[gameIdx].questions = this.currentCreatorQuestions;
        this.games[gameIdx].limit5050 = limit5050;
        this.games[gameIdx].limitLlamada = limitLlamada;
        this.games[gameIdx].limitTiempoExtra = limitTiempoExtra;
      }
    } else {
      // Create new
      const newGame = {
        id: 'game_' + Date.now(),
        title: title,
        questions: this.currentCreatorQuestions,
        limit5050: limit5050,
        limitLlamada: limitLlamada,
        limitTiempoExtra: limitTiempoExtra,
        deleted: false,
        createdAt: new Date().toISOString()
      };
      this.games.push(newGame);
    }
    
    this.saveToStorage();
    this.renderSavedGames();
    this.renderTrashBin();
    this.showSavedGames();
  }

  // --- SAVED GAMES ENGINE ---
  showSavedGames() {
    this.renderSavedGames();
    this.switchView('view-saved-games');
  }

  renderSavedGames() {
    const list = document.getElementById('saved-games-list');
    const counter = document.getElementById('saved-games-count');
    list.innerHTML = '';
    
    const activeGames = this.games.filter(g => !g.deleted);
    counter.textContent = `${activeGames.length} ${activeGames.length === 1 ? 'juego' : 'juegos'}`;
    
    if (activeGames.length === 0) {
      list.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-muted);">
          <p style="margin-bottom: 15px;">No tienes juegos guardados en este momento.</p>
          <button class="btn btn-blue" onclick="app.showCreator()">¡Crea tu primer juego!</button>
        </div>
      `;
      return;
    }
    
    activeGames.forEach(game => {
      const card = document.createElement('div');
      card.className = 'game-box';
      card.innerHTML = `
        <div>
          <h3 class="game-box-title">${this.escapeHtml(game.title)}</h3>
          <div class="game-box-meta">
            <span>Preguntas: <strong>${game.questions.length}</strong></span>
            <span>Comodines: <strong>50/50 (${game.limit5050}), Llamada (${game.limitLlamada}), Tiempo Extra (${game.limitTiempoExtra !== undefined ? game.limitTiempoExtra : 1})</strong></span>
          </div>
        </div>
        <div class="game-box-actions">
          <button class="btn btn-success" onclick="app.lobbyConfigureGame('${game.id}')">Jugar</button>
          <button class="btn btn-blue" onclick="app.showCreator('${game.id}')">Editar</button>
          <button class="btn btn-danger" onclick="app.moveGameToTrash('${game.id}')">Eliminar</button>
        </div>
      `;
      list.appendChild(card);
    });
  }

  moveGameToTrash(gameId) {
    const game = this.games.find(g => g.id === gameId);
    if (game) {
      game.deleted = true;
      this.saveToStorage();
      this.renderSavedGames();
      this.renderTrashBin();
    }
  }

  // --- TRASH BIN ENGINE ---
  showTrashBin() {
    this.renderTrashBin();
    this.switchView('view-trash-bin');
  }

  renderTrashBin() {
    const list = document.getElementById('trash-games-list');
    list.innerHTML = '';
    
    const trashedGames = this.games.filter(g => g.deleted);
    const emptyBtn = document.getElementById('btn-empty-trash');
    
    if (trashedGames.length === 0) {
      emptyBtn.style.display = 'none';
      list.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-muted);">
          La papelera de reciclaje está vacía.
        </div>
      `;
      return;
    }
    
    emptyBtn.style.display = 'inline-flex';
    
    trashedGames.forEach(game => {
      const card = document.createElement('div');
      card.className = 'trash-box';
      card.innerHTML = `
        <div>
          <h3 class="game-box-title" style="color: var(--text-muted);">${this.escapeHtml(game.title)}</h3>
          <div class="game-box-meta">
            <span>Preguntas: <strong>${game.questions.length}</strong></span>
          </div>
        </div>
        <div class="trash-actions">
          <button class="btn" onclick="app.visualizeTrashedGame('${game.id}')">Visualizar</button>
          <button class="btn btn-success" onclick="app.restoreGameFromTrash('${game.id}')">Restaurar</button>
          <button class="btn btn-danger" onclick="app.confirmDeletePermanently('${game.id}')">Eliminar</button>
        </div>
      `;
      list.appendChild(card);
    });
  }

  restoreGameFromTrash(gameId) {
    const game = this.games.find(g => g.id === gameId);
    if (game) {
      game.deleted = false;
      this.saveToStorage();
      this.renderSavedGames();
      this.renderTrashBin();
    }
  }

  confirmDeletePermanently(gameId) {
    const game = this.games.find(g => g.id === gameId);
    if (!game) return;
    
    this.showConfirmModal(
      '¿Eliminar juego permanentemente?',
      `Estás a punto de borrar el juego <strong>"${this.escapeHtml(game.title)}"</strong> de forma permanente.<br>Esta acción no se puede deshacer.`,
      () => {
        this.games = this.games.filter(g => g.id !== gameId);
        this.saveToStorage();
        this.renderTrashBin();
      }
    );
  }

  confirmEmptyTrash() {
    this.showConfirmModal(
      '¿Vaciar papelera de reciclaje?',
      'Se eliminarán de forma permanente todos los juegos en la papelera.<br>Esta acción no se puede deshacer.',
      () => {
        this.games = this.games.filter(g => !g.deleted);
        this.saveToStorage();
        this.renderTrashBin();
      }
    );
  }

  visualizeTrashedGame(gameId) {
    const game = this.games.find(g => g.id === gameId);
    if (!game) return;
    
    let htmlContent = `<div class="view-only-list custom-scroll">`;
    game.questions.forEach((q, idx) => {
      htmlContent += `
        <div class="view-only-item">
          <div class="view-only-q">${idx + 1}. ${this.escapeHtml(q.question)}</div>
          <div class="view-only-a correct-ans">&#10004; ${this.escapeHtml(q.correct)}</div>
          ${q.incorrect.map(inc => `<div class="view-only-a incorrect-ans">&#10008; ${this.escapeHtml(inc)}</div>`).join('')}
        </div>
      `;
    });
    htmlContent += `</div>`;
    
    this.showConfirmModal(
      `Visualizando: ${this.escapeHtml(game.title)}`,
      htmlContent,
      null, // No confirm action, makes it an OK button basically
      true  // View mode
    );
  }

  // --- GAMEPLAY CONFIG / LOBBY ENGINE ---
  lobbyConfigureGame(gameId) {
    this.activeGame = this.games.find(g => g.id === gameId);
    if (!this.activeGame) return;
    
    document.getElementById('lobby-game-title').textContent = this.activeGame.title;
    document.getElementById('lobby-players-value').textContent = '1';
    
    // Default values
    document.getElementById('input-level-time').value = '30';
    
    this.renderLobbyPlayers(1);
    this.switchView('view-lobby-config');
  }

  changeLobbyPlayers(change) {
    const span = document.getElementById('lobby-players-value');
    let val = parseInt(span.textContent, 10);
    val += change;
    if (val < 1) val = 1;
    if (val > 10) val = 10;
    span.textContent = val;
    this.renderLobbyPlayers(val);
  }

  renderLobbyPlayers(count) {
    const container = document.getElementById('lobby-players-names-list');
    container.innerHTML = '';
    
    for (let i = 1; i <= count; i++) {
      const row = document.createElement('div');
      row.className = 'player-input-row';
      row.innerHTML = `
        <span class="player-label">Jugador ${i}</span>
        <input type="text" class="form-control player-lobby-name" placeholder="Nombre del Jugador ${i}" value="Jugador ${i}" required>
      `;
      container.appendChild(row);
    }
  }

  startGamePlay() {
    if (!this.activeGame) return;
    
    const timeLimitInput = document.getElementById('input-level-time');
    let timeLimit = parseInt(timeLimitInput.value, 10);
    if (isNaN(timeLimit) || timeLimit < 5) timeLimit = 30; // safety validation
    
    const nameInputs = document.querySelectorAll('#lobby-players-names-list .player-lobby-name');
    const players = [];
    
    let hasEmpty = false;
    nameInputs.forEach((input, index) => {
      const name = input.value.trim();
      if (!name) {
        hasEmpty = true;
        input.style.borderColor = 'var(--accent-error)';
      } else {
        input.style.borderColor = 'rgba(255, 255, 255, 0.15)';
        players.push({
          name: name,
          score: 0,
          uses5050: this.activeGame.limit5050,
          usesLlamada: this.activeGame.limitLlamada,
          usesTiempoExtra: this.activeGame.limitTiempoExtra !== undefined ? this.activeGame.limitTiempoExtra : 1
        });
      }
    });
    
    if (hasEmpty) {
      alert('Por favor, ingresa los nombres de todos los jugadores.');
      return;
    }
    
    // Initialize session
    this.gameSession = {
      players: players,
      timeLimit: timeLimit,
      currentQuestionIndex: 0,
      currentPlayerIndex: 0,
      shuffledAnswers: [],
      correctAnswerIndex: -1,
      timerInterval: null,
      timeLeft: 0,
      wildcard5050UsedThisTurn: false,
      wildcardLlamadaUsedThisTurn: false,
      wildcardTiempoExtraUsedThisTurn: false,
      selectedAnswerIndex: null
    };
    
    // Check if tutorial is selected
    const showTutorial = document.getElementById('input-lobby-tutorial').checked;
    if (showTutorial) {
      this.showTutorial();
    } else {
      this.startCountdown();
    }
  }

  showTutorial() {
    this.currentTutorialIndex = 0;
    this.renderTutorialStep();
    this.switchView('view-tutorial');
  }

  renderTutorialStep() {
    const slide = this.tutorialSlides[this.currentTutorialIndex];
    document.getElementById('tutorial-image').src = slide.image;
    document.getElementById('tutorial-text').innerText = slide.text;
    document.getElementById('tutorial-step-indicator').textContent = `Paso ${this.currentTutorialIndex + 1} de ${this.tutorialSlides.length}`;
    
    const prevBtn = document.getElementById('btn-tutorial-prev');
    const nextBtn = document.getElementById('btn-tutorial-next');
    const playBtn = document.getElementById('btn-tutorial-play');
    
    // Previous button should be hidden on first slide
    if (this.currentTutorialIndex === 0) {
      prevBtn.style.visibility = 'hidden';
    } else {
      prevBtn.style.visibility = 'visible';
    }
    
    // Next/Play buttons handling
    if (this.currentTutorialIndex === this.tutorialSlides.length - 1) {
      nextBtn.style.display = 'none';
      playBtn.style.display = 'inline-flex';
    } else {
      nextBtn.style.display = 'inline-flex';
      playBtn.style.display = 'none';
    }
  }

  prevTutorialStep() {
    if (this.currentTutorialIndex > 0) {
      this.currentTutorialIndex--;
      this.renderTutorialStep();
    }
  }

  nextTutorialStep() {
    if (this.currentTutorialIndex < this.tutorialSlides.length - 1) {
      this.currentTutorialIndex++;
      this.renderTutorialStep();
    }
  }

  startCountdown() {
    this.switchView('view-countdown');
    let count = 5;
    const numDisplay = document.getElementById('countdown-number-display');
    numDisplay.textContent = count;
    
    // Clear and restart animation
    numDisplay.style.animation = 'none';
    numDisplay.offsetHeight; /* trigger reflow */
    numDisplay.style.animation = '';
    
    const interval = setInterval(() => {
      count--;
      if (count > 0) {
        numDisplay.textContent = count;
        numDisplay.style.animation = 'none';
        numDisplay.offsetHeight; /* trigger reflow */
        numDisplay.style.animation = '';
      } else if (count === 0) {
        numDisplay.textContent = '¡Ya!';
        numDisplay.style.animation = 'none';
        numDisplay.offsetHeight; /* trigger reflow */
        numDisplay.style.animation = '';
      } else {
        clearInterval(interval);
        this.loadQuestionTurn();
        this.switchView('view-gameplay');
      }
    }, 1000);
  }

  loadQuestionTurn() {
    const session = this.gameSession;
    const qIndex = session.currentQuestionIndex;
    const pIndex = session.currentPlayerIndex;
    const player = session.players[pIndex];
    const q = this.activeGame.questions[qIndex];
    
    // 1. Update text fields in HUD
    document.getElementById('gameplay-question-num').textContent = `Pregunta ${qIndex + 1} de ${this.activeGame.questions.length}`;
    document.getElementById('gameplay-player-name').textContent = player.name;
    document.getElementById('gameplay-player-score').textContent = `Puntos: ${player.score}`;
    
    // 2. Setup Wildcard HUD buttons
    const btn5050 = document.getElementById('btn-use-5050');
    const btnLlamada = document.getElementById('btn-use-llamada');
    const btnTiempoExtra = document.getElementById('btn-use-tiempo-extra');
    
    btn5050.disabled = player.uses5050 <= 0;
    btn5050.querySelector('#label-uses-5050').textContent = `Usos: ${player.uses5050}`;
    
    btnLlamada.disabled = player.usesLlamada <= 0;
    btnLlamada.querySelector('#label-uses-llamada').textContent = `Usos: ${player.usesLlamada}`;
    
    if (btnTiempoExtra) {
      btnTiempoExtra.disabled = player.usesTiempoExtra <= 0;
      btnTiempoExtra.querySelector('#label-uses-tiempo-extra').textContent = `Usos: ${player.usesTiempoExtra !== undefined ? player.usesTiempoExtra : 1}`;
    }
    
    session.wildcard5050UsedThisTurn = false;
    session.wildcardLlamadaUsedThisTurn = false;
    session.wildcardTiempoExtraUsedThisTurn = false;
    session.selectedAnswerIndex = null;
    
    // 3. Render Question text
    document.getElementById('gameplay-question-text').textContent = q.question;
    
    // 4. Shuffle Answers
    const answers = [q.correct, ...q.incorrect];
    session.shuffledAnswers = this.shuffleArray([...answers]);
    session.correctAnswerIndex = session.shuffledAnswers.indexOf(q.correct);
    
    // 5. Render Options Grid
    const answersContainer = document.getElementById('gameplay-answers-container');
    answersContainer.innerHTML = '';
    
    const letters = ['A', 'B', 'C', 'D'];
    session.shuffledAnswers.forEach((ans, idx) => {
      const btn = document.createElement('button');
      btn.className = 'answer-option';
      btn.onclick = () => this.selectAnswer(idx);
      btn.innerHTML = `
        <span class="answer-letter">${letters[idx]}</span>
        <span class="answer-text">${this.escapeHtml(ans)}</span>
      `;
      answersContainer.appendChild(btn);
    });
    
    // 6. Start Timer and Play Audio
    this.stopAllAudios();
    this.playAudio('pregunta', true, true);
    this.startGameplayTimer(true);
  }

  startGameplayTimer(resetTime = false) {
    this.stopGameplayTimer(); // clear any running
    
    const session = this.gameSession;
    if (resetTime) {
      session.timeLeft = session.timeLimit;
    }
    
    const numDisplay = document.getElementById('gameplay-timer-num');
    const fillBar = document.getElementById('gameplay-timer-bar');
    
    numDisplay.textContent = session.timeLeft;
    
    const initialPercent = (session.timeLeft / session.timeLimit) * 100;
    fillBar.style.width = `${initialPercent}%`;
    
    if (initialPercent > 50) {
      fillBar.style.backgroundColor = 'var(--blue-primary)';
      fillBar.style.boxShadow = '0 0 8px var(--blue-primary)';
    } else if (initialPercent > 20) {
      fillBar.style.backgroundColor = 'var(--accent-warning)';
      fillBar.style.boxShadow = '0 0 8px var(--accent-warning)';
    } else {
      fillBar.style.backgroundColor = 'var(--accent-error)';
      fillBar.style.boxShadow = '0 0 8px var(--accent-error)';
    }
    
    session.timerInterval = setInterval(() => {
      session.timeLeft--;
      numDisplay.textContent = session.timeLeft;
      
      const percent = (session.timeLeft / session.timeLimit) * 100;
      fillBar.style.width = `${percent}%`;
      
      // Adapt color based on time remaining
      if (percent > 50) {
        fillBar.style.backgroundColor = 'var(--blue-primary)';
        fillBar.style.boxShadow = '0 0 8px var(--blue-primary)';
      } else if (percent > 20) {
        fillBar.style.backgroundColor = 'var(--accent-warning)';
        fillBar.style.boxShadow = '0 0 8px var(--accent-warning)';
      } else {
        fillBar.style.backgroundColor = 'var(--accent-error)';
        fillBar.style.boxShadow = '0 0 8px var(--accent-error)';
      }
      
      if (session.timeLeft <= 0) {
        this.stopGameplayTimer();
        this.handleTimeout();
      }
    }, 1000);
  }

  stopGameplayTimer() {
    if (this.gameSession.timerInterval) {
      clearInterval(this.gameSession.timerInterval);
      this.gameSession.timerInterval = null;
    }
  }

  useWildcard5050() {
    const session = this.gameSession;
    const player = session.players[session.currentPlayerIndex];
    
    if (player.uses5050 <= 0 || session.wildcard5050UsedThisTurn) return;
    
    player.uses5050--;
    session.wildcard5050UsedThisTurn = true;
    
    // Update HUD
    const btn5050 = document.getElementById('btn-use-5050');
    btn5050.disabled = true;
    btn5050.querySelector('#label-uses-5050').textContent = `Usos: ${player.uses5050}`;
    
    // Eliminate exactly 2 incorrect answers
    const correctIdx = session.correctAnswerIndex;
    const incorrectIndexes = [];
    
    session.shuffledAnswers.forEach((ans, idx) => {
      if (idx !== correctIdx) {
        incorrectIndexes.push(idx);
      }
    });
    
    // Pick 2 random incorrect indexes to hide
    const toHide = this.shuffleArray(incorrectIndexes).slice(0, 2);
    
    // Hide them in DOM
    const answerButtons = document.querySelectorAll('#gameplay-answers-container .answer-option');
    toHide.forEach(idx => {
      answerButtons[idx].classList.add('hidden-option');
    });
  }

  useWildcardLlamada() {
    const session = this.gameSession;
    const player = session.players[session.currentPlayerIndex];
    
    if (player.usesLlamada <= 0) return;
    
    player.usesLlamada--;
    session.wildcardLlamadaUsedThisTurn = true;
    
    // Update HUD
    const btnLlamada = document.getElementById('btn-use-llamada');
    btnLlamada.disabled = true;
    btnLlamada.querySelector('#label-uses-llamada').textContent = `Usos: ${player.usesLlamada}`;
    
    // Pause main game timer
    this.stopGameplayTimer();
    
    // Launch overlay with 1-minute countdown
    this.openCallTimer();
  }

  useWildcardTiempoExtra() {
    const session = this.gameSession;
    const player = session.players[session.currentPlayerIndex];
    
    if (player.usesTiempoExtra <= 0) return;
    
    player.usesTiempoExtra--;
    session.wildcardTiempoExtraUsedThisTurn = true;
    
    // Update HUD
    const btnTiempoExtra = document.getElementById('btn-use-tiempo-extra');
    if (btnTiempoExtra) {
      btnTiempoExtra.disabled = true;
      btnTiempoExtra.querySelector('#label-uses-tiempo-extra').textContent = `Usos: ${player.usesTiempoExtra}`;
    }
    
    // Add 30 seconds
    session.timeLeft += 30;
    session.timeLimit = Math.max(session.timeLimit, session.timeLeft);
    
    // Update displays immediately
    const numDisplay = document.getElementById('gameplay-timer-num');
    const fillBar = document.getElementById('gameplay-timer-bar');
    if (numDisplay) numDisplay.textContent = session.timeLeft;
    if (fillBar) {
      const percent = (session.timeLeft / session.timeLimit) * 100;
      fillBar.style.width = `${percent}%`;
    }
  }

  // --- CALL COUNTDOWN ENGINE ---
  openCallTimer() {
    const overlay = document.getElementById('overlay-call-wildcard');
    overlay.classList.add('active');
    
    this.callTimerSession = {
      timeLeft: 60,
      interval: null,
      isPaused: false
    };
    
    document.getElementById('call-timer-display').textContent = '60';
    this.updateCallProgressSVG(60);
    
    const pauseIcon = document.getElementById('call-pause-icon');
    pauseIcon.innerHTML = '&#10074;&#10074;'; // pause icon
    
    // Pause question audio and play call audio from the beginning
    this.pauseAudio('pregunta');
    this.playAudio('llamada', false, true);
    
    this.startCallTimerCountdown();
  }

  startCallTimerCountdown() {
    if (this.callTimerSession.interval) {
      clearInterval(this.callTimerSession.interval);
    }
    
    this.callTimerSession.interval = setInterval(() => {
      if (this.callTimerSession.isPaused) return;
      
      this.callTimerSession.timeLeft--;
      document.getElementById('call-timer-display').textContent = this.callTimerSession.timeLeft;
      this.updateCallProgressSVG(this.callTimerSession.timeLeft);
      
      if (this.callTimerSession.timeLeft <= 0) {
        clearInterval(this.callTimerSession.interval);
        
        // Pause the call audio immediately
        this.pauseAudio('llamada');
        
        // Show modal "Fin de la llamada" with "Continuar jugando" button
        this.showConfirmModal(
          'Fin de la llamada',
          '<p style="font-size:1.15rem; text-align:center; line-height:1.5;">El tiempo del comodín de llamada ha finalizado.</p>',
          () => {
            this.closeCallTimer();
          },
          false,
          'Continuar jugando',
          '',
          true
        );
      }
    }, 1000);
  }

  updateCallProgressSVG(seconds) {
    const circle = document.getElementById('call-timer-circle');
    const radius = 72;
    const circumference = 2 * Math.PI * radius; // 452.389
    const offset = circumference - (seconds / 60) * circumference;
    circle.style.strokeDashoffset = offset;
  }

  toggleCallTimer() {
    this.callTimerSession.isPaused = !this.callTimerSession.isPaused;
    const pauseIcon = document.getElementById('call-pause-icon');
    
    if (this.callTimerSession.isPaused) {
      pauseIcon.innerHTML = '&#9654;'; // play triangle
      this.pauseAudio('llamada');
    } else {
      pauseIcon.innerHTML = '&#10074;&#10074;'; // pause bars
      this.playAudio('llamada', false, false); // Resume call audio from where it was
    }
  }

  closeCallTimer(resumeGame = true) {
    if (this.callTimerSession.interval) {
      clearInterval(this.callTimerSession.interval);
      this.callTimerSession.interval = null;
    }
    
    const overlay = document.getElementById('overlay-call-wildcard');
    overlay.classList.remove('active');
    
    // Pause call audio
    this.pauseAudio('llamada');
    
    if (resumeGame) {
      // Resume question audio
      this.playAudio('pregunta', true, false); // Resume question audio without resetting currentTime
      
      // Resume game timer
      if (this.gameSession.timeLeft > 0) {
        this.startGameplayTimer();
      }
    }
  }

  // --- ANSWERS SELECTION ENGINE ---
  selectAnswer(selectedIdx) {
    const session = this.gameSession;
    if (session.selectedAnswerIndex !== null) return; // double-click protection
    
    this.stopGameplayTimer();
    session.selectedAnswerIndex = selectedIdx;
    
    // Pause question audio immediately
    this.pauseAudio('pregunta');
    
    const buttons = document.querySelectorAll('#gameplay-answers-container .answer-option');
    buttons[selectedIdx].classList.add('selected');
    
    // Turn off option hover transitions
    buttons.forEach(btn => btn.style.pointerEvents = 'none');
    
    setTimeout(() => {
      const isCorrect = (selectedIdx === session.correctAnswerIndex);
      const player = session.players[session.currentPlayerIndex];
      const q = this.activeGame.questions[session.currentQuestionIndex];
      
      if (isCorrect) {
        buttons[selectedIdx].classList.add('correct');
        
        let pointsGained = 100;
        if (session.wildcardTiempoExtraUsedThisTurn) {
          pointsGained = 60;
        } else if (session.wildcard5050UsedThisTurn) {
          pointsGained = 75;
        } else if (session.wildcardLlamadaUsedThisTurn) {
          pointsGained = 85;
        }
        
        player.score += pointsGained;
        this.playAudio('correcta', false, true);
        this.showIntermission(true, player.name, pointsGained, q.correct);
      } else {
        buttons[selectedIdx].classList.add('incorrect');
        buttons[session.correctAnswerIndex].classList.add('correct');
        this.playAudio('incorrecta', false, true);
        this.showIntermission(false, player.name, 0, q.correct);
      }
    }, 1200);
  }

  handleTimeout() {
    const session = this.gameSession;
    session.selectedAnswerIndex = -1; // timed out
    
    // Pause question audio immediately
    this.pauseAudio('pregunta');
    
    const buttons = document.querySelectorAll('#gameplay-answers-container .answer-option');
    buttons.forEach(btn => btn.style.pointerEvents = 'none');
    
    // Highlight correct answer
    buttons[session.correctAnswerIndex].classList.add('correct');
    
    // Play incorrect audio for timeout
    this.playAudio('incorrecta', false, true);
    
    const player = session.players[session.currentPlayerIndex];
    const q = this.activeGame.questions[session.currentQuestionIndex];
    
    setTimeout(() => {
      this.showIntermission(false, player.name, 0, q.correct, true);
    }, 1500);
  }

  // --- SCOREBOARD / TURN INTERMISSION VIEW ---
  showIntermission(isCorrect, playerName, pointsGained, correctText, isTimeout = false) {
    const banner = document.getElementById('intermission-result-banner');
    const summary = document.getElementById('intermission-summary-text');
    const correctReveal = document.getElementById('intermission-correct-answer-reveal');
    
    if (isCorrect) {
      banner.className = 'result-banner success';
      banner.textContent = '¡Respuesta Correcta!';
      summary.innerHTML = `El erudito <strong>${this.escapeHtml(playerName)}</strong> respondió correctamente y gana <strong>${pointsGained}</strong> puntos.`;
    } else {
      banner.className = 'result-banner error';
      banner.textContent = isTimeout ? '¡Se acabó el tiempo!' : '¡Respuesta Incorrecta!';
      summary.innerHTML = isTimeout 
        ? `El tiempo de <strong>${this.escapeHtml(playerName)}</strong> expiró. No suma puntos en esta ronda.`
        : `El erudito <strong>${this.escapeHtml(playerName)}</strong> ha fallado. No suma puntos.`;
    }
    
    correctReveal.innerHTML = `La respuesta correcta era: <strong>${this.escapeHtml(correctText)}</strong>`;
    
    // Render current leaderboard list
    const scoresContainer = document.getElementById('intermission-scores-list');
    scoresContainer.innerHTML = '';
    
    // Sort players by score
    const sorted = [...this.gameSession.players].sort((a, b) => b.score - a.score);
    
    sorted.forEach((player, idx) => {
      const item = document.createElement('div');
      item.className = 'score-item';
      
      // Highlight row if player is active
      const isActive = (player.name === this.gameSession.players[this.gameSession.currentPlayerIndex].name);
      if (isActive) {
        item.classList.add('active-player-score-item');
      }
      
      item.innerHTML = `
        <span class="score-rank">${idx + 1}º</span>
        <span class="score-name">${this.escapeHtml(player.name)} ${isActive ? '<span style="color:var(--gold-primary);font-size:0.75rem;margin-left:5px;">(Turno activo)</span>' : ''}</span>
        <span class="score-value">${player.score} pts</span>
      `;
      scoresContainer.appendChild(item);
    });
    
    // Adjust Next button label if it's the last question
    const nextBtn = document.getElementById('btn-intermission-next');
    if (this.gameSession.currentQuestionIndex >= this.activeGame.questions.length - 1) {
      nextBtn.textContent = 'Ver Resultados Finales';
    } else {
      nextBtn.textContent = 'Siguiente Pregunta';
    }
    
    this.switchView('view-scoreboard-intermission');
  }

  nextTurnOrEnd() {
    const session = this.gameSession;
    
    // Check if game is over
    if (session.currentQuestionIndex >= this.activeGame.questions.length - 1) {
      this.showGameOver();
      return;
    }
    
    // Cycle turns
    session.currentQuestionIndex++;
    session.currentPlayerIndex = (session.currentPlayerIndex + 1) % session.players.length;
    session.selectedAnswerIndex = null;
    
    this.loadQuestionTurn();
    this.switchView('view-gameplay');
  }

  // --- GAME OVER / PODIUM ENGINE ---
  showGameOver() {
    const sorted = [...this.gameSession.players].sort((a, b) => b.score - a.score);
    
    // Stop all other gameplay audios and play the game-over audio in loop
    this.stopAllAudios();
    this.playAudio('final', true, true);
    
    // 1. Populate visual podium
    const p1st = document.getElementById('podium-1st');
    const p2nd = document.getElementById('podium-2nd');
    const p3rd = document.getElementById('podium-3rd');
    
    // Reset columns visibility
    p1st.style.display = 'none';
    p2nd.style.display = 'none';
    p3rd.style.display = 'none';
    
    if (sorted.length >= 1) {
      p1st.style.display = 'flex';
      document.getElementById('podium-name-1st').textContent = sorted[0].name;
      document.getElementById('podium-points-1st').textContent = `${sorted[0].score} pts`;
    }
    
    if (sorted.length >= 2) {
      p2nd.style.display = 'flex';
      document.getElementById('podium-name-2nd').textContent = sorted[1].name;
      document.getElementById('podium-points-2nd').textContent = `${sorted[1].score} pts`;
    }
    
    if (sorted.length >= 3) {
      p3rd.style.display = 'flex';
      document.getElementById('podium-name-3rd').textContent = sorted[2].name;
      document.getElementById('podium-points-3rd').textContent = `${sorted[2].score} pts`;
    }
    
    // 2. Populate complete list
    const scoresContainer = document.getElementById('gameover-scores-list');
    scoresContainer.innerHTML = '';
    
    sorted.forEach((player, idx) => {
      const item = document.createElement('div');
      item.className = 'score-item';
      item.innerHTML = `
        <span class="score-rank">${idx + 1}º</span>
        <span class="score-name">${this.escapeHtml(player.name)}</span>
        <span class="score-value">${player.score} pts</span>
      `;
      scoresContainer.appendChild(item);
    });
    
    // 3. Trigger Confetti
    this.createConfetti();
    
    this.switchView('view-game-over');
  }

  restartGame() {
    // Reset players scores and wildcards
    const freshPlayers = this.gameSession.players.map(p => ({
      name: p.name,
      score: 0,
      uses5050: this.activeGame.limit5050,
      usesLlamada: this.activeGame.limitLlamada,
      usesTiempoExtra: this.activeGame.limitTiempoExtra !== undefined ? this.activeGame.limitTiempoExtra : 1
    }));
    
    this.gameSession = {
      players: freshPlayers,
      timeLimit: this.gameSession.timeLimit,
      currentQuestionIndex: 0,
      currentPlayerIndex: 0,
      shuffledAnswers: [],
      correctAnswerIndex: -1,
      timerInterval: null,
      timeLeft: 0,
      wildcard5050UsedThisTurn: false,
      wildcardLlamadaUsedThisTurn: false,
      wildcardTiempoExtraUsedThisTurn: false,
      selectedAnswerIndex: null
    };
    
    this.loadQuestionTurn();
    this.switchView('view-gameplay');
  }

  createConfetti() {
    const container = document.getElementById('confetti-container');
    container.innerHTML = '';
    
    const colors = ['#d4af37', '#f3e5ab', '#00b4d8', '#06d6a0', '#ef476f', '#ffd166'];
    
    for (let i = 0; i < 75; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.setProperty('--x', Math.random() * 100);
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDelay = `${Math.random() * 3}s`;
      piece.style.animationDuration = `${2 + Math.random() * 3}s`;
      piece.style.transform = `rotate(${Math.random() * 360}deg)`;
      container.appendChild(piece);
    }
  }

  // --- MODALS HELPER ---
  showConfirmModal(title, bodyHtml, onAccept = null, isViewOnly = false, acceptLabel = 'Aceptar', cancelLabel = 'Cancelar', hideCancel = false, onCancel = null) {
    const container = document.getElementById('modal-container');
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHtml;
    
    const acceptBtn = document.getElementById('btn-modal-accept');
    const cancelBtn = document.getElementById('btn-modal-cancel');
    
    cancelBtn.textContent = cancelLabel || (isViewOnly ? 'Cerrar' : 'Cancelar');
    acceptBtn.textContent = acceptLabel || 'Aceptar';
    
    cancelBtn.style.display = hideCancel ? 'none' : 'inline-flex';
    
    if (onAccept) {
      acceptBtn.style.display = 'inline-flex';
      acceptBtn.onclick = () => {
        onAccept();
        this.closeModal();
      };
    } else {
      acceptBtn.style.display = 'none';
    }
    
    cancelBtn.onclick = () => {
      if (onCancel) {
        onCancel();
      }
      this.closeModal();
    };
    
    container.classList.add('active');
  }

  closeModal() {
    document.getElementById('modal-container').classList.remove('active');
  }

  // --- UTILITY METHODS ---
  shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
}

// Instantiate and expose globally
const app = new QuienQuiereSerErudito();
window.app = app;

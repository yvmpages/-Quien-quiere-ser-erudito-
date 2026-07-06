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
    
    this.currentLang = 'es';
    this.translations = {
      es: {
        langToggle: "🌐 ES",
        menuCreate: "Crear juego",
        menuSaved: "Juegos guardados",
        menuTrash: "Papelera",
        creatorTitleCreate: "Crear juego",
        creatorTitleEdit: "Editar juego",
        creatorAddQ: "+ Nueva pregunta",
        labelGameTitle: "Título del Juego",
        placeholderGameTitle: "Ej. Historia Universal, Ciencias, Cultura General...",
        headingCreatorQuestions: "Preguntas y Respuestas",
        btnCreatorCancel: "Cancelar",
        btnCreatorNextStep: "Configurar Comodines →",
        wildcardsTitle: "Configurar Comodines",
        wildcardsStep: "Paso 2 de 2",
        wildcardsDesc: "Define cuántas veces podrá usar cada comodín cada jugador durante la partida. La cantidad de usos será idéntica para todos los participantes.",
        wildcardsScoreNote: "<strong>Nota de puntuación:</strong> Responder correctamente sin comodines otorga <strong>100 pts</strong>. Usar comodines reduce el puntaje máximo: Llamada (<strong>85 pts</strong>), 50/50 (<strong>75 pts</strong>), Tiempo Extra (<strong>60 pts</strong>). Si se usan múltiples comodines en el mismo turno, se otorgará el menor puntaje correspondiente.",
        labelWc5050Name: "Comodín 50/50",
        labelWc5050Desc: "Elimina dos opciones incorrectas de la pregunta actual, dejando la correcta y una incorrecta.",
        labelWcLlamadaName: "Comodín de Llamada",
        labelWcLlamadaDesc: "Inicia una cuenta regresiva de 1 minuto para poder preguntar al público o a un tercero.",
        labelWcTiempoExtraName: "Comodín Tiempo Extra",
        labelWcTiempoExtraDesc: "Suma 30 segundos al contador en curso de la pregunta actual.",
        btnWildcardBack: "← Atrás",
        btnSaveGame: "Guardar Juego",
        savedGamesTitle: "Juegos Guardados",
        btnSavedBack: "Regresar al Menú",
        btnLoadLevel: "Cargar niveles",
        lobbyTitle: "Configurar Partida",
        labelLobbyTime: "Tiempo de duración por pregunta (segundos)",
        labelLobbyPlayers: "Cantidad de Jugadores",
        labelLobbyPlayerNames: "Nombres de los Jugadores",
        playerLabel: "Jugador",
        labelLobbyTutorial: "Tutorial de juego",
        labelLobbyRandom: "Preguntas aleatorias",
        btnLobbyCancel: "Cancelar",
        btnStartGame: "¡Comenzar!",
        tutorialTitle: "Tutorial de Juego",
        btnTutorialPrev: "← Anterior",
        btnTutorialNext: "Siguiente →",
        btnTutorialPlay: "Jugar",
        countdownTitle: "La partida comenzará en...",
        callOverlayTitle: "Llamada en Progreso",
        callOverlaySubtitle: "Pregunta al público o a un amigo",
        btnCallEnd: "Terminar Llamada",
        intermissionLeaderboardHeading: "Tabla de Puntuaciones",
        gameoverTitle: "Resultados Finales",
        gameoverSubtitle: "PODIO DE ERUDITOS",
        gameoverStandingsHeading: "Tabla Completa de Posiciones",
        btnGameoverRestart: "Jugar de Nuevo",
        btnGameoverMenu: "Menú Principal",
        trashTitle: "Papelera de Reciclaje",
        btnEmptyTrash: "Vaciar Papelera",
        btnTrashBack: "Regresar al Menú",
        
        noSavedGames: "No tienes juegos guardados en este momento.",
        createFirstGame: "¡Crea tu primer juego!",
        questionsCount: "Preguntas",
        wildcardsLabel: "Comodines",
        playBtn: "Jugar",
        editBtn: "Editar",
        downloadBtn: "Descargar",
        deleteBtn: "Eliminar",
        trashEmpty: "La papelera de reciclaje está vacía.",
        visualizeBtn: "Visualizar",
        restoreBtn: "Restaurar",
        activeTurn: "(Turno activo)",
        nextQuestion: "Siguiente Pregunta",
        viewFinalResults: "Ver Resultados Finales",
        correctAnswerBanner: "¡Respuesta Correcta!",
        incorrectAnswerBanner: "¡Respuesta Incorrecta!",
        timeoutBanner: "¡Se acabó el tiempo!",
        correctRevealText: "La respuesta correcta era: <strong>{correct}</strong>",
        correctSummaryText: "El erudito <strong>{name}</strong> respondió correctamente y gana <strong>{points}</strong> puntos.",
        incorrectSummaryText: "El erudito <strong>{name}</strong> ha fallado. No suma puntos.",
        timeoutSummaryText: "El tiempo de <strong>{name}</strong> expiró. No suma puntos en esta ronda.",
        gameSuffix: "juego",
        gamesSuffix: "juegos",
        podium1st: "Gran Erudito",
        podium2nd: "Subcampeón",
        podium3rd: "Tercer Lugar",
        
        alertTitleRequired: "Por favor, escribe un título para el juego.",
        alertIncompleteQuestions: "Por favor, completa todos los campos de las preguntas antes de continuar. Las incompletas han sido resaltadas en rojo.",
        alertLobbyNamesRequired: "Por favor, ingresa los nombres de todos los jugadores.",
        confirmBackToMenuTitle: "¿Regresar al Menú Principal?",
        confirmBackToMenuBody: "<p style='font-size:1.1rem; text-align:center; line-height:1.5;'>Si sales al menú principal, perderás la partida actual y todo tu progreso.</p>",
        btnExitMenu: "Salir al Menú",
        btnContinuePlaying: "Continuar Jugando",
        endCallTitle: "Fin de la llamada",
        endCallBody: "<p style='font-size:1.15rem; text-align:center; line-height:1.5;'>El tiempo del comodín de llamada ha finalizado.</p>",
        btnContinuePlayingWc: "Continuar jugando",
        deleteGamePermTitle: "¿Eliminar juego permanentemente?",
        deleteGamePermBody: "Estás a punto de borrar el juego <strong>\"{title}\"</strong> de forma permanente.<br>Esta acción no se puede deshacer.",
        emptyTrashTitle: "¿Vaciar papelera de reciclaje?",
        emptyTrashBody: "Se eliminarán de forma permanente todos los juegos en la papelera.<br>Esta acción no se puede deshacer.",
        visualizingTitle: "Visualizando: {title}",
        muteTitle: "Silenciar/Activar sonido",
        exitTitle: "Regresar al Menú Principal",
        spinnerUses: "Usos",
        questionLabel: "Pregunta",
        correctAnswerLabel: "Respuesta Correcta",
        incorrectAnswerLabel1: "Respuesta Incorrecta 1",
        incorrectAnswerLabel2: "Respuesta Incorrecta 2",
        incorrectAnswerLabel3: "Respuesta Incorrecta 3",
        qNumLabel: "Pregunta {num}",
        deleteBtnCreator: "🗑 Eliminar",
        writeQuestionPlaceholder: "Escribe la pregunta...",
        writeCorrectPlaceholder: "Escribe la respuesta correcta...",
        writeIncorrectPlaceholder1: "Opción incorrecta 1...",
        writeIncorrectPlaceholder2: "Opción incorrecta 2...",
        writeIncorrectPlaceholder3: "Opción incorrecta 3...",
        stepIndicator: "Paso {current} de {total}",
        questionIndicator: "Pregunta {current} de {total}",
        pointsLabelWord: "Puntos"
      },
      en: {
        langToggle: "🌐 EN",
        menuCreate: "Create game",
        menuSaved: "Saved games",
        menuTrash: "Recycle Bin",
        creatorTitleCreate: "Create game",
        creatorTitleEdit: "Edit game",
        creatorAddQ: "+ New question",
        labelGameTitle: "Game Title",
        placeholderGameTitle: "e.g. World History, Science, General Knowledge...",
        headingCreatorQuestions: "Questions and Answers",
        btnCreatorCancel: "Cancel",
        btnCreatorNextStep: "Configure Wildcards →",
        wildcardsTitle: "Configure Wildcards",
        wildcardsStep: "Step 2 of 2",
        wildcardsDesc: "Define how many times each player can use each wildcard during the match. The number of uses will be identical for all participants.",
        wildcardsScoreNote: "<strong>Scoring note:</strong> Responding correctly without wildcards awards <strong>100 pts</strong>. Using wildcards reduces the maximum score: Call (<strong>85 pts</strong>), 50/50 (<strong>75 pts</strong>), Extra Time (<strong>60 pts</strong>). If multiple wildcards are used in the same turn, the lowest score will be awarded.",
        labelWc5050Name: "50/50 Wildcard",
        labelWc5050Desc: "Eliminates two incorrect options from the current question, leaving the correct one and one incorrect.",
        labelWcLlamadaName: "Call Wildcard",
        labelWcLlamadaDesc: "Starts a 1-minute countdown to ask the audience or a third party.",
        labelWcTiempoExtraName: "Extra Time Wildcard",
        labelWcTiempoExtraDesc: "Adds 30 seconds to the running countdown of the current question.",
        btnWildcardBack: "← Back",
        btnSaveGame: "Save Game",
        savedGamesTitle: "Saved Games",
        btnSavedBack: "Back to Menu",
        btnLoadLevel: "Load levels",
        lobbyTitle: "Configure Game",
        labelLobbyTime: "Time limit per question (seconds)",
        labelLobbyPlayers: "Number of Players",
        labelLobbyPlayerNames: "Players' Names",
        playerLabel: "Player",
        labelLobbyTutorial: "Game Tutorial",
        labelLobbyRandom: "Random questions",
        btnLobbyCancel: "Cancel",
        btnStartGame: "Start!",
        tutorialTitle: "Game Tutorial",
        btnTutorialPrev: "← Previous",
        btnTutorialNext: "Next →",
        btnTutorialPlay: "Play",
        countdownTitle: "The match will begin in...",
        callOverlayTitle: "Call in Progress",
        callOverlaySubtitle: "Ask the audience or a friend",
        btnCallEnd: "End Call",
        intermissionLeaderboardHeading: "Leaderboard",
        gameoverTitle: "Final Results",
        gameoverSubtitle: "PODIUM OF SCHOLARS",
        gameoverStandingsHeading: "Complete Standings",
        btnGameoverRestart: "Play Again",
        btnGameoverMenu: "Main Menu",
        trashTitle: "Recycle Bin",
        btnEmptyTrash: "Empty Bin",
        btnTrashBack: "Back to Menu",
        
        noSavedGames: "You don't have any saved games at the moment.",
        createFirstGame: "Create your first game!",
        questionsCount: "Questions",
        wildcardsLabel: "Wildcards",
        playBtn: "Play",
        editBtn: "Edit",
        downloadBtn: "Download",
        deleteBtn: "Delete",
        trashEmpty: "The recycle bin is empty.",
        visualizeBtn: "View",
        restoreBtn: "Restore",
        activeTurn: "(Active turn)",
        nextQuestion: "Next Question",
        viewFinalResults: "View Final Results",
        correctAnswerBanner: "Correct Answer!",
        incorrectAnswerBanner: "Incorrect Answer!",
        timeoutBanner: "Time is up!",
        correctRevealText: "The correct answer was: <strong>{correct}</strong>",
        correctSummaryText: "The scholar <strong>{name}</strong> answered correctly and wins <strong>{points}</strong> points.",
        incorrectSummaryText: "The scholar <strong>{name}</strong> has failed. No points awarded.",
        timeoutSummaryText: "The time of <strong>{name}</strong> expired. No points awarded in this round.",
        gameSuffix: "game",
        gamesSuffix: "games",
        podium1st: "Grand Scholar",
        podium2nd: "Runner-up",
        podium3rd: "Third Place",
        
        alertTitleRequired: "Please enter a title for the game.",
        alertIncompleteQuestions: "Please complete all fields for all questions before continuing. Incomplete questions are highlighted in red.",
        alertLobbyNamesRequired: "Please enter the names of all players.",
        confirmBackToMenuTitle: "Return to Main Menu?",
        confirmBackToMenuBody: "<p style='font-size:1.1rem; text-align:center; line-height:1.5;'>If you exit to the main menu, you will lose the current game and all progress.</p>",
        btnExitMenu: "Exit to Menu",
        btnContinuePlaying: "Continue Playing",
        endCallTitle: "End of Call",
        endCallBody: "<p style='font-size:1.15rem; text-align:center; line-height:1.5;'>The call wildcard time limit has expired.</p>",
        btnContinuePlayingWc: "Continue playing",
        deleteGamePermTitle: "Delete game permanently?",
        deleteGamePermBody: "You are about to delete the game <strong>\"{title}\"</strong> permanently.<br>This action cannot be undone.",
        emptyTrashTitle: "Empty recycle bin?",
        emptyTrashBody: "All games in the recycle bin will be permanently deleted.<br>This action cannot be undone.",
        visualizingTitle: "Viewing: {title}",
        muteTitle: "Mute/Unmute sound",
        exitTitle: "Return to Main Menu",
        spinnerUses: "Uses",
        questionLabel: "Question",
        correctAnswerLabel: "Correct Answer",
        incorrectAnswerLabel1: "Incorrect Option 1",
        incorrectAnswerLabel2: "Incorrect Option 2",
        incorrectAnswerLabel3: "Incorrect Option 3",
        qNumLabel: "Question {num}",
        deleteBtnCreator: "🗑 Delete",
        writeQuestionPlaceholder: "Type the question...",
        writeCorrectPlaceholder: "Type the correct answer...",
        writeIncorrectPlaceholder1: "Incorrect option 1...",
        writeIncorrectPlaceholder2: "Incorrect option 2...",
        writeIncorrectPlaceholder3: "Incorrect option 3...",
        stepIndicator: "Step {current} of {total}",
        questionIndicator: "Question {current} of {total}",
        pointsLabelWord: "Points"
      }
    };
    
    // Tutorial slides configuration (Spanish and English)
    this.tutorialSlidesES = [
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
    this.tutorialSlidesEN = [
      {
        image: 'Tutorial/Imagen 1.png',
        text: 'When the game starts, a box with the question will appear, along with the 4 answer choices you can pick from.'
      },
      {
        image: 'Tutorial/Imagen 2.png',
        text: 'The following information will also appear at the top:\n1.\tThe current question, the player whose turn it is, and the scores.\n2.\tThe timer displaying the remaining time to answer.\n3.\tThe wildcards and the remaining uses for each player.'
      },
      {
        image: 'Tutorial/Imagen 3.png',
        text: 'Regarding the wildcards, we have 3:\n1.\t50/50: eliminates 2 incorrect options to make answering easier.\n2.\tCall: gives you 1 minute to ask someone for help with the question.\n3.\tExtra Time: adds 30 seconds to the current countdown to give you more time.'
      },
      {
        image: 'Tutorial/Imagen 4.png',
        text: 'Scoring works as follows:\n1.\tAnswering correctly without using any wildcards awards 100 points.\n2.\tAnswering correctly while using wildcards awards the following points:\na.\t50/50: 75 points.\nb.\tCall: 85 points.\nc.\tExtra Time: 60 points.\n3.\tIf multiple wildcards are used in the same turn, the score of the wildcard with the lowest points is awarded.\n4.\tAnswering incorrectly awards 0 points.'
      }
    ];
    this.tutorialSlides = [];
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

    const t = this.translations[this.currentLang];
    this.showConfirmModal(
      t.confirmBackToMenuTitle,
      t.confirmBackToMenuBody,
      () => {
        this.showMenu();
      },
      false,
      t.btnExitMenu,
      t.btnContinuePlaying,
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
    
    try {
      const storedLang = localStorage.getItem('erudito_lang');
      if (storedLang === 'es' || storedLang === 'en') {
        this.currentLang = storedLang;
      } else {
        this.currentLang = 'es';
      }
    } catch (e) {
      this.currentLang = 'es';
    }
    
    // Seed database if empty so the user can play right away
    if (this.games.length === 0) {
      this.seedDefaultGame();
    }
    
    // Initial view rendering and language application
    this.applyLanguage();
  }

  toggleLanguage() {
    this.currentLang = (this.currentLang === 'es') ? 'en' : 'es';
    try {
      localStorage.setItem('erudito_lang', this.currentLang);
    } catch (e) {
      console.error("Error writing language to localStorage:", e);
    }
    this.applyLanguage();
  }

  applyLanguage() {
    const t = this.translations[this.currentLang];
    
    // Update logo alt text
    const logo = document.getElementById('img-logo');
    if (logo) {
      logo.alt = this.currentLang === 'es' ? 'Logo ¿Quién quiere ser erudito?' : 'Logo Who wants to be a scholar?';
    }

    // Toggle button label
    const btnToggle = document.getElementById('btn-lang-toggle');
    if (btnToggle) btnToggle.textContent = t.langToggle;

    // Main menu buttons
    const btnMenuCrear = document.getElementById('btn-menu-crear');
    if (btnMenuCrear) btnMenuCrear.textContent = t.menuCreate;
    const btnMenuSaved = document.getElementById('btn-menu-guardados');
    if (btnMenuSaved) btnMenuSaved.textContent = t.menuSaved;
    const btnMenuTrash = document.getElementById('btn-menu-papelera');
    if (btnMenuTrash) btnMenuTrash.textContent = t.menuTrash;

    // Creator static texts
    const labelGameTitle = document.getElementById('label-game-title');
    if (labelGameTitle) labelGameTitle.textContent = t.labelGameTitle;
    const inputGameTitle = document.getElementById('input-game-title');
    if (inputGameTitle) inputGameTitle.placeholder = t.placeholderGameTitle;
    const headingCreatorQuestions = document.getElementById('heading-creator-questions');
    if (headingCreatorQuestions) headingCreatorQuestions.textContent = t.headingCreatorQuestions;
    const btnCreatorCancel = document.getElementById('btn-creator-cancel');
    if (btnCreatorCancel) btnCreatorCancel.textContent = t.btnCreatorCancel;
    const btnCreatorNextStep = document.getElementById('btn-creator-next-step');
    if (btnCreatorNextStep) btnCreatorNextStep.innerHTML = t.btnCreatorNextStep;
    const btnCreatorAddQ = document.getElementById('btn-creator-add-q');
    if (btnCreatorAddQ) btnCreatorAddQ.textContent = t.creatorAddQ;

    // Wildcards config page
    const wildcardsTitle = document.getElementById('wildcards-title');
    if (wildcardsTitle) wildcardsTitle.textContent = t.wildcardsTitle;
    const wildcardsStep = document.getElementById('wildcards-step');
    if (wildcardsStep) wildcardsStep.textContent = t.wildcardsStep;
    const wildcardsDesc = document.getElementById('wildcards-desc');
    if (wildcardsDesc) wildcardsDesc.textContent = t.wildcardsDesc;
    const wildcardsScoreNote = document.getElementById('wildcards-score-note');
    if (wildcardsScoreNote) wildcardsScoreNote.innerHTML = t.wildcardsScoreNote;
    const labelWc5050Name = document.getElementById('label-wc-5050-name');
    if (labelWc5050Name) labelWc5050Name.textContent = t.labelWc5050Name;
    const labelWc5050Desc = document.getElementById('label-wc-5050-desc');
    if (labelWc5050Desc) labelWc5050Desc.textContent = t.labelWc5050Desc;
    const labelWcLlamadaName = document.getElementById('label-wc-llamada-name');
    if (labelWcLlamadaName) labelWcLlamadaName.textContent = t.labelWcLlamadaName;
    const labelWcLlamadaDesc = document.getElementById('label-wc-llamada-desc');
    if (labelWcLlamadaDesc) labelWcLlamadaDesc.textContent = t.labelWcLlamadaDesc;
    const labelWcTiempoExtraName = document.getElementById('label-wc-tiempo-extra-name');
    if (labelWcTiempoExtraName) labelWcTiempoExtraName.textContent = t.labelWcTiempoExtraName;
    const labelWcTiempoExtraDesc = document.getElementById('label-wc-tiempo-extra-desc');
    if (labelWcTiempoExtraDesc) labelWcTiempoExtraDesc.textContent = t.labelWcTiempoExtraDesc;
    const btnWildcardBack = document.getElementById('btn-wildcard-back');
    if (btnWildcardBack) btnWildcardBack.innerHTML = t.btnWildcardBack;
    const btnSaveGame = document.getElementById('btn-save-game');
    if (btnSaveGame) btnSaveGame.textContent = t.btnSaveGame;

    // Saved Games Page
    const savedGamesTitle = document.getElementById('saved-games-title');
    if (savedGamesTitle) savedGamesTitle.textContent = t.savedGamesTitle;
    const btnSavedBack = document.getElementById('btn-saved-back');
    if (btnSavedBack) btnSavedBack.textContent = t.btnSavedBack;
    const btnLoadLevel = document.getElementById('btn-load-level');
    if (btnLoadLevel) btnLoadLevel.textContent = t.btnLoadLevel;

    // Lobby Config Page
    const lobbyTitle = document.getElementById('lobby-title');
    if (lobbyTitle) lobbyTitle.textContent = t.lobbyTitle;
    const labelLobbyTime = document.getElementById('label-lobby-time');
    if (labelLobbyTime) labelLobbyTime.textContent = t.labelLobbyTime;
    const labelLobbyPlayers = document.getElementById('label-lobby-players');
    if (labelLobbyPlayers) labelLobbyPlayers.textContent = t.labelLobbyPlayers;
    const labelLobbyPlayerNames = document.getElementById('label-lobby-player-names');
    if (labelLobbyPlayerNames) labelLobbyPlayerNames.textContent = t.labelLobbyPlayerNames;
    const labelLobbyTutorial = document.getElementById('label-lobby-tutorial');
    if (labelLobbyTutorial) labelLobbyTutorial.textContent = t.labelLobbyTutorial;
    const labelLobbyRandom = document.getElementById('label-lobby-random');
    if (labelLobbyRandom) labelLobbyRandom.textContent = t.labelLobbyRandom;
    const btnLobbyCancel = document.getElementById('btn-lobby-cancel');
    if (btnLobbyCancel) btnLobbyCancel.textContent = t.btnLobbyCancel;
    const btnStartGame = document.getElementById('btn-start-game');
    if (btnStartGame) btnStartGame.textContent = t.btnStartGame;

    // Tutorial Page
    const tutorialTitle = document.getElementById('tutorial-title');
    if (tutorialTitle) tutorialTitle.textContent = t.tutorialTitle;
    const btnTutorialPrev = document.getElementById('btn-tutorial-prev');
    if (btnTutorialPrev) btnTutorialPrev.innerHTML = t.btnTutorialPrev;
    const btnTutorialNext = document.getElementById('btn-tutorial-next');
    if (btnTutorialNext) btnTutorialNext.innerHTML = t.btnTutorialNext;
    const btnTutorialPlay = document.getElementById('btn-tutorial-play');
    if (btnTutorialPlay) btnTutorialPlay.textContent = t.btnTutorialPlay;

    // Countdown Page
    const countdownTitle = document.getElementById('countdown-title');
    if (countdownTitle) countdownTitle.textContent = t.countdownTitle;

    // Call Wildcard Page
    const callOverlayTitle = document.getElementById('call-overlay-title');
    if (callOverlayTitle) callOverlayTitle.textContent = t.callOverlayTitle;
    const callOverlaySubtitle = document.getElementById('call-overlay-subtitle');
    if (callOverlaySubtitle) callOverlaySubtitle.textContent = t.callOverlaySubtitle;
    const btnCallEnd = document.getElementById('btn-call-end');
    if (btnCallEnd) btnCallEnd.textContent = t.btnCallEnd;

    // Intermission Page
    const intermissionLeaderboardHeading = document.getElementById('intermission-leaderboard-heading');
    if (intermissionLeaderboardHeading) intermissionLeaderboardHeading.textContent = t.intermissionLeaderboardHeading;

    // Game Over Page
    const gameoverTitle = document.getElementById('gameover-title');
    if (gameoverTitle) gameoverTitle.textContent = t.gameoverTitle;
    const gameoverSubtitle = document.getElementById('gameover-subtitle');
    if (gameoverSubtitle) gameoverSubtitle.textContent = t.gameoverSubtitle;
    const gameoverStandingsHeading = document.getElementById('gameover-standings-heading');
    if (gameoverStandingsHeading) gameoverStandingsHeading.textContent = t.gameoverStandingsHeading;
    const btnGameoverRestart = document.getElementById('btn-gameover-restart');
    if (btnGameoverRestart) btnGameoverRestart.textContent = t.btnGameoverRestart;
    const btnGameoverMenu = document.getElementById('btn-gameover-menu');
    if (btnGameoverMenu) btnGameoverMenu.textContent = t.btnGameoverMenu;

    // Trash Page
    const trashTitle = document.getElementById('trash-title');
    if (trashTitle) trashTitle.textContent = t.trashTitle;
    const btnEmptyTrash = document.getElementById('btn-empty-trash');
    if (btnEmptyTrash) btnEmptyTrash.textContent = t.btnEmptyTrash;
    const btnTrashBack = document.getElementById('btn-trash-back');
    if (btnTrashBack) btnTrashBack.textContent = t.btnTrashBack;

    // Gameplay buttons
    const btnMute = document.getElementById('btn-mute');
    if (btnMute) btnMute.title = t.muteTitle;
    const btnExit = document.querySelector('.gameplay-controls-top-right .btn-danger');
    if (btnExit) btnExit.title = t.exitTitle;

    // Gameplay HUD wildcards text labels
    const btnUse5050Span = document.querySelector('#btn-use-5050 span:not(.hud-wildcard-uses)');
    if (btnUse5050Span) btnUse5050Span.textContent = '50/50';
    const btnUseLlamadaSpan = document.querySelector('#btn-use-llamada span:not(.hud-wildcard-uses)');
    if (btnUseLlamadaSpan) btnUseLlamadaSpan.textContent = this.currentLang === 'es' ? 'Llamada' : 'Call';
    const btnUseTiempoExtraSpan = document.querySelector('#btn-use-tiempo-extra span:not(.hud-wildcard-uses)');
    if (btnUseTiempoExtraSpan) btnUseTiempoExtraSpan.textContent = this.currentLang === 'es' ? 'Tiempo Extra' : 'Extra Time';

    // Podium Default Labels
    const p1stName = document.getElementById('podium-name-1st');
    if (p1stName) p1stName.textContent = t.podium1st;
    const p2ndName = document.getElementById('podium-name-2nd');
    if (p2ndName) p2ndName.textContent = t.podium2nd;
    const p3rdName = document.getElementById('podium-name-3rd');
    if (p3rdName) p3rdName.textContent = t.podium3rd;

    // Setup active tutorial slides array pointer
    this.tutorialSlides = (this.currentLang === 'es') ? this.tutorialSlidesES : this.tutorialSlidesEN;

    // Re-render lists
    this.renderSavedGames();
    this.renderTrashBin();
    
    // Update creator cards labels if creator is currently active
    const qCards = document.querySelectorAll('#creator-questions-list .question-card');
    qCards.forEach(card => {
      const idx = card.dataset.index;
      card.querySelector('.question-card-title').innerHTML = `${t.questionLabel} <span class="q-num">${idx}</span>`;
      card.querySelector('.btn-remove-q').innerHTML = t.deleteBtnCreator;
      
      const labels = card.querySelectorAll('.form-group label');
      if (labels.length >= 5) {
        labels[0].textContent = t.questionLabel;
        labels[1].textContent = t.correctAnswerLabel;
        labels[2].textContent = t.incorrectAnswerLabel1;
        labels[3].textContent = t.incorrectAnswerLabel2;
        labels[4].textContent = t.incorrectAnswerLabel3;
      }
      
      const inputs = card.querySelectorAll('.form-control');
      if (inputs.length >= 5) {
        inputs[0].placeholder = t.writeQuestionPlaceholder;
        inputs[1].placeholder = t.writeCorrectPlaceholder;
        inputs[2].placeholder = t.writeIncorrectPlaceholder1;
        inputs[3].placeholder = t.writeIncorrectPlaceholder2;
        inputs[4].placeholder = t.writeIncorrectPlaceholder3;
      }
    });

    // Update lobby dynamic text if configure game view is active
    if (this.activeGame) {
      const activeCount = parseInt(document.getElementById('lobby-players-value').textContent, 10);
      this.renderLobbyPlayers(activeCount);
    }
  }

  downloadGame(gameId) {
    const game = this.games.find(g => g.id === gameId);
    if (!game) return;
    
    const levelData = {
      title: game.title,
      questions: game.questions.map(q => ({
        question: q.question,
        correct: q.correct,
        incorrect: q.incorrect
      })),
      limit5050: game.limit5050,
      limitLlamada: game.limitLlamada,
      limitTiempoExtra: game.limitTiempoExtra !== undefined ? game.limitTiempoExtra : 1
    };
    
    const jsonString = JSON.stringify(levelData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    
    const filename = game.title.toLowerCase().replace(/[^a-z0-9]/gi, '_') + '.json';
    a.download = filename;
    
    document.body.appendChild(a);
    a.click();
    
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 0);
  }

  triggerLoadLevel() {
    document.getElementById('input-load-level-file').click();
  }

  handleLoadLevel(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    const t = this.translations[this.currentLang];
    
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target.result);
        
        if (!json.title || typeof json.title !== 'string' || !json.title.trim()) {
          throw new Error(this.currentLang === 'es' ? 'El nivel no tiene un título válido.' : 'The level does not have a valid title.');
        }
        if (!Array.isArray(json.questions) || json.questions.length === 0) {
          throw new Error(this.currentLang === 'es' ? 'El nivel debe tener al menos una pregunta.' : 'The level must have at least one question.');
        }
        
        json.questions.forEach((q, idx) => {
          if (!q.question || typeof q.question !== 'string' || !q.question.trim()) {
            throw new Error((this.currentLang === 'es' ? 'Pregunta inválida en la posición ' : 'Invalid question at position ') + (idx + 1));
          }
          if (!q.correct || typeof q.correct !== 'string' || !q.correct.trim()) {
            throw new Error((this.currentLang === 'es' ? 'Respuesta correcta inválida en la pregunta ' : 'Invalid correct answer at question ') + (idx + 1));
          }
          if (!Array.isArray(q.incorrect) || q.incorrect.length !== 3) {
            throw new Error((this.currentLang === 'es' ? 'La pregunta ' : 'Question ') + (idx + 1) + (this.currentLang === 'es' ? ' debe tener exactamente 3 respuestas incorrectas.' : ' must have exactly 3 incorrect answers.'));
          }
          q.incorrect.forEach((inc, incIdx) => {
            if (!inc || typeof inc !== 'string' || !inc.trim()) {
              throw new Error((this.currentLang === 'es' ? 'Respuesta incorrecta ' : 'Incorrect answer ') + (incIdx + 1) + (this.currentLang === 'es' ? ' inválida en la pregunta ' : ' invalid at question ') + (idx + 1));
            }
          });
        });
        
        const limit5050 = parseInt(json.limit5050, 10);
        const limitLlamada = parseInt(json.limitLlamada, 10);
        const limitTiempoExtra = parseInt(json.limitTiempoExtra, 10);
        
        const newGame = {
          id: 'game_' + Date.now(),
          title: json.title.trim(),
          questions: json.questions.map(q => ({
            question: q.question.trim(),
            correct: q.correct.trim(),
            incorrect: q.incorrect.map(inc => inc.trim())
          })),
          limit5050: isNaN(limit5050) ? 1 : Math.max(0, Math.min(10, limit5050)),
          limitLlamada: isNaN(limitLlamada) ? 1 : Math.max(0, Math.min(10, limitLlamada)),
          limitTiempoExtra: isNaN(limitTiempoExtra) ? 1 : Math.max(0, Math.min(10, limitTiempoExtra)),
          deleted: false,
          createdAt: new Date().toISOString()
        };
        
        this.games.push(newGame);
        this.saveToStorage();
        this.renderSavedGames();
        
        alert(this.currentLang === 'es' ? '¡Nivel cargado correctamente!' : 'Level loaded successfully!');
      } catch (err) {
        console.error("Error loading level:", err);
        alert((this.currentLang === 'es' ? 'Error al cargar el archivo del nivel: ' : 'Error loading level file: ') + err.message);
      } finally {
        event.target.value = '';
      }
    };
    
    reader.readAsText(file);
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
      heading.textContent = this.translations[this.currentLang].creatorTitleEdit;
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
      heading.textContent = this.translations[this.currentLang].creatorTitleCreate;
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
    const t = this.translations[this.currentLang];
    
    const card = document.createElement('div');
    card.className = 'question-card';
    card.dataset.index = number;
    card.innerHTML = `
      <div class="question-card-header">
        <span class="question-card-title">${t.questionLabel} <span class="q-num">${number}</span></span>
        <button class="btn-remove-q" onclick="app.creatorRemoveQuestion(this)">
          ${t.deleteBtnCreator}
        </button>
      </div>
      <div class="form-group">
        <label>${t.questionLabel}</label>
        <input type="text" class="form-control q-text" placeholder="${t.writeQuestionPlaceholder}" value="${this.escapeHtml(question)}" required>
      </div>
      <div class="form-group form-group-indent">
        <label style="color: var(--accent-success);">${t.correctAnswerLabel}</label>
        <input type="text" class="form-control q-correct" placeholder="${t.writeCorrectPlaceholder}" value="${this.escapeHtml(correct)}" required>
      </div>
      <div class="form-group form-group-indent">
        <label style="color: var(--text-muted);">${t.incorrectAnswerLabel1}</label>
        <input type="text" class="form-control q-inc-1" placeholder="${t.writeIncorrectPlaceholder1}" value="${this.escapeHtml(incorrects[0])}" required>
      </div>
      <div class="form-group form-group-indent">
        <label style="color: var(--text-muted);">${t.incorrectAnswerLabel2}</label>
        <input type="text" class="form-control q-inc-2" placeholder="${t.writeIncorrectPlaceholder2}" value="${this.escapeHtml(incorrects[1])}" required>
      </div>
      <div class="form-group form-group-indent">
        <label style="color: var(--text-muted);">${t.incorrectAnswerLabel3}</label>
        <input type="text" class="form-control q-inc-3" placeholder="${t.writeIncorrectPlaceholder3}" value="${this.escapeHtml(incorrects[2])}" required>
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
    const t = this.translations[this.currentLang];
    if (!title) {
      alert(t.alertTitleRequired);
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
      alert(t.alertIncompleteQuestions);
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
    const t = this.translations[this.currentLang];
    
    const suffix = activeGames.length === 1 ? t.gameSuffix : t.gamesSuffix;
    counter.textContent = `${activeGames.length} ${suffix}`;
    
    if (activeGames.length === 0) {
      list.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-muted);">
          <p style="margin-bottom: 15px;">${t.noSavedGames}</p>
          <button class="btn btn-blue" onclick="app.showCreator()">${t.createFirstGame}</button>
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
            <span>${t.questionsCount}: <strong>${game.questions.length}</strong></span>
            <span>${t.wildcardsLabel}: <strong>50/50 (${game.limit5050}), ${this.currentLang === 'es' ? 'Llamada' : 'Call'} (${game.limitLlamada}), ${this.currentLang === 'es' ? 'Tiempo Extra' : 'Extra Time'} (${game.limitTiempoExtra !== undefined ? game.limitTiempoExtra : 1})</strong></span>
          </div>
        </div>
        <div class="game-box-actions">
          <button class="btn btn-success" onclick="app.lobbyConfigureGame('${game.id}')">${t.playBtn}</button>
          <button class="btn btn-blue" onclick="app.showCreator('${game.id}')">${t.editBtn}</button>
          <button class="btn btn-blue" onclick="app.downloadGame('${game.id}')">${t.downloadBtn}</button>
          <button class="btn btn-danger" onclick="app.moveGameToTrash('${game.id}')">${t.deleteBtn}</button>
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
    const t = this.translations[this.currentLang];
    
    if (trashedGames.length === 0) {
      emptyBtn.style.display = 'none';
      list.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-muted);">
          ${t.trashEmpty}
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
            <span>${t.questionsCount}: <strong>${game.questions.length}</strong></span>
          </div>
        </div>
        <div class="trash-actions">
          <button class="btn" onclick="app.visualizeTrashedGame('${game.id}')">${t.visualizeBtn}</button>
          <button class="btn btn-success" onclick="app.restoreGameFromTrash('${game.id}')">${t.restoreBtn}</button>
          <button class="btn btn-danger" onclick="app.confirmDeletePermanently('${game.id}')">${t.deleteBtn}</button>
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
    const t = this.translations[this.currentLang];
    
    this.showConfirmModal(
      t.deleteGamePermTitle,
      t.deleteGamePermBody.replace('{title}', this.escapeHtml(game.title)),
      () => {
        this.games = this.games.filter(g => g.id !== gameId);
        this.saveToStorage();
        this.renderTrashBin();
      }
    );
  }

  confirmEmptyTrash() {
    const t = this.translations[this.currentLang];
    this.showConfirmModal(
      t.emptyTrashTitle,
      t.emptyTrashBody,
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
    const t = this.translations[this.currentLang];
    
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
      t.visualizingTitle.replace('{title}', this.escapeHtml(game.title)),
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
    const labelWord = this.translations[this.currentLang].playerLabel;
    
    for (let i = 1; i <= count; i++) {
      const row = document.createElement('div');
      row.className = 'player-input-row';
      row.innerHTML = `
        <span class="player-label">${labelWord} ${i}</span>
        <input type="text" class="form-control player-lobby-name" placeholder="${labelWord} ${i}" value="${labelWord} ${i}" required>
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
    const t = this.translations[this.currentLang];
    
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
      alert(t.alertLobbyNamesRequired);
      return;
    }
    
    // Check if random order is selected
    const showRandom = document.getElementById('input-lobby-random').checked;
    let sessionQuestions = [...this.activeGame.questions];
    if (showRandom) {
      sessionQuestions = this.shuffleArray(sessionQuestions);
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
      selectedAnswerIndex: null,
      questions: sessionQuestions,
      randomQuestions: showRandom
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
    
    const indicatorText = this.translations[this.currentLang].stepIndicator
      .replace('{current}', this.currentTutorialIndex + 1)
      .replace('{total}', this.tutorialSlides.length);
    document.getElementById('tutorial-step-indicator').textContent = indicatorText;
    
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
    const q = session.questions[qIndex];
    
    const t = this.translations[this.currentLang];
    // 1. Update text fields in HUD
    document.getElementById('gameplay-question-num').textContent = t.questionIndicator.replace('{current}', qIndex + 1).replace('{total}', session.questions.length);
    document.getElementById('gameplay-player-name').textContent = player.name;
    document.getElementById('gameplay-player-score').textContent = `${t.pointsLabelWord}: ${player.score}`;
    
    // 2. Setup Wildcard HUD buttons
    const btn5050 = document.getElementById('btn-use-5050');
    const btnLlamada = document.getElementById('btn-use-llamada');
    const btnTiempoExtra = document.getElementById('btn-use-tiempo-extra');
    
    btn5050.disabled = player.uses5050 <= 0;
    btn5050.querySelector('#label-uses-5050').textContent = `${t.spinnerUses}: ${player.uses5050}`;
    
    btnLlamada.disabled = player.usesLlamada <= 0;
    btnLlamada.querySelector('#label-uses-llamada').textContent = `${t.spinnerUses}: ${player.usesLlamada}`;
    
    if (btnTiempoExtra) {
      btnTiempoExtra.disabled = player.usesTiempoExtra <= 0;
      btnTiempoExtra.querySelector('#label-uses-tiempo-extra').textContent = `${t.spinnerUses}: ${player.usesTiempoExtra !== undefined ? player.usesTiempoExtra : 1}`;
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
    
    const t = this.translations[this.currentLang];
    // Update HUD
    const btn5050 = document.getElementById('btn-use-5050');
    btn5050.disabled = true;
    btn5050.querySelector('#label-uses-5050').textContent = `${t.spinnerUses}: ${player.uses5050}`;
    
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
    
    const t = this.translations[this.currentLang];
    // Update HUD
    const btnLlamada = document.getElementById('btn-use-llamada');
    btnLlamada.disabled = true;
    btnLlamada.querySelector('#label-uses-llamada').textContent = `${t.spinnerUses}: ${player.usesLlamada}`;
    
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
    
    const t = this.translations[this.currentLang];
    // Update HUD
    const btnTiempoExtra = document.getElementById('btn-use-tiempo-extra');
    if (btnTiempoExtra) {
      btnTiempoExtra.disabled = true;
      btnTiempoExtra.querySelector('#label-uses-tiempo-extra').textContent = `${t.spinnerUses}: ${player.usesTiempoExtra}`;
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
        const t = this.translations[this.currentLang];
        this.showConfirmModal(
          t.endCallTitle,
          t.endCallBody,
          () => {
            this.closeCallTimer();
          },
          false,
          t.btnContinuePlayingWc,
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
      const q = session.questions[session.currentQuestionIndex];
      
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
    const q = session.questions[session.currentQuestionIndex];
    
    setTimeout(() => {
      this.showIntermission(false, player.name, 0, q.correct, true);
    }, 1500);
  }

  // --- SCOREBOARD / TURN INTERMISSION VIEW ---
  showIntermission(isCorrect, playerName, pointsGained, correctText, isTimeout = false) {
    const banner = document.getElementById('intermission-result-banner');
    const summary = document.getElementById('intermission-summary-text');
    const correctReveal = document.getElementById('intermission-correct-answer-reveal');
    const t = this.translations[this.currentLang];
    
    if (isCorrect) {
      banner.className = 'result-banner success';
      banner.textContent = t.correctAnswerBanner;
      summary.innerHTML = t.correctSummaryText
        .replace('{name}', this.escapeHtml(playerName))
        .replace('{points}', pointsGained);
    } else {
      banner.className = 'result-banner error';
      banner.textContent = isTimeout ? t.timeoutBanner : t.incorrectAnswerBanner;
      summary.innerHTML = isTimeout 
        ? t.timeoutSummaryText.replace('{name}', this.escapeHtml(playerName))
        : t.incorrectSummaryText.replace('{name}', this.escapeHtml(playerName));
    }
    
    correctReveal.innerHTML = t.correctRevealText.replace('{correct}', this.escapeHtml(correctText));
    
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
        <span class="score-name">${this.escapeHtml(player.name)} ${isActive ? `<span style="color:var(--gold-primary);font-size:0.75rem;margin-left:5px;">${t.activeTurn}</span>` : ''}</span>
        <span class="score-value">${player.score} pts</span>
      `;
      scoresContainer.appendChild(item);
    });
    
    // Adjust Next button label if it's the last question
    const nextBtn = document.getElementById('btn-intermission-next');
    if (this.gameSession.currentQuestionIndex >= this.gameSession.questions.length - 1) {
      nextBtn.textContent = t.viewFinalResults;
    } else {
      nextBtn.textContent = t.nextQuestion;
    }
    
    this.switchView('view-scoreboard-intermission');
  }

  nextTurnOrEnd() {
    const session = this.gameSession;
    
    // Check if game is over
    if (session.currentQuestionIndex >= session.questions.length - 1) {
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
    
    const showRandom = this.gameSession.randomQuestions;
    let sessionQuestions = [...this.activeGame.questions];
    if (showRandom) {
      sessionQuestions = this.shuffleArray(sessionQuestions);
    }
    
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
      selectedAnswerIndex: null,
      questions: sessionQuestions,
      randomQuestions: showRandom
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

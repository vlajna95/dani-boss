/*
 * Able Player: traducción al serbio (cirílico) + enganche en el arranque.
 *
 * Able Player 5 trae sus 21 traducciones COMPILADAS dentro del bundle (no las
 * busca por HTTP en tiempo de ejecución, como hacían las versiones viejas), y el
 * serbio no está entre ellas. Sin esto, un sitio en serbio -- como Tetkino, donde
 * es el idioma principal -- se queda con los botones del reproductor en inglés.
 *
 * Como `moduleFromTag` es una constante privada del bundle, no se le puede
 * agregar un idioma desde afuera. Lo que sí es público es el prototipo, así que
 * acá se parchean los dos métodos que deciden el idioma:
 *
 *   getSupportedLangs()   para que 'sr' figure como idioma disponible
 *   getTranslationText()  para que, cuando toque 'sr', cargue esta tabla
 *
 * El parche se aplica sobre el inglés, no en lugar del inglés: primero se deja
 * que el método original llene this.tt con la tabla inglesa completa y recién
 * después se le encima la serbia. Así, si una versión futura de Able Player
 * agrega una clave nueva que acá falte, ese botón sale en inglés en vez de salir
 * vacío o como "undefined".
 *
 * Cuándo corre: este archivo se carga con `defer`, después de jquery.min.js y de
 * ableplayer.min.js (ver layouts/_default/baseof.html). Able Player arranca sus
 * reproductores desde un `$(function(){...})`, que jQuery dispara recién en
 * DOMContentLoaded -- y todos los scripts `defer` terminan de ejecutarse ANTES de
 * ese evento. Por eso el parche siempre llega a tiempo, sin necesidad de
 * inicializar los reproductores a mano.
 */
(function () {
  "use strict";

  if (typeof window.AblePlayer === "undefined") {
    return;
  }

  // Tabla de etiquetas en serbio cirílico. Las claves son las de Able Player
  // (ver translations/en.json en el paquete npm); %1, %2, %3 son los marcadores
  // de posición que el propio reproductor sustituye.
  var sr = {
    playerHeading: "Медија плејер",
    audioPlayer: "Аудио плејер",
    videoPlayer: "Видео плејер",
    faster: "Брже",
    slower: "Спорије",
    play: "Пусти",
    pause: "Паузирај",
    restart: "Од почетка",
    prevTrack: "Претходна нумера",
    nextTrack: "Следећа нумера",
    rewind: "Уназад",
    forward: "Унапред",
    captions: "Титлови",
    showCaptions: "Прикажи титлове",
    hideCaptions: "Сакриј титлове",
    captionsOff: "Титлови искључени",
    showTranscript: "Прикажи текст",
    hideTranscript: "Сакриј текст",
    turnOnDescriptions: "Укључи описе",
    turnOffDescriptions: "Искључи описе",
    chapters: "Поглавља",
    language: "Језик",
    sign: "Знаковни језик",
    showSign: "Прикажи знаковни језик",
    hideSign: "Сакриј знаковни језик",
    seekbarLabel: "временска трака",
    mute: "Искључи звук",
    unmute: "Укључи звук",
    volume: "Јачина звука",
    volumeUpDown: "Појачај или утишај",
    preferences: "Подешавања",
    enterFullScreen: "Цео екран",
    exitFullScreen: "Изађи из целог екрана",
    speed: "Брзина",
    spacebar: "размакница",
    transcriptTitle: "Текст",
    lyricsTitle: "Текст песме",
    autoScroll: "Само се помера",
    statusPlaying: "Свира",
    statusPaused: "Паузирано",
    statusStopped: "Заустављено",
    statusBuffering: "Учитавање",
    statusEnd: "Крај нумере",
    selectedTrack: "Изабрана нумера",
    alertDescribedVersion: "Користи се верзија овог видеа са аудио описом",
    alertNonDescribedVersion: "Користи се верзија овог видеа без аудио описа",
    prefMenuCaptions: "Титлови",
    prefVoicedCaptions: "Изговорени титлови",
    prefMenuDescriptions: "Описи",
    prefMenuKeyboard: "Тастатура",
    prefMenuTranscript: "Текст",
    prefTitleCaptions: "Подешавања титлова",
    prefTitleDescriptions: "Подешавања аудио описа",
    prefTitleKeyboard: "Подешавања тастатуре",
    prefTitleTranscript: "Подешавања текста",
    prefIntroDescription1: "Овај плејер подржава аудио опис на два начина: ",
    prefDescription1: "Тренутни видео има и верзију са аудио описом и текстуални опис, који чита читач екрана.",
    prefDescription2: "Тренутни видео има текстуални опис.",
    prefDescription3: "Тренутни видео има и верзију са аудио описом.",
    prefIntroDescriptionNone: "Тренутни видео нема аудио опис ни у једном од та два облика.",
    prefIntroDescription3: "Овим обрасцем подесите поставке за текстуални аудио опис.",
    prefIntroDescription4: "Пошто сачувате подешавања, аудио опис можете укључивати и искључивати дугметом „Опис“.",
    prefIntroKeyboard1: "Плејером на овој страници може се управљати са било ког места на страници, помоћу пречица на тастатури (списак је испод).",
    prefIntroKeyboard2: "Помоћне тастере (Shift, Alt и Control) можете изабрати испод.",
    prefIntroKeyboard3: "НАПОМЕНА: неке комбинације тастера могу да се сударе са пречицама прегледача или других програма. Пробајте разне комбинације помоћних тастера док не нађете ону која вам одговара.",
    prefHeadingKeyboard1: "Помоћни тастери за пречице",
    prefHeadingKeyboard2: "Тренутне пречице на тастатури",
    prefHeadingDescription: "Аудио опис",
    prefHeadingTextDescription: "Текстуални аудио опис",
    prefAltKey: "Alt",
    prefCtrlKey: "Control",
    prefShiftKey: "Shift",
    prefNoKeyShortcuts: "Искључи пречице на тастатури",
    escapeKey: "Escape",
    escapeKeyFunction: "Затвори отворени прозор или мени",
    prefDescPause: "Аутоматски паузирај видео када почне опис",
    prefDescVisible: "Прикажи опис",
    prefDescVoice: "Глас",
    prefDescRate: "Брзина изговора описа",
    prefCaptionRate: "Брзина изговора титлова",
    prefDescPitch: "Висина гласа",
    prefDescPitch1: "Врло ниска",
    prefDescPitch2: "Ниска",
    prefDescPitch3: "Подразумевана",
    prefDescPitch4: "Висока",
    prefDescPitch5: "Врло висока",
    sampleDescriptionText: "Мењајте подешавања да чујете овај пробни текст.",
    prefHighlight: "Истичи текст док тече снимак",
    prefTabbable: "Омогући кретање кроз текст тастатуром",
    prefCaptionsFont: "Писмо",
    prefCaptionsColor: "Боја слова",
    prefCaptionsBGColor: "Позадина",
    prefCaptionsSize: "Величина слова",
    prefCaptionsOpacity: "Прозирност",
    prefCaptionsStyle: "Стил",
    serif: "серифно",
    sans: "бесерифно",
    cursive: "рукописно",
    fantasy: "украсно",
    monospace: "једноширинско",
    white: "бела",
    yellow: "жута",
    green: "зелена",
    cyan: "тиркизна",
    blue: "плава",
    magenta: "магента",
    red: "црвена",
    black: "црна",
    transparent: "прозирна",
    solid: "пуна",
    captionsStylePopOn: "Искачући",
    captionsStyleRollUp: "Померајући",
    prefCaptionsPosition: "Положај",
    captionsPositionOverlay: "Преко слике",
    captionsPositionBelow: "Испод видеа",
    sampleCaptionText: "Пробни текст титла",
    prefSuccess: "Измене су сачуване.",
    prefNoChange: "Ништа нисте променили.",
    save: "Сачувај",
    cancel: "Откажи",
    dismissButton: "Затвори",
    windowButtonLabel: "Опције прозора",
    windowMove: "Помери",
    windowMoveLeft: "Прозор померен улево",
    windowMoveRight: "Прозор померен удесно",
    windowMoveUp: "Прозор померен нагоре",
    windowMoveDown: "Прозор померен надоле",
    windowMoveStopped: "Померање прозора заустављено",
    transcriptControls: "Контроле прозора са текстом",
    signControls: "Контроле прозора са знаковним језиком",
    windowMoveAlert: "Превуците прозор или га померајте стрелицама; Enter за крај",
    windowResize: "Промени величину",
    windowResizeHeading: "Промена величине прозора",
    closeButtonLabel: "Затвори",
    width: "Ширина",
    height: "Висина",
    resultsSummary1: "Тражили сте:",
    resultsSummary2: "Пронађено ставки: %1.",
    resultsSummary3: "Кликните на време поред неке ставке да пустите снимак од тог места.",
    noResultsFound: "Нема резултата.",
    searchButtonLabel: "Пусти од %1",
    hour: "сат",
    minute: "минут",
    second: "секунда",
    hours: "сати",
    minutes: "минута",
    seconds: "секунди",
    vtsHeading: "Сређивач транскрипта",
    vtsInstructions1: "Сређивачем транскрипта мењате текстуалне записе:",
    vtsInstructions2: "Пренаредите поглавља, описе, титлове и преводе тако да се у тексту који Able Player сам прави појаве правим редом.",
    vtsInstructions3: "Измените садржај или време почетка и краја (све се мења директно у табели).",
    vtsInstructions4: "Додајте нов садржај, на пример поглавља или описе.",
    vtsInstructions5: "Кад завршите измене, кликните на „Сачувај измене“ да се направи нов садржај за све одговарајуће WebVTT датотеке. Тај текст можете копирати у нове .vtt датотеке.",
    vtsSelectLanguage: "Изаберите језик",
    vtsSave: "Направи нов .vtt садржај",
    vtsReturn: "Назад на уређивач",
    vtsCancel: "Одустајање од чувања. Све ваше измене враћене су у табелу.",
    vtsRow: "Ред",
    vtsKind: "Врста",
    vtsStart: "Почетак",
    vtsEnd: "Крај",
    vtsContent: "Садржај",
    vtsActions: "Радње",
    vtsNewRow: "Уметнут је нов ред %1.",
    vtsDeletedRow: "Ред %1 је обрисан.",
    vtsMovedRow: "Ред %1 премештен је %2 и сада је ред %3."
  };

  var proto = window.AblePlayer.prototype;
  var originalTranslation = proto.getTranslationText;

  // A propósito NO se toca getSupportedLangs(). La tentación es agregarle 'sr'
  // para que el serbio figure como idioma soportado, pero eso rompe el
  // reproductor: el otro método que llama a getSupportedLangs() es
  // getSampleDescriptionText(), que recorre la lista entera y para cada idioma
  // hace `moduleFromTag[tag].sampleDescriptionText`. Como 'sr' no tiene módulo
  // compilado en el bundle, ese acceso tira
  //
  //   TypeError: Cannot read properties of undefined (reading 'sampleDescriptionText')
  //
  // desde recreatePlayer(), que queda a medias: el reproductor se dibuja pero la
  // letra nunca se escribe en su caja. Es un fallo silencioso salvo en la consola.
  //
  // No hace falta registrarlo igual: getTranslationText() (acá abajo) intercepta
  // el serbio ANTES de que el método original consulte la lista, así que el
  // idioma funciona sin figurar en ella. Lo único que se pierde es el serbio en
  // el desplegable de voces del diálogo de preferencias de audiodescripción --
  // que solo aplica a vídeo con descripción, algo que este kit no usa.
  proto.getTranslationText = function () {
    // El idioma pedido sale del data-lang del <audio> (que pone el shortcode
    // `song`) o, si no hay, del lang del documento -- el mismo orden de
    // precedencia que usa el método original.
    var wanted = (this.lang || document.documentElement.getAttribute("lang") || "").toLowerCase();

    if (wanted.slice(0, 2) !== "sr") {
      return originalTranslation.apply(this, arguments);
    }

    // Primero el inglés completo como red de seguridad (ver el comentario de
    // arriba), después el serbio encima.
    this.lang = "en";
    originalTranslation.call(this);

    this.lang = "sr";
    this.searchLang = "sr";
    for (var key in sr) {
      if (Object.prototype.hasOwnProperty.call(sr, key)) {
        this.tt[key] = sr[key];
      }
    }
  };
})();

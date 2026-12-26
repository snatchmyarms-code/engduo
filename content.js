// EngDuo content library. Levels: A1/A2 -> "A2", B1/B2 -> "B2".
// Topics: gaming, movies, music, general.
// Learning content (all 12 tenses for each exact level) lives in lessons.js.

const { lessons, lessonTests } = require('./lessons.js');

const quizzes = {
  A2: [
    // gaming
    { topic: 'gaming', text: 'Which studio created the game Minecraft?', options: ['Mojang', 'Nintendo', 'Sony', 'Ubisoft'], answer: 0, explain: 'Minecraft создала шведская студия Mojang.' },
    { topic: 'gaming', text: 'In Minecraft, what green creature explodes when it gets close to you?', options: ['Creeper', 'Zombie', 'Slime', 'Enderman'], answer: 0, explain: 'Крипер — зелёный монстр, который взрывается рядом с игроком.' },
    { topic: 'gaming', text: 'What colour is Sonic the Hedgehog?', options: ['Blue', 'Red', 'Green', 'Yellow'], answer: 0, explain: 'Соник — синий ёж.' },
    { topic: 'gaming', text: 'What do you call a person who plays video games a lot?', options: ['A gamer', 'A driver', 'A painter', 'A singer'], answer: 0, explain: 'Gamer — человек, который много играет в игры.' },
    { topic: 'gaming', text: 'What do we call a place in a game where your progress is saved?', options: ['A checkpoint', 'A fridge', 'An airport', 'A library'], answer: 0, explain: 'Checkpoint — точка сохранения в игре.' },
    { topic: 'gaming', text: 'What do players use to control a console game?', options: ['A controller', 'A printer', 'A microphone', 'A key'], answer: 0, explain: 'Консолью управляют с помощью контроллера (геймпада).' },
    // movies
    { topic: 'movies', text: 'In which film do dinosaurs live in a park?', options: ['Jurassic Park', 'Titanic', 'Frozen', 'Shrek'], answer: 0, explain: '«Парк юрского периода» — фильм про динозавров в парке.' },
    { topic: 'movies', text: "What is the name of the Snow Queen's sister in Frozen?", options: ['Anna', 'Elsa', 'Olaf', 'Rapunzel'], answer: 0, explain: 'Анна — младшая сестра Эльзы в «Холодном сердце».' },
    { topic: 'movies', text: 'Who is the main character in the Harry Potter films?', options: ['Harry Potter', 'Frodo Baggins', 'Peter Parker', 'Luke Skywalker'], answer: 0, explain: 'Главный герой — Гарри Поттер.' },
    { topic: 'movies', text: "Which superhero is called 'The Dark Knight'?", options: ['Batman', 'Superman', 'Spider-Man', 'Thor'], answer: 0, explain: 'Бэтмена называют «Тёмным рыцарем».' },
    { topic: 'movies', text: 'What do we call the text at the bottom of the screen that translates a film?', options: ['Subtitles', 'Posters', 'Credits', 'Trailers'], answer: 0, explain: 'Субтитры помогают смотреть фильмы на языке оригинала.' },
    { topic: 'movies', text: 'Who makes the main decisions on a film set?', options: ['The director', 'The audience', 'The popcorn seller', 'The cinema'] , answer: 0, explain: 'Режиссёр — главный человек на съёмочной площадке.' },
    // music
    { topic: 'music', text: 'Which instrument has black and white keys?', options: ['A piano', 'A guitar', 'A drum', 'A flute'], answer: 0, explain: 'У пианино и рояля чёрные и белые клавиши.' },
    { topic: 'music', text: 'What do we call the words of a song?', options: ['Lyrics', 'Notes', 'Pages', 'Letters'], answer: 0, explain: 'Lyrics — текст песни.' },
    { topic: 'music', text: "Which band sang the song 'Hey Jude'?", options: ['The Beatles', 'Queen', 'ABBA', 'Nirvana'], answer: 0, explain: '«Hey Jude» — песня группы The Beatles.' },
    { topic: 'music', text: 'What do you use to listen to music without disturbing other people?', options: ['Headphones', 'A drum', 'A speaker', 'A piano'], answer: 0, explain: 'Наушники позволяют слушать музыку тихо для других.' },
    { topic: 'music', text: 'What is a big live music event called?', options: ['A concert', 'A menu', 'A lesson', 'A poster'], answer: 0, explain: 'Концерт — живое выступление музыкантов перед зрителями.' },
    { topic: 'music', text: 'Which of these is a music genre?', options: ['Rock', 'Spoon', 'Window', 'Pencil'], answer: 0, explain: 'Rock — рок, музыкальный жанр.' },
    // general
    { topic: 'general', text: "What is the opposite of 'hot'?", options: ['Cold', 'Warm', 'Big', 'Fast'], answer: 0, explain: 'Hot — горячий, cold — холодный.' },
    { topic: 'general', text: 'Which day comes after Wednesday?', options: ['Thursday', 'Tuesday', 'Friday', 'Monday'], answer: 0, explain: 'После среды (Wednesday) идёт четверг (Thursday).' },
    { topic: 'general', text: "What do you say when someone says 'Thank you'?", options: ["You're welcome.", 'Good night.', 'How old are you?', 'Nice to meet you.'], answer: 0, explain: 'You\'re welcome — «пожалуйста» в ответ на благодарность.' },
    { topic: 'general', text: 'Which colour do you get when you mix blue and yellow?', options: ['Green', 'Purple', 'Orange', 'Pink'], answer: 0, explain: 'Синий + жёлтый = зелёный.' },
    { topic: 'general', text: 'Choose the correct sentence.', options: ['She goes to school every day.', 'She go to school every day.', 'She going to school every day.', 'She gone to school every day.'], answer: 0, explain: 'В Present Simple с she используется форма goes.' },
    { topic: 'general', text: 'What do we call a person you like and enjoy spending time with?', options: ['A friend', 'A stranger', 'An enemy', 'A customer'], answer: 0, explain: 'Friend — друг.' }
  ],
  B2: [
    // gaming
    { topic: 'gaming', text: "Which studio developed 'The Witcher 3: Wild Hunt'?", options: ['CD Projekt Red', 'Rockstar Games', 'Valve', 'Epic Games'], answer: 0, explain: 'The Witcher 3 разработала польская студия CD Projekt Red.' },
    { topic: 'gaming', text: "What does 'RPG' stand for in gaming?", options: ['Role-playing game', 'Rapid progress game', 'Remote play group', 'Real-time player game'], answer: 0, explain: 'RPG — role-playing game, ролевая игра.' },
    { topic: 'gaming', text: "In esports, what does 'GG' usually mean at the end of a match?", options: ['Good game', 'Great graphics', 'Game guide', 'Global guild'], answer: 0, explain: 'GG — good game, «хорошая игра».' },
    { topic: 'gaming', text: "In gaming, what is a 'cutscene'?", options: ['A non-interactive cinematic moment in a game', 'A scene deleted from the game', 'A screenshot shared online', 'A tutorial level'], answer: 0, explain: 'Катсцена — сюжетная сценка, в которой игрок не управляет героем.' },
    { topic: 'gaming', text: 'What is the name of the handheld console Nintendo released in 2017?', options: ['Nintendo Switch', 'Nintendo 64', 'Nintendo Wii U', 'Nintendo DS'], answer: 0, explain: 'Nintendo Switch вышла в 2017 году.' },
    { topic: 'gaming', text: 'What do we call downloadable content added to a game after release?', options: ['DLC', 'GPS', 'CPU', 'PDF'], answer: 0, explain: 'DLC — downloadable content, загружаемый контент.' },
    // movies
    { topic: 'movies', text: 'Which film won the Academy Award for Best Picture for 2019?', options: ['Parasite', 'Joker', '1917', 'Once Upon a Time in Hollywood'], answer: 0, explain: '«Паразиты» получили «Оскар» как лучший фильм 2019 года.' },
    { topic: 'movies', text: "Who directed the 2010 film 'Inception'?", options: ['Christopher Nolan', 'Steven Spielberg', 'Quentin Tarantino', 'Denis Villeneuve'], answer: 0, explain: '«Начало» снял Кристофер Нолан.' },
    { topic: 'movies', text: "In 'The Matrix', which pill does Neo take to see the truth?", options: ['The red pill', 'The blue pill', 'The green pill', 'The white pill'], answer: 0, explain: 'Нео выбирает красную таблетку.' },
    { topic: 'movies', text: 'Which anime film by Makoto Shinkai is about a boy and a girl who swap bodies?', options: ['Your Name', 'Spirited Away', 'Akira', 'Weathering with You'], answer: 0, explain: '«Твоё имя» (Your Name) — фильм Макото Синкая.' },
    { topic: 'movies', text: "What is the name of the fictional country in 'Black Panther'?", options: ['Wakanda', 'Zamunda', 'Genovia', 'Latveria'], answer: 0, explain: 'Ваканда — вымышленная страна в «Чёрной пантере».' },
    { topic: 'movies', text: 'What do we call a film that continues the story of an earlier film?', options: ['A sequel', 'A trailer', 'A remake', 'A documentary'], answer: 0, explain: 'Сиквел продолжает историю предыдущего фильма.' },
    // music
    { topic: 'music', text: "Which band released the 1969 album 'Abbey Road'?", options: ['The Beatles', 'The Rolling Stones', 'Pink Floyd', 'Led Zeppelin'], answer: 0, explain: '«Abbey Road» — альбом The Beatles.' },
    { topic: 'music', text: "What does 'BPM' stand for in music?", options: ['Beats per minute', 'Bass per melody', 'Bars per minute', 'Bits per music'], answer: 0, explain: 'BPM — количество ударов в минуту, темп.' },
    { topic: 'music', text: 'Which instrument has 88 keys?', options: ['The piano', 'The guitar', 'The violin', 'The trumpet'], answer: 0, explain: 'У стандартного фортепиано 88 клавиш.' },
    { topic: 'music', text: "What is a 'chorus' in a song?", options: ['The part repeated after each verse', 'The first instrument solo', 'The album cover', 'The person who records the song'], answer: 0, explain: 'Припев (chorus) повторяется после каждого куплета.' },
    { topic: 'music', text: "Which K-pop group released the 2020 hit 'Dynamite'?", options: ['BTS', 'BLACKPINK', 'EXO', 'TWICE'], answer: 0, explain: '«Dynamite» — песня группы BTS.' },
    { topic: 'music', text: 'What is the name for a tune that gets stuck in your head?', options: ['An earworm', 'A headache', 'A heartbeat', 'A footnote'], answer: 0, explain: 'Earworm — навязчивая мелодия, которая «заедает».' },
    // general
    { topic: 'general', text: "Which word is closest in meaning to 'enormous'?", options: ['Huge', 'Tiny', 'Narrow', 'Quiet'], answer: 0, explain: 'Enormous — огромный, то же самое, что huge.' },
    { topic: 'general', text: "If you 'run out of time', what happens?", options: ['You have no time left', 'You arrive early', 'You have too much time', 'You forget your watch'], answer: 0, explain: 'Run out of time — успеть закончиться, не остаться времени.' },
    { topic: 'general', text: "Which word means 'to make something better'?", options: ['Improve', 'Ignore', 'Interrupt', 'Inspect'], answer: 0, explain: 'Improve — улучшать.' },
    { topic: 'general', text: "Choose the correct word: 'I'm really looking forward ___ the weekend.'", options: ['to', 'for', 'at', 'on'], answer: 0, explain: 'Устойчивая конструкция: look forward to something.' },
    { topic: 'general', text: 'What do we call a person who is very tired?', options: ['Exhausted', 'Excited', 'Curious', 'Generous'], answer: 0, explain: 'Exhausted — измотанный, очень уставший.' },
    { topic: 'general', text: 'Choose the correct sentence.', options: ['If I had more time, I would learn another language.', 'If I have more time, I would learn another language.', 'If I had more time, I will learn another language.', 'If I would have more time, I learned another language.'], answer: 0, explain: 'Второй тип условных: If + Past Simple, would + инфинитив.' }
  ]
};

const words = {
  A2: [
    { word: 'controller', ru: 'контроллер, геймпад', topic: 'gaming' },
    { word: 'server', ru: 'сервер', topic: 'gaming' },
    { word: 'quest', ru: 'задание, квест', topic: 'gaming' },
    { word: 'loot', ru: 'добыча', topic: 'gaming' },
    { word: 'boss', ru: 'босс', topic: 'gaming' },
    { word: 'score', ru: 'счёт', topic: 'gaming' },
    { word: 'player', ru: 'игрок', topic: 'gaming' },
    { word: 'level', ru: 'уровень', topic: 'gaming' },

    { word: 'actor', ru: 'актёр', topic: 'movies' },
    { word: 'scene', ru: 'сцена', topic: 'movies' },
    { word: 'subtitle', ru: 'субтитры', topic: 'movies' },
    { word: 'cartoon', ru: 'мультфильм', topic: 'movies' },
    { word: 'villain', ru: 'злодей', topic: 'movies' },
    { word: 'director', ru: 'режиссёр', topic: 'movies' },
    { word: 'popcorn', ru: 'попкорн', topic: 'movies' },
    { word: 'ending', ru: 'концовка', topic: 'movies' },

    { word: 'singer', ru: 'певец, певица', topic: 'music' },
    { word: 'guitar', ru: 'гитара', topic: 'music' },
    { word: 'drum', ru: 'барабан', topic: 'music' },
    { word: 'concert', ru: 'концерт', topic: 'music' },
    { word: 'headphones', ru: 'наушники', topic: 'music' },
    { word: 'lyrics', ru: 'текст песни', topic: 'music' },
    { word: 'hit', ru: 'хит', topic: 'music' },
    { word: 'band', ru: 'музыкальная группа', topic: 'music' },

    { word: 'breakfast', ru: 'завтрак', topic: 'general' },
    { word: 'weather', ru: 'погода', topic: 'general' },
    { word: 'neighbour', ru: 'сосед', topic: 'general' },
    { word: 'journey', ru: 'путешествие', topic: 'general' },
    { word: 'hobby', ru: 'хобби', topic: 'general' },
    { word: 'mistake', ru: 'ошибка', topic: 'general' },
    { word: 'advice', ru: 'совет', topic: 'general' },
    { word: 'exciting', ru: 'захватывающий', topic: 'general' }
  ],
  B2: [
    { word: 'respawn', ru: 'возродиться после смерти', topic: 'gaming' },
    { word: 'inventory', ru: 'инвентарь', topic: 'gaming' },
    { word: 'multiplayer', ru: 'мультиплеер, многопользовательский', topic: 'gaming' },
    { word: 'achievement', ru: 'достижение', topic: 'gaming' },
    { word: 'sandbox', ru: 'песочница', topic: 'gaming' },
    { word: 'cutscene', ru: 'катсцена', topic: 'gaming' },
    { word: 'patch', ru: 'патч, обновление', topic: 'gaming' },
    { word: 'lore', ru: 'лор, предыстория мира', topic: 'gaming' },

    { word: 'plot twist', ru: 'сюжетный поворот', topic: 'movies' },
    { word: 'masterpiece', ru: 'шедевр', topic: 'movies' },
    { word: 'cliffhanger', ru: 'обрыв на самом интересном месте', topic: 'movies' },
    { word: 'spoiler', ru: 'спойлер', topic: 'movies' },
    { word: 'screenplay', ru: 'сценарий', topic: 'movies' },
    { word: 'sequel', ru: 'продолжение, сиквел', topic: 'movies' },
    { word: 'cast', ru: 'актёрский состав', topic: 'movies' },
    { word: 'dubbed', ru: 'дублированный', topic: 'movies' },

    { word: 'rhythm', ru: 'ритм', topic: 'music' },
    { word: 'melody', ru: 'мелодия', topic: 'music' },
    { word: 'chorus', ru: 'припев', topic: 'music' },
    { word: 'tempo', ru: 'темп', topic: 'music' },
    { word: 'verse', ru: 'куплет', topic: 'music' },
    { word: 'acoustic', ru: 'акустический', topic: 'music' },
    { word: 'soundtrack', ru: 'саундтрек', topic: 'music' },
    { word: 'vinyl', ru: 'виниловая пластинка', topic: 'music' },

    { word: 'ambitious', ru: 'амбициозный', topic: 'general' },
    { word: 'overwhelmed', ru: 'перегруженный, подавленный', topic: 'general' },
    { word: 'efficient', ru: 'эффективный', topic: 'general' },
    { word: 'curious', ru: 'любопытный', topic: 'general' },
    { word: 'procrastinate', ru: 'откладывать на потом', topic: 'general' },
    { word: 'negotiate', ru: 'вести переговоры', topic: 'general' },
    { word: 'reliable', ru: 'надёжный', topic: 'general' },
    { word: 'spontaneous', ru: 'спонтанный', topic: 'general' }
  ]
};

// Story prompts are level-specific. A2 uses simple "what if" situations with
// one-sentence turns; B2 uses dilemmas that ask for consequences, motives and
// two-sentence continuations. The room picks the bank of its strongest player.
const stories = {
  A2: [
    { topic: 'gaming', text: 'You find a secret level in your favourite game that nobody has ever seen before.', ru: 'Ты находишь в любимой игре секретный уровень, о котором никто раньше не слышал.' },
    { topic: 'gaming', text: 'Your character suddenly becomes self-aware and starts talking to you.', ru: 'Твой персонаж внезапно осознаёт себя и начинает с тобой разговаривать.' },
    { topic: 'gaming', text: 'You and your friend get trapped inside an online game for one night.', ru: 'Вы с другом застреваете внутри онлайн-игры на одну ночь.' },
    { topic: 'movies', text: 'You wake up inside your favourite movie, and the plot has changed.', ru: 'Ты просыпаешься внутри любимого фильма, но сюжет изменился.' },
    { topic: 'movies', text: 'A famous director asks you to write the ending for a new blockbuster.', ru: 'Известный режиссёр просит тебя написать концовку нового блокбастера.' },
    { topic: 'movies', text: 'You discover that your quiet neighbour is actually a retired movie villain.', ru: 'Ты узнаёшь, что твой тихий сосед — на самом деле злодей из фильмов на пенсии.' },
    { topic: 'music', text: 'You find an old cassette tape that plays a song nobody has heard for 50 years.', ru: 'Ты находишь старую кассету с песней, которую никто не слышал 50 лет.' },
    { topic: 'music', text: 'Your favourite band asks you to play one song with them on stage tonight.', ru: 'Любимая группа просит тебя сыграть с ними одну песню на сцене сегодня вечером.' },
    { topic: 'music', text: 'Every time you hear a certain melody, something strange happens.', ru: 'Каждый раз, когда ты слышишь одну мелодию, происходит что-то странное.' },
    { topic: 'general', text: 'The door at the end of the corridor was not there yesterday.', ru: 'Двери в конце коридора вчера ещё не было.' },
    { topic: 'general', text: 'You receive a letter from your future self with one warning.', ru: 'Ты получаешь письмо от самого себя из будущего с одним предупреждением.' },
    { topic: 'general', text: 'Your phone starts sending messages before you type them.', ru: 'Твой телефон начинает отправлять сообщения ещё до того, как ты их напечатал.' }
  ],
  B2: [
    { topic: 'gaming', text: 'A studio offers you a job on a secret game, but the contract forbids you from telling anyone what you are working on.', ru: 'Студия предлагает тебе работу над секретной игрой, но контракт запрещает рассказывать кому-либо, над чем ты работаешь.' },
    { topic: 'gaming', text: 'You discover that the NPCs in your favourite game have been keeping a diary about your every move.', ru: 'Ты узнаёшь, что NPC в твоей любимой игре ведут дневник о каждом твоём шаге.' },
    { topic: 'gaming', text: 'You are asked to design a final boss that cannot be defeated by violence. What is it, and how can players overcome it?', ru: 'Тебя просят придумать финального босса, которого нельзя победить силой. Кто это и как игрокам его одолеть?' },
    { topic: 'movies', text: 'A director wants to remake your favourite film from the villain’s point of view. How does the story change, and why?', ru: 'Режиссёр хочет переснять твой любимый фильм от лица злодея. Как изменится история и почему?' },
    { topic: 'movies', text: 'You are a film critic, and a studio offers you money to write a glowing review. What do you do, and what would you say in the review?', ru: 'Ты кинокритик, и студия предлагает тебе деньги за восторженный отзыв. Что ты сделаешь и что напишешь в рецензии?' },
    { topic: 'movies', text: 'You wake up to find that every scene of your life now has a soundtrack — and the music changes before the events happen.', ru: 'Ты просыпаешься и понимаешь, что у каждой сцены твоей жизни теперь есть саундтрек — и музыка меняется раньше событий.' },
    { topic: 'music', text: 'A song you wrote years ago becomes a worldwide hit, but someone else claims they wrote it. How do you prove the truth?', ru: 'Песня, которую ты написал много лет назад, становится мировым хитом, но кто-то другой заявляет, что автор он. Как ты докажешь правду?' },
    { topic: 'music', text: 'You can hear one piece of music only once before it disappears forever. What do you choose, and why?', ru: 'Ты можешь услышать одну мелодию только один раз, после чего она исчезнет навсегда. Что ты выберешь и почему?' },
    { topic: 'music', text: 'A record label offers to make you famous if you give up your own style. What would you decide, and what would you lose?', ru: 'Лейбл предлагает сделать тебя знаменитым, если ты откажешься от собственного стиля. Что ты решишь и что потеряешь?' },
    { topic: 'general', text: 'You receive a message from ten years in the future that warns you against a decision you are about to make.', ru: 'Ты получаешь сообщение от себя из будущего, которое предупреждает тебя об одном решении, которое ты собираешься принять.' },
    { topic: 'general', text: 'A stranger offers you a choice: a comfortable life without surprises or an uncertain life full of adventures. Explain your choice.', ru: 'Незнакомец предлагает тебе выбор: спокойная жизнь без сюрпризов или неопределённая жизнь, полная приключений. Объясни свой выбор.' },
    { topic: 'general', text: 'You discover that everyone in your town has been keeping the same secret — including your best friend.', ru: 'Ты узнаёшь, что все в твоём городе хранят одну и ту же тайну — включая твоего лучшего друга.' }
  ]
};

// Talk Time is a real dialogue, not a list of unrelated questions. Both players
// get one shared scenario; the first message opens it, the last one closes it,
// and every message in between must react to the partner and ask a follow-up
// question. The length, task, phrases and opening question depend on the
// speaker's level, so mixed-level pairs still have a fair conversation.

const talkLevels = {
  A1: {
    minWords: 6,
    bonusWords: 14,
    minSentences: 2,
    startTask: '2 коротких предложения: ответ и простой вопрос.',
    task: '2 коротких предложения: реакция и простой вопрос.',
    closeTask: '2 коротких предложения: реакция и итог.',
    placeholder: 'Напиши 2 коротких предложения и задай вопрос…',
    closePlaceholder: 'Напиши 2 коротких предложения и заверши разговор…'
  },
  A2: {
    minWords: 10,
    bonusWords: 18,
    minSentences: 2,
    startTask: '2 предложения: ответ с причиной и встречный вопрос.',
    task: '2 предложения: реакция с причиной и встречный вопрос.',
    closeTask: '2 предложения: реакция с причиной и итог.',
    placeholder: 'Напиши 2 предложения и задай встречный вопрос…',
    closePlaceholder: 'Напиши 2 предложения и заверши разговор…'
  },
  B1: {
    minWords: 18,
    bonusWords: 30,
    minSentences: 3,
    startTask: '3 предложения: ответ, мнение с причиной или примером и вопрос.',
    task: '3 предложения: реакция, мнение с причиной или примером и вопрос.',
    closeTask: '3 предложения: реакция, мнение и итог.',
    placeholder: 'Напиши 3 предложения и задай вопрос…',
    closePlaceholder: 'Напиши 3 предложения и заверши разговор…'
  },
  B2: {
    minWords: 28,
    bonusWords: 45,
    minSentences: 3,
    startTask: '3 предложения: ответ с нюансом, аргумент или пример и открытый вопрос.',
    task: '3 предложения: реакция с нюансом, аргумент или пример и открытый вопрос.',
    closeTask: '3 предложения: реакция с нюансом, аргумент и итог.',
    placeholder: 'Напиши 3 предложения и задай открытый вопрос…',
    closePlaceholder: 'Напиши 3 предложения и заверши разговор…'
  }
};

// Phrase starters for each level. They are deliberately short templates, not
// ready-made answers: the player still has to react to the actual partner.
const talkPhrases = {
  A1: {
    answers: ['I like ...', 'I want ...', 'I think ...'],
    reactions: ['Cool!', 'Me too.', 'I agree.', 'Oh, nice!'],
    questions: ['Do you ...?', 'What do you like?', 'Why?']
  },
  A2: {
    answers: ['I think ... because ...', 'I would choose ...', 'For me, ... is ...'],
    reactions: ["That's interesting.", 'I agree with you.', "I don't think so.", 'Good point.'],
    questions: ['What do you think about ...?', 'Have you ever ...?', 'Why do you ...?']
  },
  B1: {
    answers: ['In my opinion, ...', 'I would say that ...', 'The main reason is ...'],
    reactions: ["That's a fair point.", 'I see what you mean.', 'I partly agree because ...', "I hadn't thought of that."],
    questions: ['Could you tell me more about ...?', 'What made you choose ...?', 'How would you ...?']
  },
  B2: {
    answers: ['From my perspective, ...', 'What matters most is ...', 'I would argue that ...'],
    reactions: ["That's a fair point, although ...", 'I see what you mean; however, ...', 'I largely agree, but ...', "That's an interesting perspective."],
    questions: ['What makes you say that?', 'To what extent do you think ...?', 'How might that change if ...?']
  }
};

// Conversation moves. The server walks through the middle moves only when the
// game has enough rounds, then ends with "close".
const talkMoves = {
  start: {
    icon: '🚀',
    title: 'Начни разговор',
    en: 'Start',
    goal: 'Начни разговор: ответь на вопрос и передай слово партнёру.',
    enGoal: 'Start the conversation: answer the question.'
  },
  respond: {
    icon: '💬',
    title: 'Отреагируй и спроси',
    en: 'React & ask',
    goal: 'Отреагируй на реплику партнёра и продолжи тему.',
    enGoal: 'React to your partner and add your own idea.'
  },
  example: {
    icon: '🧩',
    title: 'Приведи пример',
    en: 'Give an example',
    goal: 'Отреагируй и поделись примером из своего опыта.',
    enGoal: 'React to your partner and share an example from your experience.'
  },
  opinion: {
    icon: '💡',
    title: 'Выскажи мнение',
    en: 'Give your view',
    goal: 'Отреагируй и объясни свою точку зрения.',
    enGoal: 'React to your partner and give your opinion.'
  },
  challenge: {
    icon: '⚖️',
    title: 'Согласись или возрази',
    en: 'Agree / disagree',
    goal: 'Отреагируй и вежливо согласись или не согласись.',
    enGoal: 'React to your partner and agree or disagree politely.'
  },
  connect: {
    icon: '🔗',
    title: 'Развей мысль',
    en: 'Build on it',
    goal: 'Отреагируй и свяжи тему с чем-то ещё.',
    enGoal: 'React to your partner and connect the topic to something else.'
  },
  reflect: {
    icon: '🪞',
    title: 'Подведи промежуточный итог',
    en: 'Reflect',
    goal: 'Отреагируй и скажи, что нового ты понял(а).',
    enGoal: 'React to your partner and say what you have learned so far.'
  },
  close: {
    icon: '🏁',
    title: 'Заверши разговор',
    en: 'Wrap up',
    goal: 'Заверши разговор: отреагируй и подведи итог.',
    enGoal: 'React to your partner and wrap up the conversation.'
  }
};

// One scenario per game. Each scenario has a short shared situation, an opener
// for every CEFR level and a few useful words with translations.
const dialogueScenarios = [
  {
    id: 'game-night',
    topic: 'gaming',
    title: 'Game night',
    titleRu: 'Игровой вечер',
    setup: 'You and your friend are choosing one game for tonight.',
    setupRu: 'Вы с другом выбираете одну игру на сегодняшний вечер.',
    openers: {
      A1: { text: 'What game do you want to play tonight?', ru: 'В какую игру ты хочешь поиграть сегодня вечером?' },
      A2: { text: 'Which game should we play tonight, and why?', ru: 'В какую игру нам сыграть сегодня вечером и почему?' },
      B1: { text: 'What kind of game would make our game night really memorable, and why?', ru: 'Какая игра сделает наш игровой вечер по-настоящему запоминающимся и почему?' },
      B2: { text: 'How should we choose a game that will work for both of us, and what matters most?', ru: 'Как нам выбрать игру, которая подойдёт нам обоим, и что здесь важнее всего?' }
    },
    vocab: [
      { en: 'game night', ru: 'игровой вечер' },
      { en: 'multiplayer', ru: 'мультиплеер' },
      { en: 'challenge', ru: 'вызов' },
      { en: 'relax', ru: 'расслабляться' }
    ]
  },
  {
    id: 'game-that-surprised',
    topic: 'gaming',
    title: 'A game that surprised you',
    titleRu: 'Игра, которая удивила',
    setup: 'You are talking about a game that was not what you expected.',
    setupRu: 'Вы говорите об игре, которая оказалась не такой, как вы ожидали.',
    openers: {
      A1: { text: 'What game surprised you?', ru: 'Какая игра тебя удивила?' },
      A2: { text: 'What game surprised you, and why?', ru: 'Какая игра тебя удивила и почему?' },
      B1: { text: 'What made a game surprising for you, and would you play it again?', ru: 'Что сделало игру неожиданной для тебя и сыграл(а) бы ты в неё снова?' },
      B2: { text: 'Why do some games surprise us more than films or books do?', ru: 'Почему некоторые игры удивляют нас сильнее, чем фильмы или книги?' }
    },
    vocab: [
      { en: 'surprise', ru: 'удивить' },
      { en: 'expect', ru: 'ожидать' },
      { en: 'plot twist', ru: 'сюжетный поворот' },
      { en: 'recommend', ru: 'рекомендовать' }
    ]
  },
  {
    id: 'design-a-game',
    topic: 'gaming',
    title: 'Design a game',
    titleRu: 'Придумай игру',
    setup: 'You and your friend have a chance to design a game together.',
    setupRu: 'У вас с другом есть шанс вместе придумать игру.',
    openers: {
      A1: { text: 'What kind of game do you want to make?', ru: 'Какую игру ты хочешь придумать?' },
      A2: { text: 'What kind of game should we make, and why?', ru: 'Какую игру нам придумать и почему?' },
      B1: { text: 'If we designed a game together, what would make it different from other games?', ru: 'Если бы мы вместе делали игру, чем бы она отличалась от других?' },
      B2: { text: 'What would a game need to make players care about its story, not just its rules?', ru: 'Что нужно игре, чтобы игрокам была важна её история, а не только правила?' }
    },
    vocab: [
      { en: 'design', ru: 'придумывать' },
      { en: 'rules', ru: 'правила' },
      { en: 'character', ru: 'персонаж' },
      { en: 'goal', ru: 'цель' }
    ]
  },
  {
    id: 'film-night',
    topic: 'movies',
    title: 'Film night',
    titleRu: 'Киновечер',
    setup: 'You and your friend are choosing one film for a cosy film night.',
    setupRu: 'Вы с другом выбираете один фильм для уютного киновечера.',
    openers: {
      A1: { text: 'What film do you want to watch tonight?', ru: 'Какой фильм ты хочешь посмотреть сегодня вечером?' },
      A2: { text: 'Which film should we watch tonight, and why?', ru: 'Какой фильм нам посмотреть сегодня вечером и почему?' },
      B1: { text: 'What makes a film a great choice for a film night with a friend?', ru: 'Каким должен быть фильм, чтобы киновечер с другом удался?' },
      B2: { text: 'How do you choose a film that will appeal to two people with very different tastes?', ru: 'Как выбрать фильм, который понравится двум людям с совершенно разными вкусами?' }
    },
    vocab: [
      { en: 'film night', ru: 'киновечер' },
      { en: 'genre', ru: 'жанр' },
      { en: 'soundtrack', ru: 'саундтрек' },
      { en: 'cosy', ru: 'уютный' }
    ]
  },
  {
    id: 'book-or-film',
    topic: 'movies',
    title: 'Book or film?',
    titleRu: 'Книга или фильм?',
    setup: 'You are comparing a film with the book it is based on.',
    setupRu: 'Вы сравниваете фильм с книгой, по которой он снят.',
    openers: {
      A1: { text: 'Do you like books or films more?', ru: 'Что ты любишь больше: книги или фильмы?' },
      A2: { text: 'Which is better for you, the book or the film? Why?', ru: 'Что для тебя лучше — книга или фильм? Почему?' },
      B1: { text: 'What can a film show better than a book, and what does it usually lose?', ru: 'Что фильм может показать лучше книги и что обычно теряет?' },
      B2: { text: 'How faithful should a film adaptation be to the book it is based on?', ru: 'Насколько точной должна быть экранизация по отношению к книге?' }
    },
    vocab: [
      { en: 'adaptation', ru: 'экранизация' },
      { en: 'faithful', ru: 'близкий к оригиналу' },
      { en: 'plot', ru: 'сюжет' },
      { en: 'character', ru: 'персонаж' }
    ]
  },
  {
    id: 'film-that-stayed',
    topic: 'movies',
    title: 'A film that stayed with you',
    titleRu: 'Фильм, который запомнился',
    setup: 'You are talking about films you still remember long after watching them.',
    setupRu: 'Вы говорите о фильмах, которые помните ещё долго после просмотра.',
    openers: {
      A1: { text: 'What film do you remember well?', ru: 'Какой фильм ты хорошо помнишь?' },
      A2: { text: 'What film do you remember best, and why?', ru: 'Какой фильм ты помнишь лучше всего и почему?' },
      B1: { text: 'What makes a film stay in your memory after you watch it?', ru: 'Что заставляет фильм остаться в памяти после просмотра?' },
      B2: { text: 'Why do some films stay with us for years while others are forgotten?', ru: 'Почему одни фильмы остаются с нами на годы, а другие забываются?' }
    },
    vocab: [
      { en: 'memorable', ru: 'запоминающийся' },
      { en: 'scene', ru: 'сцена' },
      { en: 'ending', ru: 'финал' },
      { en: 'performance', ru: 'игра актёров' }
    ]
  },
  {
    id: 'road-trip-playlist',
    topic: 'music',
    title: 'Road-trip playlist',
    titleRu: 'Плейлист для дороги',
    setup: 'You are making a playlist for a long road trip together.',
    setupRu: 'Вы вместе собираете плейлист для долгой поездки на машине.',
    openers: {
      A1: { text: 'What song should we put on the playlist?', ru: 'Какую песню нам добавить в плейлист?' },
      A2: { text: 'Which songs should we take on a road trip, and why?', ru: 'Какие песни взять в долгую дорогу и почему?' },
      B1: { text: 'What makes a song perfect for a long road trip?', ru: 'Какой должна быть песня для долгой поездки на машине?' },
      B2: { text: 'How would you build a playlist that works for two people with different tastes?', ru: 'Как собрать плейлист, который подойдёт двум людям с разными вкусами?' }
    },
    vocab: [
      { en: 'playlist', ru: 'плейлист' },
      { en: 'road trip', ru: 'поездка на машине' },
      { en: 'mood', ru: 'настроение' },
      { en: 'catchy', ru: 'легко запоминающийся' }
    ]
  },
  {
    id: 'live-or-studio',
    topic: 'music',
    title: 'Live or studio?',
    titleRu: 'Концерт или студия?',
    setup: 'You are deciding whether to see a concert live or listen to music at home.',
    setupRu: 'Вы решаете, пойти на живой концерт или послушать музыку дома.',
    openers: {
      A1: { text: 'Do you prefer live music or music at home?', ru: 'Что ты любишь больше: живую музыку или музыку дома?' },
      A2: { text: 'Which do you prefer, a live concert or a studio recording? Why?', ru: 'Что ты предпочитаешь — живой концерт или студийную запись? Почему?' },
      B1: { text: 'What does a live concert give you that a recording cannot?', ru: 'Что даёт живой концерт, чего не может дать запись?' },
      B2: { text: 'Are live concerts really better than studio recordings, or is it just a matter of taste?', ru: 'Живые концерты действительно лучше студийных записей или это дело вкуса?' }
    },
    vocab: [
      { en: 'live', ru: 'вживую' },
      { en: 'studio recording', ru: 'студийная запись' },
      { en: 'atmosphere', ru: 'атмосфера' },
      { en: 'audience', ru: 'зрители' }
    ]
  },
  {
    id: 'song-and-mood',
    topic: 'music',
    title: 'A song and a mood',
    titleRu: 'Песня и настроение',
    setup: 'You are talking about songs that change how you feel.',
    setupRu: 'Вы говорите о песнях, которые меняют ваше настроение.',
    openers: {
      A1: { text: 'What song makes you happy?', ru: 'Какая песня делает тебя счастливым?' },
      A2: { text: 'What song do you listen to when you feel sad, and why?', ru: 'Какую песню ты слушаешь, когда тебе грустно, и почему?' },
      B1: { text: 'How can a song change your mood? Give an example.', ru: 'Как песня может изменить настроение? Приведи пример.' },
      B2: { text: 'To what extent can music shape our emotions, and when is that effect strongest?', ru: 'Насколько музыка способна управлять нашими эмоциями и когда это влияние сильнее всего?' }
    },
    vocab: [
      { en: 'lyrics', ru: 'текст песни' },
      { en: 'melody', ru: 'мелодия' },
      { en: 'mood', ru: 'настроение' },
      { en: 'remind', ru: 'напоминать' }
    ]
  },
  {
    id: 'perfect-weekend',
    topic: 'general',
    title: 'A perfect weekend',
    titleRu: 'Идеальные выходные',
    setup: 'You are planning a perfect weekend together, with no work or school.',
    setupRu: 'Вы планируете идеальные выходные вместе — без работы и учёбы.',
    openers: {
      A1: { text: 'What do you want to do together this weekend?', ru: 'Что ты хочешь делать вместе в эти выходные?' },
      A2: { text: 'What is your perfect weekend plan, and why?', ru: 'Какие у тебя планы на идеальные выходные и почему?' },
      B1: { text: 'What would make a weekend truly relaxing for you, and what would you avoid?', ru: 'Что сделает выходные по-настоящему расслабляющими для тебя и чего ты хотел(а) бы избежать?' },
      B2: { text: 'Is it better to plan a weekend in detail or leave room for surprises? Why?', ru: 'Лучше распланировать выходные подробно или оставить место для сюрпризов? Почему?' }
    },
    vocab: [
      { en: 'relax', ru: 'отдыхать' },
      { en: 'plan', ru: 'план' },
      { en: 'surprise', ru: 'сюрприз' },
      { en: 'avoid', ru: 'избегать' }
    ]
  },
  {
    id: 'a-decision',
    topic: 'general',
    title: 'A decision that mattered',
    titleRu: 'Решение, которое изменило жизнь',
    setup: 'You are talking about a decision that changed something in your life.',
    setupRu: 'Вы говорите о решении, которое что-то изменило в вашей жизни.',
    openers: {
      A1: { text: 'What is a choice you are happy about?', ru: 'Какому своему решению ты рад(а)?' },
      A2: { text: 'What decision are you happy about, and why?', ru: 'Какому решению ты рад(а) и почему?' },
      B1: { text: 'What decision changed something important in your life, and what did you learn?', ru: 'Какое решение изменило что-то важное в твоей жизни и чему ты научился(-ась)?' },
      B2: { text: 'How can we know whether a difficult decision was right when we cannot see the future?', ru: 'Как понять, что трудное решение было правильным, если мы не можем увидеть будущее?' }
    },
    vocab: [
      { en: 'decision', ru: 'решение' },
      { en: 'choice', ru: 'выбор' },
      { en: 'change', ru: 'менять' },
      { en: 'regret', ru: 'сожалеть' }
    ]
  },
  {
    id: 'life-in-ten-years',
    topic: 'general',
    title: 'Life in ten years',
    titleRu: 'Жизнь через десять лет',
    setup: 'You are imagining your life ten years from now.',
    setupRu: 'Вы представляете свою жизнь через десять лет.',
    openers: {
      A1: { text: 'Where do you want to live in ten years?', ru: 'Где ты хочешь жить через десять лет?' },
      A2: { text: 'What do you want your life to be like in ten years, and why?', ru: 'Какой ты хочешь видеть свою жизнь через десять лет и почему?' },
      B1: { text: 'How do you think your life will change in the next ten years?', ru: 'Как, по-твоему, изменится твоя жизнь в следующие десять лет?' },
      B2: { text: 'What will probably change most in our lives over the next ten years, and why?', ru: 'Что, вероятнее всего, сильнее всего изменится в нашей жизни через десять лет и почему?' }
    },
    vocab: [
      { en: 'future', ru: 'будущее' },
      { en: 'probably', ru: 'вероятно' },
      { en: 'technology', ru: 'технологии' },
      { en: 'change', ru: 'меняться' }
    ]
  }
];

const requiredWords = {
  A2: ['friend', 'suddenly', 'because', 'music', 'door', 'secret', 'laugh', 'victory', 'dream', 'song', 'game', 'film', 'happy', 'strange', 'together', 'idea', 'night', 'journey'],
  B2: ['although', 'unexpectedly', 'despite', 'meanwhile', 'consequently', 'apparently', 'fascinated', 'challenge', 'discover', 'imagine', 'whisper', 'escape', 'eventually', 'nevertheless', 'remarkable', 'anxious', 'reluctant', 'perspective']
};

const topicTitles = {
  gaming: 'Игры',
  movies: 'Фильмы и аниме',
  music: 'Музыка',
  general: 'Общее'
};

const bucket = (level) => (level === 'B1' || level === 'B2' ? 'B2' : 'A2');

module.exports = {
  quizzes,
  words,
  stories,
  requiredWords,
  topicTitles,
  bucket,
  lessons,
  lessonTests,
  talkLevels,
  talkPhrases,
  talkMoves,
  dialogueScenarios
};

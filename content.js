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

// "Talk Time" prompts: a topic + question or sentence task. `hints` are optional
// useful words shown to the player; answers are typed (no microphone needed).
const talks = {
  A2: [
    // gaming
    { topic: 'gaming', kind: 'question', text: 'What is your favourite video game? Why do you like it?', ru: 'Какая у тебя любимая видеоигра? Почему она тебе нравится?', hints: ['favourite', 'because', 'fun', 'play'] },
    { topic: 'gaming', kind: 'question', text: 'Do you prefer playing alone or with friends? Why?', ru: 'Ты предпочитаешь играть один или с друзьями? Почему?', hints: ['prefer', 'alone', 'with friends', 'because'] },
    { topic: 'gaming', kind: 'sentence', text: 'Write one sentence about the last game you played.', ru: 'Напиши одно предложение об игре, в которую ты играл последний раз.', hints: ['last week', 'I played', 'it was', 'level'] },
    { topic: 'gaming', kind: 'question', text: 'What game do you play when you are bored?', ru: 'Во что ты играешь, когда тебе скучно?', hints: ['usually', 'bored', 'relax', 'game'] },
    { topic: 'gaming', kind: 'question', text: 'Who is your favourite game character? Describe him or her in one or two sentences.', ru: 'Кто твой любимый игровой персонаж? Опиши его или её одним–двумя предложениями.', hints: ['brave', 'funny', 'strong', 'he', 'she'] },
    { topic: 'gaming', kind: 'question', text: 'If you could live in a video game world, which one would you choose?', ru: 'Если бы ты мог жить в мире видеоигры, какой бы ты выбрал?', hints: ['I would choose', 'world', 'because', 'live'] },
    // movies
    { topic: 'movies', kind: 'question', text: 'What is your favourite film or cartoon? Why do you like it?', ru: 'Какой у тебя любимый фильм или мультфильм? Почему он тебе нравится?', hints: ['favourite', 'because', 'funny', 'story'] },
    { topic: 'movies', kind: 'question', text: 'Who do you usually watch films with?', ru: 'С кем ты обычно смотришь фильмы?', hints: ['usually', 'watch', 'with my', 'friend'] },
    { topic: 'movies', kind: 'sentence', text: 'Write one sentence about the main character of a film you like.', ru: 'Напиши одно предложение о главном герое фильма, который тебе нравится.', hints: ['main character', 'brave', 'kind', 'he', 'she'] },
    { topic: 'movies', kind: 'question', text: "What kind of films do you not like? Why?", ru: 'Какие фильмы тебе не нравятся? Почему?', hints: ["I don't like", 'because', 'scary', 'boring'] },
    { topic: 'movies', kind: 'question', text: 'What was the last film you watched? Tell me about it.', ru: 'Какой фильм ты смотрел последним? Расскажи о нём.', hints: ['last time', 'I watched', 'it was', 'about'] },
    { topic: 'movies', kind: 'question', text: 'If you could meet any film character, who would it be?', ru: 'Если бы ты мог встретиться с любым героем фильма, кто бы это был?', hints: ['I would like', 'meet', 'because', 'character'] },
    // music
    { topic: 'music', kind: 'question', text: 'What kind of music do you listen to?', ru: 'Какую музыку ты слушаешь?', hints: ['listen to', 'pop', 'rock', 'rap'] },
    { topic: 'music', kind: 'question', text: 'Who is your favourite singer or band? Why?', ru: 'Кто твой любимый певец или группа? Почему?', hints: ['favourite', 'singer', 'band', 'because'] },
    { topic: 'music', kind: 'question', text: 'When do you usually listen to music?', ru: 'Когда ты обычно слушаешь музыку?', hints: ['usually', 'in the morning', 'on the bus', 'when'] },
    { topic: 'music', kind: 'question', text: 'What is the last song you listened to?', ru: 'Какую песню ты слушал последней?', hints: ['last song', 'I listened', 'yesterday', 'on the radio'] },
    { topic: 'music', kind: 'question', text: 'Can you play a musical instrument? Which one would you like to learn?', ru: 'Ты умеешь играть на музыкальном инструменте? На каком хотел бы научиться?', hints: ['can play', 'guitar', 'piano', 'would like to learn'] },
    { topic: 'music', kind: 'question', text: 'What music do you listen to when you are happy or sad?', ru: 'Какую музыку ты слушаешь, когда тебе радостно или грустно?', hints: ['when I am', 'happy', 'sad', 'listen to'] },
    // general
    { topic: 'general', kind: 'question', text: 'How was your day today?', ru: 'Как прошёл твой день?', hints: ['today', 'good', 'tired', 'because'] },
    { topic: 'general', kind: 'question', text: 'What did you do yesterday evening?', ru: 'Что ты делал вчера вечером?', hints: ['yesterday evening', 'I went', 'I watched', 'I played'] },
    { topic: 'general', kind: 'question', text: 'What are your plans for the weekend?', ru: 'Какие у тебя планы на выходные?', hints: ['on the weekend', 'I am going to', 'maybe', 'with friends'] },
    { topic: 'general', kind: 'question', text: 'What do you usually do with your friends?', ru: 'Что ты обычно делаешь с друзьями?', hints: ['usually', 'together', 'play', 'talk'] },
    { topic: 'general', kind: 'question', text: 'What is your favourite food? Why?', ru: 'Какое у тебя любимое блюдо? Почему?', hints: ['favourite food', 'because', 'delicious', 'eat'] },
    { topic: 'general', kind: 'question', text: 'What is one thing you want to learn this year?', ru: 'Чему одному ты хочешь научиться в этом году?', hints: ['this year', 'I want to learn', 'because', 'try'] },
    { topic: 'general', kind: 'sentence', text: 'Write one sentence about your morning today.', ru: 'Напиши одно предложение о своём сегодняшнем утре.', hints: ['this morning', 'I woke up', 'then', 'at'] }
  ],
  B2: [
    // gaming
    { topic: 'gaming', kind: 'question', text: 'Do you think video games can teach useful skills? Explain your opinion.', ru: 'Считаешь ли ты, что видеоигры могут обучать полезным навыкам? Объясни свою точку зрения.', hints: ['skills', 'teamwork', 'problem-solving', 'I believe', 'on the other hand'] },
    { topic: 'gaming', kind: 'question', text: 'How have video games changed since you were a child?', ru: 'Как изменились видеоигры с тех пор, как ты был ребёнком?', hints: ['graphics', 'online', 'compared to', 'have changed'] },
    { topic: 'gaming', kind: 'question', text: 'Some people say gaming is a waste of time. Do you agree? Why or why not?', ru: 'Некоторые говорят, что игры — пустая трата времени. Согласен ли ты? Почему да или нет?', hints: ['waste of time', 'although', 'in my view', 'beneficial'] },
    { topic: 'gaming', kind: 'question', text: 'What makes a game truly memorable for you? Give an example.', ru: 'Что делает игру по-настоящему запоминающейся для тебя? Приведи пример.', hints: ['memorable', 'atmosphere', 'storyline', 'character'] },
    { topic: 'gaming', kind: 'question', text: 'How do you feel about pay-to-win games and in-game purchases?', ru: 'Как ты относишься к играм с победой за деньги и внутриигровым покупкам?', hints: ['unfair', 'purchase', 'advantage', 'I think'] },
    { topic: 'gaming', kind: 'question', text: 'If you could design your own game, what would it be about?', ru: 'Если бы ты мог придумать свою игру, о чём бы она была?', hints: ['imagine', 'would be', 'set in', 'character'] },
    // movies
    { topic: 'movies', kind: 'question', text: 'What makes a film unforgettable for you? Give an example.', ru: 'Что делает фильм незабываемым для тебя? Приведи пример.', hints: ['unforgettable', 'cinematography', 'plot', 'performance'] },
    { topic: 'movies', kind: 'question', text: 'Do you prefer watching films in the original language or dubbed? Why?', ru: 'Ты предпочитаешь смотреть фильмы в оригинале или в дубляже? Почему?', hints: ['original language', 'subtitles', 'dubbed', 'atmosphere'] },
    { topic: 'movies', kind: 'question', text: 'How have streaming services changed the way we watch films?', ru: 'Как стриминговые сервисы изменили то, как мы смотрим фильмы?', hints: ['streaming', 'release', 'cinema', 'binge-watch'] },
    { topic: 'movies', kind: 'sentence', text: 'Write two or three sentences comparing a film with the book it is based on.', ru: 'Напиши два-три предложения, сравнив фильм с книгой, по которой он снят.', hints: ['compared with', 'the book', 'adaptation', 'in my opinion'] },
    { topic: 'movies', kind: 'question', text: 'Which film character do you find most inspiring, and why?', ru: 'Какой герой фильма вдохновляет тебя больше всего и почему?', hints: ['inspiring', 'determined', 'role model', 'because'] },
    { topic: 'movies', kind: 'question', text: "Do you think awards like the Oscars really measure a film's quality?", ru: 'Считаешь ли ты, что награды вроде «Оскара» действительно отражают качество фильма?', hints: ['award', 'quality', 'popularity', 'in my opinion'] },
    // music
    { topic: 'music', kind: 'question', text: 'How has the way you listen to music changed over the last few years?', ru: 'Как изменилось то, как ты слушаешь музыку, за последние несколько лет?', hints: ['used to', 'streaming', 'playlists', 'nowadays'] },
    { topic: 'music', kind: 'question', text: 'Do you think live concerts are better than studio recordings? Why?', ru: 'Считаешь ли ты, что живые концерты лучше студийных записей? Почему?', hints: ['live', 'atmosphere', 'energy', 'studio version'] },
    { topic: 'music', kind: 'question', text: 'What role does music play in your daily life?', ru: 'Какую роль музыка играет в твоей повседневной жизни?', hints: ['role', 'mood', 'background', 'whenever'] },
    { topic: 'music', kind: 'question', text: 'Can a song change the way you feel? Give an example.', ru: 'Может ли песня изменить твоё настроение? Приведи пример.', hints: ['reminds me', 'mood', 'melody', 'lyrics'] },
    { topic: 'music', kind: 'question', text: 'Why do some songs become popular all over the world while others stay unknown?', ru: 'Почему одни песни становятся популярными во всём мире, а другие остаются неизвестными?', hints: ['catchy', 'promotion', 'social media', 'lyrics'] },
    { topic: 'music', kind: 'question', text: 'If you could learn any musical instrument, which one would you choose and why?', ru: 'Если бы ты мог научиться играть на любом инструменте, какой бы выбрал и почему?', hints: ['would choose', 'instrument', 'practice', 'because'] },
    // general
    { topic: 'general', kind: 'question', text: "What is something you have always wanted to try, and why haven't you tried it yet?", ru: 'Что ты всегда хотел попробовать и почему ещё не попробовал?', hints: ['have always wanted', "haven't tried", 'afraid', 'opportunity'] },
    { topic: 'general', kind: 'question', text: 'How do you deal with stress or a difficult day?', ru: 'Как ты справляешься со стрессом или тяжёлым днём?', hints: ['deal with', 'calm down', 'exercise', 'talk to'] },
    { topic: 'general', kind: 'question', text: 'Describe a person who has influenced you a lot.', ru: 'Опиши человека, который сильно на тебя повлиял.', hints: ['influence', 'taught me', 'role model', 'support'] },
    { topic: 'general', kind: 'question', text: 'What is more important for success: talent or hard work?', ru: 'Что важнее для успеха: талант или упорный труд?', hints: ['hard work', 'talent', 'success', 'in my opinion'] },
    { topic: 'general', kind: 'question', text: 'How do you think life will be different ten years from now?', ru: 'Как, по-твоему, жизнь изменится через десять лет?', hints: ['future', 'will', 'probably', 'technology'] },
    { topic: 'general', kind: 'question', text: 'What is one habit you would like to change? Why?', ru: 'Какую одну привычку ты хотел бы изменить? Почему?', hints: ['habit', 'would like to', 'change', 'because'] },
    { topic: 'general', kind: 'question', text: 'Do you think social media brings people closer or makes them more distant?', ru: 'Считаешь ли ты, что соцсети сближают людей или делают их более далёкими?', hints: ['social media', 'closer', 'distant', 'although'] },
    { topic: 'general', kind: 'sentence', text: 'Write two or three sentences about a decision you made that changed something in your life.', ru: 'Напиши два-три предложения о решении, которое что-то изменило в твоей жизни.', hints: ['decision', 'changed', 'eventually', 'looking back'] }
  ]
};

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

module.exports = { quizzes, words, stories, talks, requiredWords, topicTitles, bucket, lessons, lessonTests };

// EngDuo content library. Levels: A1/A2 -> "A2", B1/B2 -> "B2".
// Topics: gaming, movies, music, general.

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

const stories = [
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
];

const phrases = {
  A2: [
    { topic: 'gaming', text: 'I love playing video games with my friends.', ru: 'Я люблю играть в видеоигры с друзьями.' },
    { topic: 'gaming', text: "Let's play one more round before dinner.", ru: 'Давай сыграем ещё один раунд перед ужином.' },
    { topic: 'gaming', text: 'This game is harder than it looks.', ru: 'Эта игра сложнее, чем кажется.' },
    { topic: 'movies', text: 'My favourite movie is about a hero who saves the world.', ru: 'Мой любимый фильм — про героя, который спасает мир.' },
    { topic: 'movies', text: 'The ending was so unexpected!', ru: 'Концовка была такой неожиданной!' },
    { topic: 'movies', text: "Let's watch a funny cartoon tonight.", ru: 'Давай сегодня вечером посмотрим смешной мультфильм.' },
    { topic: 'music', text: 'I listen to music every morning.', ru: 'Я слушаю музыку каждое утро.' },
    { topic: 'music', text: 'This song always makes me feel happy.', ru: 'Эта песня всегда поднимает мне настроение.' },
    { topic: 'music', text: 'Can you turn the volume down, please?', ru: 'Можешь сделать звук потише, пожалуйста?' },
    { topic: 'general', text: 'Could you say that again, please?', ru: 'Повтори, пожалуйста, ещё раз.' },
    { topic: 'general', text: "I'm still learning English, but I practice every day.", ru: 'Я всё ещё учу английский, но практикуюсь каждый день.' },
    { topic: 'general', text: 'Hello! How was your day?', ru: 'Привет! Как прошёл твой день?' }
  ],
  B2: [
    { topic: 'gaming', text: 'The developers released a patch that fixed the most annoying bugs.', ru: 'Разработчики выпустили патч, исправивший самые раздражающие баги.' },
    { topic: 'gaming', text: 'I prefer story-driven games with complex characters.', ru: 'Я предпочитаю сюжетные игры со сложными персонажами.' },
    { topic: 'gaming', text: 'Winning this match felt surprisingly satisfying.', ru: 'Победа в этом матче оказалась на удивление приятной.' },
    { topic: 'movies', text: 'The plot twist completely changed how I saw the main character.', ru: 'Сюжетный поворот полностью изменил моё отношение к главному герою.' },
    { topic: 'movies', text: "The cinematography was stunning, although the dialogue felt a bit predictable.", ru: 'Операторская работа потрясающая, хотя диалоги немного предсказуемы.' },
    { topic: 'movies', text: "I'd recommend watching it in the original language with subtitles.", ru: 'Советую смотреть в оригинале с субтитрами.' },
    { topic: 'music', text: 'The rhythm is catchy, but the lyrics are surprisingly meaningful.', ru: 'Ритм цепляет, а тексты на удивление осмысленные.' },
    { topic: 'music', text: "I've been listening to this album on repeat all week.", ru: 'Я всю неделю слушаю этот альбом по кругу.' },
    { topic: 'music', text: "Live concerts have an atmosphere that recordings can't capture.", ru: 'У живых концертов есть атмосфера, которую не передать записью.' },
    { topic: 'general', text: "I'm trying to become more confident when speaking English.", ru: 'Я стараюсь говорить по-английски увереннее.' },
    { topic: 'general', text: 'Would you mind explaining that in a bit more detail?', ru: 'Не мог бы ты объяснить это чуть подробнее?' },
    { topic: 'general', text: "Honestly, I didn't expect it to be that difficult.", ru: 'Честно говоря, я не ожидал, что это будет настолько сложно.' }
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

module.exports = { quizzes, words, stories, phrases, requiredWords, topicTitles, bucket };

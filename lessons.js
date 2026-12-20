'use strict';

// Learning content for the "Учебная часть" mode.
// Every level covers all 12 English tenses with its own examples and explanations,
// and each level has its own 12-question test (one question per tense).
// Levels are exact here (A1, A2, B1, B2), not bucketed.

const lessons = {
  A1: {
    title: 'Все 12 времён — первые шаги',
    intro:
      'Здесь собраны все 12 английских времён. На уровне A1 главное — узнать каждое время в лицо и научиться рассказывать о себе в настоящем, прошлом и будущем. Сложные времена (Perfect Continuous) пока просто посматривай как справочник: ты вернёшься к ним позже.',
    legend:
      'V1 — начальная форма (go, play), V2 — вторая форма (went, played), V3 — третья форма (gone, played), V-ing — форма с -ing (going, playing).',
    tenses: [
      {
        id: 'present-simple',
        name: 'Present Simple',
        ru: 'Простое настоящее',
        formula: 'I / you / we / they + V1 · he / she / it + V1 + -s',
        why: 'Говорим о том, что происходит обычно, каждый день или всегда. Это привычки, факты и расписание.',
        examples: [
          { en: 'I play games every evening.', ru: 'Я играю в игры каждый вечер.' },
          { en: 'She goes to school by bus.', ru: 'Она ездит в школу на автобусе.' }
        ],
        tip: 'Маркеры: every day, usually, always, never. С he / she / it не забывай -s: she goes, he plays.'
      },
      {
        id: 'present-continuous',
        name: 'Present Continuous',
        ru: 'Настоящее длительное',
        formula: 'am / is / are + V-ing',
        why: 'Говорим о том, что происходит прямо сейчас, в момент речи.',
        examples: [
          { en: 'I am reading a book now.', ru: 'Я сейчас читаю книгу.' },
          { en: 'They are playing football in the park.', ru: 'Они играют в футбол в парке.' }
        ],
        tip: 'Маркеры: now, right now, look! Формы: I am, he / she / it is, we / you / they are.'
      },
      {
        id: 'present-perfect',
        name: 'Present Perfect',
        ru: 'Настоящее совершённое',
        formula: 'have / has + V3',
        why: 'Говорим о результате, который важен сейчас. Действие уже случилось, но мы не называем точное время.',
        examples: [
          { en: 'I have lost my key.', ru: 'Я потерял ключ (и сейчас не могу войти).' },
          { en: 'She has finished her homework.', ru: 'Она закончила домашнюю работу.' }
        ],
        tip: 'Маркеры: already, just, yet, never, ever. На A1 достаточно узнавать конструкцию: have / has + третья форма (lost, finished).'
      },
      {
        id: 'present-perfect-continuous',
        name: 'Present Perfect Continuous',
        ru: 'Настоящее совершённое длительное',
        formula: 'have / has been + V-ing',
        why: 'Говорим, что действие началось раньше и всё ещё продолжается сейчас.',
        examples: [
          { en: 'I have been waiting for ten minutes.', ru: 'Я жду уже десять минут.' },
          { en: 'It has been raining all day.', ru: 'Дождь идёт весь день.' }
        ],
        tip: 'Это сложное время. Запомни частую фразу I have been waiting. Маркеры: for, since, all day.'
      },
      {
        id: 'past-simple',
        name: 'Past Simple',
        ru: 'Простое прошедшее',
        formula: 'V2 (или V-ed) · did + V1 в вопросах и отрицаниях',
        why: 'Говорим о том, что случилось в прошлом и уже закончилось.',
        examples: [
          { en: 'I watched a film yesterday.', ru: 'Вчера я смотрел фильм.' },
          { en: 'We went to the park last Sunday.', ru: 'В прошлое воскресенье мы ходили в парк.' }
        ],
        tip: 'Маркеры: yesterday, last week, two days ago. В вопросах и отрицаниях: did + V1 (Did you go? I did not go.)'
      },
      {
        id: 'past-continuous',
        name: 'Past Continuous',
        ru: 'Прошедшее длительное',
        formula: 'was / were + V-ing',
        why: 'Говорим, что действие происходило в определённый момент в прошлом.',
        examples: [
          { en: 'I was sleeping at ten o’clock.', ru: 'В десять часов я спал.' },
          { en: 'They were watching TV when I came in.', ru: 'Они смотрели телевизор, когда я вошёл.' }
        ],
        tip: 'Маркеры: at 8 o’clock yesterday, while, when. Формы: I / he / she / it was, we / you / they were.'
      },
      {
        id: 'past-perfect',
        name: 'Past Perfect',
        ru: 'Прошедшее совершённое',
        formula: 'had + V3',
        why: 'Говорим о действии, которое произошло раньше другого действия в прошлом.',
        examples: [
          { en: 'I had finished my homework before dinner.', ru: 'Я сделал домашнюю работу до ужина.' },
          { en: 'She had left when I arrived.', ru: 'Она уже ушла, когда я пришёл.' }
        ],
        tip: 'Маркеры: before, after, by the time. На A1 важно узнавать конструкцию had + V3.'
      },
      {
        id: 'past-perfect-continuous',
        name: 'Past Perfect Continuous',
        ru: 'Прошедшее совершённое длительное',
        formula: 'had been + V-ing',
        why: 'Говорим, как долго действие продолжалось в прошлом до какого-то момента.',
        examples: [
          { en: 'I had been playing for two hours before mom called.', ru: 'Я играл уже два часа, когда позвонила мама.' },
          { en: 'He had been waiting for a long time.', ru: 'Он ждал уже долго.' }
        ],
        tip: 'Сложное время. Часто с for и before: had been + V-ing.'
      },
      {
        id: 'future-simple',
        name: 'Future Simple',
        ru: 'Простое будущее',
        formula: 'will + V1',
        why: 'Говорим о будущем: планы, обещания, решения, которые мы принимаем сейчас.',
        examples: [
          { en: 'I will call you tomorrow.', ru: 'Я позвоню тебе завтра.' },
          { en: 'It will be sunny on Saturday.', ru: 'В субботу будет солнечно.' }
        ],
        tip: 'Маркеры: tomorrow, next week, soon. После will глагол не меняется: will go, will play.'
      },
      {
        id: 'future-continuous',
        name: 'Future Continuous',
        ru: 'Будущее длительное',
        formula: 'will be + V-ing',
        why: 'Говорим, что действие будет происходить в определённый момент в будущем.',
        examples: [
          { en: 'I will be playing at eight o’clock.', ru: 'В восемь часов я буду играть.' },
          { en: 'She will be working tomorrow morning.', ru: 'Завтра утром она будет работать.' }
        ],
        tip: 'Маркеры: at 8 o’clock tomorrow, this time tomorrow.'
      },
      {
        id: 'future-perfect',
        name: 'Future Perfect',
        ru: 'Будущее совершённое',
        formula: 'will have + V3',
        why: 'Говорим, что действие закончится до какого-то момента в будущем.',
        examples: [
          { en: 'I will have finished my homework by six o’clock.', ru: 'Я закончу домашнюю работу к шести часам.' },
          { en: 'By next year, she will have learned to drive.', ru: 'К следующему году она научится водить.' }
        ],
        tip: 'Маркер: by — «к какому-то моменту».'
      },
      {
        id: 'future-perfect-continuous',
        name: 'Future Perfect Continuous',
        ru: 'Будущее совершённое длительное',
        formula: 'will have been + V-ing',
        why: 'Говорим, как долго действие будет продолжаться к определённому моменту в будущем.',
        examples: [
          { en: 'By next June, I will have been learning English for five years.', ru: 'К следующему июню я буду учить английский уже пять лет.' },
          { en: 'At nine, I will have been playing for three hours.', ru: 'В девять я буду играть уже три часа.' }
        ],
        tip: 'Самое редкое время. Пока просто узнавай конструкцию: will have been + V-ing.'
      }
    ]
  },

  A2: {
    title: 'Все 12 времён — уверенная база',
    intro:
      'На A2 уже можно уверенно говорить о привычках, процессах, прошлом и будущем. В каждом времени — частые фразы, маркеры и типичная ошибка. Обращай внимание не только на форму, но и на то, какое слово-подсказка стоит в предложении.',
    legend:
      'V1 — начальная форма, V2 — вторая форма, V3 — третья форма, V-ing — форма с -ing. После did и will всегда стоит V1.',
    tenses: [
      {
        id: 'present-simple',
        name: 'Present Simple',
        ru: 'Простое настоящее',
        formula: 'I / you / we / they + V1 · he / she / it + V1 + -s',
        why: 'Привычки, факты, расписания. Также с глаголами чувств и состояния: like, know, want.',
        examples: [
          { en: 'I usually study English after dinner.', ru: 'Обычно я занимаюсь английским после ужина.' },
          { en: 'The train leaves at 7:30.', ru: 'Поезд отправляется в 7:30.' }
        ],
        tip: 'Типичная ошибка: «She go» → She goes. С he / she / it добавляем -s.'
      },
      {
        id: 'present-continuous',
        name: 'Present Continuous',
        ru: 'Настоящее длительное',
        formula: 'am / is / are + V-ing',
        why: 'Действие сейчас, временная ситуация в этот период или раздражение с always.',
        examples: [
          { en: 'I’m learning to play the guitar this month.', ru: 'В этом месяце я учусь играть на гитаре.' },
          { en: 'He’s always losing his keys!', ru: 'Он вечно теряет свои ключи!' }
        ],
        tip: 'Глаголы состояния (know, like, want) обычно не ставятся в -ing.'
      },
      {
        id: 'present-perfect',
        name: 'Present Perfect',
        ru: 'Настоящее совершённое',
        formula: 'have / has + V3',
        why: 'Опыт, результат, важный сейчас, или незаконченный период времени.',
        examples: [
          { en: 'I’ve been to London twice.', ru: 'Я был в Лондоне дважды.' },
          { en: 'We haven’t decided yet.', ru: 'Мы ещё не решили.' }
        ],
        tip: 'Не используй точное время в прошлом: yesterday, last night → Past Simple.'
      },
      {
        id: 'present-perfect-continuous',
        name: 'Present Perfect Continuous',
        ru: 'Настоящее совершённое длительное',
        formula: 'have / has been + V-ing',
        why: 'Действие началось в прошлом и продолжается сейчас; важно, как долго оно длится.',
        examples: [
          { en: 'I’ve been learning English for three years.', ru: 'Я учу английский уже три года.' },
          { en: 'She’s been waiting since morning.', ru: 'Она ждёт с самого утра.' }
        ],
        tip: 'Ошибка: «I am learning English since 2020» → I have been learning English since 2020.'
      },
      {
        id: 'past-simple',
        name: 'Past Simple',
        ru: 'Простое прошедшее',
        formula: 'V2 (или V-ed) · did + V1 в вопросах и отрицаниях',
        why: 'Завершённые действия и события в прошлом, а также их последовательность.',
        examples: [
          { en: 'We watched a movie last night.', ru: 'Вчера вечером мы смотрели фильм.' },
          { en: 'He didn’t come to the party.', ru: 'Он не пришёл на вечеринку.' }
        ],
        tip: 'После did — начальная форма: did you see, а не did you saw.'
      },
      {
        id: 'past-continuous',
        name: 'Past Continuous',
        ru: 'Прошедшее длительное',
        formula: 'was / were + V-ing',
        why: 'Процесс в прошлом и фон для другого события.',
        examples: [
          { en: 'I was reading when my phone rang.', ru: 'Я читал, когда зазвонил телефон.' },
          { en: 'We were playing football all afternoon.', ru: 'Мы весь день играли в футбол.' }
        ],
        tip: 'Короткое действие — Past Simple, длинное — Past Continuous.'
      },
      {
        id: 'past-perfect',
        name: 'Past Perfect',
        ru: 'Прошедшее совершённое',
        formula: 'had + V3',
        why: 'Действие до другого прошлого действия; предыстория событий.',
        examples: [
          { en: 'When I arrived, the film had already started.', ru: 'Когда я пришёл, фильм уже начался.' },
          { en: 'I had never eaten sushi before that day.', ru: 'До того дня я никогда не ел суши.' }
        ],
        tip: 'Часто с already, just, never, before, by the time.'
      },
      {
        id: 'past-perfect-continuous',
        name: 'Past Perfect Continuous',
        ru: 'Прошедшее совершённое длительное',
        formula: 'had been + V-ing',
        why: 'Как долго длилось действие до другого момента в прошлом.',
        examples: [
          { en: 'She had been working there for five years when she left.', ru: 'Она проработала там пять лет, когда ушла.' },
          { en: 'We had been waiting for an hour before the bus came.', ru: 'Мы ждали час, прежде чем пришёл автобус.' }
        ],
        tip: 'Подчёркивает процесс и длительность, а не результат.'
      },
      {
        id: 'future-simple',
        name: 'Future Simple',
        ru: 'Простое будущее',
        formula: 'will + V1',
        why: 'Обещания, спонтанные решения, прогнозы и предложения помощи.',
        examples: [
          { en: 'I’ll help you with your homework.', ru: 'Я помогу тебе с домашней работой.' },
          { en: 'I think it will rain tomorrow.', ru: 'Я думаю, завтра будет дождь.' }
        ],
        tip: 'Планы, о которых договорились заранее, лучше передавать через be going to.'
      },
      {
        id: 'future-continuous',
        name: 'Future Continuous',
        ru: 'Будущее длительное',
        formula: 'will be + V-ing',
        why: 'Процесс в конкретный момент будущего.',
        examples: [
          { en: 'At eight tomorrow I’ll be flying to Moscow.', ru: 'Завтра в восемь я буду лететь в Москву.' },
          { en: 'Don’t call me at nine — I’ll be having dinner.', ru: 'Не звони мне в девять — я буду ужинать.' }
        ],
        tip: 'Сравни: I’ll have dinner (факт) и I’ll be having dinner (процесс в момент).'
      },
      {
        id: 'future-perfect',
        name: 'Future Perfect',
        ru: 'Будущее совершённое',
        formula: 'will have + V3',
        why: 'Действие завершится до определённого момента в будущем.',
        examples: [
          { en: 'By the end of the day, I’ll have finished this project.', ru: 'К концу дня я закончу этот проект.' },
          { en: 'She will have left by the time we arrive.', ru: 'Она уже уедет к тому времени, как мы приедем.' }
        ],
        tip: 'Маркер: by + время (by Friday, by the time we arrive).'
      },
      {
        id: 'future-perfect-continuous',
        name: 'Future Perfect Continuous',
        ru: 'Будущее совершённое длительное',
        formula: 'will have been + V-ing',
        why: 'Как долго действие будет длиться к моменту в будущем.',
        examples: [
          { en: 'By 2030, I will have been working here for ten years.', ru: 'К 2030 году я буду работать здесь уже десять лет.' },
          { en: 'By June, we’ll have been dating for two years.', ru: 'К июню мы будем встречаться уже два года.' }
        ],
        tip: 'Обычно с for + период и by + момент.'
      }
    ]
  },

  B1: {
    title: 'Все 12 времён — выбор по смыслу',
    intro:
      'На B1 важны не только формы, но и выбор времени: что для тебя важнее — факт, процесс, результат или длительность. Ищи подсказки в контексте и сравни похожие времена. В каждом блоке — живая ситуация и то, почему выбрано именно это время.',
    legend:
      'V1 — начальная форма, V2 — вторая форма, V3 — третья форма. Помни: will и did «забирают» у глагола форму, после них всегда V1.',
    tenses: [
      {
        id: 'present-simple',
        name: 'Present Simple',
        ru: 'Простое настоящее',
        formula: 'I / you / we / they + V1 · he / she / it + V1 + -s',
        why: 'Постоянные факты, привычки и расписания. В придаточных времени после when / if / until о будущем говорим через Present Simple.',
        examples: [
          { en: 'The museum opens at ten and closes at six.', ru: 'Музей открывается в десять и закрывается в шесть.' },
          { en: 'I’ll call you as soon as I get home.', ru: 'Я позвоню тебе, как только приду домой.' }
        ],
        tip: 'После when / if / until — Present Simple, даже если речь о будущем: when I get home, а не when I will get home.'
      },
      {
        id: 'present-continuous',
        name: 'Present Continuous',
        ru: 'Настоящее длительное',
        formula: 'am / is / are + V-ing',
        why: 'Процесс в момент речи; временная ситуация; запланированные действия в ближайшем будущем или раздражение с always.',
        examples: [
          { en: 'I’m staying with my aunt this week.', ru: 'На этой неделе я живу у тёти.' },
          { en: 'We’re meeting Tom at seven tonight.', ru: 'Мы встречаемся с Томом сегодня в семь.' }
        ],
        tip: 'С always — эмоциональная оценка: He’s always borrowing my charger.'
      },
      {
        id: 'present-perfect',
        name: 'Present Perfect',
        ru: 'Настоящее совершённое',
        formula: 'have / has + V3',
        why: 'Связь прошлого с настоящим: опыт, результат, незаконченный период, новости.',
        examples: [
          { en: 'I’ve just finished the report.', ru: 'Я только что закончил отчёт.' },
          { en: 'Have you ever tried sushi?', ru: 'Ты когда-нибудь пробовал суши?' }
        ],
        tip: 'Сравни: I’ve lived here for three years (живу до сих пор) и I lived there for three years (уже не живу).'
      },
      {
        id: 'present-perfect-continuous',
        name: 'Present Perfect Continuous',
        ru: 'Настоящее совершённое длительное',
        formula: 'have / has been + V-ing',
        why: 'Действие продолжается до настоящего момента; подчёркиваем длительность или объясняем видимый результат.',
        examples: [
          { en: 'I’ve been trying to call you all morning — where have you been?', ru: 'Я всё утро пытаюсь тебе дозвониться — где ты был?' },
          { en: 'My eyes are tired because I’ve been reading on the screen.', ru: 'У меня устали глаза, потому что я читал с экрана.' }
        ],
        tip: 'Результат vs процесс: I’ve read the book (уже прочитал) и I’ve been reading it (всё ещё читаю).'
      },
      {
        id: 'past-simple',
        name: 'Past Simple',
        ru: 'Простое прошедшее',
        formula: 'V2 (или V-ed) · did + V1 в вопросах и отрицаниях',
        why: 'Завершённые события и их последовательность; привычки в прошлом с used to.',
        examples: [
          { en: 'She studied in Prague for two years.', ru: 'Она два года училась в Праге.' },
          { en: 'We used to play hide-and-seek every summer.', ru: 'Каждое лето мы играли в прятки.' }
        ],
        tip: 'used to — только про прошлое: I used to live there значит «раньше жил, сейчас нет».'
      },
      {
        id: 'past-continuous',
        name: 'Past Continuous',
        ru: 'Прошедшее длительное',
        formula: 'was / were + V-ing',
        why: 'Процесс в прошлом; фон для другого события; два параллельных действия; вежливая просьба.',
        examples: [
          { en: 'While I was cooking, the phone rang.', ru: 'Пока я готовил, зазвонил телефон.' },
          { en: 'I was wondering if you could help me.', ru: 'Я хотел спросить, не мог бы ты мне помочь.' }
        ],
        tip: 'Сравни: I was reading when he came (читал в тот момент) и I read when he came (прочитал / встретил).'
      },
      {
        id: 'past-perfect',
        name: 'Past Perfect',
        ru: 'Прошедшее совершённое',
        formula: 'had + V3',
        why: 'Действие до другого прошлого; причина; невыполненное ожидание.',
        examples: [
          { en: 'By the time we got to the cinema, the film had already begun.', ru: 'К тому времени, как мы дошли до кинотеатра, фильм уже начался.' },
          { en: 'I had never seen snow before I moved to Canada.', ru: 'Я никогда не видел снег до переезда в Канаду.' }
        ],
        tip: 'Если порядок ясен из before / after, иногда достаточно Past Simple: After I left, I realised…'
      },
      {
        id: 'past-perfect-continuous',
        name: 'Past Perfect Continuous',
        ru: 'Прошедшее совершённое длительное',
        formula: 'had been + V-ing',
        why: 'Длительность до момента в прошлом; объяснение состояния в прошлом.',
        examples: [
          { en: 'He was out of breath because he had been running.', ru: 'Он запыхался, потому что бежал.' },
          { en: 'They had been waiting for over an hour before the manager arrived.', ru: 'Они ждали больше часа, прежде чем пришёл менеджер.' }
        ],
        tip: 'Акцент на процессе: had worked (факт) и had been working (как долго).'
      },
      {
        id: 'future-simple',
        name: 'Future Simple',
        ru: 'Простое будущее',
        formula: 'will + V1',
        why: 'Спонтанные решения, обещания, предсказания и предложения помощи; будущее в формальном стиле.',
        examples: [
          { en: 'I’ll pick you up at the station.', ru: 'Я встречу тебя на вокзале.' },
          { en: 'The ceremony will take place on Friday.', ru: 'Церемония состоится в пятницу.' }
        ],
        tip: 'might / may — вероятность; be going to — намерение или очевидный прогноз: Look at those clouds — it’s going to rain.'
      },
      {
        id: 'future-continuous',
        name: 'Future Continuous',
        ru: 'Будущее длительное',
        formula: 'will be + V-ing',
        why: 'Процесс в определённый момент будущего; вежливые вопросы о планах; неизбежный ход событий.',
        examples: [
          { en: 'This time next week I’ll be lying on the beach.', ru: 'В это же время на следующей неделе я буду лежать на пляже.' },
          { en: 'Will you be using the car tonight?', ru: 'Ты будешь пользоваться машиной сегодня вечером?' }
        ],
        tip: 'Will you be using… часто звучит вежливее, чем Will you use…'
      },
      {
        id: 'future-perfect',
        name: 'Future Perfect',
        ru: 'Будущее совершённое',
        formula: 'will have + V3',
        why: 'Действие завершится до определённого момента; сроки и результаты.',
        examples: [
          { en: 'By Friday, we will have sent all the invitations.', ru: 'К пятнице мы отправим все приглашения.' },
          { en: 'I’ll have finished the course by the end of May.', ru: 'Я закончу курс к концу мая.' }
        ],
        tip: 'Сравни: I’ll finish it by Friday (сделаю к сроку) и I’ll have finished it by Friday (к пятнице уже готово).'
      },
      {
        id: 'future-perfect-continuous',
        name: 'Future Perfect Continuous',
        ru: 'Будущее совершённое длительное',
        formula: 'will have been + V-ing',
        why: 'Длительность, которая завершится к моменту в будущем. Встречается редко, но важно узнавать.',
        examples: [
          { en: 'By December, I will have been working for this company for five years.', ru: 'К декабрю я буду работать в этой компании уже пять лет.' },
          { en: 'When you arrive, I will have been driving for eight hours.', ru: 'Когда ты приедешь, я буду за рулём уже восемь часов.' }
        ],
        tip: 'Форма: will have been + V-ing; обычно с for и by.'
      }
    ]
  },

  B2: {
    title: 'Все 12 времён — нюансы и ловушки',
    intro:
      'На B2 важно не просто назвать время, а выбрать оттенок смысла: результат или процесс, факт или отношение, план или спонтанное решение. В каждом блоке — нюанс употребления и типичная ловушка, которая встречается даже у уверенных студентов.',
    legend:
      'V1 — начальная форма, V2 — вторая форма, V3 — третья форма. На B2 обращай внимание не только на форму, но и на то, что именно подчёркивает говорящий.',
    tenses: [
      {
        id: 'present-simple',
        name: 'Present Simple',
        ru: 'Простое настоящее',
        formula: 'I / you / we / they + V1 · he / she / it + V1 + -s',
        why: 'Общеизвестные факты, инструкции, расписания, спортивные комментарии; в пересказе сюжета и в заголовках новостей.',
        examples: [
          { en: 'Water boils at 100 degrees Celsius.', ru: 'Вода кипит при 100 градусах Цельсия.' },
          { en: 'In this novel, the detective investigates the case and disappears.', ru: 'В этом романе детектив расследует дело и исчезает.' }
        ],
        tip: 'Для «сейчас» это время не подходит. В новостных заголовках: The hero saves the world and returns home.'
      },
      {
        id: 'present-continuous',
        name: 'Present Continuous',
        ru: 'Настоящее длительное',
        formula: 'am / is / are + V-ing',
        why: 'Процесс в момент речи; временная ситуация; запланированная встреча; постепенное изменение; повтор с always и эмоциональной оценкой.',
        examples: [
          { en: 'I’m reading a fascinating book about memory at the moment.', ru: 'Сейчас я читаю увлекательную книгу о памяти.' },
          { en: 'The climate is changing faster than scientists predicted.', ru: 'Климат меняется быстрее, чем предсказывали учёные.' }
        ],
        tip: 'Глаголы состояния обычно не ставят в -ing, но в разговорной речи: I’m loving this series; I’m thinking of moving (обдумываю переезд).'
      },
      {
        id: 'present-perfect',
        name: 'Present Perfect',
        ru: 'Настоящее совершённое',
        formula: 'have / has + V3',
        why: 'Опыт; результат, важный сейчас; незаконченный период; новости. Часто с just, already, still, yet, ever, never, so far.',
        examples: [
          { en: 'I’ve just been offered a job in Berlin.', ru: 'Мне только что предложили работу в Берлине.' },
          { en: 'We have seen a significant rise in prices this year.', ru: 'В этом году мы наблюдаем заметный рост цен.' }
        ],
        tip: 'В американском английском с just / already часто используют Past Simple: I just saw him. В британском — I’ve just seen him.'
      },
      {
        id: 'present-perfect-continuous',
        name: 'Present Perfect Continuous',
        ru: 'Настоящее совершённое длительное',
        formula: 'have / has been + V-ing',
        why: 'Продолжительное действие до настоящего момента; объяснение видимого результата; акцент на длительности или повторении.',
        examples: [
          { en: 'I’ve been trying to reach you all morning — where have you been?', ru: 'Я всё утро пытаюсь тебе дозвониться — где ты был?' },
          { en: 'She’s been working on the same project since January.', ru: 'Она работает над одним и тем же проектом с января.' }
        ],
        tip: 'Глаголы состояния не употребляются в Continuous: I’ve known him for years, а не I’ve been knowing him.'
      },
      {
        id: 'past-simple',
        name: 'Past Simple',
        ru: 'Простое прошедшее',
        formula: 'V2 (или V-ed) · did + V1 в вопросах и отрицаниях',
        why: 'Завершённые действия и последовательность; историческое повествование; завершённый период с указанием времени.',
        examples: [
          { en: 'The company launched the product in March and sold out within a week.', ru: 'Компания выпустила продукт в марте, и за неделю он был распродан.' },
          { en: 'When I was a child, we lived by the sea.', ru: 'В детстве мы жили у моря.' }
        ],
        tip: 'С ago, last, in 2015, yesterday — Past Simple, а не Present Perfect, даже если результат виден сейчас.'
      },
      {
        id: 'past-continuous',
        name: 'Past Continuous',
        ru: 'Прошедшее длительное',
        formula: 'was / were + V-ing',
        why: 'Процесс в прошлом; фон; два параллельных действия; незавершённое действие; вежливая просьба; несостоявшийся план.',
        examples: [
          { en: 'While we were discussing the budget, the CEO walked in.', ru: 'Пока мы обсуждали бюджет, вошёл генеральный директор.' },
          { en: 'I was hoping you could review my essay before I submit it.', ru: 'Я надеялся, что ты сможешь проверить моё эссе до того, как я его отправлю.' }
        ],
        tip: 'I was going to call you = собирался позвонить, но не позвонил. Сравни с I called you (позвонил).'
      },
      {
        id: 'past-perfect',
        name: 'Past Perfect',
        ru: 'Прошедшее совершённое',
        formula: 'had + V3',
        why: 'Действие до другого прошлого; причинно-следственная связь; невыполненные ожидания (had expected, had hoped).',
        examples: [
          { en: 'By the time the guests arrived, she had already prepared everything.', ru: 'К приходу гостей она уже всё подготовила.' },
          { en: 'I had expected the meeting to be shorter than it was.', ru: 'Я рассчитывал, что встреча будет короче.' }
        ],
        tip: 'Если порядок ясен, Past Perfect не обязателен: When I arrived, the film started (сразу) и had started (уже шёл).'
      },
      {
        id: 'past-perfect-continuous',
        name: 'Past Perfect Continuous',
        ru: 'Прошедшее совершённое длительное',
        formula: 'had been + V-ing',
        why: 'Длительность до момента в прошлом; объяснение физического или эмоционального состояния; «как долго к тому моменту».',
        examples: [
          { en: 'He was exhausted because he had been working since dawn.', ru: 'Он был измотан, потому что работал с рассвета.' },
          { en: 'They had been dating for three years before they decided to marry.', ru: 'Они встречались три года, прежде чем решили пожениться.' }
        ],
        tip: 'Сравни: had painted (закончил) и had been painting (процесс, возможно, ещё не закончен).'
      },
      {
        id: 'future-simple',
        name: 'Future Simple',
        ru: 'Простое будущее',
        formula: 'will + V1',
        why: 'Предсказания, спонтанные решения, обещания, предложения и запросы; формальный стиль; неизбежность.',
        examples: [
          { en: 'I’ll let you know as soon as the decision is made.', ru: 'Я дам тебе знать, как только решение будет принято.' },
          { en: 'The new policy will come into effect next month.', ru: 'Новая политика вступит в силу в следующем месяце.' }
        ],
        tip: 'В придаточных времени после when / if / as soon as — Present Simple: as soon as I get home, а не as soon as I will get home.'
      },
      {
        id: 'future-continuous',
        name: 'Future Continuous',
        ru: 'Будущее длительное',
        formula: 'will be + V-ing',
        why: 'Процесс в определённый момент будущего; вежливые вопросы о планах; ожидание или уверенность; параллельные процессы.',
        examples: [
          { en: 'At this time tomorrow, I’ll be taking my final exam.', ru: 'Завтра в это время я буду сдавать выпускной экзамен.' },
          { en: 'Will you be attending the conference next week?', ru: 'Ты будешь на конференции на следующей неделе?' }
        ],
        tip: 'Will you be doing… — вопрос о планах; Will you do… — скорее просьба.'
      },
      {
        id: 'future-perfect',
        name: 'Future Perfect',
        ru: 'Будущее совершённое',
        formula: 'will have + V3',
        why: 'Действие завершится до момента в будущем; сроки и результаты. Часто с by, by the time, before.',
        examples: [
          { en: 'By the end of the quarter, the team will have completed the redesign.', ru: 'К концу квартала команда завершит редизайн.' },
          { en: 'By the time you read this, I will have left the country.', ru: 'К тому времени, как ты это прочитаешь, я уже уеду из страны.' }
        ],
        tip: 'I’ll finish by Friday (обещание / план) и I’ll have finished by Friday (результат к сроку).'
      },
      {
        id: 'future-perfect-continuous',
        name: 'Future Perfect Continuous',
        ru: 'Будущее совершённое длительное',
        formula: 'will have been + V-ing',
        why: 'Длительность, которая будет продолжаться до момента в будущем. В речи встречается редко, чаще в письме и на экзаменах; акцент на продолжительности.',
        examples: [
          { en: 'By the time he retires, he will have been teaching for forty years.', ru: 'К моменту выхода на пенсию он будет преподавать уже сорок лет.' },
          { en: 'Next month, we will have been living here for a decade.', ru: 'В следующем месяце мы будем жить здесь уже десять лет.' }
        ],
        tip: 'Иногда его заменяют на Future Perfect, если контекст ясен, но форма will have been + V-ing подчёркивает процесс.'
      }
    ]
  }
};

const lessonTests = {
  A1: [
    {
      tense: 'present-simple',
      q: 'Выбери правильное предложение.',
      options: [
        'She goes to school every day.',
        'She go to school every day.',
        'She going to school every day.'
      ],
      answer: 0,
      explain: 'Present Simple: с he / she / it глагол получает -s → she goes.'
    },
    {
      tense: 'present-continuous',
      q: 'Что происходит прямо сейчас? Выбери правильное предложение.',
      options: [
        'I am reading a book now.',
        'I read a book now.',
        'I reading a book now.'
      ],
      answer: 0,
      explain: 'Действие сейчас: am / is / are + V-ing → I am reading.'
    },
    {
      tense: 'present-perfect',
      q: 'Выбери правильное предложение про результат.',
      options: [
        'I have lost my key.',
        'I has lost my key.',
        'I have lose my key.'
      ],
      answer: 0,
      explain: 'Present Perfect: have / has + V3. С I используем have, третья форма lose — lost.'
    },
    {
      tense: 'present-perfect-continuous',
      q: 'Выбери правильную форму.',
      options: [
        'I have been waiting for ten minutes.',
        'I has been waiting for ten minutes.',
        'I have been wait for ten minutes.'
      ],
      answer: 0,
      explain: 'Present Perfect Continuous: have / has been + V-ing → have been waiting.'
    },
    {
      tense: 'past-simple',
      q: 'Выбери правильное предложение.',
      options: [
        'We watched a film yesterday.',
        'We watch a film yesterday.',
        'We have watched a film yesterday.'
      ],
      answer: 0,
      explain: 'Слово yesterday требует Past Simple: watched.'
    },
    {
      tense: 'past-continuous',
      q: 'В десять часов я спал. Выбери правильное предложение.',
      options: [
        'I was sleeping at ten o’clock.',
        'I were sleeping at ten o’clock.',
        'I was sleep at ten o’clock.'
      ],
      answer: 0,
      explain: 'Past Continuous: I + was + V-ing → was sleeping.'
    },
    {
      tense: 'past-perfect',
      q: 'Выбери правильное предложение.',
      options: [
        'She had left when I arrived.',
        'She has left when I arrived.',
        'She had leave when I arrived.'
      ],
      answer: 0,
      explain: 'Past Perfect: had + V3 → had left.'
    },
    {
      tense: 'past-perfect-continuous',
      q: 'Выбери правильную форму.',
      options: [
        'He had been waiting for an hour.',
        'He has been waiting for an hour.',
        'He had been wait for an hour.'
      ],
      answer: 0,
      explain: 'Past Perfect Continuous: had been + V-ing → had been waiting.'
    },
    {
      tense: 'future-simple',
      q: 'Выбери правильное предложение.',
      options: [
        'I will call you tomorrow.',
        'I will calling you tomorrow.',
        'I will called you tomorrow.'
      ],
      answer: 0,
      explain: 'Future Simple: will + V1 → will call.'
    },
    {
      tense: 'future-continuous',
      q: 'Выбери правильную форму.',
      options: [
        'I will be playing at eight o’clock.',
        'I will playing at eight o’clock.',
        'I will be play at eight o’clock.'
      ],
      answer: 0,
      explain: 'Future Continuous: will be + V-ing → will be playing.'
    },
    {
      tense: 'future-perfect',
      q: 'Выбери правильное предложение.',
      options: [
        'I will have finished my homework by six.',
        'I will have finish my homework by six.',
        'I will has finished my homework by six.'
      ],
      answer: 0,
      explain: 'Future Perfect: will have + V3 → will have finished.'
    },
    {
      tense: 'future-perfect-continuous',
      q: 'Выбери правильную форму.',
      options: [
        'Next year I will have been learning English for five years.',
        'Next year I will have been learn English for five years.',
        'Next year I will been learning English for five years.'
      ],
      answer: 0,
      explain: 'Future Perfect Continuous: will have been + V-ing → will have been learning.'
    }
  ],

  A2: [
    {
      tense: 'present-simple',
      q: 'The train ___ at 7:30 every morning.',
      options: ['leaves', 'is leaving', 'has left'],
      answer: 0,
      explain: 'Расписание — Present Simple. The train → leaves.'
    },
    {
      tense: 'present-continuous',
      q: 'I ___ to play the guitar this month.',
      options: ['’m learning', 'learn', 'have learned'],
      answer: 0,
      explain: 'Временная ситуация «в этом месяце» → Present Continuous: I’m learning.'
    },
    {
      tense: 'present-perfect',
      q: 'We ___ our homework already.',
      options: ['have finished', 'finished', 'finish'],
      answer: 0,
      explain: 'already и результат, важный сейчас → Present Perfect: have finished.'
    },
    {
      tense: 'present-perfect-continuous',
      q: 'She ___ for her exam since morning.',
      options: ['has been studying', 'is studying', 'studied'],
      answer: 0,
      explain: 'Действие началось утром и продолжается → Present Perfect Continuous: has been studying.'
    },
    {
      tense: 'past-simple',
      q: 'We ___ a movie last night.',
      options: ['watched', 'have watched', 'watch'],
      answer: 0,
      explain: 'last night — завершённое время в прошлом → Past Simple: watched.'
    },
    {
      tense: 'past-continuous',
      q: 'I ___ when my phone rang.',
      options: ['was reading', 'read', 'have read'],
      answer: 0,
      explain: 'Чтение было фоном для звонка → Past Continuous: was reading.'
    },
    {
      tense: 'past-perfect',
      q: 'When I arrived, the film ___.',
      options: ['had already started', 'has already started', 'already starts'],
      answer: 0,
      explain: 'Фильм начался раньше моего прихода → Past Perfect: had already started.'
    },
    {
      tense: 'past-perfect-continuous',
      q: 'We ___ for an hour before the bus came.',
      options: ['had been waiting', 'have been waiting', 'are waiting'],
      answer: 0,
      explain: 'Длительность до момента в прошлом → Past Perfect Continuous: had been waiting.'
    },
    {
      tense: 'future-simple',
      q: 'I think it ___ rain tomorrow.',
      options: ['will', 'would', 'is'],
      answer: 0,
      explain: 'Прогноз с I think → Future Simple: will rain.'
    },
    {
      tense: 'future-continuous',
      q: 'At eight tomorrow I ___ over the Atlantic.',
      options: ['’ll be flying', '’ll fly', '’ve flown'],
      answer: 0,
      explain: 'Процесс в конкретный момент будущего → Future Continuous: will be flying.'
    },
    {
      tense: 'future-perfect',
      q: 'By six tomorrow, she ___ all her exams.',
      options: ['will have passed', 'will pass', 'passes'],
      answer: 0,
      explain: 'Результат к моменту в будущем (by six) → Future Perfect: will have passed.'
    },
    {
      tense: 'future-perfect-continuous',
      q: 'By next June, I ___ English for five years.',
      options: ['will have been learning', 'will be learning', 'will have learned'],
      answer: 0,
      explain: 'Длительность к моменту в будущем (by next June, for five years) → will have been learning.'
    }
  ],

  B1: [
    {
      tense: 'present-simple',
      q: 'I’ll call you as soon as I ___ home.',
      options: ['get', 'will get', 'am getting'],
      answer: 0,
      explain: 'В придаточном времени после as soon as о будущем — Present Simple: I get home.'
    },
    {
      tense: 'present-continuous',
      q: 'This week I ___ with my aunt while my flat is being repaired.',
      options: ['’m staying', 'stay', 'have stayed'],
      answer: 0,
      explain: 'Временная ситуация на этой неделе → Present Continuous: I’m staying.'
    },
    {
      tense: 'present-perfect',
      q: 'I ___ here for three years and I still love it.',
      options: ['have lived', 'lived', 'live'],
      answer: 0,
      explain: 'Живу здесь до сих пор → Present Perfect: have lived. (Have been living тоже возможно.)'
    },
    {
      tense: 'present-perfect-continuous',
      q: 'I ___ to call you all morning — where have you been?',
      options: ['’ve been trying', '’ve tried', 'try'],
      answer: 0,
      explain: 'Повторяющееся действие, которое длится всё утро → Present Perfect Continuous: have been trying.'
    },
    {
      tense: 'past-simple',
      q: 'We ___ hide-and-seek every summer when we were kids.',
      options: ['used to play', 'use to play', 'were used to play'],
      answer: 0,
      explain: 'Привычка в прошлом → used to + V1: used to play.'
    },
    {
      tense: 'past-continuous',
      q: 'While I ___ dinner, the phone rang.',
      options: ['was cooking', 'cooked', 'had cooked'],
      answer: 0,
      explain: 'Готовка была процессом в момент звонка → Past Continuous: was cooking.'
    },
    {
      tense: 'past-perfect',
      q: 'By the time we got to the cinema, the film ___.',
      options: ['had already begun', 'already began', 'has already begun'],
      answer: 0,
      explain: 'Фильм начался раньше другого действия в прошлом → Past Perfect: had already begun.'
    },
    {
      tense: 'past-perfect-continuous',
      q: 'They ___ for over an hour before the manager arrived.',
      options: ['had been waiting', 'had waited', 'have been waiting'],
      answer: 0,
      explain: 'Подчёркиваем длительность ожидания до момента в прошлом → Past Perfect Continuous: had been waiting.'
    },
    {
      tense: 'future-simple',
      q: 'I think he ___ the competition.',
      options: ['will win', 'wins', 'is winning'],
      answer: 0,
      explain: 'Предсказание с I think → Future Simple: will win.'
    },
    {
      tense: 'future-continuous',
      q: 'This time next week I ___ on the beach.',
      options: ['’ll be lying', '’ll lie', '’m lying'],
      answer: 0,
      explain: 'Процесс в конкретный момент будущего → Future Continuous: will be lying.'
    },
    {
      tense: 'future-perfect',
      q: 'By Friday, we ___ all the invitations.',
      options: ['will have sent', 'will send', 'have sent'],
      answer: 0,
      explain: 'Результат к сроку в будущем → Future Perfect: will have sent.'
    },
    {
      tense: 'future-perfect-continuous',
      q: 'Выбери правильную форму Future Perfect Continuous.',
      options: ['will have been working', 'will have working', 'will been working'],
      answer: 0,
      explain: 'Future Perfect Continuous: will have been + V-ing → will have been working.'
    }
  ],

  B2: [
    {
      tense: 'present-simple',
      q: 'In this novel, the detective ___ the case and disappears.',
      options: ['investigates', 'is investigating', 'has investigated'],
      answer: 0,
      explain: 'В пересказе сюжета (narrative present) используется Present Simple: investigates.'
    },
    {
      tense: 'present-continuous',
      q: 'I ___ of moving abroad next year, but I haven’t decided yet.',
      options: ['’m thinking', 'think', 'have thought'],
      answer: 0,
      explain: 'I’m thinking of moving = обдумываю переезд; Present Continuous передаёт временный процесс размышления.'
    },
    {
      tense: 'present-perfect',
      q: 'We ___ a significant rise in prices this year.',
      options: ['have seen', 'saw', 'are seeing'],
      answer: 0,
      explain: 'Незаконченный период this year и результат сейчас → Present Perfect: have seen.'
    },
    {
      tense: 'present-perfect-continuous',
      q: 'My eyes are tired because I ___ at a screen all day.',
      options: ['’ve been staring', '’ve stared', 'stare'],
      answer: 0,
      explain: 'Видимый результат (устали глаза) + длительность → Present Perfect Continuous: have been staring.'
    },
    {
      tense: 'past-simple',
      q: 'The company ___ the product in March and sold out within a week.',
      options: ['launched', 'has launched', 'had launched'],
      answer: 0,
      explain: 'Завершённое событие в конкретном прошлом (in March) и последовательность → Past Simple: launched.'
    },
    {
      tense: 'past-continuous',
      q: 'I ___ to call you, but I completely forgot.',
      options: ['was going', 'went', 'have gone'],
      answer: 0,
      explain: 'I was going to call = собирался, но не сделал. Это несостоявшийся план.'
    },
    {
      tense: 'past-perfect',
      q: 'By the time the guests arrived, she ___ everything.',
      options: ['had already prepared', 'already prepared', 'has already prepared'],
      answer: 0,
      explain: 'Подготовка завершилась раньше прихода гостей → Past Perfect: had already prepared.'
    },
    {
      tense: 'past-perfect-continuous',
      q: 'He was exhausted because he ___ since dawn.',
      options: ['had been working', 'had worked', 'was working'],
      answer: 0,
      explain: 'Длительность до момента в прошлом и объяснение состояния → Past Perfect Continuous: had been working.'
    },
    {
      tense: 'future-simple',
      q: 'I ___ you know as soon as the decision ___.',
      options: ['’ll let; is made', 'let; will be made', '’ll let; will be made'],
      answer: 0,
      explain: 'Главное предложение — will + V1, придаточное времени после as soon as — Present Simple: I’ll let you know as soon as the decision is made.'
    },
    {
      tense: 'future-continuous',
      q: 'Will you ___ the conference next week?',
      options: ['be attending', 'attend', 'have attended'],
      answer: 0,
      explain: 'Вежливый вопрос о планах → Future Continuous: Will you be attending…?'
    },
    {
      tense: 'future-perfect',
      q: 'By the time you read this, I ___ the country.',
      options: ['will have left', 'will leave', 'have left'],
      answer: 0,
      explain: 'Действие завершится до момента в будущем (by the time you read) → Future Perfect: will have left.'
    },
    {
      tense: 'future-perfect-continuous',
      q: 'By the time he retires, he ___ for forty years.',
      options: ['will have been teaching', 'will be teaching', 'will been teaching'],
      answer: 0,
      explain: 'Длительность к моменту в будущем → Future Perfect Continuous: will have been teaching.'
    }
  ]
};

module.exports = { lessons, lessonTests };

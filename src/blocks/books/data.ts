// Titles: official name per locale. Kazakh uses Russian where no Kazakh edition title was found.
import arseniev from '../../assets/books/arseniev.jpg'
import chekhovStories from '../../assets/books/chekhov-stories.jpg'
import crimeAndPunishment from '../../assets/books/crime-and-punishment.jpg'
import karamazov from '../../assets/books/karamazov.jpg'
import theIdiot from '../../assets/books/the-idiot.jpg'
import theLongWalk from '../../assets/books/the-long-walk.jpg'
import theMartian from '../../assets/books/the-martian.jpg'
import type { L10n } from '../../i18n/l10n'
import { type BookQuote, defineItems, type MediaItem } from '../types'

const l10n = (en: string, kk: string, ru: string): L10n => ({ en, kk, ru })
const q = (text: L10n, source: L10n): BookQuote => ({ text, source })

export const items = defineItems<MediaItem>(
  'books',
  [
    {
      id: 'the_martian',
      title: l10n('The Martian', 'Марсианин', 'Марсианин'),
      year: 2011,
      creator: l10n('Andy Weir', 'Энди Вейер', 'Энди Вейер'),
      cover: theMartian,
      pages: 390,
      note: l10n('The novel.', 'Роман.', 'Роман.'),
      quotes: [
        q(
          l10n(
            '“The history of humanity is the story of someone saying, ‘What if we try it like this?’ — and not dying.”',
            '«Адамзат тарихы — біреудің: „Ал егер былай жасап көрсек ше?“ — деп, аман қалғаны туралы хикая».',
            '«История человечества — это история о том, как кто-то сказал: „А что, если попробовать вот так?“ — и не умер».',
          ),
          l10n('Mark Watney', 'Марк Уотни', 'Марк Уотни'),
        ),
        q(
          l10n(
            '“Got to admit, I’m pretty good at staying alive. Though every single plan of mine starts with: ‘If anything goes wrong, I blow up.’”',
            '«Мойындау керек: тірі қалу қолымнан жаман келмейді. Тек әр жоспарым: „Бірдеңе дұрыс болмаса, жарылып кетемін“ деген сөзбен басталады».',
            '«Стоит признать: у меня неплохо получается выживать. Правда, каждый мой план начинается со слов: „Если всё пойдёт не так, я взорвусь“».',
          ),
          l10n('Mark Watney', 'Марк Уотни', 'Марк Уотни'),
        ),
      ],
    },
    {
      id: 'arseniev',
      title: l10n('The Life of Arseniev', 'Жизнь Арсеньева', 'Жизнь Арсеньева'),
      year: 1930,
      creator: l10n('Ivan Bunin', 'Иван Бунин', 'Иван Бунин'),
      cover: arseniev,
      pages: 360,
      quotes: [
        q(
          l10n(
            '“Is not the most important thing in life the mystery that fills everything around us — the mystery of life itself, and of death?”',
            '«Өмірдегі ең басты нәрсе — айналамыздағы бүкіл дүние толы құпия, тіршілік пен өлімнің өз құпиясы емес пе?»',
            '«Разве не самое главное в жизни — тайна, которой исполнено всё вокруг нас, тайна самой жизни и смерти?»',
          ),
          l10n('Book One', 'Бірінші кітап', 'Книга первая'),
        ),
        q(
          l10n(
            '“No one knows wherein a man’s happiness lies, nor understands it until it is gone — until nothing remains of it but a memory, both bitter and sweet.”',
            '«Адам бақытының неде екенін ешкім білмейді, оны тек ол кетіп қалғанда, орнында ащы әрі тәтті естелік қана қалғанда түсінеді».',
            '«Никто не знает, в чём счастье человека, и не понимает его, пока оно не уйдёт, пока не останется от него только воспоминание, горькое и сладкое».',
          ),
          l10n('Book Four', 'Төртінші кітап', 'Книга четвёртая'),
        ),
        q(
          l10n(
            '“We keep speaking of the future, waiting for it, hoping — while all that is best, all that is most alive, is already with us: in this very minute, in this autumn sky, in this scent of fading leaves.”',
            '«Біз болашақ туралы айта береміз, оны күтеміз, үміттенеміз, ал ең жақсы, ең жанды нәрсенің бәрі қазірдің өзінде жанымызда — дәл осы сәтте, мына күзгі аспанда, солып жатқан жапырақтардың иісінде».',
            '«Мы всё говорим о будущем, ждём его, надеемся, а между тем всё лучшее, всё самое живое уже с нами — в этой самой минуте, в этом осеннем небе, в этом запахе увядающих листьев».',
          ),
          l10n('Book Three', 'Үшінші кітап', 'Книга третья'),
        ),
      ],
    },
    {
      id: 'crime_and_punishment',
      title: l10n('Crime and Punishment', 'Қылмыс пен жаза', 'Преступление и наказание'),
      year: 1866,
      creator: l10n('Fyodor Dostoevsky', 'Фёдор Достоевский', 'Фёдор Достоевский'),
      cover: crimeAndPunishment,
      pages: 610,
      quotes: [
        q(
          l10n(
            '“I needed to find out then, and find out quickly, whether I was a louse like everybody else, or a man. Whether I could step over or not! Whether I dared stoop down and take or not! Am I a trembling creature, or have I the right...”',
            '«Маған сол кезде, әрі тезірек білу керек болды: мен де жұрт сияқты битпін бе, әлде адаммын ба? Аттап өте аламын ба, жоқ па! Еңкейіп алуға батылым жете ме, жоқ па? Дірілдеген мақұлықпын ба, әлде құқығым бар ма...»',
            '«Мне надо было узнать тогда, и поскорее узнать, вошь ли я, как все, или человек? Смогу ли я переступить или не смогу! Осмелюсь ли нагнуться и взять или нет? Тварь ли я дрожащая или право имею...»',
          ),
          l10n(
            'Rodion Raskolnikov (Part V, Ch. IV)',
            'Родион Раскольников (5-бөлім, IV тарау)',
            'Родион Раскольников (часть 5, глава IV)',
          ),
        ),
        q(
          l10n(
            '“Pain and suffering are always inevitable for a large intelligence and a deep heart. The really great men must, I think, have great sadness on earth.”',
            '«Азап пен мұң кең сана мен терең жүрек үшін қашанда міндетті. Шын ұлы адамдар, меніңше, бұл дүниеде ұлы мұңды сезінуі тиіс».',
            '«Страдание и боль всегда обязательны для широкого сознания и глубокого сердца. Истинно великие люди, мне кажется, должны ощущать на свете великую грусть».',
          ),
          l10n(
            'Rodion Raskolnikov (Part III, Ch. V)',
            'Родион Раскольников (3-бөлім, V тарау)',
            'Родион Раскольников (часть 3, глава V)',
          ),
        ),
        q(
          l10n(
            '“For every man must have somewhere at least to go.”',
            '«Өйткені әрбір адамның ең болмағанда баратын бір жері болуы керек қой».',
            '«Ведь надобно же, чтобы всякому человеку хоть куда-нибудь можно было пойти».',
          ),
          l10n(
            'Semyon Marmeladov (Part I, Ch. II)',
            'Семён Мармеладов (1-бөлім, II тарау)',
            'Семён Мармеладов (часть 1, глава II)',
          ),
        ),
      ],
    },
    {
      id: 'karamazov',
      title: l10n('The Brothers Karamazov', 'Ағайынды Карамазовтар', 'Братья Карамазовы'),
      year: 1880,
      creator: l10n('Fyodor Dostoevsky', 'Фёдор Достоевский', 'Фёдор Достоевский'),
      cover: karamazov,
      pages: 820,
      quotes: [
        q(
          l10n(
            '“If there is no God, then everything is permitted.”',
            '«Егер Құдай жоқ болса, онда бәріне де рұқсат».',
            '«Если Бога нет, то всё позволено».',
          ),
          l10n(
            'Ivan Karamazov (Part I, Book II, Ch. VI)',
            'Иван Карамазов (1-бөлім, 2-кітап, VI тарау)',
            'Иван Карамазов (часть 1, книга 2, глава VI)',
          ),
        ),
        q(
          l10n(
            '“Man is broad, too broad indeed — I would narrow him down.”',
            '«Адам кең, тіпті тым кең, мен оны тарылтар едім».',
            '«Широк человек, слишком даже широк, я бы сузил».',
          ),
          l10n(
            'Dmitri Karamazov (Part I, Book III, Ch. III)',
            'Дмитрий Карамазов (1-бөлім, 3-кітап, III тарау)',
            'Дмитрий Карамазов (часть 1, книга 3, глава III)',
          ),
        ),
        q(
          l10n(
            '“Each of us is guilty before all, for all, and for everything.”',
            '«Әркім бәрінің алдында, бәрі үшін және барлық нәрсе үшін кінәлі».',
            '«Всякий пред всеми за всех и за всё виноват».',
          ),
          l10n(
            'Elder Zosima (Part II, Book VI, Ch. II)',
            'Қарт Зосима (2-бөлім, 6-кітап, II тарау)',
            'Старец Зосима (часть 2, книга 6, глава II)',
          ),
        ),
      ],
    },
    {
      id: 'the_idiot',
      title: l10n('The Idiot', 'Идиот', 'Идиот'),
      year: 1869,
      creator: l10n('Fyodor Dostoevsky', 'Фёдор Достоевский', 'Фёдор Достоевский'),
      cover: theIdiot,
      pages: 660,
      quotes: [
        q(
          l10n(
            '“It is better to be unhappy and know the worst, than to be happy and live in a fool’s paradise.”',
            '«Бақытты болып, ақымақ күйде өмір сүргеннен гөрі, бақытсыз болсаң да шындықты білген артық».',
            '«Лучше быть несчастным, но знать, чем счастливым и жить в дураках».',
          ),
          l10n(
            'Nastasya Filippovna (Part I, Ch. XVI)',
            'Настасья Филипповна (1-бөлім, XVI тарау)',
            'Настасья Филипповна (часть 1, глава XVI)',
          ),
        ),
      ],
    },
    {
      id: 'chekhov_stories',
      title: l10n('Stories', 'Әңгімелер', 'Рассказы'),
      creator: l10n('Anton Chekhov', 'Антон Чехов', 'Антон Чехов'),
      cover: chekhovStories,
      pages: 380,
      note: l10n('He likes all of Chekhov.', 'Бүкіл Чехов ұнайды.', 'Нравится весь Чехов.'),
      quotes: [
        q(
          l10n(
            '“Every man has his real, most interesting life passing under the cover of secrecy, as under the cover of night.”',
            '«Әр адамның нағыз, ең қызықты өмірі түн жамылғысының астындағыдай, құпия перденің артында өтеді».',
            '«У каждого человека под покровом тайны, как под покровом ночи, проходит его настоящая, самая интересная жизнь».',
          ),
          l10n('“The Lady with the Dog”', '«Ит жетелеген әйел»', '«Дама с собачкой»'),
        ),
        q(
          l10n(
            '“When you love, your reasoning about that love must start from something higher, more important than happiness or unhappiness, sin or virtue in their common sense — or you must not reason at all.”',
            '«Сүйген кезде сол махаббат жайлы ой толғауда күнделікті ұғымдағы бақыт пен бақытсыздықтан, күнә мен ізгіліктен де жоғары, маңыздырақ нәрсеге сүйену керек, әйтпесе мүлде пайымдамаған жөн».',
            '«Когда любишь, то в своих рассуждениях об этой любви нужно исходить от высшего, от более важного, чем счастье или несчастье, грех или добродетель в их ходячем смысле, или не нужно рассуждать вовсе».',
          ),
          l10n('“About Love”', '«Махаббат туралы»', '«О любви»'),
        ),
        q(
          l10n(
            '“When there is nothing to talk about in town except the weather and who married whom, the soul slowly grows fat.”',
            '«Қалада ауа райы мен кімнің кімге үйленгенінен басқа айтар әңгіме қалмағанда, жан біртіндеп тоғышарлыққа батып семіреді».',
            '«Когда в городе не о чем говорить, кроме как о погоде и о том, кто на ком женился, душа понемногу заплывает жиром».',
          ),
          l10n('“Ionych”', '«Ионыч»', '«Ионыч»'),
        ),
      ],
    },
    {
      id: 'the_long_walk',
      title: l10n('The Long Walk', 'Долгая прогулка', 'Долгая прогулка'),
      year: 1979,
      creator: l10n('Stephen King', 'Стивен Кинг', 'Стивен Кинг'),
      cover: theLongWalk,
      pages: 320,
      quotes: [
        q(
          l10n(
            '“We’re all walking to nowhere — most people just don’t have guys with carbines at their backs reminding them of it every thirty seconds.”',
            '«Бәріміз де ешқайда апармайтын жолмен келеміз, тек көпшіліктің артында мұны әр отыз секунд сайын еске салып тұратын карабин асынған жігіттер жоқ».',
            '«Мы все идём в никуда, просто у большинства людей нет парней с карабинами за спиной, которые напоминают им об этом каждые тридцать секунд».',
          ),
          l10n('Stebbins', 'Стеббинс', 'Стеббинс'),
        ),
        q(
          l10n(
            '“You think we’re here for the Prize? The Prize is just a carrot dangled in front of donkeys so they’ll run until their hearts burst.”',
            '«Біз мұнда жүлде үшін жүрміз деп ойлайсың ба? Жүлде — есектердің жүрегі жарылғанша жүгіруі үшін тұмсығының алдына іліп қойған сәбіз ғана».',
            '«Ты думаешь, мы здесь ради приза? Приз — это просто морковка, которую повесили перед носом у ослов, чтобы они бежали до разрыва сердца».',
          ),
          l10n('Stebbins', 'Стеббинс', 'Стеббинс'),
        ),
      ],
    },
  ],
  12,
)

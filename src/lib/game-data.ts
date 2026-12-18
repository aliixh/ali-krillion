import { Day } from './types';

export const BTS_DAY_1: Day = {
  id: 1,
  mode: 'bts',
  prompts: [
    {
      text: 'Name a BTS title track',
      answers: [
        // Tier 1 - Gangnam Style (10 pts) — most famous
        { text: 'Dynamite', tier: 1, aliases: ['다이너마이트'] },
        { text: 'Butter', tier: 1, aliases: [] },
        { text: 'Boy With Luv', tier: 1, aliases: ['boy with love', '작은 것들을 위한 시', '작은것들을위한시'] },
        // Tier 2 - Kpoppie (30 pts)
        { text: 'DNA', tier: 2, aliases: ['디엔에이'] },
        { text: 'Fake Love', tier: 2, aliases: ['페이크 러브', '페이크러브'] },
        { text: 'Spring Day', tier: 2, aliases: ['봄날'] },
        { text: 'Permission to Dance', tier: 2, aliases: ['ptd'] },
        { text: 'IDOL', tier: 2, aliases: ['아이돌'] },
        { text: 'Life Goes On', tier: 2, aliases: ['라이프 고즈 온'] },
        // Tier 3 - Niche B-side (60 pts)
        { text: 'Fire', tier: 3, aliases: ['불타오르네', 'bultaoreune'] },
        { text: 'Blood Sweat & Tears', tier: 3, aliases: ['피 땀 눈물', 'bst', 'blood sweat and tears'] },
        { text: 'MIC Drop', tier: 3, aliases: ['mic drop remix', '마이크 드롭'] },
        { text: 'Black Swan', tier: 3, aliases: ['블랙 스완'] },
        { text: 'ON', tier: 3, aliases: ['온'] },
        { text: 'Run', tier: 3, aliases: ['런'] },
        { text: 'I Need U', tier: 3, aliases: ['아이 니드 유'] },
        { text: 'Not Today', tier: 3, aliases: ['낫 투데이'] },
        // Tier 4 - Nugu??? (85 pts)
        { text: 'N.O', tier: 4, aliases: ['no', 'n.o.'] },
        { text: 'No More Dream', tier: 4, aliases: ['노 모어 드림'] },
        { text: 'We are Bulletproof: the Eternal', tier: 4, aliases: ['we are bulletproof the eternal', '위아불렛프루프'] },
        { text: 'Film out', tier: 4, aliases: ['film out bts'] },
        { text: 'Stay', tier: 4, aliases: ['스테이 bts'] },
        // Tier 5 - 1 Monthly Listener (100 pts)
        { text: '2! 3!', tier: 5, aliases: ['two three', '이사하고', '2 3'] },
        { text: 'Baepsae', tier: 5, aliases: ['silver spoon', '뱁새', 'silver spoon bts'] },
        { text: 'Jump', tier: 5, aliases: ['점프'] },
      ],
    },
    {
      text: 'Name a BTS b-side from the WINGS album',
      answers: [
        // Tier 1 — most listened
        { text: 'Stigma', tier: 1, aliases: ['stigma v', '스티그마'] },
        { text: 'Lie', tier: 1, aliases: ['lie jimin', '라이'] },
        { text: 'Awake', tier: 1, aliases: ['awake jin', '어웨이크'] },
        // Tier 2
        { text: 'Begin', tier: 2, aliases: ['begin jungkook', '비긴'] },
        { text: 'First Love', tier: 2, aliases: ['first love suga', '첫사랑'] },
        { text: 'Reflection', tier: 2, aliases: ['reflection rm', '리플렉션'] },
        { text: 'Mama', tier: 2, aliases: ['mama j-hope', '마마'] },
        // Tier 3
        { text: 'Lost', tier: 3, aliases: ['lost bts', '로스트'] },
        { text: 'Am I Wrong', tier: 3, aliases: ['am i wrong bts'] },
        { text: 'BTS Cypher PT.4', tier: 3, aliases: ['cypher 4', 'cypher pt 4'] },
        { text: '21st Century Girl', tier: 3, aliases: ['21st century girl bts'] },
        { text: 'Two! Three!', tier: 3, aliases: ['two three wings', '이삼'] },
        // Tier 4
        { text: 'Interlude: Wings', tier: 4, aliases: ['wings interlude'] },
        { text: 'A Supplementary Story: You Never Walk Alone', tier: 4, aliases: ['you never walk alone', 'supplementary story'] },
        // Tier 5
        { text: 'Outro: Wings', tier: 5, aliases: ['wings outro'] },
      ],
    },
    {
      text: 'Name a BTS member',
      answers: [
        // Tier 1 — globally most searched
        { text: 'Jungkook', tier: 1, aliases: ['jk', 'jung kook', 'jeon jungkook', '정국'] },
        { text: 'V', tier: 1, aliases: ['taehyung', 'kim taehyung', '뷔', '태형'] },
        { text: 'Jimin', tier: 1, aliases: ['park jimin', '지민'] },
        // Tier 2
        { text: 'Suga', tier: 2, aliases: ['yoongi', 'min yoongi', 'agust d', '슈가', '윤기'] },
        { text: 'Jin', tier: 2, aliases: ['seokjin', 'kim seokjin', '진', '석진'] },
        // Tier 3
        { text: 'J-Hope', tier: 3, aliases: ['jhope', 'hoseok', 'jung hoseok', '제이홉', '호석'] },
        { text: 'RM', tier: 3, aliases: ['namjoon', 'kim namjoon', 'rap monster', '알엠', '남준'] },
      ],
    },
    {
      text: 'Name a studio album BTS has released',
      answers: [
        // Tier 1
        { text: 'Map of the Soul: 7', tier: 1, aliases: ['mots 7', 'map of the soul 7'] },
        { text: 'Love Yourself: Answer', tier: 1, aliases: ['lya', 'ly answer'] },
        // Tier 2
        { text: 'Love Yourself: Tear', tier: 2, aliases: ['ly tear', 'lyt'] },
        { text: 'Love Yourself: Her', tier: 2, aliases: ['ly her', 'lyh'] },
        { text: 'Wings', tier: 2, aliases: ['wings bts', '윙스'] },
        { text: 'BE', tier: 2, aliases: ['be bts', 'be essential edition'] },
        // Tier 3
        { text: 'You Never Walk Alone', tier: 3, aliases: ['ynwa', 'you never walk alone bts'] },
        { text: 'The Most Beautiful Moment in Life: Young Forever', tier: 3, aliases: ['young forever', 'hyyh young forever'] },
        { text: 'Dark & Wild', tier: 3, aliases: ['dark and wild', '다크앤와일드'] },
        { text: 'Map of the Soul: Persona', tier: 3, aliases: ['mots persona', 'persona bts'] },
        // Tier 4
        { text: 'O!RUL8,2?', tier: 4, aliases: ['orul82', 'o rul8 2'] },
        { text: 'Skool Luv Affair', tier: 4, aliases: ['skool luv affair bts'] },
        { text: 'The Most Beautiful Moment in Life Pt.1', tier: 4, aliases: ['hyyh pt 1', 'hyyh part 1', 'most beautiful moment pt1'] },
        { text: 'The Most Beautiful Moment in Life Pt.2', tier: 4, aliases: ['hyyh pt 2', 'hyyh part 2', 'most beautiful moment pt2'] },
        // Tier 5
        { text: '2 Cool 4 Skool', tier: 5, aliases: ['2cool4skool', 'two cool for school'] },
        { text: 'Proof', tier: 5, aliases: ['proof anthology', 'proof bts'] },
        { text: 'Butter (single album)', tier: 5, aliases: [] },
      ],
    },
    {
      text: 'Name a solo song by a BTS member',
      answers: [
        // Tier 1
        { text: 'Filter', tier: 1, aliases: ['filter jimin', '필터'] },
        { text: 'Dynamite (Jungkook solo)', tier: 1, aliases: [] },
        { text: 'Butter (Jungkook solo)', tier: 1, aliases: [] },
        // Tier 2
        { text: 'Lie', tier: 2, aliases: ['lie jimin'] },
        { text: 'Stigma', tier: 2, aliases: ['stigma v'] },
        { text: 'Awake', tier: 2, aliases: ['awake jin'] },
        { text: 'First Love', tier: 2, aliases: ['first love suga'] },
        { text: 'Reflection', tier: 2, aliases: ['reflection rm'] },
        { text: 'Mama (J-Hope)', tier: 2, aliases: ['mama j-hope'] },
        { text: 'Begin', tier: 2, aliases: ['begin jungkook'] },
        // Tier 3
        { text: 'Epiphany', tier: 3, aliases: ['epiphany jin', '에피파니'] },
        { text: 'Mono', tier: 3, aliases: ['mono rm', 'rm mono mixtape'] },
        { text: 'Agust D', tier: 3, aliases: ['agust d suga', 'agust d mixtape'] },
        { text: 'Daydream', tier: 3, aliases: ['daydream j-hope', '백일몽'] },
        { text: 'Set Me Free Pt. 2', tier: 3, aliases: ['set me free pt 2 jimin', 'set me free part 2'] },
        { text: 'Like Crazy', tier: 3, aliases: ['like crazy jimin'] },
        // Tier 4
        { text: "Promise", tier: 4, aliases: ['promise jimin', '약속'] },
        { text: "Shadow", tier: 4, aliases: ['shadow suga', 'interlude shadow'] },
        { text: "Scenery", tier: 4, aliases: ['scenery v', '풍경'] },
        { text: "Still With You", tier: 4, aliases: ['still with you jungkook'] },
        // Tier 5
        { text: "Vibe", tier: 5, aliases: ['vibe taeyang jimin'] },
        { text: "Dear My Friend", tier: 5, aliases: ['dear my friend jimin', 'dear my friend'] },
        { text: "Everythingoes", tier: 5, aliases: ['everythingoes rm', '걷기'] },
      ],
    },
    {
      text: 'Name a song from BTS\'s Map of the Soul: 7',
      answers: [
        // Tier 1
        { text: 'Black Swan', tier: 1, aliases: ['블랙스완'] },
        { text: 'ON', tier: 1, aliases: ['온 bts'] },
        // Tier 2
        { text: 'Interlude: Shadow', tier: 2, aliases: ['shadow', 'interlude shadow'] },
        { text: 'Ego', tier: 2, aliases: ['ego j-hope', 'outro ego'] },
        { text: 'Filter', tier: 2, aliases: ['filter jimin'] },
        // Tier 3
        { text: 'We are Bulletproof: the Eternal', tier: 3, aliases: ['we are bulletproof eternal', 'bulletproof eternal'] },
        { text: 'Inner Child', tier: 3, aliases: ['inner child v', '인너 차일드'] },
        { text: 'Moon', tier: 3, aliases: ['moon jin', '문'] },
        { text: 'Louder than bombs', tier: 3, aliases: ['louder than bombs bts'] },
        { text: 'My Time', tier: 3, aliases: ['my time jungkook', '시차'] },
        // Tier 4
        { text: 'Respect', tier: 4, aliases: ['respect rm suga'] },
        { text: '00:00 (Zero O\'Clock)', tier: 4, aliases: ['zero o clock', '00 00', 'zero oclock'] },
        { text: 'UGH!', tier: 4, aliases: ['ugh bts'] },
        { text: 'Jamais Vu', tier: 4, aliases: ['jamais vu jin jhope jungkook'] },
        // Tier 5
        { text: 'Disease', tier: 5, aliases: ['disease jimin'] },
        { text: 'Outro: Ego', tier: 5, aliases: ['outro ego full'] },
        { text: 'Intro: Persona', tier: 5, aliases: ['persona intro', 'intro persona rm'] },
      ],
    },
    {
      text: 'Name a BTS song with \'love\' in the title',
      answers: [
        // Tier 1
        { text: 'Fake Love', tier: 1, aliases: ['페이크 러브'] },
        { text: 'Boy With Luv', tier: 1, aliases: ['작은 것들을 위한 시', 'boy with love'] },
        // Tier 2
        { text: 'Answer: Love Myself', tier: 2, aliases: ['love myself', 'answer love myself'] },
        { text: 'First Love', tier: 2, aliases: ['first love suga'] },
        { text: 'Make It Right', tier: 2, aliases: ['make it right bts'] },
        // Tier 3
        { text: 'Love', tier: 3, aliases: ['love rm', 'rm love'] },
        { text: 'The Truth Untold', tier: 3, aliases: ['truth untold', '전하지 못한 진심'] },
        { text: 'Trivia: Love', tier: 3, aliases: ['trivia love', 'trivia love rm'] },
        { text: 'Never Mind', tier: 3, aliases: ['nevermind suga', '네버마인드'] },
        // Tier 4
        { text: 'Love is Not Over', tier: 4, aliases: ['love is not over bts', '사랑은 불가사의해'] },
        { text: 'P.D.D (Please Don\'t Die)', tier: 4, aliases: ['pdd rm', 'please dont die'] },
        { text: 'Paradise', tier: 4, aliases: ['paradise bts', '낙원'] },
        // Tier 5
        { text: 'Sea', tier: 5, aliases: ['sea bts hidden track', '바다'] },
        { text: 'Love Maze', tier: 5, aliases: ['love maze bts'] },
        { text: 'Pied Piper', tier: 5, aliases: ['pied piper bts', '피리 부는 사나이'] },
      ],
    },
  ],
};

export const KPOP_DAY_1: Day = {
  id: 1,
  mode: 'kpop',
  prompts: [
    {
      text: 'Name a 4th-gen K-pop girl group',
      answers: [
        // Tier 1
        { text: 'aespa', tier: 1, aliases: ['에스파', 'æspa'] },
        { text: 'NewJeans', tier: 1, aliases: ['new jeans', '뉴진스'] },
        { text: 'IVE', tier: 1, aliases: ['아이브'] },
        // Tier 2
        { text: 'ITZY', tier: 2, aliases: ['있지'] },
        { text: 'NMIXX', tier: 2, aliases: ['엔믹스'] },
        { text: 'Le Sserafim', tier: 2, aliases: ['르세라핌', 'le serafim'] },
        { text: 'Kep1er', tier: 2, aliases: ['케플러'] },
        // Tier 3
        { text: 'STAYC', tier: 3, aliases: ['스테이씨'] },
        { text: 'Fifty Fifty', tier: 3, aliases: ['피프티피프티'] },
        { text: 'tripleS', tier: 3, aliases: ['트리플에스', 'triple s'] },
        { text: 'fromis_9', tier: 3, aliases: ['fromis9', '프로미스나인'] },
        // Tier 4
        { text: 'Purple Kiss', tier: 4, aliases: ['퍼플키스'] },
        { text: 'Weeekly', tier: 4, aliases: ['위클리'] },
        { text: 'CSR', tier: 4, aliases: ['씨에스알'] },
        { text: 'Billlie', tier: 4, aliases: ['빌리'] },
        // Tier 5
        { text: 'Lightsum', tier: 5, aliases: ['라잇썸'] },
        { text: 'Cherry Bullet', tier: 5, aliases: ['체리블렛'] },
        { text: 'Lapillus', tier: 5, aliases: ['라필루스'] },
      ],
    },
    {
      text: 'Name a K-pop group from SM Entertainment',
      answers: [
        // Tier 1
        { text: 'EXO', tier: 1, aliases: ['엑소'] },
        { text: 'aespa', tier: 1, aliases: ['에스파'] },
        { text: 'Girls\' Generation', tier: 1, aliases: ['snsd', '소녀시대', 'girls generation'] },
        // Tier 2
        { text: 'SHINee', tier: 2, aliases: ['샤이니'] },
        { text: 'Red Velvet', tier: 2, aliases: ['레드벨벳'] },
        { text: 'NCT 127', tier: 2, aliases: ['nct127'] },
        { text: 'NCT Dream', tier: 2, aliases: ['nct드림'] },
        // Tier 3
        { text: 'Super Junior', tier: 3, aliases: ['suju', '슈퍼주니어'] },
        { text: 'TVXQ', tier: 3, aliases: ['동방신기', 'tohoshinki', 'dbsk'] },
        { text: 'f(x)', tier: 3, aliases: ['fx', '에프엑스'] },
        { text: 'WayV', tier: 3, aliases: ['威神V', '웨이션브이'] },
        { text: 'NCT U', tier: 3, aliases: ['nctu'] },
        // Tier 4
        { text: 'BoA', tier: 4, aliases: ['보아'] },
        { text: 'H.O.T.', tier: 4, aliases: ['HOT', '에이치오티'] },
        { text: 'S.E.S.', tier: 4, aliases: ['SES'] },
        // Tier 5
        { text: 'CSJH The Grace', tier: 5, aliases: ['csjh', 'the grace'] },
        { text: 'Trax', tier: 5, aliases: ['더 트랙스'] },
        { text: 'Kangta', tier: 5, aliases: ['강타'] },
      ],
    },
    {
      text: 'Name a K-pop soloist',
      answers: [
        // Tier 1
        { text: 'IU', tier: 1, aliases: ['아이유', 'lee ji eun'] },
        { text: 'Taeyeon', tier: 1, aliases: ['태연', 'kim taeyeon'] },
        { text: 'Baekhyun', tier: 1, aliases: ['백현', 'exo baekhyun'] },
        // Tier 2
        { text: 'G-Dragon', tier: 2, aliases: ['gd', '지드래곤', 'bigbang gd'] },
        { text: 'Taeyang', tier: 2, aliases: ['태양', 'bigbang taeyang'] },
        { text: 'Sunmi', tier: 2, aliases: ['선미', 'wonder girls sunmi'] },
        { text: 'HyunA', tier: 2, aliases: ['현아', 'hyuna'] },
        // Tier 3
        { text: 'Chungha', tier: 3, aliases: ['청하', 'ioi chungha'] },
        { text: 'Dean', tier: 3, aliases: ['딘'] },
        { text: 'Crush', tier: 3, aliases: ['크러쉬'] },
        { text: 'Zico', tier: 3, aliases: ['지코', 'block b zico'] },
        // Tier 4
        { text: 'Heize', tier: 4, aliases: ['헤이즈'] },
        { text: 'Loco', tier: 4, aliases: ['로꼬'] },
        { text: 'pH-1', tier: 4, aliases: ['ph1'] },
        // Tier 5
        { text: 'Colde', tier: 5, aliases: ['콜드'] },
        { text: 'SUMIN', tier: 5, aliases: ['수민'] },
        { text: 'Cifika', tier: 5, aliases: ['씨피카'] },
      ],
    },
    {
      text: 'Name a 3rd-gen K-pop boy group',
      answers: [
        // Tier 1
        { text: 'BTS', tier: 1, aliases: ['방탄소년단', 'bangtan'] },
        { text: 'EXO', tier: 1, aliases: ['엑소'] },
        // Tier 2
        { text: 'GOT7', tier: 2, aliases: ['갓세븐'] },
        { text: 'Stray Kids', tier: 2, aliases: ['스트레이 키즈', 'skz'] },
        { text: 'MONSTA X', tier: 2, aliases: ['몬스타엑스', 'monstax'] },
        { text: 'SHINee', tier: 2, aliases: ['샤이니'] },
        // Tier 3
        { text: 'ASTRO', tier: 3, aliases: ['아스트로'] },
        { text: 'NCT 127', tier: 3, aliases: ['nct127'] },
        { text: 'Wanna One', tier: 3, aliases: ['워너원'] },
        { text: 'WINNER', tier: 3, aliases: ['위너'] },
        // Tier 4
        { text: 'PENTAGON', tier: 4, aliases: ['펜타곤'] },
        { text: 'THE BOYZ', tier: 4, aliases: ['더보이즈'] },
        { text: 'ONF', tier: 4, aliases: ['온앤오프'] },
        // Tier 5
        { text: 'KNK', tier: 5, aliases: ['크나큰'] },
        { text: 'IMFACT', tier: 5, aliases: ['임팩트'] },
        { text: 'ROMEO', tier: 5, aliases: ['로미오'] },
      ],
    },
    {
      text: 'Name a K-pop group from YG Entertainment',
      answers: [
        // Tier 1
        { text: 'BLACKPINK', tier: 1, aliases: ['블랙핑크', 'bp'] },
        { text: 'BIGBANG', tier: 1, aliases: ['빅뱅', 'big bang'] },
        // Tier 2
        { text: '2NE1', tier: 2, aliases: ['투애니원', 'to anyone'] },
        { text: 'iKON', tier: 2, aliases: ['아이콘'] },
        { text: 'WINNER', tier: 2, aliases: ['위너'] },
        // Tier 3
        { text: 'AKMU', tier: 3, aliases: ['악동뮤지션', 'akdong musician'] },
        { text: 'Lee Hi', tier: 3, aliases: ['이하이'] },
        { text: 'Epik High', tier: 3, aliases: ['에픽하이'] },
        { text: 'Treasure', tier: 3, aliases: ['트레저'] },
        // Tier 4
        { text: 'Sechs Kies', tier: 4, aliases: ['젝스키스', 'sechskies'] },
        { text: 'Jinusean', tier: 4, aliases: ['지누션'] },
        { text: 'g.o.d', tier: 4, aliases: ['god', '지오디'] },
        // Tier 5
        { text: '1TYM', tier: 5, aliases: ['one time'] },
        { text: 'Swi.T', tier: 5, aliases: ['SWI.T'] },
        { text: 'Se7en', tier: 5, aliases: ['seven', '세븐'] },
      ],
    },
    {
      text: 'Name a K-pop song with a number in the title',
      answers: [
        // Tier 1
        { text: 'Eight', tier: 1, aliases: ['eight iu', 'eight iu suga', '에잇'] },
        { text: '2! 3!', tier: 1, aliases: ['two three bts', '이사하고', '2 3'] },
        // Tier 2
        { text: '11:11', tier: 2, aliases: ['1111 taeyeon', 'eleven eleven taeyeon'] },
        { text: 'Four', tier: 2, aliases: ['four aespa', '포 에스파'] },
        { text: '24/7', tier: 2, aliases: ['24 7', 'exo 247'] },
        // Tier 3
        { text: '1, 2, 3', tier: 3, aliases: ['one two three boa', '1 2 3 boa'] },
        { text: '365', tier: 3, aliases: ['365 fresh', 'exid 365', '365 bts'] },
        { text: '100', tier: 3, aliases: ['100 baekhyun', 'hundred'] },
        { text: 'Zero', tier: 3, aliases: ['zero exo', '제로'] },
        // Tier 4
        { text: '00:00 (Zero O\'Clock)', tier: 4, aliases: ['zero oclock bts', '00 00'] },
        { text: '7 Rings', tier: 4, aliases: ['seven rings', 'ariana grande 7 rings'] },
        { text: '5 Stars', tier: 4, aliases: ['five stars'] },
        // Tier 5
        { text: '118bpm', tier: 5, aliases: ['118 bpm'] },
        { text: '1 of 1', tier: 5, aliases: ['one of one shinee'] },
        { text: '10 Billion Views', tier: 5, aliases: ['10 billion views ive'] },
      ],
    },
    {
      text: 'Name a K-pop song in English (mostly or fully)',
      answers: [
        // Tier 1
        { text: 'Dynamite', tier: 1, aliases: ['dynamite bts'] },
        { text: 'Butter', tier: 1, aliases: ['butter bts'] },
        { text: 'Lalisa', tier: 1, aliases: ['lalisa lisa'] },
        // Tier 2
        { text: 'Permission to Dance', tier: 2, aliases: ['ptd bts'] },
        { text: 'Shut Down', tier: 2, aliases: ['shut down blackpink'] },
        { text: 'Pink Venom', tier: 2, aliases: ['pink venom blackpink'] },
        { text: 'Savage', tier: 2, aliases: ['savage aespa'] },
        // Tier 3
        { text: 'My Universe', tier: 3, aliases: ['my universe bts coldplay', 'bts coldplay'] },
        { text: 'Stay', tier: 3, aliases: ['stay bts', 'stay the kid laroi'] },
        { text: 'What Is Love?', tier: 3, aliases: ['what is love twice'] },
        // Tier 4
        { text: 'The Feels', tier: 4, aliases: ['the feels twice'] },
        { text: 'Popstar', tier: 4, aliases: ['popstar ed sheeran iu'] },
        { text: 'Money', tier: 4, aliases: ['money lisa'] },
        // Tier 5
        { text: 'Happy Now', tier: 5, aliases: ['happy now zara larsson bts'] },
        { text: 'Winter Alone', tier: 5, aliases: ['winter alone bts'] },
        { text: 'Your Eyes Tell', tier: 5, aliases: ['your eyes tell bts'] },
      ],
    },
  ],
};

export function getDay(mode: 'bts' | 'kpop'): Day {
  return mode === 'bts' ? BTS_DAY_1 : KPOP_DAY_1;
}

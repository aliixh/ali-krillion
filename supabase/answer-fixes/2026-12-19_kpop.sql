-- Answer-key fixes for 2026-12-19, K-pop mode (draft day #3).
-- Targeted UPDATE/INSERT/DELETE only; nothing is reset.
begin;

-- K1: Name a K-pop song with an animal in its title.
update answers set tier=2 where prompt_id='4d13418b-c242-4b26-8ca6-267c764d027a' and text in ('Cat & Dog (TXT)','LION ((G)I-DLE)');
update answers set tier=3 where prompt_id='4d13418b-c242-4b26-8ca6-267c764d027a' and text in ('Like a Cat (AOA)','Lionheart (Girls'' Generation)','ALLIGATOR (MONSTA X)');
-- "Cheshire" has no animal word in the title
delete from answers where prompt_id='4d13418b-c242-4b26-8ca6-267c764d027a' and text='Cheshire (ITZY)';
-- Oh My Girl has no song called "Butterfly"; LOONA does (2019)
update answers set text='Butterfly (LOONA)', tier=3, aliases=array['butterfly loona','loona butterfly','이달의 소녀 butterfly'] where prompt_id='4d13418b-c242-4b26-8ca6-267c764d027a' and text='Butterfly (Oh My Girl)';
-- "Spider" is Hoshi's (SEVENTEEN) solo, not SHINee's
update answers set text='Spider (Hoshi)', tier=4, aliases=array['spider hoshi','hoshi spider','seventeen hoshi spider','spider seventeen'] where prompt_id='4d13418b-c242-4b26-8ca6-267c764d027a' and text='Spider (SHINee)';
update answers set tier=5 where prompt_id='4d13418b-c242-4b26-8ca6-267c764d027a' and text='Banana Allergy Monkey (Oh My Girl BANHANA)';
insert into answers (prompt_id,text,tier,aliases,source) values
('4d13418b-c242-4b26-8ca6-267c764d027a','Black Mamba (aespa)',1,array['black mamba','aespa black mamba','블랙맘바'],'ai'),
('4d13418b-c242-4b26-8ca6-267c764d027a','Teddy Bear (STAYC)',2,array['teddy bear','stayc teddy bear','테디베어'],'ai'),
('4d13418b-c242-4b26-8ca6-267c764d027a','Whalien 52 (BTS)',3,array['whalien 52','whalien','bts whalien 52'],'ai');

-- K2: Name an idol from Japan.
update answers set aliases=array['kotone triples','triples kotone','코토네'] where prompt_id='1dad1bd8-d85a-4c6a-bc8e-d186059215fc' and text='Kotone';
update answers set aliases=array['tsuki billlie','billlie tsuki','츠키'] where prompt_id='1dad1bd8-d85a-4c6a-bc8e-d186059215fc' and text='Tsuki';
update answers set aliases=array['riku niziu','niziu riku','riku nct wish','nct wish riku','리쿠'] where prompt_id='1dad1bd8-d85a-4c6a-bc8e-d186059215fc' and text='Riku';
insert into answers (prompt_id,text,tier,aliases,source) values
('1dad1bd8-d85a-4c6a-bc8e-d186059215fc','Rei',2,array['naoi rei','rei ive','ive rei','레이'],'ai'),
('1dad1bd8-d85a-4c6a-bc8e-d186059215fc','Ni-ki',2,array['niki','ni ki','nishimura riki','enhypen niki','니키'],'ai'),
('1dad1bd8-d85a-4c6a-bc8e-d186059215fc','Giselle',3,array['giselle aespa','aespa giselle','uchinaga aeri','지젤'],'ai'),
('1dad1bd8-d85a-4c6a-bc8e-d186059215fc','Shotaro',3,array['osaki shotaro','shotaro riize','shotaro nct','쇼타로'],'ai'),
('1dad1bd8-d85a-4c6a-bc8e-d186059215fc','Moka',3,array['moka illit','illit moka','모카'],'ai'),
('1dad1bd8-d85a-4c6a-bc8e-d186059215fc','Iroha',3,array['iroha illit','illit iroha','이로하'],'ai'),
('1dad1bd8-d85a-4c6a-bc8e-d186059215fc','Haruto',3,array['watanabe haruto','haruto treasure','하루토'],'ai'),
('1dad1bd8-d85a-4c6a-bc8e-d186059215fc','Asahi',3,array['hamada asahi','asahi treasure','아사히'],'ai'),
('1dad1bd8-d85a-4c6a-bc8e-d186059215fc','Mashiho',4,array['takata mashiho','mashiho treasure','마시호'],'ai'),
('1dad1bd8-d85a-4c6a-bc8e-d186059215fc','Yoshi',4,array['kanemoto yoshinori','yoshi treasure','요시'],'ai'),
('1dad1bd8-d85a-4c6a-bc8e-d186059215fc','Yushi',4,array['tokuno yushi','yushi nct wish','유우시'],'ai'),
('1dad1bd8-d85a-4c6a-bc8e-d186059215fc','Sakuya',4,array['fujinaga sakuya','sakuya nct wish','사쿠야'],'ai'),
('1dad1bd8-d85a-4c6a-bc8e-d186059215fc','Yuto',4,array['adachi yuto','yuto pentagon','유토'],'ai');

-- K3: Name a K-pop group that debuted in 2018.
insert into answers (prompt_id,text,tier,aliases,source) values
('fc74767c-59fb-4686-9e2c-344431ac8fec','Saturday',4,array['saturday kpop','세러데이'],'ai'),
('fc74767c-59fb-4686-9e2c-344431ac8fec','D-Crunch',4,array['dcrunch','d crunch','디크런치'],'ai'),
('fc74767c-59fb-4686-9e2c-344431ac8fec','DreamNote',4,array['dream note','드림노트'],'ai');

-- K4: Name a K-pop group with a round or ball-shaped light stick.
-- BTS's ARMY Bomb is the best-known ball lightstick; NCT's is a cube.
delete from answers where prompt_id='ee8d567d-064a-403c-94a5-76a06aee0d27' and text='NCT';
insert into answers (prompt_id,text,tier,aliases,source) values
('ee8d567d-064a-403c-94a5-76a06aee0d27','BTS',1,array['army bomb','방탄소년단','bangtan','bangtan sonyeondan'],'ai');

-- K5: Name a K-pop title track with a non-English word in its title.
-- TT and Bo Peep Bo Peep are English
delete from answers where prompt_id='17d40d6f-e307-4d54-9fd3-f85e9e57b871' and text in ('TT','뽀뽀뽀뽀 (Bo Peep Bo Peep)');
update answers set tier=2 where prompt_id='17d40d6f-e307-4d54-9fd3-f85e9e57b871' and text='하루하루 (Haru Haru)';
update answers set tier=3 where prompt_id='17d40d6f-e307-4d54-9fd3-f85e9e57b871' and text in ('나빌레라 (Navillera)','神메뉴 (God''s Menu)');
insert into answers (prompt_id,text,tier,aliases,source) values
('17d40d6f-e307-4d54-9fd3-f85e9e57b871','강남스타일 (Gangnam Style)',1,array['gangnam style','gangnam style psy','강남스타일'],'ai'),
('17d40d6f-e307-4d54-9fd3-f85e9e57b871','대취타 (Daechwita)',2,array['daechwita','daechwita agust d','daechwita suga'],'ai'),
('17d40d6f-e307-4d54-9fd3-f85e9e57b871','Mantra (Jennie)',2,array['mantra','mantra jennie','jennie mantra'],'ai'),
('17d40d6f-e307-4d54-9fd3-f85e9e57b871','가시나 (Gashina)',3,array['gashina','gashina sunmi','sunmi gashina'],'ai'),
('17d40d6f-e307-4d54-9fd3-f85e9e57b871','Señorita ((G)I-DLE)',3,array['senorita','senorita gidle','gidle senorita'],'ai'),
('17d40d6f-e307-4d54-9fd3-f85e9e57b871','La Vie en Rose (IZ*ONE)',3,array['la vie en rose','la vie en rose izone','라비앙로즈'],'ai'),
('17d40d6f-e307-4d54-9fd3-f85e9e57b871','화 (HWAA)',3,array['hwaa','hwaa gidle','화 gidle'],'ai'),
('17d40d6f-e307-4d54-9fd3-f85e9e57b871','만세 (Mansae)',3,array['mansae','mansae seventeen'],'ai'),
('17d40d6f-e307-4d54-9fd3-f85e9e57b871','Fiesta (IZ*ONE)',4,array['fiesta','fiesta izone','피에스타'],'ai'),
('17d40d6f-e307-4d54-9fd3-f85e9e57b871','Hola Hola (KARD)',4,array['hola hola','hola hola kard'],'ai'),
('17d40d6f-e307-4d54-9fd3-f85e9e57b871','Bon Bon Chocolat (EVERGLOW)',4,array['bon bon chocolat','봉봉쇼콜라','everglow bon bon chocolat'],'ai'),
('17d40d6f-e307-4d54-9fd3-f85e9e57b871','아주 NICE (Aju Nice)',4,array['aju nice','very nice','aju nice seventeen'],'ai');

-- K6: Name a song written or produced by Teddy Park.
-- LISA "Money" has no Teddy credit (Wikipedia production discography)
delete from answers where prompt_id='b70e23f1-06c9-4910-a467-f73d149c58a8' and text='Money (LISA)';
update answers set tier=1 where prompt_id='b70e23f1-06c9-4910-a467-f73d149c58a8' and text='Boombayah';
update answers set tier=2 where prompt_id='b70e23f1-06c9-4910-a467-f73d149c58a8' and text in ('Lovesick Girls','Shut Down','Flower (Jisoo)');
update answers set tier=3 where prompt_id='b70e23f1-06c9-4910-a467-f73d149c58a8' and text in ('Fire (2NE1)','I Am the Best','Gone (Rosé)','LALISA','Lonely (2NE1)');
update answers set tier=4 where prompt_id='b70e23f1-06c9-4910-a467-f73d149c58a8' and text='I Love You (2NE1)';
insert into answers (prompt_id,text,tier,aliases,source) values
('b70e23f1-06c9-4910-a467-f73d149c58a8','Golden (HUNTR/X)',2,array['golden','golden huntrix','huntrix golden','kpop demon hunters golden'],'ai'),
('b70e23f1-06c9-4910-a467-f73d149c58a8','Fantastic Baby (BIGBANG)',2,array['fantastic baby','bigbang fantastic baby'],'ai'),
('b70e23f1-06c9-4910-a467-f73d149c58a8','As If It''s Your Last (BLACKPINK)',2,array['as if its your last','aiiyl','마지막처럼'],'ai'),
('b70e23f1-06c9-4910-a467-f73d149c58a8','JUMP (BLACKPINK)',2,array['jump blackpink','blackpink jump'],'ai'),
('b70e23f1-06c9-4910-a467-f73d149c58a8','You & Me (Jennie)',3,array['you and me jennie','you & me','jennie you and me'],'ai'),
('b70e23f1-06c9-4910-a467-f73d149c58a8','Wedding Dress (Taeyang)',4,array['wedding dress','taeyang wedding dress','웨딩드레스'],'ai'),
('b70e23f1-06c9-4910-a467-f73d149c58a8','Gashina (Sunmi)',4,array['gashina','가시나','sunmi gashina'],'ai'),
('b70e23f1-06c9-4910-a467-f73d149c58a8','Birthday (Jeon Somi)',4,array['birthday somi','somi birthday'],'ai'),
('b70e23f1-06c9-4910-a467-f73d149c58a8','Dumb Dumb (Jeon Somi)',4,array['dumb dumb somi','somi dumb dumb'],'ai'),
('b70e23f1-06c9-4910-a467-f73d149c58a8','XOXO (Jeon Somi)',4,array['xoxo somi','somi xoxo'],'ai'),
('b70e23f1-06c9-4910-a467-f73d149c58a8','MEOW (MEOVV)',4,array['meow','meovv meow','meow meovv'],'ai'),
('b70e23f1-06c9-4910-a467-f73d149c58a8','Lollipop (BIGBANG & 2NE1)',5,array['lollipop','lollipop bigbang','lollipop 2ne1'],'ai');

-- K7: Name a TWICE song.
update answers set tier=2 where prompt_id='4ade810d-e877-4582-9d1e-6ff46f894bd9' and text in ('Like OOH-AHH','Yes or Yes');
update answers set tier=3 where prompt_id='4ade810d-e877-4582-9d1e-6ff46f894bd9' and text='Signal';
update answers set aliases=array['one more time twice','twice one more time'] where prompt_id='4ade810d-e877-4582-9d1e-6ff46f894bd9' and text='One More Time';
insert into answers (prompt_id,text,tier,aliases,source) values
('4ade810d-e877-4582-9d1e-6ff46f894bd9','Strategy',2,array['strategy twice','strategy megan thee stallion'],'ai'),
('4ade810d-e877-4582-9d1e-6ff46f894bd9','Takedown',2,array['takedown twice','takedown kpop demon hunters'],'ai'),
('4ade810d-e877-4582-9d1e-6ff46f894bd9','I Got You',3,array['i got you twice'],'ai'),
('4ade810d-e877-4582-9d1e-6ff46f894bd9','One Spark',3,array['one spark twice'],'ai'),
('4ade810d-e877-4582-9d1e-6ff46f894bd9','Scientist',3,array['scientist twice'],'ai');

commit;

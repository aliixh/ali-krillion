-- Answer-key fixes for 2026-12-19, BTS mode (draft day #3).
-- Targeted UPDATE/INSERT/DELETE only; nothing is reset.
begin;
-- P1: Name a BTS song released in 2016.
update answers set text='2! 3! (Hoping for More Good Days)', aliases=array['2! 3!','2 3','two three','둘! 셋!','둘 셋','hoping for more good days'] where prompt_id='0fba2e94-7f4b-4293-8323-e0adf21cc470' and text='2! 3!';
update answers set text='BTS Cypher 4', aliases=array['cypher 4','cypher pt 4','cypher part 4','bts cypher pt 4','bts cypher part 4'] where prompt_id='0fba2e94-7f4b-4293-8323-e0adf21cc470' and text='BTS Cypher Part 4';
update answers set text='House of Cards (Full Length Edition)', aliases=array['house of cards','house of cards full length','house of cards bts'], tier=4 where prompt_id='0fba2e94-7f4b-4293-8323-e0adf21cc470' and text='House of Cards';
update answers set tier=4 where prompt_id='0fba2e94-7f4b-4293-8323-e0adf21cc470' and text='Interlude: Wings';
update answers set tier=3 where prompt_id='0fba2e94-7f4b-4293-8323-e0adf21cc470' and text in ('MAMA','Reflection','First Love');
update answers set tier=3, aliases=array['epilogue young forever','young forever epilogue','young forever'] where prompt_id='0fba2e94-7f4b-4293-8323-e0adf21cc470' and text='Epilogue: Young Forever';
update answers set aliases=array['wishing on a star bts','wishing on star'] where prompt_id='0fba2e94-7f4b-4293-8323-e0adf21cc470' and text='Wishing on a Star';
insert into answers (prompt_id,text,tier,aliases,source) values
('0fba2e94-7f4b-4293-8323-e0adf21cc470','Love Is Not Over (Full Length Edition)',4,array['love is not over','love is not over full length'],'ai'),
('0fba2e94-7f4b-4293-8323-e0adf21cc470','Run (Ballad Mix)',4,array['run ballad mix','run ballad'],'ai'),
('0fba2e94-7f4b-4293-8323-e0adf21cc470','Good Day',4,array['good day bts','good day japanese'],'ai'),
('0fba2e94-7f4b-4293-8323-e0adf21cc470','Introduction: Youth',4,array['introduction youth','intro youth'],'ai');
-- P2: Name a BTS song produced by SUGA. (Paldogangsan producer = Pdogg only)
delete from answers where prompt_id='1bae2ccc-4504-4f60-8d9d-c28d07a16c69' and text='Paldogangsan (Satoori Rap)';
update answers set tier=2 where prompt_id='1bae2ccc-4504-4f60-8d9d-c28d07a16c69' and text='Autumn Leaves';
update answers set tier=3 where prompt_id='1bae2ccc-4504-4f60-8d9d-c28d07a16c69' and text in ('Tomorrow','Intro: The Most Beautiful Moment in Life','Let Me Know','Outro: Her');
update answers set tier=4 where prompt_id='1bae2ccc-4504-4f60-8d9d-c28d07a16c69' and text='Jump';
update answers set tier=4, aliases=array['come over bts','come over arirang','come over suga'] where prompt_id='1bae2ccc-4504-4f60-8d9d-c28d07a16c69' and text='Come Over';
insert into answers (prompt_id,text,tier,aliases,source) values
('1bae2ccc-4504-4f60-8d9d-c28d07a16c69','Her',4,array['her bts','her love yourself answer'],'ai'),
('1bae2ccc-4504-4f60-8d9d-c28d07a16c69','Gil',5,array['길','gil bts'],'ai');
-- P3: Name a city where BTS has held a concert. (Arirang 2026 tour cities = common)
update answers set aliases=array['la','l.a.','inglewood','los angeles california','sofi stadium'] where prompt_id='4bf384fe-334e-4bfb-985e-09bfd7fa3eac' and text='Los Angeles';
update answers set aliases=array['nyc','new york city','citi field'] where prompt_id='4bf384fe-334e-4bfb-985e-09bfd7fa3eac' and text='New York';
update answers set aliases=array['서울','seoul korea'] where prompt_id='4bf384fe-334e-4bfb-985e-09bfd7fa3eac' and text='Seoul';
update answers set tier=1, aliases=array['부산','busan korea'] where prompt_id='4bf384fe-334e-4bfb-985e-09bfd7fa3eac' and text='Busan';
update answers set tier=1 where prompt_id='4bf384fe-334e-4bfb-985e-09bfd7fa3eac' and text='London';
update answers set aliases=array['chicago illinois','시카고','rosemont','soldier field'] where prompt_id='4bf384fe-334e-4bfb-985e-09bfd7fa3eac' and text='Chicago';
update answers set tier=2, aliases=array['dallas texas','fort worth','arlington','dfw','grand prairie'] where prompt_id='4bf384fe-334e-4bfb-985e-09bfd7fa3eac' and text='Dallas';
update answers set tier=2, aliases=array['파리','paris france','saint-denis','stade de france'] where prompt_id='4bf384fe-334e-4bfb-985e-09bfd7fa3eac' and text='Paris';
update answers set tier=2, aliases=array['sao paulo','são paulo brazil'] where prompt_id='4bf384fe-334e-4bfb-985e-09bfd7fa3eac' and text='São Paulo';
update answers set tier=2 where prompt_id='4bf384fe-334e-4bfb-985e-09bfd7fa3eac' and text in ('Sydney','Santiago');
update answers set tier=2, aliases=array['라스베이거스','vegas','paradise','allegiant stadium'] where prompt_id='4bf384fe-334e-4bfb-985e-09bfd7fa3eac' and text='Las Vegas';
update answers set tier=3 where prompt_id='4bf384fe-334e-4bfb-985e-09bfd7fa3eac' and text in ('Anaheim','Newark','Hong Kong');
update answers set tier=3, aliases=array['마닐라','manila philippines','pasay'] where prompt_id='4bf384fe-334e-4bfb-985e-09bfd7fa3eac' and text='Manila';
update answers set tier=4 where prompt_id='4bf384fe-334e-4bfb-985e-09bfd7fa3eac' and text in ('Berlin','Chiba','Yokohama','Fukuoka');
update answers set tier=4, aliases=array['oakland california','oracle arena'] where prompt_id='4bf384fe-334e-4bfb-985e-09bfd7fa3eac' and text='Oakland';
update answers set aliases=array['taipei taiwan','new taipei','new taipei city'] where prompt_id='4bf384fe-334e-4bfb-985e-09bfd7fa3eac' and text='Taipei';
delete from answers where prompt_id='4bf384fe-334e-4bfb-985e-09bfd7fa3eac' and text='Auckland';
insert into answers (prompt_id,text,tier,aliases,source) values
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Goyang',2,array['고양','goyang stadium'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Mexico City',2,array['cdmx','ciudad de mexico','mexico city mexico'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Madrid',2,array['마드리드','madrid spain'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Munich',2,array['münchen','munchen','뮌헨'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Toronto',2,array['토론토','toronto canada'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Tampa',2,array['tampa florida','tampa bay'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Jakarta',2,array['자카르타','jakarta indonesia'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Kuala Lumpur',2,array['kl','쿠알라룸푸르','kuala lumpur malaysia'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Kaohsiung',3,array['가오슝','kaohsiung taiwan'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','El Paso',3,array['el paso texas'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Stanford',3,array['stanford california','stanford stadium','palo alto'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Brussels',3,array['brussel','bruxelles','브뤼셀'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Foxborough',3,array['foxboro','gillette stadium','boston'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Baltimore',3,array['baltimore maryland'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Bogotá',3,array['bogota','bogota colombia'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Lima',3,array['lima peru'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Buenos Aires',3,array['la plata','buenos aires argentina'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','East Rutherford',3,array['metlife','metlife stadium','new jersey'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Pasadena',3,array['rose bowl','pasadena california'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Nagoya',3,array['나고야','nagoya japan'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Saitama',4,array['사이타마','saitama super arena'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Kobe',4,array['고베','kobe japan'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Sapporo',4,array['삿포로','sapporo japan'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Riyadh',4,array['리야드','riyadh saudi arabia'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Shizuoka',4,array['시즈오카','shizuoka japan'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Hiroshima',4,array['히로시마','hiroshima japan'],'ai'),
('4bf384fe-334e-4bfb-985e-09bfd7fa3eac','Hamilton',5,array['hamilton ontario','hamilton canada'],'ai');
-- P4: Name a member's solo track on a BTS group album.
update answers set tier=1 where prompt_id='aab97cc7-c671-4970-884c-3bd8a9eecbfe' and text in ('Filter','Intro: Serendipity');
update answers set tier=2 where prompt_id='aab97cc7-c671-4970-884c-3bd8a9eecbfe' and text in ('Stigma','Begin','Awake','First Love','Inner Child','Trivia 轉: Seesaw','Interlude: Shadow');
update answers set tier=2, aliases=array['my time jungkook','시차'] where prompt_id='aab97cc7-c671-4970-884c-3bd8a9eecbfe' and text='My Time';
update answers set tier=3 where prompt_id='aab97cc7-c671-4970-884c-3bd8a9eecbfe' and text in ('MAMA','Reflection','Intro: Boy Meets Evil','Trivia 起: Just Dance');
update answers set text='Outro: Ego', tier=3, aliases=array['ego','outro ego','ego jhope','ego j-hope'] where prompt_id='aab97cc7-c671-4970-884c-3bd8a9eecbfe' and text='Interlude: Ego';
update answers set tier=4 where prompt_id='aab97cc7-c671-4970-884c-3bd8a9eecbfe' and text='Intro: Persona';
insert into answers (prompt_id,text,tier,aliases,source) values
('aab97cc7-c671-4970-884c-3bd8a9eecbfe','Euphoria',1,array['euphoria jungkook','euphoria bts'],'ai'),
('aab97cc7-c671-4970-884c-3bd8a9eecbfe','Singularity',1,array['singularity v','intro singularity'],'ai'),
('aab97cc7-c671-4970-884c-3bd8a9eecbfe','Epiphany',1,array['epiphany jin'],'ai'),
('aab97cc7-c671-4970-884c-3bd8a9eecbfe','Intro: The Most Beautiful Moment in Life',5,array['intro hyyh','hyyh intro','intro the most beautiful moment','intro suga hyyh'],'ai');
-- P5: Name a hair color Jimin has had. (merge near-duplicates into aliases)
delete from answers where prompt_id='2e70635e-050d-487e-8b37-bd4a2b6c50d7' and text in ('Gray','Lavender','White','Copper');
update answers set tier=2, aliases=array['tangerine','orange hair','주황색','ginger','copper','auburn','orange copper'] where prompt_id='2e70635e-050d-487e-8b37-bd4a2b6c50d7' and text='Orange';
update answers set aliases=array['silver hair','gray','grey','ash gray','ash grey','은발','grey silver','platinum silver'] where prompt_id='2e70635e-050d-487e-8b37-bd4a2b6c50d7' and text='Silver';
update answers set aliases=array['violet','purple hair','보라색','lavender','lilac','light purple','pastel purple','라벤더'] where prompt_id='2e70635e-050d-487e-8b37-bd4a2b6c50d7' and text='Purple';
update answers set tier=3, aliases=array['platinum blonde','platinum blond','white','white hair','platinum white'] where prompt_id='2e70635e-050d-487e-8b37-bd4a2b6c50d7' and text='Platinum';
update answers set aliases=array['blue hair','navy blue','파란색','turquoise','teal'] where prompt_id='2e70635e-050d-487e-8b37-bd4a2b6c50d7' and text='Blue';
update answers set tier=2 where prompt_id='2e70635e-050d-487e-8b37-bd4a2b6c50d7' and text='Red';
insert into answers (prompt_id,text,tier,aliases,source) values
('2e70635e-050d-487e-8b37-bd4a2b6c50d7','Mint',4,array['mint green','green','green hair','mint hair'],'ai'),
('2e70635e-050d-487e-8b37-bd4a2b6c50d7','Rose Gold',5,array['rose gold hair','rosegold','pink gold'],'ai');
-- P6: Name a BTS or solo song with a featured artist.
update answers set aliases=array['boy with luv','boy with luv halsey','bwl','작은 것들을 위한 시'] where prompt_id='6eb309c7-7311-4568-a007-98c3170e531f' and text='Boy With Luv (feat. Halsey)';
update answers set tier=1 where prompt_id='6eb309c7-7311-4568-a007-98c3170e531f' and text='Left and Right (feat. Jung Kook)';
update answers set tier=2 where prompt_id='6eb309c7-7311-4568-a007-98c3170e531f' and text='Chicken Noodle Soup (feat. Becky G)';
update answers set tier=3 where prompt_id='6eb309c7-7311-4568-a007-98c3170e531f' and text in ('Make It Right (feat. Lauv)','on the street (with J. Cole)','Slow Dance (feat. Sofia Carson)');
update answers set aliases=array['so far away','so far away suran','agust d so far away'] where prompt_id='6eb309c7-7311-4568-a007-98c3170e531f' and text='So Far Away (feat. Suran)';
insert into answers (prompt_id,text,tier,aliases,source) values
('6eb309c7-7311-4568-a007-98c3170e531f','Waste It on Me (Steve Aoki feat. BTS)',2,array['waste it on me','waste it on me steve aoki'],'ai'),
('6eb309c7-7311-4568-a007-98c3170e531f','Still Life (with Anderson .Paak)',3,array['still life','still life anderson paak','rm still life'],'ai'),
('6eb309c7-7311-4568-a007-98c3170e531f','Wild Flower (with youjeen)',3,array['wild flower','wildflower','wild flower youjeen','들꽃놀이'],'ai'),
('6eb309c7-7311-4568-a007-98c3170e531f','Too Much (with The Kid LAROI & Central Cee)',3,array['too much','too much kid laroi','too much jungkook'],'ai'),
('6eb309c7-7311-4568-a007-98c3170e531f','Sweet Dreams (feat. Miguel)',3,array['sweet dreams','sweet dreams miguel','jhope sweet dreams'],'ai'),
('6eb309c7-7311-4568-a007-98c3170e531f','Smeraldo Garden Marching Band (feat. Loco)',4,array['smeraldo garden marching band','smeraldo garden','smeraldo loco'],'ai');
-- P7: Name a brand a BTS member was a solo ambassador for.
-- BVLGARI (V), Prada (Jimin), Montblanc (RM): no source found
delete from answers where prompt_id='653ec8a2-6e58-4d6d-904c-3abc9bfce6e8' and text in ('BVLGARI','Prada','Montblanc');
update answers set tier=1 where prompt_id='653ec8a2-6e58-4d6d-904c-3abc9bfce6e8' and text='Calvin Klein';
insert into answers (prompt_id,text,tier,aliases,source) values
('653ec8a2-6e58-4d6d-904c-3abc9bfce6e8','Gucci',2,array['gucci jin','jin gucci'],'ai'),
('653ec8a2-6e58-4d6d-904c-3abc9bfce6e8','Fred',3,array['fred jewelry','fred jin','fred paris'],'ai'),
('653ec8a2-6e58-4d6d-904c-3abc9bfce6e8','Alo Yoga',3,array['alo','alo jin'],'ai'),
('653ec8a2-6e58-4d6d-904c-3abc9bfce6e8','Compose Coffee',4,array['compose','컴포즈커피','compose coffee v'],'ai'),
('653ec8a2-6e58-4d6d-904c-3abc9bfce6e8','Nothing',4,array['nothing phone','nothing v'],'ai'),
('653ec8a2-6e58-4d6d-904c-3abc9bfce6e8','Samsung',4,array['samsung art tv','samsung tv','samsung rm'],'ai'),
('653ec8a2-6e58-4d6d-904c-3abc9bfce6e8','Jin Ramen',4,array['ottogi','ottogi jin ramen','진라면','jin ramyun'],'ai'),
('653ec8a2-6e58-4d6d-904c-3abc9bfce6e8','SimInvest',5,array['sim invest','siminvest v'],'ai');
commit;

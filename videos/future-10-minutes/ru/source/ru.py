# Russian localisation: patch lib.text / lib.text_width before other modules import them.
import re, lib
FONTS={"Fredoka Light":"RuHead","Nunito ExtraLight":"RuBody","Pacifico":"RuScript"}
TR={
 "(borrowed)":"(одолжил)","11:47 PM":"23:47","12:30 PM":"12:30","7:58 AM":"7:58","2 crushes for the":"2 краша по цене",
 "AFTERNOON NOAH":"ДНЕВНОЙ НОА","BLEH!":"ФУ!","BOLD NOAH":"ДЕРЗКИЙ НОА","BRAIN.EXE HAS STOPPED":"МОЗГ.EXE НЕ ОТВЕЧАЕТ",
 "Birthday: May 3":"Д/р: 3 мая","CHIN SCAR":"ЕСТЬ ШРАМ","CONS":"МИНУСЫ","DAD'S HOUSE":"ДОМ ПАПЫ",
 "DON'T go to the roof.":"НЕ ходи на крышу.","E":"Э","Fav song: Starlight":"Песня: Starlight","Friday night":"Пятница, ночь",
 "WHAT IF MY CRUSH":"ЧТО, ЕСЛИ У МОЕГО КРАША","HAD TWO PERSONALITIES?":"ДВЕ ЛИЧНОСТИ?","JAKE":"ДЖЕЙК","KNOWS: MAY 3":"ЗНАЕТ: 3 МАЯ",
 "LEFT-HANDED":"ЛЕВША","MAPLE RIDGE":"МЕЙПЛ РИДЖ","MILK":"МОЛОКО","MORNING NOAH":"УТРЕННИЙ НОА","Meet me on the roof.":"Жду тебя на крыше.",
 "NATE CARTER":"НЭЙТ КАРТЕР","NO SCAR":"НЕТ ШРАМА","NOAH'S":"НОА","Noah":"Ноа","Noah: the list":"Ноа: список","Now.":"Сейчас.",
 "PART 3":"ЧАСТЬ 3","PART 4":"ЧАСТЬ 4","PERSONALITY #1":"ЛИЧНОСТЬ №1","PERSONALITY #2":"ЛИЧНОСТЬ №2","PROS":"ПЛЮСЫ",
 "Pigeons = NO":"Голуби = НЕТ","Please.":"Пожалуйста.","RIGHT-HANDED":"ПРАВША","SAME??":"ОДИН??","SLAM!":"БАМ!",
 "SLOW MOTION":"ЗАМЕДЛЕННО","SWEET NOAH":"МИЛЫЙ НОА","THE INVESTIGATION":"РАССЛЕДОВАНИЕ","THE ROOFTOP":"КРЫША",
 "THUD! x2":"БУХ! x2","THUD!":"БУХ!","WHY?!":"ЗАЧЕМ?!","Which Noah would you choose?":"Какого Ноа выбрала бы ты?",
 "\"Your birthday? Uh...\"":"«Д/р? Эм...»","bold · cool · trouble":"дерзкий · крутой · опасный","boyfriend...":"парень...",
 "cat":"котик","clues · red string · one confused dog":"улики · красные нитки · растерянная собака","milk??":"молоко??",
 "neither is my":"ни один — не мой","one HATES":"один НЕНАВИДИТ","one beats Jake":"другой побеждает Джейка",
 "one writes poems":"один пишет стихи","price of 1!":"одного!","same second.":"в одну секунду.","scar":"шрам",
 "sizzle...":"пшш...","strawberry milk":"клубничное молоко","sweet · shy · strawberry milk":"милый · застенчивый · клубничное молоко",
 "the twin":"брат-близнец","tiny cat":"котик","2 + 2 = 5?":"2 + 2 = 5?","SUBSCRIBE":"ПОДПИСАТЬСЯ","SUBSCRIBED":"ВЫ ПОДПИСАНЫ",
 "ROOF":"КРЫША","POP QUIZ":"КОНТРОЛЬНАЯ","NOAH":"НОА","MUSIC":"МУЗЫКА","TACOS":"ТАКО","PUDDING":"ПУДИНГ","PIZZA":"ПИЦЦА","SALAD":"САЛАТ","RUN":"БЕГ",
 "COMMENT BELOW":"ПИШИТЕ В КОММЕНТАРИЯХ","?":"?","!!":"!!","♪":"♪","♡ ?":"♡ ?",
}
MISS=set()
def tr(s):
    if s in TR: return TR[s]
    m=re.match(r"CLUE #(\d)$",s)
    if m: return f"УЛИКА №{m.group(1)}"
    if re.search(r"[A-Za-z]{2,}",s) and not re.match(r"^[\d:x ]+$",s): MISS.add(s)
    return s
TR.update({
 "WHAT IF I COULD SEE":"ЧТО, ЕСЛИ БЫ Я ВИДЕЛА","10 MINUTES INTO THE FUTURE?":"НА 10 МИНУТ ВПЕРЁД?",
 "10:09 PM":"22:09","3:40 PM":"15:40","7:02 AM":"7:02","7:12 AM":"7:12","8:10 AM":"8:10","9:52 PM":"21:52","9:59 PM":"21:59","9:59":"21:59","PM":"",
 "10:06":"22:06","10:09":"22:09","10:07":"22:07","10:08":"22:08",
 "For my Emma,":"Моей Эмме,","This watch runs ten minutes fast.":"Эти часы спешат на 10 минут.","Never let it run your life.":"Не дай им управлять тобой.",
 "Love, Grandma Rose":"Люблю, бабушка Роуз","P.S.":"P.S.","What you keep watching,":"На что всё время смотришь,","you can't change.":"того не изменить.",
 "Stop watching, sweetheart.":"Перестань смотреть, милая.","And start running.":"И беги.",
 "BOOKS":"КНИГИ","PHARMACY":"АПТЕКА","24/7":"24/7","FAST FREIGHT":"БЫСТРЫЙ ГРУЗ","HONK!":"БИП!","HOOONK!":"БИИИП!","SPLASH!":"ПЛЮХ!",
 "Capital of Australia?":"Столица Австралии?","MAPLE RIDGE HIGH":"ШКОЛА МЕЙПЛ РИДЖ","MOONBEAN CAFE":"КАФЕ «МУНБИН»","Moonbean":"Мунбин",
 "THAT MORNING":"В ТО УТРО","You can see 10 minutes ahead.":"Вы видите на 10 минут вперёд.","What do you change first?":"Что измените первым?",
 "ba-dum":"тук-тук","click... click...":"щёлк... щёлк...","voicemail":"автоответчик","Noah":"Ноа",
})
_tr0=tr
def tr(s):
    m=re.match(r"EMMA (\d+) : 0 NOAH$",s)
    if m: return f"ЭММА {m.group(1)} : 0 НОА"
    return _tr0(s)
def fmap(font,s):
    if any(ch in s for ch in "♪♡♥✈"): return font
    return FONTS.get(font,font)
_text=lib.text; _tw=lib.text_width
def text(ctx,s,x,y,size,color='#ffffff',font="Nunito ExtraLight",*a,**k):
    s=tr(s); return _text(ctx,s,x,y,size,color,fmap(font,s),*a,**k)
def text_width(ctx,s,size,font="Nunito ExtraLight",bold=True):
    s=tr(s); return _tw(ctx,s,size,fmap(font,s),bold)
lib.text=text; lib.text_width=text_width

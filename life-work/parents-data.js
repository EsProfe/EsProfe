/* EsProfe original scenario: parents and children. ES | RU | UK | EN | plain ES. */
(function(root){
  const words=raw=>raw.trim().split('\n').map(line=>line.split('|').map(s=>s.trim()));
  const lesson=(id,title,lexicon,dialogue,roles,homeworkAlternatives)=>({id,image:'life-work/assets/parents/'+id+'.webp',title:title.split('|'),words:words(lexicon),dialogue:words(dialogue),roles:roles.split('|'),homeworkAlternatives});
  const parents={
    id:'parents',image:'life-work/assets/parents/cover.webp',title:['Родители и дети','Батьки й діти','Parents and children','Familias y niños'],
    sources:['https://educagob.educacionfpydeportes.gob.es/ensenanzas/infantil.html','https://educagob.educacionfpydeportes.gob.es/ensenanzas/infantil/informacion-general/organizacion.html','https://www.san.gva.es/es/web/tarjeta-sanitaria/preguntas-frecuentes','https://medlineplus.gov/spanish/ency/article/003220.htm','https://temporalweb.asale.org/diccionario-estudiante/sarpullido'],
    lessons:[
lesson('baby','Малыш: быт и покупки|Малюк: побут і покупки|Baby care and shopping|El bebé: cuidados y compras',`
el recién nacido|новорождённый|новонароджений|newborn|bebé que acaba de nacer
el bebé|малыш|немовля|baby|niño de muy corta edad
el pañal|подгузник|підгузок|nappy / diaper|prenda absorbente para bebés
las toallitas húmedas|влажные салфетки|вологі серветки|wet wipes|pañuelos húmedos de un solo uso
el biberón|бутылочка для кормления|пляшечка для годування|feeding bottle|recipiente para dar leche al bebé
el chupete|соска-пустышка|пустушка|pacifier / dummy|objeto que el bebé puede chupar
la leche de fórmula|молочная смесь|молочна суміш|infant formula|preparado de leche para bebés
la lactancia materna|грудное вскармливание|грудне вигодовування|breastfeeding|alimentación con leche materna
el carrito de bebé|детская коляска|дитячий візочок|baby stroller|vehículo pequeño para pasear al bebé
la cuna|детская кроватка|дитяче ліжечко|cot / crib|cama pequeña para bebés
la trona|стульчик для кормления|стільчик для годування|high chair|silla alta para niños pequeños
el cambiador|пеленальный столик|пеленальний столик|changing table|superficie para cambiar pañales
la talla|размер одежды|розмір одягу|clothing size|medida de una prenda
el babero|слюнявчик|слинявчик|bib|prenda que protege la ropa al comer
el body|боди для малыша|боді для немовляти|baby bodysuit|prenda de una pieza para bebés
cambiar el pañal|сменить подгузник|змінити підгузок|change the nappy|poner un pañal limpio
dar el biberón|покормить из бутылочки|погодувати з пляшечки|bottle-feed|alimentar al bebé con biberón
echar la siesta|вздремнуть днём|подрімати вдень|take a nap|dormir un rato por la tarde
¿Tiene una talla más grande?|Есть размер побольше?|Є більший розмір?|Do you have a larger size?|¿Dispone de una talla superior?
¿Cuánto cuesta?|Сколько стоит?|Скільки коштує?|How much does it cost?|¿Qué precio tiene?
`,`
Buenos días. Busco pañales para mi bebé.|Доброе утро. Я ищу подгузники для малыша.|Доброго ранку. Я шукаю підгузки для малюка.|Good morning. I'm looking for nappies for my baby.|Buenos días. Necesito comprar pañales para mi bebé.
Claro. ¿Qué talla necesita?|Конечно. Какой размер вам нужен?|Звісно. Який розмір вам потрібен?|Of course. What size do you need?|¿De qué talla los quiere?
Necesito la talla tres. ¿Tiene también toallitas húmedas?|Мне нужен третий размер. У вас есть также влажные салфетки?|Мені потрібен третій розмір. У вас є також вологі серветки?|I need size three. Do you also have wet wipes?|Quiero la talla tres. ¿Dispone también de toallitas húmedas?
Sí, están al lado de los pañales.|Да, они рядом с подгузниками.|Так, вони поруч із підгузками.|Yes, they are next to the nappies.|Sí, las encontrará junto a los pañales.
Perfecto. ¿Cuánto cuesta este paquete?|Отлично. Сколько стоит эта упаковка?|Чудово. Скільки коштує ця упаковка?|Great. How much does this pack cost?|Muy bien. ¿Qué precio tiene este paquete?
Cuesta ocho euros. ¿Algo más?|Стоит восемь евро. Что-нибудь ещё?|Коштує вісім євро. Щось іще?|It costs eight euros. Anything else?|Son ocho euros. ¿Necesita algo más?
`,'Progenitor|Dependiente',[
['Buenos días. Necesito comprar pañales para mi bebé.','Buenos días. Estoy buscando pañales para mi bebé.'],
['Quiero la talla tres. ¿Dispone también de toallitas húmedas?','Necesito la talla tres. ¿Tiene toallitas húmedas también?'],
['Muy bien. ¿Qué precio tiene este paquete?','Estupendo. ¿Cuánto cuesta este paquete?']
]),
lesson('nursery','Ясли и детский сад|Ясла та дитячий садок|Nursery and childcare|La escuela infantil',`
la escuela infantil|детский сад / ясли (учреждение)|дитячий садок / ясла (заклад)|nursery school|centro educativo de la primera infancia
el primer ciclo|первый цикл дошкольного образования (до 3 лет)|перший цикл дошкільної освіти (до 3 років)|first cycle of early childhood education|etapa de educación infantil hasta los tres años
el segundo ciclo|второй цикл дошкольного образования (3–6 лет)|другий цикл дошкільної освіти (3–6 років)|second cycle of early childhood education|etapa de educación infantil de los tres a los seis años
la plaza|место в учреждении|місце в закладі|available place|puesto disponible para un niño
la lista de espera|лист ожидания|список очікування|waiting list|relación de personas que esperan una plaza
la jornada|продолжительность пребывания|тривалість перебування|length of the day|duración de la asistencia diaria
el horario|расписание|розклад|schedule|horas de entrada y salida
la cuota mensual|ежемесячная плата|щомісячна плата|monthly fee|cantidad que se paga cada mes
la adaptación|адаптация|адаптація|settling-in period|periodo para acostumbrarse al centro
la educadora infantil|воспитательница|вихователька|early years educator|profesional que atiende a los niños pequeños
el grupo|группа|група|group|conjunto de niños de una clase
la actividad|занятие|заняття|activity|tarea o juego organizado
la mochila|рюкзак|рюкзак|backpack|bolsa que se lleva a la espalda
la muda de ropa|сменный комплект одежды|змінний комплект одягу|change of clothes|ropa de recambio
el comedor|столовая|їдальня|dining hall|lugar donde se come en el centro
la siesta|дневной сон|денний сон|nap|descanso después de comer
la entrada|время или место входа|час або місце входу|entry|momento o lugar de entrada al centro
la salida|время или место выхода|час або місце виходу|exit|momento o lugar de salida del centro
dejar al niño|отвести и оставить ребёнка|відвести й залишити дитину|drop off the child|llevar al niño al centro y marcharse
recoger al niño|забрать ребёнка|забрати дитину|pick up the child|ir a buscar al niño al centro
`,`
Hola. ¿Hay plazas para niños de dos años?|Здравствуйте. Есть места для детей двух лет?|Вітаю. Є місця для дітей двох років?|Hello. Are there places for two-year-olds?|Hola. ¿Tienen plazas disponibles para niños de dos años?
Sí, todavía tenemos alguna plaza.|Да, у нас ещё есть несколько мест.|Так, у нас ще є кілька місць.|Yes, we still have a few places.|Sí, aún quedan algunas plazas.
¿Qué horario tiene la escuela infantil?|Какое расписание у детского сада?|Який розклад у дитячого садка?|What are the nursery's hours?|¿Cuál es el horario de la escuela infantil?
Puede consultar los horarios en recepción.|Вы можете уточнить расписание на стойке администрации.|Ви можете уточнити розклад у адміністрації.|You can check the hours at reception.|En recepción le informarán de los horarios.
¿Podemos visitar el centro antes de decidir?|Можем посетить учреждение, прежде чем решить?|Можемо відвідати заклад, перш ніж вирішити?|Can we visit the centre before deciding?|¿Es posible visitar el centro antes de tomar una decisión?
Por supuesto. Le doy una cita para el miércoles.|Конечно. Запишу вас на среду.|Звичайно. Запишу вас на середу.|Of course. I'll make an appointment for Wednesday.|Claro. Le reservo una cita el miércoles.
`,'Progenitor|Educadora',[
['Hola. ¿Tienen plazas disponibles para niños de dos años?','Hola. ¿Quedan plazas para niños de dos años?'],
['¿Cuál es el horario de la escuela infantil?','¿Qué horario tiene el centro infantil?'],
['¿Es posible visitar el centro antes de tomar una decisión?','¿Podemos visitar el centro antes de tomar una decisión?']
]),
lesson('school','Запись в школу и документы|Запис до школи й документи|School enrolment and documents|Admisión y matrícula escolar',`
el colegio|школа|школа|school|centro de educación escolar
el centro público|государственная школа|державна школа|state school|centro educativo de titularidad pública
el centro concertado|частная школа с государственным финансированием|приватна школа з державним фінансуванням|state-funded private school|centro privado sostenido con fondos públicos
el centro privado|частная школа|приватна школа|private school|centro educativo de titularidad privada
la educación primaria|начальное образование|початкова освіта|primary education|etapa escolar posterior a infantil
el curso escolar|учебный год|навчальний рік|school year|periodo anual de enseñanza
la admisión|приём в учебное заведение|прийом до навчального закладу|admission|proceso para solicitar una plaza escolar
la matrícula|зачисление (оформление)|зарахування (оформлення)|enrolment|formalización de la plaza escolar
matricular a mi hijo|зачислить моего сына|зарахувати мого сина|enrol my son|inscribir a mi hijo en un centro
la secretaría|канцелярия школы|канцелярія школи|school office|oficina administrativa del centro
la solicitud|заявление|заява|application|petición formal por escrito
el formulario|бланк / форма|бланк / форма|form|documento con campos para rellenar
el plazo|срок подачи|строк подання|deadline|periodo disponible para entregar algo
la documentación|комплект документов|комплект документів|paperwork|conjunto de documentos necesarios
el certificado de empadronamiento|справка о регистрации по месту жительства|довідка про реєстрацію місця проживання|municipal residence certificate|documento que acredita la inscripción en el padrón
el certificado de nacimiento|свидетельство о рождении|свідоцтво про народження|birth certificate|documento que acredita el nacimiento
el tutor legal|законный опекун|законний опікун|legal guardian|persona responsable legalmente del menor
la copia|копия|копія|copy|reproducción de un documento
rellenar el formulario|заполнить форму|заповнити форму|fill in the form|escribir los datos en el impreso
presentar la solicitud|подать заявление|подати заяву|submit the application|entregar la petición formal
`,`
Buenos días. Quisiera matricular a mi hijo en el colegio.|Доброе утро. Я хотел бы записать сына в школу.|Доброго ранку. Я хотів би записати сина до школи.|Good morning. I'd like to enrol my son at the school.|Buenos días. Me gustaría inscribir a mi hijo en el colegio.
Buenos días. Primero debe consultar el proceso de admisión.|Доброе утро. Сначала вам нужно ознакомиться с процедурой приёма.|Доброго ранку. Спочатку вам потрібно ознайомитися з процедурою прийому.|Good morning. First you should check the admissions procedure.|Antes de nada, debe informarse sobre la admisión.
¿Qué documentación tengo que presentar?|Какие документы мне нужно предоставить?|Які документи мені потрібно подати?|What paperwork do I need to submit?|¿Qué documentos debo entregar?
En secretaría le indicaremos qué documentos necesita.|В канцелярии мы скажем вам, какие документы нужны.|У канцелярії ми скажемо вам, які документи потрібні.|At the school office we'll tell you which documents you need.|Aquí le explicaremos la documentación necesaria.
¿Dónde puedo rellenar la solicitud?|Где я могу заполнить заявление?|Де я можу заповнити заяву?|Where can I fill in the application?|¿En qué lugar puedo cumplimentar la solicitud?
Le mostraré el formulario y el plazo correspondiente.|Я покажу вам бланк и соответствующий срок подачи.|Я покажу вам бланк і відповідний строк подання.|I'll show you the form and the relevant deadline.|Le enseñaré el impreso y el plazo de presentación.
`,'Progenitor|Secretaría',[
['Buenos días. Me gustaría inscribir a mi hijo en el colegio.','Buenos días. Quiero matricular a mi hijo en el colegio.'],
['¿Qué documentos debo entregar?','¿Qué documentos tengo que presentar?'],
['¿En qué lugar puedo cumplimentar la solicitud?','¿Dónde puedo completar la solicitud?']
]),
lesson('routine','Школьный день, питание и расписание|Шкільний день, харчування й розклад|School day, meals and routine|El día escolar y el comedor',`
el horario lectivo|расписание уроков|розклад уроків|class timetable|horas de clase
el recreo|перемена|перерва|break time|descanso entre clases
el aula|классная комната|класна кімната|classroom|espacio donde se imparten clases
el comedor escolar|школьная столовая|шкільна їдальня|school canteen|servicio de comidas del colegio
el menú escolar|школьное меню|шкільне меню|school menu|lista de platos del comedor
la merienda|полдник / перекус|полуденок / перекус|afternoon snack|comida ligera de la tarde
el desayuno|завтрак|сніданок|breakfast|primera comida del día
la alergia alimentaria|пищевая аллергия|харчова алергія|food allergy|reacción alérgica a un alimento
la intolerancia alimentaria|пищевая непереносимость|харчова непереносність|food intolerance|dificultad para tolerar un alimento
la autorización de recogida|разрешение забрать ребёнка|дозвіл забрати дитину|pickup authorization|permiso para que otra persona recoja al niño
la persona autorizada|уполномоченное лицо|уповноважена особа|authorized person|persona con permiso para recoger al menor
la falta de asistencia|пропуск занятий|пропуск занять|absence|día o momento en que no se asiste a clase
el justificante|подтверждающий документ|підтвердний документ|absence note / proof|documento que explica o acredita una ausencia
el retraso|опоздание|запізнення|lateness|llegada después de la hora prevista
el material escolar|школьные принадлежности|шкільне приладдя|school supplies|objetos necesarios para las clases
la agenda escolar|школьный дневник|шкільний щоденник|school planner|cuaderno de organización y comunicación escolar
el uniforme|школьная форма|шкільна форма|uniform|ropa propia del centro
avisar al colegio|предупредить школу|попередити школу|notify the school|informar al centro de algo
llegar tarde|опоздать|запізнитися|arrive late|llegar después de la hora fijada
recoger a mi hija|забрать мою дочь|забрати мою доньку|pick up my daughter|ir a buscar a mi hija
`,`
Buenos días. Hoy mi hija no va a asistir a clase.|Доброе утро. Сегодня моя дочь не будет на занятиях.|Доброго ранку. Сьогодні моя донька не буде на заняттях.|Good morning. My daughter won't attend class today.|Buenos días. Hoy mi hija no podrá ir a clase.
Gracias por avisar. ¿Es por algún motivo de salud?|Спасибо, что предупредили. Это по состоянию здоровья?|Дякую, що попередили. Це за станом здоров’я?|Thank you for letting us know. Is it for a health reason?|Gracias por informarnos. ¿Se debe a un problema de salud?
Sí. Mañana traeré el justificante.|Да. Завтра принесу подтверждающий документ.|Так. Завтра принесу підтвердний документ.|Yes. I'll bring the absence note tomorrow.|Sí. Mañana entregaré el justificante.
De acuerdo. Lo anotamos en su ficha.|Хорошо. Отметим это в её карточке.|Добре. Зазначимо це в її картці.|All right. We'll note it in her record.|Bien. Lo registraremos en la ficha.
¿A qué hora puedo recogerla mañana?|Во сколько я могу забрать её завтра?|О котрій годині я можу забрати її завтра?|What time can I pick her up tomorrow?|¿A qué hora puedo ir a buscarla mañana?
Le confirmo el horario de salida por mensaje.|Я подтвержу вам время выхода сообщением.|Я підтверджу вам час виходу повідомленням.|I'll confirm the pickup time by message.|Le enviaré un mensaje con la hora de salida.
`,'Progenitor|Secretaría',[
['Buenos días. Hoy mi hija no podrá ir a clase.','Buenos días. Hoy mi hija no irá a clase.'],
['Sí. Mañana entregaré el justificante.','Sí. Traeré el justificante mañana.'],
['¿A qué hora puedo ir a buscarla mañana?','¿A qué hora la puedo recoger mañana?']
]),
lesson('teacher','Разговор с учителем|Розмова з учителем|Meeting the teacher|Hablar con el profesorado',`
el tutor de clase|классный руководитель|класний керівник|class tutor|docente responsable de un grupo
la tutoría|индивидуальная встреча с учителем|індивідуальна зустріч з учителем|parent-teacher meeting|reunión entre familia y docente
el profesorado|преподавательский состав|педагогічний склад|teaching staff|conjunto de docentes del centro
el alumno|ученик|учень|pupil|persona que estudia en un centro
el compañero de clase|одноклассник|однокласник|classmate|alumno del mismo grupo
los deberes|домашнее задание|домашнє завдання|homework|tareas que se hacen en casa
la asignatura|учебный предмет|навчальний предмет|school subject|materia que se estudia
la evaluación|оценивание|оцінювання|assessment|valoración del aprendizaje
la nota|отметка|оцінка|grade|calificación de un trabajo o examen
el boletín de notas|табель успеваемости|табель успішності|report card|documento con las calificaciones
el rendimiento escolar|успеваемость|успішність|school performance|resultados académicos del alumno
la dificultad|трудность|труднощі|difficulty|obstáculo para aprender
el apoyo educativo|учебная поддержка|навчальна підтримка|educational support|ayuda para facilitar el aprendizaje
el refuerzo escolar|дополнительные занятия для закрепления|додаткові заняття для закріплення|academic reinforcement|actividades para consolidar lo aprendido
la convivencia|взаимоотношения в коллективе|взаємини в колективі|getting along at school|relación y respeto entre quienes comparten el centro
el comportamiento|поведение|поведінка|behaviour|forma de actuar
llevarse bien con|хорошо ладить с|добре ладнати з|get along with|tener una buena relación con
tener dificultades con|испытывать трудности с|мати труднощі з|struggle with|tener problemas al hacer algo
pedir una tutoría|запросить встречу с учителем|попросити зустріч з учителем|request a parent-teacher meeting|solicitar una reunión con el tutor
¿Cómo va mi hijo en clase?|Как мой сын справляется на уроках?|Як мій син справляється на уроках?|How is my son doing in class?|¿Qué tal le va a mi hijo en clase?
`,`
Buenas tardes. Quisiera saber cómo va mi hijo en clase.|Добрый день. Я хотел бы узнать, как мой сын справляется на уроках.|Добрий день. Я хотів би дізнатися, як мій син справляється на уроках.|Good afternoon. I'd like to know how my son is doing in class.|Buenas tardes. Me gustaría saber qué tal le va a mi hijo en clase.
Se está adaptando bien y participa en las actividades.|Он хорошо адаптируется и участвует в занятиях.|Він добре адаптується й бере участь у заняттях.|He is settling in well and participates in the activities.|Se acostumbra bien al grupo y participa.
¿Tiene dificultades con el español?|У него есть трудности с испанским?|У нього є труднощі з іспанською?|Does he struggle with Spanish?|¿Le cuesta el español?
A veces necesita ayuda para entender las instrucciones.|Иногда ему нужна помощь, чтобы понять инструкции.|Іноді йому потрібна допомога, щоб зрозуміти інструкції.|Sometimes he needs help understanding instructions.|En ocasiones necesita apoyo para comprender las indicaciones.
¿Qué podemos hacer en casa para ayudarle?|Что мы можем делать дома, чтобы помочь ему?|Що ми можемо робити вдома, щоб допомогти йому?|What can we do at home to help him?|¿Cómo podemos ayudarle desde casa?
Le propongo unas actividades de refuerzo y otra tutoría.|Предлагаю несколько дополнительных заданий и ещё одну встречу.|Пропоную кілька додаткових завдань і ще одну зустріч.|I suggest some reinforcement activities and another meeting.|Podemos preparar tareas de apoyo y reunirnos de nuevo.
`,'Progenitor|Docente',[
['Buenas tardes. Me gustaría saber qué tal le va a mi hijo en clase.','Buenas tardes. Quiero saber cómo va mi hijo en clase.'],
['¿Le cuesta el español?','¿Tiene problemas con el español?'],
['¿Cómo podemos ayudarle desde casa?','¿Qué podemos hacer para ayudarlo en casa?']
]),
lesson('pediatric','С ребёнком у педиатра|З дитиною в педіатра|At the paediatrician with your child|Con el niño en pediatría',`
el pediatra|педиатр|педіатр|paediatrician|médico de niños
la consulta pediátrica|приём у педиатра|прийом у педіатра|paediatric consultation|visita al médico infantil
la revisión infantil|плановый осмотр ребёнка|плановий огляд дитини|child check-up|control de salud de un niño
la tarjeta sanitaria del niño|медицинская карточка ребёнка|медична картка дитини|child's health card|documento sanitario del menor
el calendario de vacunación|календарь прививок|календар щеплень|vaccination schedule|programa de vacunas
la cartilla de vacunación|карточка прививок|картка щеплень|vaccination record|documento con las vacunas registradas
la vacuna|вакцина|вакцина|vaccine|preparado para generar protección inmunitaria
la talla del niño|рост ребёнка|зріст дитини|child's height|altura del niño
el peso del niño|вес ребёнка|вага дитини|child's weight|medida de cuánto pesa el niño
el crecimiento|рост и развитие|ріст і розвиток|growth|aumento de tamaño a lo largo del tiempo
el termómetro|термометр|термометр|thermometer|instrumento para medir la temperatura
la fiebre|повышенная температура|підвищена температура|fever|temperatura corporal elevada
la erupción cutánea|сыпь на коже|висип на шкірі|skin rash|alteración visible de la piel que puede producir granitos, manchas u otras lesiones
el dolor de oído|боль в ухе|біль у вусі|earache|molestia en el oído
el apetito|аппетит|апетит|appetite|ganas de comer
el sueño|сон|сон|sleep|reposo durante el cual se duerme
tener tos|кашлять / иметь кашель|кашляти / мати кашель|have a cough|toser
no tiene apetito|у него / неё нет аппетита|у нього / неї немає апетиту|he / she has no appetite|no tiene ganas de comer
pedir cita con el pediatra|записаться к педиатру|записатися до педіатра|book a paediatric appointment|solicitar una consulta con pediatría
¿Desde cuándo?|С каких пор?|З якого часу?|Since when?|¿A partir de qué momento?
el enrojecimiento de la piel|покраснение кожи|почервоніння шкіри|skin redness|cambio hacia un color rojo en una zona de la piel
las manchas rojas en la piel|красные пятна на коже|червоні плями на шкірі|red spots on the skin|zonas o puntos rojos diferenciados en la piel
`,`
Buenos días. Mi hijo tiene tos desde ayer y le ha salido un sarpullido.|Доброе утро. У моего сына кашель со вчерашнего дня, и у него появилась сыпь.|Доброго ранку. У мого сина кашель від учора, і в нього з’явився висип.|Good morning. My son has had a cough since yesterday and has developed a rash.|Buenos días. Mi hijo lleva tosiendo desde ayer y le ha aparecido una erupción en la piel.
Buenos días. ¿Ha tenido fiebre?|Доброе утро. У него была повышенная температура?|Доброго ранку. У нього була підвищена температура?|Good morning. Has he had a fever?|¿Ha tenido la temperatura alta?
No, pero no tiene mucho apetito.|Нет, но у него не очень хороший аппетит.|Ні, але в нього не дуже хороший апетит.|No, but he doesn't have much appetite.|No, aunque tiene pocas ganas de comer.
Entiendo. Voy a hacerle una exploración.|Понимаю. Сейчас я его осмотрю.|Розумію. Зараз я його огляну.|I understand. I'll examine him now.|Entendido. Voy a examinarlo.
¿Necesitamos pedir otra cita?|Нам нужно записаться ещё раз?|Нам потрібно записатися ще раз?|Do we need to book another appointment?|¿Tenemos que solicitar otra cita?
Le indicaré los siguientes pasos al terminar la consulta.|Я объясню вам следующие шаги в конце приёма.|Я поясню вам наступні кроки наприкінці прийому.|I'll explain the next steps at the end of the consultation.|Al acabar la visita le diré qué hacer a continuación.
`,'Progenitor|Pediatra',[
['Buenos días. Mi hijo lleva tosiendo desde ayer y le ha salido un sarpullido.','Buenos días. Mi hijo tiene tos desde ayer y le ha aparecido una erupción cutánea.'],
['No, aunque tiene pocas ganas de comer.','No, pero tiene poco apetito.'],
['¿Tenemos que solicitar otra cita?','¿Hace falta pedir otra cita?']
]),
lesson('activities','Досуг, спорт и общение с родителями|Дозвілля, спорт і спілкування з батьками|Activities, sports and other parents|Ocio, deporte y otras familias',`
el parque infantil|детская площадка|дитячий майданчик|playground|lugar con juegos para niños
el columpio|качели|гойдалка|swing|asiento que se balancea
el tobogán|горка|гірка|slide|rampa de juego por la que se desliza
la actividad extraescolar|внешкольное занятие|позашкільне заняття|extracurricular activity|actividad organizada fuera del horario lectivo
la escuela de música|музыкальная школа|музична школа|music school|centro para aprender música
la piscina municipal|муниципальный бассейн|муніципальний басейн|municipal swimming pool|piscina gestionada por el municipio
el entrenamiento|тренировка|тренування|training session|sesión de práctica deportiva
el monitor|инструктор кружка|інструктор гуртка|activity instructor|persona que dirige una actividad
el equipo|команда|команда|team|grupo que juega o trabaja conjuntamente
la inscripción|запись на занятие|запис на заняття|registration|acción de apuntarse a una actividad
la clase de prueba|пробное занятие|пробне заняття|trial class|sesión para probar una actividad
la cuota|плата за участие|плата за участь|participation fee|importe que se paga por una actividad
la autorización|разрешение|дозвіл|permission|consentimiento para realizar una actividad
la excursión|экскурсия|екскурсія|school trip|salida organizada a otro lugar
el cumpleaños|день рождения|день народження|birthday|aniversario del nacimiento
la invitación|приглашение|запрошення|invitation|mensaje para asistir a un evento
la asociación de familias|ассоциация родителей и семей|асоціація батьків і сімей|families association|organización de familias vinculadas al centro
apuntarse a una actividad|записаться на занятие|записатися на заняття|sign up for an activity|inscribirse en una actividad
hacer amigos|завести друзей|знайти друзів|make friends|establecer nuevas amistades
¿Podemos probar una clase?|Можно попробовать одно занятие?|Можна спробувати одне заняття?|Can we try a class?|¿Es posible asistir a una clase de prueba?
`,`
Buenas tardes. Mi hija quiere apuntarse a natación.|Добрый день. Моя дочь хочет записаться на плавание.|Добрий день. Моя донька хоче записатися на плавання.|Good afternoon. My daughter wants to sign up for swimming.|Buenas tardes. Mi hija quiere inscribirse en natación.
Muy bien. ¿Qué edad tiene?|Хорошо. Сколько ей лет?|Добре. Скільки їй років?|Very well. How old is she?|Estupendo. ¿Cuántos años tiene?
Tiene siete años. ¿Hay un grupo para principiantes?|Ей семь лет. Есть группа для начинающих?|Їй сім років. Є група для початківців?|She's seven. Is there a beginners' group?|Tiene siete años. ¿Tienen un grupo de nivel inicial?
Sí, tenemos un grupo que empieza este mes.|Да, у нас есть группа, которая начинает в этом месяце.|Так, у нас є група, яка починає цього місяця.|Yes, we have a group starting this month.|Sí, hay un grupo que comienza este mes.
¿Podemos probar una clase antes de inscribirnos?|Можем попробовать одно занятие перед записью?|Можемо спробувати одне заняття перед записом?|Can we try a class before registering?|¿Es posible hacer una clase de prueba antes de apuntarnos?
Claro. Le explico cómo reservar la clase de prueba.|Конечно. Я объясню, как записаться на пробное занятие.|Звичайно. Я поясню, як записатися на пробне заняття.|Of course. I'll explain how to book the trial class.|Por supuesto. Le explico el proceso de reserva.
`,'Progenitor|Monitor',[
['Buenas tardes. Mi hija quiere inscribirse en natación.','Buenas tardes. Mi hija quiere apuntarse a clases de natación.'],
['Tiene siete años. ¿Tienen un grupo de nivel inicial?','Tiene siete años. ¿Tienen un grupo para principiantes?'],
['¿Es posible hacer una clase de prueba antes de apuntarnos?','¿Podemos hacer una clase de prueba antes de inscribirnos?']
])
    ]
  };
  parents.lessons.find(l=>l.id==='nursery').variants={'la escuela infantil':[{es:'la guardería',register:{ru:'бытовой вариант, обычно для малышей',uk:'побутовий варіант, зазвичай для малюків',en:'everyday term, usually for toddlers',es:'uso cotidiano, normalmente para los más pequeños'}}]};
  parents.lessons.find(l=>l.id==='pediatric').variants={'la erupción cutánea':[{es:'el sarpullido',register:{ru:'часто в быту: сыпь с мелкими прыщиками или волдырями',uk:'часто у побуті: висип із дрібними прищиками або пухирями',en:'common everyday term for a rash of small bumps or welts',es:'uso cotidiano, especialmente con granitos o ronchas'}}]};
  root.EsProfeLifeWorkCatalog={...(root.EsProfeLifeWorkCatalog||{}),parents};
  if(typeof module!=='undefined')module.exports={parents};
})(typeof window==='undefined'?globalThis:window);

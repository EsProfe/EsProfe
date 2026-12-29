/* EsProfe — original Spanish for life and work curriculum. Translation order: ES | RU | UK | EN | plain ES. */
(function(root){
  const words = raw => raw.trim().split('\n').map(line=>line.split('|').map(s=>s.trim()));
  const lesson = (id,title,lexicon,dialogue,roles) => ({id,image:'life-work/assets/health/'+id+'.webp',title:title.split('|'),words:words(lexicon),dialogue:words(dialogue),roles:roles.split('|')});
  const health = {
    id:'health', image:'life-work/assets/health/appointment.webp', title:['Врач и аптека','Лікар і аптека','Doctor and pharmacy','Médico y farmacia'],
    sources:['https://cvc.cervantes.es/ENSENANZA/biblioteca_ele/plan_curricular/niveles/09_nociones_especificas_inventario_a1-a2.htm','https://www.san.gva.es/es/web/portal-del-paciente/ayuda-solicitud-de-cita-en-atencion-primaria','https://ses.san.gva.es/es/inici/-/asset_publisher/NcwDCJp2kACk/content/ictus-1','https://ses.san.gva.es/es/consejos/-/asset_publisher/adb40qhtj8ev/content/hemorragias','https://medlineplus.gov/spanish/ency/article/001927.htm','https://medlineplus.gov/spanish/ency/article/003117.htm','https://medlineplus.gov/spanish/abdominalpain.html','https://medlineplus.gov/spanish/ency/article/003220.htm','https://temporalweb.asale.org/diccionario-estudiante/sarpullido'],
    lessons:[
lesson('appointment','Запись на приём|Запис на прийом|Booking an appointment|Pedir cita',`
pedir cita|записаться на приём|записатися на прийом|book an appointment|solicitar una consulta
la cita previa|предварительная запись|попередній запис|advance appointment|reserva de una consulta
el centro de salud|центр первичной медпомощи|центр первинної медичної допомоги|health centre|centro de atención primaria
el médico de familia|семейный врач|сімейний лікар|family doctor|médico de atención primaria
la tarjeta sanitaria|медицинская карта (карточка)|медична картка|health card|tarjeta de acceso sanitario
el número SIP|номер SIP|номер SIP|SIP identification number|identificador sanitario valenciano
la recepción|регистратура|реєстратура|reception desk|mostrador de atención
el horario|график работы|графік роботи|opening hours|horas de atención
la fecha de nacimiento|дата рождения|дата народження|date of birth|día, mes y año de nacimiento
la consulta|приём врача|прийом лікаря|medical consultation|visita al médico
la sala de espera|зал ожидания|зала очікування|waiting room|lugar para esperar
la hora disponible|свободное время для записи|вільний час для запису|available time slot|hora libre para una cita
confirmar la cita|подтвердить запись|підтвердити запис|confirm the appointment|decir que se mantiene la cita
cambiar la cita|перенести запись|перенести запис|reschedule the appointment|poner la cita en otra fecha
cancelar la cita|отменить запись|скасувати запис|cancel the appointment|anular la cita
por la mañana|утром|вранці|in the morning|durante las primeras horas del día
por la tarde|во второй половине дня|у другій половині дня|in the afternoon|después del mediodía
el turno|очередь / номер очереди|черга / номер черги|turn in a queue|orden de atención
la especialidad|врачебная специальность|лікарська спеціальність|medical specialty|rama de la medicina
¿Tiene cita?|Вы записаны?|Ви записані?|Do you have an appointment?|¿Tiene una consulta reservada?
`,`
Buenos días. Quisiera pedir cita con el médico de cabecera.|Доброе утро. Я хотел бы записаться к семейному врачу.|Доброго ранку. Я хотів би записатися до сімейного лікаря.|Good morning. I'd like to book an appointment with my family doctor.|Quiero reservar una consulta con mi médico.
Claro. ¿Tiene la tarjeta sanitaria a mano?|Конечно. У вас под рукой медицинская карточка?|Звісно. У вас під рукою медична картка?|Of course. Do you have your health card handy?|¿Tiene su tarjeta cerca?
Sí. ¿Hay alguna hora disponible mañana?|Да. Есть свободное время на завтра?|Так. Є вільний час на завтра?|Yes. Is there a slot available tomorrow?|¿Puedo ir mañana?
Hay una cita a las diez y media. ¿Le viene bien?|Есть запись на половину одиннадцатого. Вам удобно?|Є запис на пів на одинадцяту. Вам зручно?|There is a slot at half past ten. Does that suit you?|Puede venir a las 10:30. ¿Puede a esa hora?
Sí, perfecto. Muchas gracias.|Да, отлично. Большое спасибо.|Так, чудово. Дуже дякую.|Yes, perfect. Thank you very much.|Sí, esa hora me va bien.
De acuerdo. Hasta mañana.|Хорошо. До завтра.|Добре. До завтра.|All right. See you tomorrow.|Bien. Nos vemos mañana.
`,'Paciente|Recepción'),
lesson('symptoms','Симптомы и части тела|Симптоми й частини тіла|Symptoms and body parts|Síntomas y partes del cuerpo',`
la cabeza|голова|голова|head|parte superior del cuerpo
la garganta|горло|горло|throat|parte interior del cuello
el pecho|грудь|груди|chest|parte delantera del tórax
la espalda|спина|спина|back|parte posterior del tronco
el estómago|желудок|шлунок|stomach|órgano de la digestión
el oído|ухо (орган слуха)|вухо (орган слуху)|ear (hearing organ)|órgano de la audición
la rodilla|колено|коліно|knee|articulación de la pierna
el tobillo|лодыжка|щиколотка|ankle|articulación del pie
la muñeca|запястье|зап'ясток|wrist|articulación de la mano
el dolor|боль|біль|pain|sensación que duele
la fiebre|повышенная температура|підвищена температура|fever|temperatura corporal elevada
la tos|кашель|кашель|cough|acción de toser
el mareo|головокружение|запаморочення|dizziness|sensación de inestabilidad
las náuseas|тошнота|нудота|nausea|ganas de vomitar
el vómito|рвота|блювання|vomiting|expulsión del contenido del estómago
la diarrea|диарея|діарея|diarrhoea|deposiciones muy líquidas
el estreñimiento|запор|закреп|constipation|dificultad para evacuar
el picor|зуд|свербіж|itching|sensación que invita a rascarse
la hinchazón|отёк|набряк|swelling|aumento de volumen de una zona
el cansancio|усталость|втома|tiredness|falta de energía
el resfriado|простуда|застуда|cold|catarro
la congestión nasal|заложенность носа|закладеність носа|nasal congestion|nariz tapada
la dificultad para respirar|затруднённое дыхание|утруднене дихання|difficulty breathing|problema para tomar aire
me duele|у меня болит (единственное число)|у мене болить (однина)|it hurts (singular)|siento dolor en una parte
me duelen|у меня болят (множественное число)|у мене болять (множина)|they hurt (plural)|siento dolor en varias partes
desde ayer|со вчерашнего дня|з учора|since yesterday|a partir del día anterior
tengo náuseas|меня тошнит|мене нудить|I feel nauseous|tengo ganas de vomitar
he vomitado|у меня была рвота|у мене було блювання|I have vomited|he expulsado el contenido del estómago
tengo escalofríos|у меня озноб|мене морозить|I have chills|siento frío y tiemblo
tengo diarrea|у меня диарея|у мене діарея|I have diarrhoea|hago deposiciones muy líquidas
me duele la cabeza|у меня болит голова|у мене болить голова|I have a headache|siento dolor en la cabeza
tengo fiebre|у меня повышенная температура|у мене підвищена температура|I have a fever|tengo la temperatura corporal elevada
me siento débil|я чувствую слабость|я відчуваю слабкість|I feel weak|me faltan las fuerzas
la erupción cutánea|сыпь на коже|висип на шкірі|skin rash|alteración visible de la piel que puede producir granitos, manchas u otras lesiones
el enrojecimiento de la piel|покраснение кожи|почервоніння шкіри|skin redness|cambio hacia un color rojo en una zona de la piel
las manchas rojas en la piel|красные пятна на коже|червоні плями на шкірі|red spots on the skin|zonas o puntos rojos diferenciados en la piel
`,`
Buenos días. ¿Qué le pasa?|Доброе утро. Что вас беспокоит?|Доброго ранку. Що вас турбує?|Good morning. What's the matter?|¿Qué problema tiene?
Tengo náuseas y he vomitado esta mañana.|Меня тошнит, и сегодня утром у меня была рвота.|Мене нудить, і сьогодні вранці в мене було блювання.|I feel nauseous and I vomited this morning.|Tengo ganas de vomitar y ya he vomitado hoy por la mañana.
¿Desde cuándo tiene estos síntomas?|Как давно у вас эти симптомы?|Як давно у вас ці симптоми?|How long have you had these symptoms?|¿Cuándo empezaron?
Desde ayer por la tarde.|Со вчерашнего дня, после обеда.|З учорашнього дня, після обіду.|Since yesterday afternoon.|Empezaron ayer por la tarde.
¿Tiene algún otro síntoma?|Есть ли ещё симптомы?|Чи є ще симптоми?|Do you have any other symptoms?|¿Nota algo más?
No, de momento no.|Нет, пока нет.|Ні, поки що ні.|No, not at the moment.|Por ahora, nada más.
`,'Médico|Paciente'),
lesson('consultation','На приёме у врача|На прийомі в лікаря|At the doctor’s|En la consulta',`
el síntoma|симптом|симптом|symptom|señal que nota el paciente
el diagnóstico|диагноз|діагноз|diagnosis|identificación de un problema de salud
la enfermedad|заболевание|захворювання|illness|alteración de la salud
la alergia|аллергия|алергія|allergy|reacción alérgica
los antecedentes médicos|медицинский анамнез|медичний анамнез|medical history|historial de salud previo
la operación|операция|операція|surgery|intervención quirúrgica
el embarazo|беременность|вагітність|pregnancy|periodo de gestación
el peso|вес|вага|weight|medida de la masa corporal
la altura|рост|зріст|height|estatura
la tensión arterial|артериальное давление|артеріальний тиск|blood pressure|presión de la sangre
la temperatura|температура|температура|temperature|grado de calor corporal
respirar hondo|глубоко дышать|глибоко дихати|breathe deeply|tomar aire profundamente
abrir la boca|открыть рот|відкрити рот|open your mouth|separar los labios
toser|кашлять|кашляти|cough|expulsar aire con tos
tumbarse|лечь|лягти|lie down|ponerse en posición horizontal
la camilla|кушетка|кушетка|examination couch|cama de exploración
el tratamiento|лечение|лікування|treatment|atención terapéutica
el gotero|капельница (внутривенная)|крапельниця (внутрішньовенна)|intravenous drip|dispositivo para administrar líquido por vía intravenosa
la perfusión intravenosa|внутривенная инфузия|внутрішньовенна інфузія|intravenous infusion|administración de líquido o medicamento por una vena
poner un gotero|поставить капельницу|поставити крапельницю|put someone on an IV drip|conectar un gotero venoso a un paciente
el medicamento|лекарство|ліки|medicine|producto medicinal
ser alérgico a|иметь аллергию на|мати алергію на|be allergic to|tener alergia a
¿Me lo puede repetir?|Можете повторить?|Можете повторити?|Could you repeat that?|¿Puede decirlo otra vez?
`,`
¿Toma algún medicamento habitualmente?|Вы регулярно принимаете какие-либо лекарства?|Ви регулярно приймаєте якісь ліки?|Do you take any medicine regularly?|¿Usa alguna medicina de forma habitual?
Sí, aquí tengo la lista.|Да, вот у меня список.|Так, ось у мене список.|Yes, I have the list here.|Sí, tengo los nombres aquí.
¿Tiene alguna alergia conocida?|У вас есть известная аллергия?|У вас є відома алергія?|Do you have any known allergies?|¿Sabe si tiene alguna alergia?
Sí. Está indicada en mi informe.|Да. Она указана в моей медицинской выписке.|Так. Вона зазначена в моєму медичному висновку.|Yes. It's noted in my medical report.|Sí, aparece en el documento médico.
Túmbese en la camilla, por favor.|Лягте на кушетку, пожалуйста.|Ляжте на кушетку, будь ласка.|Please lie down on the examination couch.|Póngase sobre la camilla.
De acuerdo. ¿Me puede explicar qué va a hacer?|Хорошо. Можете объяснить, что будете делать?|Добре. Можете пояснити, що робитимете?|All right. Can you explain what you're going to do?|Bien. ¿Puede explicarme la exploración?
`,'Médico|Paciente'),
lesson('tests','Анализы и обследования|Аналізи й обстеження|Tests and examinations|Pruebas y exploraciones',`
el análisis de sangre|анализ крови|аналіз крові|blood test|prueba de una muestra de sangre
el análisis de orina|анализ мочи|аналіз сечі|urine test|prueba de una muestra de orina
la muestra|образец для анализа|зразок для аналізу|sample|pequeña cantidad para analizar
la extracción de sangre|забор крови|забір крові|blood draw|obtención de una muestra de sangre
el laboratorio|лаборатория|лабораторія|laboratory|lugar donde se analizan muestras
la radiografía|рентгеновский снимок|рентгенівський знімок|X-ray image|imagen obtenida con rayos X
la ecografía|УЗИ|УЗД|ultrasound scan|imagen mediante ultrasonidos
la resonancia magnética|МРТ|МРТ|MRI scan|prueba de imagen por resonancia
el TAC|компьютерная томография (КТ)|комп’ютерна томографія (КТ)|CT scan (computed tomography)|prueba de imagen que obtiene cortes del cuerpo mediante rayos X
el electrocardiograma|электрокардиограмма|електрокардіограма|electrocardiogram|registro de actividad eléctrica cardíaca
la prueba|обследование / тест|обстеження / тест|medical test|examen médico
el resultado|результат|результат|result|dato obtenido de una prueba
el informe médico|медицинское заключение|медичний висновок|medical report|documento sobre la atención recibida
en ayunas|натощак|натщесерце|fasting|sin haber comido
la derivación|направление к специалисту (процесс)|направлення до спеціаліста (процес)|referral (process)|envío de un paciente a otro profesional sanitario
el volante de derivación|направление к специалисту (документ)|направлення до спеціаліста (документ)|referral form|documento que solicita la atención de otro profesional sanitario
la interconsulta|консультация другого специалиста по запросу врача|консультація іншого спеціаліста за запитом лікаря|consultation requested by another clinician|consulta con otro profesional sanitario solicitada por el médico
derivar a un especialista|направить к специалисту|направити до спеціаліста|refer to a specialist|remitir a un paciente a un médico especialista
el especialista|врач-специалист|лікар-спеціаліст|medical specialist|médico de una rama concreta
la revisión|контрольный осмотр|контрольний огляд|follow-up check|consulta de seguimiento
recoger los resultados|получить результаты|отримати результати|collect the results|obtener los datos de las pruebas
¿Dónde me hago la prueba?|Где мне пройти обследование?|Де мені пройти обстеження?|Where do I have the test?|¿En qué lugar se realiza?
`,`
Tengo una cita para un análisis de sangre.|У меня запись на анализ крови.|У мене запис на аналіз крові.|I have an appointment for a blood test.|Tengo reservada una extracción de sangre.
¿Tiene el volante de la prueba?|У вас есть направление на анализ?|У вас є направлення на аналіз?|Do you have the test request form?|¿Trae la solicitud de la prueba?
Sí, aquí está. ¿Tengo que venir en ayunas?|Да, вот оно. Нужно приходить натощак?|Так, ось воно. Потрібно приходити натщесерце?|Yes, here it is. Do I need to fast?|¿Debo venir sin haber comido?
Consulte las instrucciones específicas de su análisis.|Уточните инструкции именно для вашего анализа.|Уточніть інструкції саме для вашого аналізу.|Check the specific instructions for your test.|Revise las indicaciones de esa prueba.
¿Dónde puedo consultar los resultados?|Где я могу посмотреть результаты?|Де я можу переглянути результати?|Where can I check the results?|¿Dónde puedo ver el informe?
Pregunte en recepción, por favor.|Уточните в регистратуре, пожалуйста.|Уточніть у реєстратурі, будь ласка.|Please ask at reception.|Consulte en el mostrador de atención.
`,'Paciente|Personal sanitario'),
lesson('pharmacy','В аптеке|В аптеці|At the pharmacy|En la farmacia',`
la farmacia|аптека|аптека|pharmacy|establecimiento de medicamentos
el farmacéutico|фармацевт|фармацевт|pharmacist|profesional de farmacia
la receta médica|врачебный рецепт|лікарський рецепт|prescription|orden médica de medicación
la receta electrónica|электронный рецепт|електронний рецепт|electronic prescription|receta en formato digital
el prospecto|листок-вкладыш|листок-вкладиш|patient information leaflet|hoja informativa del medicamento
la caja|упаковка|упаковка|box|envase exterior
el comprimido|таблетка|таблетка|tablet|medicamento sólido prensado
la cápsula|капсула|капсула|capsule|medicamento con cubierta
el jarabe|сироп|сироп|syrup|medicamento líquido
las gotas|капли|краплі|drops|líquido administrado gota a gota
el colirio|глазные капли|очні краплі|eye drops|preparado líquido para aplicar en los ojos
el cuentagotas|пипетка для закапывания|піпетка для закапування|dropper|instrumento para administrar líquido gota a gota
la pipeta|пипетка для дозирования жидкости|піпетка для дозування рідини|pipette|instrumento para medir o transferir pequeñas cantidades de líquido
la pomada|мазь|мазь|ointment|preparado semisólido para aplicar
la crema|крем|крем|cream|preparado de textura cremosa
el espray|спрей|спрей|spray|producto que se pulveriza
la tirita|лейкопластырь|лейкопластир|adhesive bandage|apósito adhesivo
el termómetro|термометр|термометр|thermometer|instrumento para medir temperatura
la dosis|доза|доза|dose|cantidad indicada de un medicamento
el principio activo|действующее вещество|діюча речовина|active ingredient|sustancia activa del medicamento
el medicamento genérico|лекарство-генерик|генеричний препарат|generic medicine|medicamento genérico autorizado
el efecto secundario|побочный эффект|побічний ефект|side effect|efecto no deseado
la fecha de caducidad|срок годности (дата)|термін придатності (дата)|expiry date|fecha límite de uso
sin receta|без рецепта|без рецепта|without a prescription|sin orden médica
con receta|по рецепту|за рецептом|on prescription|con orden médica
¿Lo tiene disponible?|Есть в наличии?|Є в наявності?|Do you have it in stock?|¿Está disponible ahora?
`,`
Buenas tardes. Vengo a recoger un medicamento de mi receta.|Добрый день. Я пришёл забрать лекарство по рецепту.|Добрий день. Я прийшов забрати ліки за рецептом.|Good afternoon. I've come to collect a prescribed medicine.|Quiero recoger un medicamento recetado.
Claro. ¿Puede enseñarme la receta?|Конечно. Можете показать рецепт?|Звісно. Можете показати рецепт?|Of course. Can you show me the prescription?|¿Me muestra la receta?
Aquí la tiene. ¿Lo tiene disponible?|Вот она. Он есть в наличии?|Ось вона. Він є в наявності?|Here it is. Do you have it in stock?|Aquí está. ¿Tiene el medicamento?
Voy a comprobarlo.|Сейчас проверю.|Зараз перевірю.|I'll check.|Voy a ver si está disponible.
¿Me puede explicar las indicaciones del prospecto?|Можете объяснить инструкции во вкладыше?|Можете пояснити інструкції у вкладиші?|Could you explain the leaflet instructions?|¿Puede aclararme la información del prospecto?
Sí, revisemos las indicaciones juntos.|Да, давайте вместе посмотрим инструкции.|Так, перегляньмо інструкції разом.|Yes, let's review the instructions together.|Vamos a leer las indicaciones.
`,'Cliente|Farmacéutico'),
lesson('followup','Рекомендации и повторный приём|Рекомендації та повторний прийом|Instructions and follow-up|Indicaciones y seguimiento',`
la indicación médica|указание врача|вказівка лікаря|medical instruction|instrucción del profesional sanitario
la pauta|схема приёма / лечения|схема прийому / лікування|treatment schedule|plan de administración de un medicamento
la duración|продолжительность|тривалість|duration|tiempo que dura algo
la recuperación|выздоровление|одужання|recovery|proceso de recuperar la salud
la mejoría|улучшение|покращення|improvement|evolución favorable
el empeoramiento|ухудшение|погіршення|worsening|evolución desfavorable
la baja médica|больничный|лікарняний|medical sick leave|situación de incapacidad temporal
el justificante|справка-подтверждение|довідка-підтвердження|proof of attendance|documento que acredita una asistencia
la próxima cita|следующий приём|наступний прийом|next appointment|siguiente consulta reservada
hacer un seguimiento|отслеживать состояние|спостерігати за станом|monitor progress|observar la evolución
seguir las indicaciones|следовать указаниям|дотримуватися вказівок|follow the instructions|cumplir las instrucciones
encontrarse mejor|чувствовать себя лучше|почуватися краще|feel better|notar una mejoría
encontrarse peor|чувствовать себя хуже|почуватися гірше|feel worse|notar un empeoramiento
el informe de alta|выписка при завершении лечения|виписка після завершення лікування|discharge report|documento de finalización de la asistencia
¿Hasta cuándo?|До какого времени / дня?|До якого часу / дня?|Until when?|¿Hasta qué momento?
¿Con qué frecuencia?|Как часто?|Як часто?|How often?|¿Cada cuánto tiempo?
¿Me lo puede escribir?|Можете записать это?|Можете записати це?|Could you write it down?|¿Puede anotarlo?
¿Tengo que volver?|Мне нужно прийти снова?|Мені потрібно прийти знову?|Do I need to come back?|¿Necesito otra consulta?
`,`
¿Se encuentra mejor desde la última consulta?|После прошлого приёма вы чувствуете себя лучше?|Після минулого прийому ви почуваєтеся краще?|Have you been feeling better since the last appointment?|¿Ha mejorado desde la última visita?
Sí, pero todavía tengo algunas molestias.|Да, но у меня ещё есть некоторые неприятные ощущения.|Так, але в мене ще є деякі неприємні відчуття.|Yes, but I still have some discomfort.|Sí, aunque aún noto molestias.
Vamos a revisar su evolución.|Давайте посмотрим, как изменилось ваше состояние.|Перевірмо, як змінився ваш стан.|Let's review your progress.|Vamos a comprobar cómo está.
¿Tengo que volver para otra revisión?|Мне нужно прийти на ещё один осмотр?|Мені потрібно прийти на ще один огляд?|Do I need to come back for another check-up?|¿Necesito una nueva visita?
Le indicaré la fecha al terminar la consulta.|Я сообщу вам дату в конце приёма.|Я повідомлю вам дату наприкінці прийому.|I'll tell you the date at the end of the consultation.|Le diré el día cuando terminemos.
Gracias. ¿Me lo puede escribir?|Спасибо. Можете записать это?|Дякую. Можете записати це?|Thanks. Could you write it down?|Gracias. ¿Puede anotarlo?
`,'Médico|Paciente'),
lesson('urgent','Срочное обращение за помощью|Термінове звернення по допомогу|Asking for urgent help|Pedir ayuda urgente',`
las urgencias|отделение неотложной помощи|відділення невідкладної допомоги|emergency department|servicio de atención urgente
la emergencia|чрезвычайная ситуация|надзвичайна ситуація|emergency|situación de peligro que requiere respuesta inmediata
la ambulancia|скорая помощь (машина)|швидка допомога (машина)|ambulance|vehículo de asistencia sanitaria
el hospital|больница|лікарня|hospital|centro de asistencia hospitalaria
el accidente|несчастный случай|нещасний випадок|accident|suceso involuntario que causa daño
la caída|падение|падіння|fall|acción de caer
la herida|рана|рана|wound|lesión abierta de la piel
la quemadura|ожог|опік|burn|lesión producida por calor u otros agentes
el sangrado|кровотечение|кровотеча|bleeding|salida de sangre
la fractura|перелом|перелом|fracture|rotura de un hueso
el desmayo|обморок|непритомність|fainting|pérdida temporal del conocimiento
la dirección|адрес|адреса|address|datos del lugar donde está alguien
la ubicación|местоположение|місцеперебування|location|lugar en que se encuentra alguien
necesito ayuda|мне нужна помощь|мені потрібна допомога|I need help|me hace falta asistencia
no puedo respirar bien|мне трудно дышать|мені важко дихати|I can't breathe properly|tengo dificultad para respirar
se ha caído|он / она упал(а)|він / вона впав (впала)|he / she has fallen|ha sufrido una caída
está consciente|он / она в сознании|він / вона при свідомості|he / she is conscious|no ha perdido el conocimiento
no responde|он / она не реагирует|він / вона не реагує|he / she isn't responding|no reacciona al hablarle
necesito una ambulancia|мне нужна скорая помощь|мені потрібна швидка допомога|I need an ambulance|necesito que venga una ambulancia
le cuesta mucho respirar|ему / ей очень трудно дышать|йому / їй дуже важко дихати|he / she is struggling to breathe|tiene mucha dificultad para respirar
no respira con normalidad|он / она дышит ненормально|він / вона дихає ненормально|he / she is not breathing normally|su respiración no es normal
no respira|он / она не дышит|він / вона не дихає|he / she is not breathing|no toma ni expulsa aire
le duele mucho el pecho|у него / неё сильная боль в груди|у нього / неї сильно болить у грудях|he / she has severe chest pain|siente un dolor intenso en el pecho
tiene náuseas y un dolor fuerte en el pecho|его / её тошнит и сильно болит в груди|його / її нудить і сильно болить у грудях|he / she feels nauseous and has severe chest pain|tiene ganas de vomitar y le duele mucho el pecho
está vomitando sangre|у него / неё рвота с кровью|у нього / неї блювання з кров’ю|he / she is vomiting blood|hay sangre en lo que vomita
ha perdido el conocimiento|он / она потерял(а) сознание|він / вона знепритомнів (знепритомніла)|he / she has lost consciousness|ha dejado de estar consciente
tiene convulsiones|у него / неё судороги|у нього / неї судоми|he / she is having convulsions|tiene sacudidas involuntarias del cuerpo
sangra mucho|у него / неё сильное кровотечение|у нього / неї сильна кровотеча|he / she is bleeding heavily|está perdiendo mucha sangre
de repente no puede hablar|он / она внезапно не может говорить|він / вона раптом не може говорити|he / she has suddenly become unable to speak|ha perdido de forma repentina la capacidad de hablar
no puede mover un lado del cuerpo|он / она не может двигать одной стороной тела|він / вона не може рухати однією половиною тіла|he / she cannot move one side of the body|no puede mover la mitad derecha o izquierda del cuerpo
le ha empezado de golpe un dolor de cabeza muy fuerte|у него / неё внезапно началась сильная головная боль|у нього / неї раптово почався сильний головний біль|he / she has developed a sudden severe headache|ha comenzado de repente a dolerle muchísimo la cabeza
tiene un dolor abdominal intenso y repentino|у него / неё внезапная сильная боль в животе|у нього / неї раптовий сильний біль у животі|he / she has sudden severe abdominal pain|le ha empezado de repente un dolor muy fuerte en el abdomen
tiene los labios hinchados y le cuesta respirar|у него / неё опухли губы и трудно дышать|у нього / неї набрякли губи й важко дихати|his / her lips are swollen and he / she is struggling to breathe|se le han hinchado los labios y tiene dificultad para respirar
ha empeorado de repente|его / её состояние внезапно ухудшилось|його / її стан раптово погіршився|his / her condition has suddenly worsened|se encuentra mucho peor de forma repentina
`,`
Emergencias 112. ¿Qué ha ocurrido?|Служба 112. Что случилось?|Служба 112. Що сталося?|Emergency services, 112. What has happened?|Servicio de emergencias. ¿Qué ha pasado?
Mi padre se ha caído y no responde.|Мой отец упал и не реагирует.|Мій батько впав і не реагує.|My father has fallen and is not responding.|Mi padre ha sufrido una caída y no reacciona.
¿Me puede indicar la dirección exacta?|Можете назвать точный адрес?|Можете назвати точну адресу?|Can you give me the exact address?|¿En qué calle y número se encuentra?
Estamos en la calle Mayor, número diez.|Мы на улице Майор, дом десять.|Ми на вулиці Майор, будинок десять.|We are at number ten, Calle Mayor.|Nos encontramos en el número diez de la calle Mayor.
¿Respira con normalidad?|Он дышит нормально?|Він дихає нормально?|Is he breathing normally?|¿Su respiración es normal?
Sí, respira con normalidad, pero sigue sin responder.|Да, он дышит нормально, но по-прежнему не реагирует.|Так, він дихає нормально, але досі не реагує.|Yes, he is breathing normally, but he is still unresponsive.|Sí, respira bien, pero aún no reacciona.
`,'Operador|Persona que llama')
    ]
  };
  health.lessons[0].variants={'el médico de familia':[{es:'el médico de cabecera',register:{ru:'разговорный вариант',uk:'розмовний варіант',en:'everyday usage',es:'uso cotidiano'}}]};
  health.lessons.find(l=>l.id==='symptoms').variants={'la erupción cutánea':[{es:'el sarpullido',register:{ru:'часто в быту: сыпь с мелкими прыщиками или волдырями',uk:'часто у побуті: висип із дрібними прищиками або пухирями',en:'common everyday term for a rash of small bumps or welts',es:'uso cotidiano, especialmente con granitos o ronchas'}}]};
  health.lessons.find(l=>l.id==='tests').variants={
    'el TAC':[
      {es:'la TC',register:{ru:'другое сокращение: tomografía computarizada',uk:'інше скорочення: tomografía computarizada',en:'alternative abbreviation: tomografía computarizada',es:'otra sigla: tomografía computarizada'}},
      {es:'la tomografía axial computarizada',register:{ru:'полная форма TAC',uk:'повна форма TAC',en:'full form of TAC',es:'forma desarrollada de TAC'}}
    ]
  };
  // Pastilla is an everyday, broader name; comprimido is the precise pharmaceutical form.
  health.lessons.find(l=>l.id==='pharmacy').variants={
    'el comprimido':[{es:'la pastilla',register:{ru:'в повседневной речи; мн. las pastillas',uk:'у повсякденному мовленні; мн. las pastillas',en:'everyday usage; plural las pastillas',es:'uso cotidiano; plural las pastillas'}}]
  };
  // Complete, equivalent translations for the three written dialogue prompts.
  const homeworkAlternatives={
    appointment:[
      ['Buenos días. Me gustaría pedir cita con el médico de familia.','Buenos días. Quisiera pedir cita con el médico de familia.','Buenos días. Quiero pedir cita con mi médico de cabecera.','Buenos días. Quisiera pedir una cita con el médico de cabecera.','Buenos días. Quisiera pedir una cita con el médico de familia.'],
      ['Sí. ¿Hay algún hueco libre para mañana?','Sí. ¿Hay alguna cita disponible mañana?','Sí. ¿Tiene alguna hora libre para mañana?'],
      ['Sí, estupendo. Muchas gracias.','Sí, muy bien. Muchas gracias.','Sí, genial. Muchas gracias.']
    ],
    symptoms:[
      ['Buenos días. ¿Qué le ocurre?','Buenos días. ¿Qué le sucede?','Buenos días. ¿Qué le preocupa?'],
      ['¿Cuánto tiempo lleva con estos síntomas?','¿Desde cuándo presenta estos síntomas?'],
      ['¿Tiene algún síntoma más?','¿Tiene otros síntomas?']
    ],
    consultation:[
      ['¿Toma algún medicamento con regularidad?','¿Toma usted algún medicamento habitualmente?','¿Toma algún medicamento regularmente?'],
      ['¿Tiene alguna alergia de la que tenga constancia?','¿Tiene usted alguna alergia conocida?'],
      ['Por favor, túmbese en la camilla.','Acuéstese en la camilla, por favor.']
    ],
    tests:[
      ['Tengo cita para un análisis de sangre.','Tengo una cita para hacerme un análisis de sangre.'],
      ['Sí, aquí lo tiene. ¿Debo venir en ayunas?','Sí, aquí está. ¿Es necesario venir en ayunas?'],
      ['¿Dónde puedo ver los resultados?','¿Dónde puedo comprobar los resultados?']
    ],
    pharmacy:[
      ['Buenas tardes. He venido a recoger un medicamento de mi receta.','Buenas tardes. Vengo a buscar un medicamento que me han recetado.'],
      ['Aquí tiene la receta. ¿Tiene el medicamento disponible?','Aquí la tiene. ¿Lo tiene en existencias?'],
      ['¿Puede explicarme las indicaciones del prospecto?','¿Me podría explicar las instrucciones del prospecto?']
    ],
    followup:[
      ['¿Está mejor desde la última consulta?','¿Se siente mejor desde la última consulta?'],
      ['Vamos a comprobar su evolución.','Vamos a ver cómo ha evolucionado.'],
      ['Al terminar la consulta le indicaré la fecha.','Le diré la fecha cuando termine la consulta.']
    ],
    urgent:[
      ['Emergencias 112. ¿Qué ha pasado?','Emergencias 112. ¿Qué le ha ocurrido?'],
      ['¿Puede indicarme la dirección exacta?','¿Me puede dar la dirección exacta?','¿Puede decirme la dirección exacta?'],
      ['¿Respira normalmente?','¿Está respirando con normalidad?','¿Está respirando normalmente?']
    ]
  };
  for(const item of health.lessons)item.homeworkAlternatives=homeworkAlternatives[item.id];
  root.EsProfeLifeWorkCatalog = {health};
  if(typeof module!=='undefined') module.exports={health};
})(typeof window==='undefined'?globalThis:window);

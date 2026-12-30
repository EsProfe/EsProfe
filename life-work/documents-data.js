/* EsProfe original scenario: public services in Spain. ES | RU | UK | EN | plain ES. */
(function(root){
 const rows=raw=>raw.trim().split('\n').map(line=>line.split('|').map(s=>s.trim()));
 const lesson=(id,title,lexicon,dialogue,roles,homeworkAlternatives)=>({id,image:'life-work/assets/documents/'+id+'.webp',title:title.split('|'),words:rows(lexicon),dialogue:rows(dialogue),roles:roles.split('|'),homeworkAlternatives});
 const documents={id:'documents',image:'life-work/assets/documents/cover.webp',title:['Документы и госучреждения','Документи й держустанови','Documents and public services','Trámites administrativos'],sources:['https://administracion.gob.es/','https://www.elche.es/','https://www.policia.es/','https://clave.gob.es/','https://portal.seg-social.gob.es/'],lessons:[
lesson('appointment-admin','Запись на приём|Запис на прийом|Booking an appointment|Pedir cita previa',`
la cita previa|предварительная запись на приём|попередній запис на прийом|appointment booked in advance|reserva de una hora de atención
el trámite|административная процедура|адміністративна процедура|administrative procedure|gestión que se realiza ante una entidad
la oficina|офис учреждения|офіс установи|office|local donde se atiende al público
la ventanilla|окошко приёма|віконце прийому|service counter|puesto de atención al público
el funcionario|государственный служащий|державний службовець|civil servant|empleado de la Administración pública
la atención presencial|личный приём|особистий прийом|in-person service|atención en persona en una oficina
la atención telefónica|обслуживание по телефону|обслуговування телефоном|telephone service|asistencia por teléfono
el horario de atención|часы приёма|години прийому|opening hours for visitors|horas en que se atiende al público
el turno|очередь / номер очереди|черга / номер черги|queue turn / ticket|orden en que se atiende a una persona
la sala de espera|зал ожидания|зала очікування|waiting room|lugar donde se espera
la disponibilidad|наличие свободных мест или времени|наявність вільних місць або часу|availability|posibilidad de reservar una hora
el localizador|код записи|код запису|booking reference|código que identifica una reserva
la confirmación|подтверждение|підтвердження|confirmation|mensaje que verifica una reserva
la fecha|дата|дата|date|día del calendario
el motivo de la cita|цель обращения|мета звернення|reason for the appointment|razón de la visita
pedir cita previa|записаться на приём|записатися на прийом|book an appointment|reservar una visita por adelantado
anular la cita|отменить запись|скасувати запис|cancel the appointment|dejar sin efecto una reserva
cambiar la hora|перенести время приёма|перенести час прийому|change the appointment time|modificar la hora reservada
¿Hay algún hueco mañana?|Есть свободное время завтра?|Є вільний час завтра?|Is there a slot tomorrow?|¿Queda alguna hora libre mañana?
¿Qué documentación debo llevar?|Какие документы нужно взять с собой?|Які документи треба взяти з собою?|What documents should I bring?|¿Qué papeles tengo que traer?
`,`
Buenos días. Quisiera pedir cita previa para un trámite.|Доброе утро. Я хотел бы записаться на приём для оформления документов.|Доброго ранку. Я хотів би записатися на прийом для оформлення документів.|Good morning. I'd like to book an appointment for a procedure.|Buenos días. Me gustaría reservar una cita para realizar una gestión.
Claro. ¿Para qué trámite necesita la cita?|Конечно. Для какой процедуры вам нужна запись?|Звісно. Для якої процедури вам потрібен запис?|Of course. What procedure do you need the appointment for?|De acuerdo. ¿Qué gestión quiere realizar?
Necesito un certificado. ¿Hay algún hueco el viernes?|Мне нужна справка. Есть свободное время в пятницу?|Мені потрібна довідка. Є вільний час у п’ятницю?|I need a certificate. Is there a slot on Friday?|Necesito un certificado. ¿Queda alguna hora libre el viernes?
Sí, a las diez y media.|Да, в половине одиннадцатого.|Так, о пів на одинадцяту.|Yes, at half past ten.|Sí, tenemos una hora a las diez y media.
Perfecto. ¿Qué documentación debo llevar?|Отлично. Какие документы нужно взять с собой?|Чудово. Які документи треба взяти з собою?|Great. What documents should I bring?|Muy bien. ¿Qué papeles tengo que traer?
Se lo indicaré en la confirmación de la cita. Hasta luego.|Я укажу это в подтверждении записи. До свидания.|Я зазначу це в підтвердженні запису. До побачення.|I'll tell you in the appointment confirmation. Goodbye.|Le daré esa información al confirmar la cita. Hasta luego.
`,'Solicitante|Funcionario',[
['Buenos días. Me gustaría pedir cita previa para un trámite.','Buenos días. Quiero reservar una cita para realizar un trámite.'],
['Necesito un certificado. ¿Hay alguna hora disponible el viernes?','Necesito un certificado. ¿Queda algún hueco el viernes?'],
['Muy bien. ¿Qué papeles tengo que llevar?','Perfecto. ¿Qué documentos debo llevar?']]),
lesson('padron','Мэрия и регистрация по месту жительства|Мерія та реєстрація місця проживання|Town hall and address registration|Ayuntamiento y padrón',`
el ayuntamiento|мэрия|мерія|town hall / municipal authority|administración del municipio
el municipio|муниципалитет|муніципалітет|municipality|territorio administrado por un ayuntamiento
el padrón municipal|муниципальный реестр жителей|муніципальний реєстр мешканців|municipal register of residents|registro de habitantes de un municipio
el empadronamiento|регистрация места проживания в муниципалитете|реєстрація місця проживання в муніципалітеті|municipal address registration|inscripción de una persona en el padrón
el domicilio habitual|постоянное место проживания|постійне місце проживання|usual residence|lugar donde una persona vive normalmente
el domicilio anterior|предыдущий адрес проживания|попередня адреса проживання|previous address|dirección donde se vivía antes
el alta en el padrón|постановка на учёт в реестре|постановка на облік у реєстрі|registration entry in the register|incorporación de una persona al padrón
la baja del padrón|снятие с муниципального учёта|зняття з муніципального обліку|removal from the register|salida de una persona del padrón
el cambio de domicilio|смена адреса проживания|зміна адреси проживання|change of address|modificación de la dirección habitual
el certificado de empadronamiento|справка о регистрации (официальное удостоверение)|довідка про реєстрацію (офіційне посвідчення)|official registration certificate|documento que certifica la inscripción padronal
el volante de empadronamiento|информационная выписка о регистрации|інформаційний витяг про реєстрацію|informational registration record|documento informativo sobre la inscripción padronal
la hoja padronal|бланк муниципальной регистрации|бланк муніципальної реєстрації|municipal registration form|formulario para consignar datos del padrón
el contrato de alquiler|договор аренды|договір оренди|rental agreement|acuerdo de arrendamiento de una vivienda
el propietario|собственник|власник|owner|persona titular de un inmueble
la autorización|разрешение|дозвіл|authorization|consentimiento para realizar una acción
el código postal|почтовый индекс|поштовий індекс|postal code|código numérico de una zona postal
el piso|этаж (в адресе)|поверх (в адресі)|floor number (address)|planta del edificio en una dirección
la puerta|номер квартиры (в адресе)|номер квартири (в адресі)|apartment door number|identificación de la vivienda dentro de una planta
empadronarse|зарегистрироваться по месту жительства|зареєструватися за місцем проживання|register as a resident|inscribirse en el padrón municipal
¿Puedo solicitar el certificado por internet?|Можно запросить справку через интернет?|Можна замовити довідку через інтернет?|Can I request the certificate online?|¿Es posible pedir el certificado en línea?
`,`
Buenos días. Me he mudado y quiero empadronarme aquí.|Доброе утро. Я переехал и хочу зарегистрироваться здесь.|Доброго ранку. Я переїхав і хочу зареєструватися тут.|Good morning. I've moved and want to register here.|Buenos días. Vivo en una dirección nueva y quiero inscribirme en el padrón.
De acuerdo. ¿Cuál es su domicilio actual?|Хорошо. Какой у вас нынешний адрес?|Добре. Яка ваша теперішня адреса?|All right. What is your current address?|Muy bien. ¿Dónde vive actualmente?
Aquí tiene la dirección. ¿Qué documentos necesita?|Вот адрес. Какие документы вам нужны?|Ось адреса. Які документи вам потрібні?|Here is the address. What documents do you need?|Esta es la dirección. ¿Qué documentación necesita?
Vamos a comprobar los requisitos de su caso.|Давайте проверим требования для вашего случая.|Перевірмо вимоги для вашого випадку.|Let's check the requirements for your case.|Revisemos qué requisitos se aplican en su caso.
¿Podré solicitar un certificado de empadronamiento?|Смогу ли я запросить официальную справку о регистрации?|Чи зможу я замовити офіційну довідку про реєстрацію?|Will I be able to request a registration certificate?|¿Podré pedir un certificado que acredite mi inscripción en el padrón?
Le explico cómo solicitarlo una vez inscrito.|Я объясню, как его запросить после регистрации.|Я поясню, як його замовити після реєстрації.|I'll explain how to request it once registered.|Le indicaré cómo pedirlo después de la inscripción.
`,'Solicitante|Funcionario',[
['Buenos días. Me he cambiado de casa y quiero empadronarme aquí.','Buenos días. Me he mudado y quiero inscribirme en el padrón de aquí.'],
['Esta es la dirección. ¿Qué documentación necesita?','Aquí está la dirección. ¿Qué documentos necesita?'],
['¿Podré pedir un certificado de empadronamiento?','¿Podré solicitar un certificado que acredite mi inscripción en el padrón?']]),
lesson('foreigners','NIE, TIE и отдел по делам иностранцев|NIE, TIE та відділ у справах іноземців|NIE, TIE and immigration office|NIE, TIE y extranjería',`
el NIE|идентификационный номер иностранца|ідентифікаційний номер іноземця|foreigner identity number|número de identidad de extranjero
la TIE|удостоверение личности иностранца (карта)|посвідчення особи іноземця (картка)|foreigner identity card|tarjeta de identidad de extranjero
el pasaporte|паспорт|паспорт|passport|documento de viaje e identidad
el DNI|удостоверение личности гражданина Испании|посвідчення особи громадянина Іспанії|Spanish national identity document|documento nacional de identidad español
la oficina de extranjería|отдел по делам иностранцев|відділ у справах іноземців|immigration office|oficina administrativa que gestiona trámites de extranjeros
la comisaría|полицейский участок|поліцейський відділок|police station|dependencia de la policía
la autorización de residencia|разрешение на проживание|дозвіл на проживання|residence authorization|permiso administrativo para residir
la autorización de trabajo|разрешение на работу|дозвіл на роботу|work authorization|permiso administrativo para trabajar
la protección temporal|временная защита|тимчасовий захист|temporary protection|régimen de protección de duración limitada
la expedición|выдача документа|видача документа|issuing of a document|emisión de un documento
la renovación|продление / обновление документа|продовження / поновлення документа|renewal|acción de renovar un documento o permiso
la toma de huellas|снятие отпечатков пальцев|зняття відбитків пальців|fingerprinting|registro de las huellas dactilares
la fotografía reciente|недавняя фотография|нещодавня фотографія|recent photograph|foto tomada hace poco tiempo
la tasa administrativa|административный сбор|адміністративний збір|administrative fee|importe exigido por un trámite público
la fecha de caducidad|дата окончания срока действия|дата закінчення строку дії|expiry date|día en que termina la validez
el resguardo|квитанция / подтверждение подачи|квитанція / підтвердження подання|receipt / proof of submission|documento que acredita una entrega o gestión
la recogida de la tarjeta|получение готовой карты|отримання готової картки|collection of the issued card|retirada de la tarjeta ya expedida
el duplicado|дубликат документа|дублікат документа|replacement copy|nuevo ejemplar de un documento
¿Tengo que pedir otra cita?|Нужно ли записаться ещё раз?|Чи потрібно записатися ще раз?|Do I need to book another appointment?|¿Hace falta reservar una nueva cita?
Mi tarjeta está a punto de caducar.|Срок действия моей карты скоро истечёт.|Строк дії моєї картки скоро закінчиться.|My card is about to expire.|La validez de mi tarjeta termina pronto.
`,`
Buenos días. Mi tarjeta está a punto de caducar.|Доброе утро. Срок действия моей карты скоро истечёт.|Доброго ранку. Строк дії моєї картки скоро закінчиться.|Good morning. My card is about to expire.|Buenos días. Mi tarjeta caduca pronto.
¿Quiere informarse sobre la renovación?|Хотите узнать о продлении?|Хочете дізнатися про поновлення?|Would you like information about renewal?|¿Desea información sobre cómo renovarla?
Sí. ¿Dónde puedo consultar los requisitos?|Да. Где я могу ознакомиться с требованиями?|Так. Де я можу ознайомитися з вимогами?|Yes. Where can I check the requirements?|Sí. ¿Dónde puedo ver qué requisitos debo cumplir?
En la información oficial del trámite correspondiente.|В официальной информации о соответствующей процедуре.|В офіційній інформації про відповідну процедуру.|In the official information for the relevant procedure.|En la página oficial de la gestión que le corresponda.
¿Tengo que pedir otra cita para recoger la tarjeta?|Мне нужно записаться ещё раз, чтобы забрать карту?|Мені потрібно записатися ще раз, щоб забрати картку?|Do I need another appointment to collect the card?|¿Hace falta reservar otra cita para retirar la tarjeta?
Consulte las instrucciones que le entregue la oficina.|Ознакомьтесь с инструкциями, которые вам выдаст учреждение.|Ознайомтеся з інструкціями, які вам видасть установа.|Check the instructions the office gives you.|Revise las indicaciones que reciba en la oficina.
`,'Solicitante|Funcionario',[
['Buenos días. Mi tarjeta caduca pronto.','Buenos días. Mi tarjeta va a caducar pronto.'],
['Sí. ¿Dónde puedo consultar qué requisitos debo cumplir?','Sí. ¿Dónde puedo ver los requisitos?'],
['¿Hace falta pedir otra cita para recoger la tarjeta?','¿Tengo que reservar otra cita para retirar la tarjeta?']]),
lesson('forms','Анкеты, справки и оплата сборов|Анкети, довідки та сплата зборів|Forms, certificates and fees|Formularios, certificados y tasas',`
la solicitud|заявление|заява|application|petición formal por escrito
el formulario|бланк / форма|бланк / форма|form|documento con casillas para completar
la casilla|поле / клетка в бланке|поле / клітинка у бланку|form field / box|espacio que debe rellenarse o marcarse
los datos personales|личные данные|особисті дані|personal details|información que identifica a una persona
el nombre de pila|имя (без фамилии)|ім’я (без прізвища)|given name|nombre propio de una persona
los apellidos|фамилия или фамилии|прізвище або прізвища|surname(s)|nombres familiares de una persona
el lugar de nacimiento|место рождения|місце народження|place of birth|localidad o país donde nació una persona
la nacionalidad|гражданство|громадянство|nationality|vínculo jurídico con un Estado
el original|оригинал документа|оригінал документа|original document|documento primero, no reproducido
la fotocopia|ксерокопия|ксерокопія|photocopy|reproducción en papel de un documento
la firma|подпись|підпис|signature|signo con que se confirma un documento
el campo obligatorio|обязательное поле|обов’язкове поле|required field|dato que es necesario completar
el certificado|официальная справка / сертификат|офіційна довідка / сертифікат|certificate|documento que acredita un hecho
la traducción jurada|присяжный перевод|присяжний переклад|sworn translation|traducción certificada por un traductor habilitado
la apostilla|апостиль|апостиль|apostille|certificación para determinados documentos públicos
el importe|сумма к оплате|сума до сплати|amount due|cantidad de dinero
el justificante de pago|подтверждение оплаты|підтвердження оплати|proof of payment|documento que demuestra que se ha pagado
rellenar el formulario|заполнить бланк|заповнити бланк|fill in the form|escribir los datos solicitados
firmar la solicitud|подписать заявление|підписати заяву|sign the application|poner la firma en la petición
¿Dónde tengo que pagar la tasa?|Где мне нужно оплатить сбор?|Де мені потрібно сплатити збір?|Where do I have to pay the fee?|¿En qué lugar se realiza el pago de la tasa?
`,`
Hola. ¿Podría ayudarme a rellenar este formulario?|Здравствуйте. Не могли бы вы помочь мне заполнить этот бланк?|Вітаю. Чи могли б ви допомогти мені заповнити цей бланк?|Hello. Could you help me fill in this form?|Hola. ¿Me puede ayudar a completar este formulario?
Claro. Aquí debe indicar sus datos personales.|Конечно. Здесь нужно указать личные данные.|Звичайно. Тут треба зазначити особисті дані.|Of course. Enter your personal details here.|Por supuesto. Escriba aquí la información personal.
¿Tengo que adjuntar una fotocopia del pasaporte?|Мне нужно приложить ксерокопию паспорта?|Мені потрібно додати ксерокопію паспорта?|Do I have to attach a photocopy of my passport?|¿Debo incluir una copia del pasaporte?
Vamos a revisar la lista de documentos de su solicitud.|Давайте проверим список документов для вашего заявления.|Перевірмо список документів для вашої заяви.|Let's check the list of documents for your application.|Revisemos qué documentos pide esta solicitud.
¿Dónde tengo que pagar la tasa?|Где мне нужно оплатить сбор?|Де мені потрібно сплатити збір?|Where do I have to pay the fee?|¿En qué lugar debo abonar la tasa?
Le mostraré las opciones de pago que admite este trámite.|Я покажу вам варианты оплаты для этой процедуры.|Я покажу вам варіанти оплати для цієї процедури.|I'll show you the payment options for this procedure.|Le indicaré las formas de pago disponibles para esta gestión.
`,'Solicitante|Funcionario',[
['Hola. ¿Me podría ayudar a completar este formulario?','Hola. ¿Puede ayudarme a rellenar este formulario?'],
['¿Debo adjuntar una fotocopia del pasaporte?','¿Hay que incluir una copia del pasaporte?'],
['¿Dónde debo pagar la tasa?','¿Dónde tengo que abonar la tasa?']]),
lesson('digital','Электронные услуги и Cl@ve|Електронні послуги та Cl@ve|Online services and Cl@ve|Sede electrónica y Cl@ve',`
la sede electrónica|официальный портал электронных услуг|офіційний портал електронних послуг|official e-government portal|sitio oficial para realizar gestiones electrónicas
la identificación electrónica|электронная идентификация|електронна ідентифікація|electronic identification|verificación de identidad por medios digitales
el certificado digital|цифровой сертификат|цифровий сертифікат|digital certificate|credencial electrónica que permite identificarse
Cl@ve|система электронной идентификации Cl@ve|система електронної ідентифікації Cl@ve|Cl@ve identification system|sistema de identificación de los servicios públicos
la contraseña|пароль|пароль|password|secuencia secreta para acceder
el código de verificación|код подтверждения|код підтвердження|verification code|código que permite confirmar una operación
la firma electrónica|электронная подпись|електронний підпис|electronic signature|firma realizada por medios electrónicos
el enlace|ссылка|посилання|link|elemento que lleva a otra página
el archivo adjunto|вложенный файл|вкладений файл|attached file|fichero que se incorpora a un mensaje o formulario
el archivo PDF|файл PDF|файл PDF|PDF file|documento en formato PDF
el tamaño máximo|максимальный размер файла|максимальний розмір файлу|maximum file size|límite de tamaño admitido
el navegador|браузер|браузер|web browser|programa para acceder a páginas web
el registro electrónico|электронный реестр подачи документов|електронний реєстр подання документів|electronic document registry|sistema para registrar documentos electrónicamente
la notificación electrónica|электронное уведомление|електронне повідомлення|electronic notification|comunicación oficial por medios electrónicos
iniciar sesión|войти в систему|увійти в систему|sign in|acceder a una cuenta
cerrar sesión|выйти из системы|вийти із системи|sign out|terminar el acceso a una cuenta
adjuntar un archivo|прикрепить файл|прикріпити файл|attach a file|incorporar un fichero a una solicitud
descargar el documento|скачать документ|завантажити документ|download the document|guardar el documento desde internet
La página no carga.|Страница не загружается.|Сторінка не завантажується.|The page won't load.|No se abre la página correctamente.
No me llega el código.|Мне не приходит код.|Мені не надходить код.|I'm not receiving the code.|No estoy recibiendo el código.
`,`
Buenos días. No consigo entrar en la sede electrónica.|Доброе утро. Не получается войти на портал электронных услуг.|Доброго ранку. Не вдається увійти на портал електронних послуг.|Good morning. I can't access the e-government portal.|Buenos días. No logro acceder a la sede electrónica.
¿Qué problema aparece en la pantalla?|Какая проблема появляется на экране?|Яка проблема з’являється на екрані?|What problem appears on the screen?|¿Qué error le muestra la pantalla?
No me llega el código de verificación.|Мне не приходит код подтверждения.|Мені не надходить код підтвердження.|I'm not receiving the verification code.|No estoy recibiendo el código de verificación.
Compruebe las instrucciones de identificación del servicio.|Проверьте инструкции по идентификации в этом сервисе.|Перевірте інструкції з ідентифікації в цьому сервісі.|Check the service's identification instructions.|Revise las indicaciones para identificarse en ese servicio.
¿Puedo presentar la solicitud de otra manera?|Могу я подать заявление иначе?|Чи можу я подати заяву іншим способом?|Can I submit the application another way?|¿Existe otra forma de presentar la solicitud?
Veamos qué canales admite este trámite.|Давайте посмотрим, какие способы подачи доступны для этой процедуры.|Погляньмо, які способи подання доступні для цієї процедури.|Let's check which channels this procedure accepts.|Comprobemos qué vías de presentación permite esa gestión.
`,'Solicitante|Soporte',[
['Buenos días. No logro entrar en la sede electrónica.','Buenos días. No puedo acceder a la sede electrónica.'],
['No recibo el código de verificación.','No me está llegando el código de verificación.'],
['¿Hay otra forma de presentar la solicitud?','¿Puedo presentar mi solicitud de otro modo?']]),
lesson('social-security','Социальное страхование и служба занятости|Соціальне страхування та служба зайнятості|Social security and employment services|Seguridad Social y empleo',`
la Seguridad Social|система социального страхования|система соціального страхування|Social Security|sistema público de protección social
el INSS|Национальный институт соцстрахования|Національний інститут соціального страхування|National Social Security Institute|Instituto Nacional de la Seguridad Social
la TGSS|Главное казначейство соцстрахования|Головне казначейство соціального страхування|Social Security General Treasury|Tesorería General de la Seguridad Social
el SEPE|государственная служба занятости|державна служба зайнятості|State Public Employment Service|Servicio Público de Empleo Estatal
el número de la Seguridad Social|номер социального страхования|номер соціального страхування|Social Security number|número que identifica a una persona en la Seguridad Social
la afiliación|включение в систему соцстрахования|включення до системи соціального страхування|affiliation to Social Security|incorporación al sistema de Seguridad Social
el alta laboral|регистрация начала трудовой деятельности|реєстрація початку трудової діяльності|employment registration|situación de alta por una actividad laboral
la baja en la Seguridad Social|снятие с учёта по трудовой деятельности|зняття з обліку за трудовою діяльністю|deregistration from employment|situación de no alta en una actividad concreta
la cotización|страховой взнос|страховий внесок|social security contribution|aportación económica al sistema
el informe de vida laboral|выписка о трудовой деятельности в системе соцстрахования|витяг про трудову діяльність у системі соцстрахування|employment history report|informe de los periodos de alta y baja
el contrato de trabajo|трудовой договор|трудовий договір|employment contract|acuerdo entre un trabajador y su empleador
la nómina|расчётный лист заработной платы|розрахунковий лист заробітної плати|payslip|documento que detalla el salario
el trabajador por cuenta ajena|наёмный работник|найманий працівник|employee|persona que trabaja para un empleador
el trabajador autónomo|самозанятый / индивидуальный предприниматель|самозайнята особа / підприємець|self-employed worker|persona que trabaja por cuenta propia
el desempleo|безработица|безробіття|unemployment|situación de falta de empleo
la demanda de empleo|регистрация в качестве ищущего работу|реєстрація як шукача роботи|jobseeker registration|inscripción como demandante de trabajo
la prestación|социальная выплата|соціальна виплата|benefit|ayuda o servicio reconocido por un organismo
el subsidio|пособие / субсидия|допомога / субсидія|allowance / subsidy|ayuda económica de carácter específico
solicitar un informe|запросить выписку|замовити витяг|request a report|pedir un documento informativo
¿Dónde puedo consultar mis cotizaciones?|Где я могу посмотреть свои страховые взносы?|Де я можу переглянути свої страхові внески?|Where can I check my contributions?|¿Dónde puedo ver la información de mis aportaciones?
`,`
Buenos días. Necesito mi informe de vida laboral.|Доброе утро. Мне нужна выписка о трудовой деятельности.|Доброго ранку. Мені потрібен витяг про трудову діяльність.|Good morning. I need my employment history report.|Buenos días. Quiero obtener mi informe de vida laboral.
¿Tiene acceso a los servicios electrónicos de la Seguridad Social?|У вас есть доступ к электронным услугам соцстрахования?|Ви маєте доступ до електронних послуг соціального страхування?|Do you have access to Social Security online services?|¿Puede identificarse en los servicios en línea de la Seguridad Social?
No estoy seguro. ¿Dónde puedo solicitar el informe?|Не уверен. Где я могу запросить выписку?|Не впевнений. Де я можу замовити витяг?|I'm not sure. Where can I request the report?|No lo sé con certeza. ¿Dónde puedo pedir el informe?
Le indico el servicio oficial para obtenerlo.|Я укажу вам официальный сервис для его получения.|Я вкажу вам офіційний сервіс для його отримання.|I'll point you to the official service to obtain it.|Le mostraré dónde se consigue a través del servicio oficial.
¿Y dónde puedo consultar mis cotizaciones?|А где я могу посмотреть свои страховые взносы?|А де я можу переглянути свої страхові внески?|And where can I check my contributions?|¿Y dónde puedo ver la información sobre mis cotizaciones?
Hay un servicio específico para esa consulta. Se lo mostraré.|Для этого запроса есть отдельный сервис. Я вам его покажу.|Для цього запиту є окремий сервіс. Я вам його покажу.|There is a specific service for that enquiry. I'll show you.|Existe un servicio para consultar esos datos. Se lo indicaré.
`,'Solicitante|Funcionario',[
['Buenos días. Quiero solicitar mi informe de vida laboral.','Buenos días. Necesito obtener mi informe de vida laboral.'],
['No estoy seguro. ¿Dónde puedo pedir el informe?','No lo sé con certeza. ¿Dónde puedo solicitar el informe?'],
['¿Y dónde puedo ver mis cotizaciones?','¿Y dónde puedo consultar la información sobre mis cotizaciones?']]),
lesson('follow-up','Подача документов и статус заявления|Подання документів і статус заяви|Submitting documents and tracking an application|Presentación y seguimiento de solicitudes',`
el expediente|дело / комплект документов по процедуре|справа / комплект документів за процедурою|case file|conjunto de documentos de un procedimiento
el número de expediente|номер дела|номер справи|case reference number|código que identifica un expediente
el registro de entrada|регистрация входящего документа|реєстрація вхідного документа|incoming registration|anotación de la recepción de un documento
la fecha de presentación|дата подачи|дата подання|submission date|día en que se entrega una solicitud
el justificante de presentación|подтверждение подачи|підтвердження подання|submission receipt|documento que acredita la presentación
la documentación pendiente|недостающие документы|відсутні документи|outstanding documents|documentos que aún faltan por aportar
el requerimiento|официальное требование предоставить сведения или документы|офіційна вимога надати відомості або документи|formal request for information or documents|petición oficial de información o documentación
la subsanación|устранение недостатков заявления|усунення недоліків заяви|correction of deficiencies|corrección de errores o faltas en una solicitud
el plazo|срок|строк|deadline / time limit|periodo de tiempo establecido
la notificación|официальное уведомление|офіційне повідомлення|official notice|comunicación formal de una decisión o actuación
la resolución|официальное решение|офіційне рішення|administrative decision|decisión dictada en un procedimiento
la resolución favorable|положительное решение|позитивне рішення|favourable decision|decisión que concede lo solicitado
la denegación|отказ|відмова|refusal|decisión que rechaza una petición
el recurso|обжалование / жалоба на решение|оскарження / скарга на рішення|appeal|medio para impugnar una decisión
la reclamación|претензия / обращение с жалобой|претензія / звернення зі скаргою|complaint / claim|petición para que se atienda una disconformidad
el estado de la solicitud|статус заявления|статус заяви|application status|situación actual de una petición
aportar documentación|предоставить документы|надати документи|provide documentation|entregar documentos a un expediente
en trámite|в процессе рассмотрения|на розгляді|being processed|todavía en proceso de gestión
¿Cuánto tiempo tarda el trámite?|Сколько времени занимает процедура?|Скільки часу займає процедура?|How long does the procedure take?|¿Qué duración tiene la gestión?
¿Cómo puedo consultar el estado de mi solicitud?|Как узнать статус моего заявления?|Як дізнатися статус моєї заяви?|How can I check my application status?|¿Dónde puedo ver la situación de mi petición?
`,`
Buenas tardes. Quisiera consultar el estado de mi solicitud.|Добрый день. Я хотел бы узнать статус моего заявления.|Добрий день. Я хотів би дізнатися статус моєї заяви.|Good afternoon. I'd like to check my application status.|Buenas tardes. Me gustaría saber en qué estado está mi solicitud.
¿Tiene el número de expediente?|У вас есть номер дела?|У вас є номер справи?|Do you have the case reference number?|¿Dispone del número de expediente?
Sí. Aquí lo tiene. He recibido un requerimiento.|Да. Вот он. Я получил официальное требование.|Так. Ось він. Я отримав офіційну вимогу.|Yes. Here it is. I've received a formal request.|Sí, aquí está. Me ha llegado un requerimiento.
Lea el aviso para identificar qué documentación debe aportar.|Прочитайте уведомление, чтобы определить, какие документы нужно предоставить.|Прочитайте повідомлення, щоб визначити, які документи треба надати.|Read the notice to identify which documents to provide.|Revise la comunicación para ver qué documentos le piden.
¿Dónde puedo presentar los documentos pendientes?|Где я могу подать недостающие документы?|Де я можу подати відсутні документи?|Where can I submit the outstanding documents?|¿Por qué vía puedo entregar la documentación que falta?
En el canal indicado en el requerimiento. Revise también el plazo.|Способом, указанным в требовании. Проверьте также срок.|Способом, зазначеним у вимозі. Перевірте також строк.|Through the channel indicated in the request. Check the deadline too.|Use la vía que indica el requerimiento y compruebe el plazo.
`,'Solicitante|Funcionario',[
['Buenas tardes. Me gustaría consultar el estado de mi solicitud.','Buenas tardes. Quisiera saber cómo va mi solicitud.'],
['Sí, aquí está. Me ha llegado un requerimiento.','Sí. Aquí tiene el número. He recibido un requerimiento.'],
['¿Dónde puedo entregar los documentos que faltan?','¿Por qué vía puedo presentar la documentación pendiente?']])
 ]};
 root.EsProfeLifeWorkCatalog={...(root.EsProfeLifeWorkCatalog||{}),documents};
 if(typeof module!=='undefined')module.exports={documents};
})(typeof window==='undefined'?globalThis:window);

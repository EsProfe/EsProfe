/* EsProfe original scenario: housing and utilities. ES | RU | UK | EN | plain ES. */
(function(root){
 const rows=raw=>raw.trim().split('\n').map(line=>line.split('|').map(s=>s.trim()));
 const lesson=(id,title,lexicon,dialogue,roles,homeworkAlternatives)=>({id,image:'life-work/assets/housing/'+id+'.webp',title:title.split('|'),words:rows(lexicon),dialogue:rows(dialogue),roles:roles.split('|'),homeworkAlternatives});
 const housing={id:'housing',image:'life-work/assets/housing/cover.webp',title:['Дом, жильё и коммунальные услуги','Дім, житло та комунальні послуги','Housing and utilities','Vivienda y suministros'],sources:['https://www.cnmc.es/','https://www.aguasdealicante.es/','https://www.consumo.gob.es/'],lessons:[
lesson('search-home','Поиск и просмотр жилья|Пошук та огляд житла|Finding and viewing a home|Buscar y visitar una vivienda',`
el alquiler|аренда|оренда|rental|uso de una vivienda a cambio de un pago
la vivienda|жилое помещение|житлове приміщення|dwelling|inmueble destinado a vivir
el piso|квартира|квартира|flat / apartment|vivienda dentro de un edificio
el estudio|квартира-студия|квартира-студія|studio apartment|vivienda pequeña con espacio principal único
la habitación|комната|кімната|room|espacio independiente dentro de una vivienda
el dormitorio|спальня|спальня|bedroom|habitación destinada a dormir
el salón|гостиная|вітальня|living room|estancia principal para estar y recibir visitas
la cocina equipada|оборудованная кухня|обладнана кухня|fitted kitchen|cocina con los equipos necesarios
el baño|ванная комната|ванна кімната|bathroom|estancia con instalaciones de aseo
la terraza|терраса|тераса|terrace|espacio exterior abierto asociado a una vivienda
el ascensor|лифт|ліфт|lift / elevator|aparato para subir y bajar entre plantas
la planta baja|первый этаж на уровне улицы|перший поверх на рівні вулиці|ground floor|piso situado al nivel de la calle
el ático|квартира на последнем этаже (обычно с террасой)|квартира на останньому поверсі (зазвичай з терасою)|penthouse|vivienda en la parte superior de un edificio
el trastero|кладовка|комора|storage room|espacio para guardar objetos
la plaza de garaje|парковочное место в гараже|паркомісце в гаражі|garage parking space|lugar reservado para un vehículo
el anuncio|объявление|оголошення|listing|publicación que ofrece un inmueble
la agencia inmobiliaria|агентство недвижимости|агентство нерухомості|real estate agency|empresa que intermedia en operaciones inmobiliarias
amueblado|меблированный|мебльований|furnished|provisto de muebles
¿Sigue disponible?|Ещё свободно?|Ще вільне?|Is it still available?|¿Todavía se puede alquilar?
¿Podemos concertar una visita?|Можно договориться о просмотре?|Можна домовитися про огляд?|Can we arrange a viewing?|¿Podemos fijar una hora para ver la vivienda?
`,`
Buenos días. Llamo por el anuncio del piso en alquiler.|Доброе утро. Я звоню по объявлению об аренде квартиры.|Доброго ранку. Я телефоную за оголошенням про оренду квартири.|Good morning. I'm calling about the flat for rent.|Buenos días. Llamo por el anuncio de la vivienda que se alquila.
Hola. Dígame, ¿qué quiere saber?|Здравствуйте. Скажите, что вы хотите узнать?|Вітаю. Скажіть, що ви хочете дізнатися?|Hello. Tell me, what would you like to know?|Hola. ¿En qué puedo ayudarle?
¿Sigue disponible? Busco un piso de dos dormitorios.|Она ещё свободна? Я ищу квартиру с двумя спальнями.|Вона ще вільна? Я шукаю квартиру з двома спальнями.|Is it still available? I'm looking for a two-bedroom flat.|¿Todavía se puede alquilar? Necesito una vivienda con dos dormitorios.
Sí, está amueblado y tiene ascensor.|Да, квартира меблирована, и есть лифт.|Так, квартира мебльована, і є ліфт.|Yes, it's furnished and has a lift.|Sí, dispone de muebles y de ascensor.
¿Podemos concertar una visita para mañana?|Можно договориться о просмотре на завтра?|Можна домовитися про огляд на завтра?|Can we arrange a viewing for tomorrow?|¿Podemos fijar una cita para verla mañana?
Claro, a las seis de la tarde. Hasta mañana.|Конечно, в шесть вечера. До завтра.|Звичайно, о шостій вечора. До завтра.|Of course, at six in the evening. See you tomorrow.|Por supuesto, a las seis de la tarde. Hasta mañana.
`,'Inquilino|Agente',[
['Buenos días. Llamo por el anuncio de un piso en alquiler.','Buenos días. Llamo por el anuncio de la vivienda en alquiler.'],
['¿Todavía está disponible? Busco un piso de dos dormitorios.','¿Sigue libre? Busco un piso con dos dormitorios.'],
['¿Podemos quedar para ver el piso mañana?','¿Podemos fijar una visita para mañana?']]),
lesson('rent-contract','Договор аренды и заселение|Договір оренди та заселення|Rental contract and moving in|Contrato de alquiler y entrada',`
el contrato de arrendamiento|договор аренды жилья|договір оренди житла|rental agreement|acuerdo escrito de alquiler
el arrendador|арендодатель|орендодавець|landlord / lessor|persona que cede el uso de una vivienda a cambio de un pago
el arrendatario|арендатор|орендар|tenant / lessee|persona que alquila una vivienda para usarla
la renta mensual|ежемесячная арендная плата|щомісячна орендна плата|monthly rent|cantidad que se paga cada mes por el alquiler
la fianza|залог по договору аренды|застава за договором оренди|rental security deposit|cantidad entregada como garantía del contrato
la garantía adicional|дополнительное обеспечение|додаткове забезпечення|additional guarantee|garantía distinta de la fianza
la duración del contrato|срок действия договора|строк дії договору|contract duration|periodo de vigencia del acuerdo
la fecha de entrada|дата заселения|дата заселення|move-in date|día en que se empieza a ocupar la vivienda
el inventario|опись имущества|опис майна|inventory|lista de muebles, equipos y objetos
las llaves|ключи|ключі|keys|objetos que permiten abrir una cerradura
los gastos de comunidad|взносы на содержание общих частей дома|внески на утримання спільних частин будинку|community fees|costes de mantenimiento de elementos comunes
los suministros|коммунальные ресурсы (вода, свет, газ)|комунальні ресурси (вода, світло, газ)|utilities|servicios de abastecimiento de agua, electricidad o gas
los gastos incluidos|расходы, включённые в цену|витрати, включені у вартість|included charges|costes comprendidos en el precio
la cláusula|пункт договора|пункт договору|contract clause|disposición concreta de un acuerdo
la prórroga|продление срока договора|продовження строку договору|contract extension|ampliación de la duración del acuerdo
el preaviso|предварительное уведомление|попереднє повідомлення|advance notice|comunicación realizada con antelación
el recibo del alquiler|квитанция об оплате аренды|квитанція про оплату оренди|rent receipt|documento que acredita el pago de la renta
firmar el contrato|подписать договор|підписати договір|sign the agreement|poner la firma en el acuerdo
¿La fianza se devuelve?|Залог возвращается?|Застава повертається?|Is the deposit refundable?|¿Se reintegra la cantidad entregada como fianza?
¿Los gastos están incluidos?|Расходы включены в стоимость?|Витрати включені у вартість?|Are charges included?|¿El precio incluye los gastos?
`,`
Buenas tardes. Quisiera revisar el contrato antes de firmarlo.|Добрый день. Я хотел бы проверить договор перед подписанием.|Добрий день. Я хотів би перевірити договір перед підписанням.|Good afternoon. I'd like to review the agreement before signing it.|Buenas tardes. Me gustaría leer el contrato antes de poner mi firma.
Por supuesto. Aquí tiene una copia.|Конечно. Вот вам копия.|Звичайно. Ось вам копія.|Of course. Here is a copy.|Claro. Le entrego un ejemplar.
¿La renta mensual incluye los suministros?|Ежемесячная арендная плата включает коммунальные услуги?|Щомісячна орендна плата включає комунальні послуги?|Does the monthly rent include utilities?|¿Están incluidos los suministros en el alquiler mensual?
En este contrato figuran por separado.|В этом договоре они указаны отдельно.|У цьому договорі вони зазначені окремо.|In this agreement they are listed separately.|En este acuerdo aparecen aparte.
¿Podemos revisar también el inventario antes de la entrega de las llaves?|Можем также проверить опись имущества до передачи ключей?|Можемо також перевірити опис майна до передачі ключів?|Can we also review the inventory before the keys are handed over?|¿Podemos comprobar la lista de muebles y equipos antes de recibir las llaves?
Sí, lo revisaremos juntos antes de la entrada.|Да, мы проверим его вместе перед заселением.|Так, ми перевіримо його разом перед заселенням.|Yes, we'll review it together before you move in.|Sí, lo comprobaremos juntos antes de que entre en la vivienda.
`,'Inquilino|Propietario',[
['Buenas tardes. Me gustaría revisar el contrato antes de firmarlo.','Buenas tardes. Quiero leer el contrato antes de firmarlo.'],
['¿Están incluidos los suministros en la renta mensual?','¿El alquiler mensual incluye los suministros?'],
['¿Podemos comprobar también el inventario antes de recibir las llaves?','¿Podemos revisar también el inventario antes de que nos entreguen las llaves?']]),
lesson('electricity','Электричество и счета за свет|Електроенергія та рахунки за світло|Electricity and bills|Electricidad y factura de la luz',`
la electricidad|электроэнергия|електроенергія|electricity|energía suministrada a instalaciones eléctricas
la factura de la luz|счёт за электроэнергию|рахунок за електроенергію|electricity bill|documento que detalla el importe del suministro eléctrico
la comercializadora|компания-продавец электроэнергии|компанія-продавець електроенергії|electricity retailer|empresa que vende energía al consumidor
la distribuidora|компания-оператор распределительной сети|компанія-оператор розподільчої мережі|distribution network operator|empresa responsable de la red de distribución
el titular del contrato|лицо, на которое оформлен договор|особа, на яку оформлено договір|contract holder|persona a cuyo nombre figura el contrato
el punto de suministro|точка подключения к сети|точка підключення до мережі|supply point|lugar identificado donde se suministra energía
el CUPS|единый код точки снабжения|єдиний код точки постачання|universal supply point code|código que identifica un punto de suministro energético
el contador eléctrico|электросчётчик|електролічильник|electricity meter|aparato que registra la energía consumida
la lectura del contador|показания счётчика|показання лічильника|meter reading|dato de consumo registrado por el contador
el consumo|потребление|споживання|consumption|cantidad de energía utilizada
la potencia contratada|договорная мощность|договірна потужність|contracted power|potencia eléctrica acordada en el contrato
el kilovatio-hora (kWh)|киловатт-час|кіловат-година|kilowatt hour|unidad de medida de energía
el kilovatio (kW)|киловатт|кіловат|kilowatt|unidad de medida de potencia
la tarifa|тариф|тариф|tariff|condiciones de precio del suministro
el periodo de facturación|расчётный период|розрахунковий період|billing period|intervalo de tiempo incluido en una factura
la domiciliación bancaria|автоматическое списание с банковского счёта|автоматичне списання з банківського рахунку|direct debit|pago automático mediante una cuenta bancaria
el corte de suministro|отключение электроснабжения|відключення електропостачання|power outage / supply interruption|interrupción del servicio eléctrico
el cambio de titular|переоформление договора на другое лицо|переоформлення договору на іншу особу|change of contract holder|modificación de la persona titular
dar de alta el suministro|подключить электроснабжение|підключити електропостачання|activate the supply|contratar y activar el servicio eléctrico
No entiendo este importe.|Я не понимаю эту сумму.|Я не розумію цю суму.|I don't understand this amount.|No comprendo de dónde sale esta cantidad.
`,`
Buenos días. Acabo de mudarme y quiero cambiar el titular del contrato de luz.|Доброе утро. Я только переехал и хочу переоформить договор на электричество.|Доброго ранку. Я щойно переїхав і хочу переоформити договір на електроенергію.|Good morning. I've just moved and want to change the electricity contract holder.|Buenos días. Me he mudado hace poco y quiero hacer un cambio de titular del contrato eléctrico.
¿Tiene una factura anterior del suministro?|У вас есть предыдущий счёт за электричество?|У вас є попередній рахунок за електроенергію?|Do you have a previous electricity bill?|¿Dispone de una factura anterior de la luz?
Sí. ¿Dónde aparece el código CUPS?|Да. Где указан код CUPS?|Так. Де зазначений код CUPS?|Yes. Where is the CUPS code shown?|Sí. ¿Dónde figura el CUPS?
Busque el apartado de datos del suministro.|Посмотрите раздел с данными о точке снабжения.|Подивіться розділ з даними про точку постачання.|Look for the supply details section.|Busque la sección que contiene los datos del suministro.
¿Puedo consultar también la potencia contratada?|Могу я также посмотреть договорную мощность?|Чи можу я також переглянути договірну потужність?|Can I also check the contracted power?|¿Puedo ver también qué potencia tengo contratada?
Sí, le ayudaré a localizarla en la factura.|Да, я помогу вам найти её в счёте.|Так, я допоможу вам знайти її у рахунку.|Yes, I'll help you find it on the bill.|Sí, le indicaré dónde buscarla en la factura.
`,'Cliente|Operador',[
['Buenos días. Me acabo de mudar y quiero cambiar el titular del contrato eléctrico.','Buenos días. Acabo de mudarme y quiero hacer un cambio de titular del contrato de luz.'],
['Sí. ¿Dónde figura el código CUPS?','Sí. ¿Dónde se indica el CUPS?'],
['¿Puedo ver también la potencia contratada?','¿Puedo consultar también qué potencia tengo contratada?']]),
lesson('water','Вода и водоснабжение|Вода та водопостачання|Water supply and bills|Agua y suministro de agua',`
el suministro de agua|водоснабжение|водопостачання|water supply|servicio de abastecimiento de agua
la compañía de aguas|водоснабжающая компания|водопостачальна компанія|water company|empresa que presta servicios de agua
el contrato de suministro de agua|договор водоснабжения|договір водопостачання|water supply agreement|acuerdo para recibir el servicio de agua
el contador de agua|счётчик воды|лічильник води|water meter|aparato que mide el agua utilizada
el metro cúbico (m³)|кубический метр|кубічний метр|cubic metre|unidad de volumen utilizada para medir agua
el consumo habitual|обычное потребление|звичне споживання|usual consumption|cantidad que se utiliza normalmente
el consumo estimado|расчётное потребление|розрахункове споживання|estimated consumption|cantidad calculada cuando no se usa una lectura real
la lectura real|фактические показания|фактичні показання|actual meter reading|dato registrado directamente por el contador
la cuota fija|фиксированная составляющая платы|фіксована складова плати|fixed charge|cantidad que no depende directamente del consumo
el alcantarillado|канализационная сеть|каналізаційна мережа|sewerage|red que recoge y conduce aguas residuales
la depuración|очистка сточных вод|очищення стічних вод|wastewater treatment|proceso de tratamiento de aguas residuales
la fuga de agua|утечка воды|витік води|water leak|pérdida de agua por un escape
la tubería|водопроводная труба|водопровідна труба|water pipe|conducto por el que circula el agua
el grifo|водопроводный кран|водопровідний кран|tap / faucet|dispositivo por donde sale el agua
la llave de paso|запорный кран|запірний кран|stopcock|válvula que permite cerrar el paso del agua
la presión del agua|давление воды|тиск води|water pressure|fuerza del agua en la instalación
la incidencia|сбой / зарегистрированная проблема|збій / зареєстрована проблема|service issue|problema comunicado a la entidad responsable
el número de contrato|номер договора|номер договору|contract number|código identificativo de un contrato
comunicar la lectura|передать показания счётчика|передати показання лічильника|submit a meter reading|facilitar el dato que marca el contador
La factura ha subido mucho.|Счёт сильно вырос.|Рахунок значно зріс.|The bill has gone up a lot.|El importe de la factura ha aumentado mucho.
`,`
Buenos días. La factura del agua ha subido mucho este mes.|Доброе утро. Счёт за воду сильно вырос в этом месяце.|Доброго ранку. Рахунок за воду значно зріс цього місяця.|Good morning. The water bill has increased a lot this month.|Buenos días. Este mes ha aumentado mucho el importe del recibo del agua.
¿Ha cambiado su consumo habitual?|Ваше обычное потребление изменилось?|Ваше звичне споживання змінилося?|Has your usual consumption changed?|¿Ha variado la cantidad de agua que utiliza normalmente?
No. ¿La lectura del contador es real o estimada?|Нет. Показания счётчика фактические или расчётные?|Ні. Показання лічильника фактичні чи розрахункові?|No. Is the meter reading actual or estimated?|No. ¿Se trata de una lectura real o de una estimación?
Voy a comprobar los datos de su factura.|Я проверю данные вашего счёта.|Я перевірю дані вашого рахунку.|I'll check the details on your bill.|Voy a revisar la información de su factura.
¿Puedo enviar una foto del contador?|Могу я отправить фотографию счётчика?|Чи можу я надіслати фотографію лічильника?|Can I send a photo of the meter?|¿Puedo mandar una fotografía del contador?
Le indicaré el canal disponible para comunicar la lectura.|Я сообщу вам доступный способ передачи показаний.|Я повідомлю вам доступний спосіб передавання показань.|I'll tell you the available channel for submitting the reading.|Le explicaré cómo puede facilitar la lectura por el canal disponible.
`,'Cliente|Operador',[
['Buenos días. Este mes ha subido mucho la factura del agua.','Buenos días. La factura del agua ha aumentado mucho este mes.'],
['No. ¿Es una lectura real o estimada del contador?','No. ¿La lectura del contador es real o se ha estimado?'],
['¿Puedo mandar una foto del contador?','¿Puedo enviar una fotografía del contador?']]),
lesson('gas','Газ, отопление и горячая вода|Газ, опалення та гаряча вода|Gas, heating and hot water|Gas, calefacción y agua caliente',`
el gas natural|природный газ|природний газ|natural gas|combustible gaseoso suministrado por una red
el gas butano|бутан в баллонах|бутан у балонах|bottled butane|gas combustible que se comercializa en bombonas
la bombona|газовый баллон|газовий балон|gas cylinder|recipiente para almacenar gas a presión
la factura del gas|счёт за газ|рахунок за газ|gas bill|documento de cobro del suministro de gas
el contador de gas|газовый счётчик|газовий лічильник|gas meter|aparato que registra el gas utilizado
la calefacción|отопление|опалення|heating|sistema para calentar la vivienda
la caldera|отопительный котёл|опалювальний котел|boiler|aparato que calienta agua para calefacción
el calentador de agua|водонагреватель|водонагрівач|water heater|aparato que proporciona agua caliente
el agua caliente sanitaria|горячая вода для бытовых нужд|гаряча вода для побутових потреб|domestic hot water|agua caliente para higiene y otros usos domésticos
el radiador|радиатор отопления|радіатор опалення|radiator|elemento que transmite calor a una habitación
el termostato|термостат|термостат|thermostat|dispositivo que regula la temperatura
la temperatura|температура|температура|temperature|grado de calor o frío
la revisión|проверка технического состояния|перевірка технічного стану|service check|comprobación del estado de un equipo
la inspección|официальный технический осмотр|офіційний технічний огляд|inspection|examen técnico formal de una instalación
el servicio técnico|сервисная служба|сервісна служба|technical service|equipo encargado de atender problemas técnicos
el técnico autorizado|уполномоченный специалист|уповноважений фахівець|authorized technician|profesional habilitado para una tarea regulada
la avería|поломка|поломка|fault / breakdown|fallo que impide el funcionamiento normal
el código de error|код ошибки|код помилки|error code|identificador de un fallo mostrado por un equipo
No sale agua caliente.|Нет горячей воды.|Немає гарячої води.|There is no hot water coming out.|El grifo no proporciona agua caliente.
Quisiera solicitar una visita técnica.|Я хотел бы вызвать специалиста.|Я хотів би викликати фахівця.|I'd like to request a technician visit.|Me gustaría pedir una visita del servicio técnico.
`,`
Buenos días. Tengo un problema con el calentador de agua.|Доброе утро. У меня проблема с водонагревателем.|Доброго ранку. У мене проблема з водонагрівачем.|Good morning. I have a problem with the water heater.|Buenos días. Mi calentador de agua no funciona bien.
¿Qué problema ha observado?|Какую проблему вы заметили?|Яку проблему ви помітили?|What problem have you noticed?|¿Qué fallo ha detectado?
No sale agua caliente y aparece un código de error.|Нет горячей воды, и отображается код ошибки.|Немає гарячої води, і відображається код помилки.|There is no hot water and an error code appears.|No tengo agua caliente y el aparato muestra un código de error.
De acuerdo. Debe revisarlo un profesional cualificado.|Хорошо. Его должен осмотреть квалифицированный специалист.|Добре. Його має оглянути кваліфікований фахівець.|All right. A qualified professional needs to check it.|Entendido. Hace falta que lo revise un profesional cualificado.
Quisiera solicitar una visita técnica para esta semana.|Я хотел бы вызвать специалиста на этой неделе.|Я хотів би викликати фахівця цього тижня.|I'd like to book a technician visit for this week.|Me gustaría pedir una visita del servicio técnico para esta semana.
Voy a consultar la disponibilidad. Gracias por llamar.|Я проверю свободное время. Спасибо за звонок.|Я перевірю вільний час. Дякую за дзвінок.|I'll check availability. Thank you for calling.|Voy a ver qué horas tenemos libres. Gracias por su llamada.
`,'Cliente|Soporte',[
['Buenos días. Mi calentador de agua tiene un problema.','Buenos días. Tengo un problema con mi calentador de agua.'],
['No tengo agua caliente y aparece un código de error.','No sale agua caliente y el aparato muestra un código de error.'],
['Me gustaría solicitar una visita técnica para esta semana.','Quiero pedir una visita del servicio técnico para esta semana.']]),
lesson('repairs','Поломки и вызов мастера|Поломки та виклик майстра|Repairs and calling a tradesperson|Averías y reparaciones',`
el fontanero|сантехник|сантехнік|plumber|profesional de instalaciones de agua
el electricista|электрик|електрик|electrician|profesional de instalaciones eléctricas
el cerrajero|слесарь по замкам|майстер із замків|locksmith|profesional que trabaja con cerraduras
el técnico de electrodomésticos|мастер по бытовой технике|майстер з побутової техніки|appliance repair technician|profesional que repara aparatos domésticos
el presupuesto|смета / предварительная стоимость|кошторис / попередня вартість|quote / estimate|estimación del coste de un trabajo
la mano de obra|стоимость работы мастера|вартість роботи майстра|labour cost|importe correspondiente al trabajo realizado
el desplazamiento|плата за выезд мастера|плата за виїзд майстра|call-out charge|coste de acudir al domicilio
la pieza de repuesto|запасная деталь|запасна деталь|spare part|componente para sustituir otro
la reparación|ремонт|ремонт|repair|acción de arreglar algo que no funciona
la garantía de la reparación|гарантия на ремонт|гарантія на ремонт|repair warranty|compromiso relativo al trabajo efectuado
el atasco|засор|засмічення|blockage|obstrucción que impide el paso de agua
el desagüe|слив|злив|drain|conducto para evacuar agua
la humedad|сырость|вогкість|damp|presencia excesiva de agua en paredes o superficies
la gotera|протечка с потолка|протікання зі стелі|ceiling leak|entrada de agua que cae desde arriba
la cerradura|дверной замок|дверний замок|lock|mecanismo que permite cerrar una puerta con llave
el enchufe|электрическая розетка|електрична розетка|power socket|punto de conexión de un aparato eléctrico
la persiana|рольставни / оконные жалюзи|ролети / віконні жалюзі|roller shutter|elemento móvil que cubre una ventana
El grifo pierde agua.|Кран протекает.|Кран протікає.|The tap is leaking.|Sale agua del grifo de forma no deseada.
No funciona el enchufe.|Розетка не работает.|Розетка не працює.|The socket isn't working.|La toma eléctrica no funciona.
¿Me puede dar un presupuesto?|Можете назвать предварительную стоимость?|Можете назвати попередню вартість?|Can you give me an estimate?|¿Puede calcular cuánto costará el trabajo?
`,`
Buenas tardes. Tengo un problema con el desagüe de la cocina.|Добрый день. У меня проблема со сливом на кухне.|Добрий день. У мене проблема зі зливом на кухні.|Good afternoon. I have a problem with the kitchen drain.|Buenas tardes. El desagüe de mi cocina no funciona bien.
¿Qué ocurre exactamente?|Что именно происходит?|Що саме відбувається?|What exactly is happening?|¿Cuál es el problema concreto?
El agua no baja. Creo que hay un atasco.|Вода не уходит. Думаю, что там засор.|Вода не стікає. Думаю, що там засмічення.|The water won't drain. I think there is a blockage.|El agua no se va. Creo que el desagüe está atascado.
Puedo pasar mañana para revisar la avería.|Я могу приехать завтра, чтобы осмотреть поломку.|Я можу приїхати завтра, щоб оглянути поломку.|I can come tomorrow to inspect the fault.|Puedo acudir mañana para comprobar el problema.
¿Me puede dar un presupuesto antes de la reparación?|Можете назвать предварительную стоимость до ремонта?|Можете назвати попередню вартість до ремонту?|Can you give me an estimate before the repair?|¿Puede facilitarme un presupuesto antes de arreglarlo?
Sí, cuando haya revisado el problema le daré el presupuesto.|Да, после осмотра проблемы я назову стоимость.|Так, після огляду проблеми я назву вартість.|Yes, after checking the problem I'll give you the estimate.|Sí, después de comprobar el fallo le indicaré el coste previsto.
`,'Inquilino|Técnico',[
['Buenas tardes. Tengo un problema con el desagüe de mi cocina.','Buenas tardes. El desagüe de la cocina no funciona bien.'],
['El agua no se va. Creo que hay un atasco.','El agua no baja. Creo que el desagüe está atascado.'],
['¿Puede darme un presupuesto antes de la reparación?','¿Me puede facilitar un presupuesto antes de arreglarlo?']]),
lesson('community','Соседи, управляющий и общие зоны|Сусіди, управитель та спільні зони|Neighbours and building management|Vecinos y comunidad',`
la comunidad de propietarios|сообщество собственников жилья|спільнота власників житла|homeowners association|conjunto de propietarios de un edificio
el administrador de fincas|управляющий недвижимостью|управитель нерухомістю|property manager|profesional que gestiona una comunidad o inmueble
el presidente de la comunidad|председатель сообщества собственников|голова спільноти власників|association president|persona que preside la comunidad de propietarios
el vecino|сосед|сусід|neighbour|persona que vive cerca
la junta de propietarios|собрание собственников|збори власників|owners' meeting|reunión de los propietarios de la comunidad
la cuota de comunidad|регулярный взнос сообщества|регулярний внесок спільноти|community dues|importe periódico que aporta un propietario
la derrama|дополнительный целевой взнос|додатковий цільовий внесок|special assessment|aportación extraordinaria para un gasto común
las zonas comunes|общие зоны|спільні зони|common areas|espacios compartidos del inmueble
el portal|подъезд / вход в дом|під’їзд / вхід у будинок|building entrance|entrada común de un edificio
el rellano|лестничная площадка|сходовий майданчик|landing|espacio entre una escalera y las puertas de una planta
la escalera|лестница|сходи|staircase|conjunto de peldaños para subir y bajar
el ascensor averiado|неработающий лифт|несправний ліфт|broken lift|ascensor que no funciona
el portero automático|домофон|домофон|intercom|sistema para hablar con quien llama al portal
el buzón|почтовый ящик|поштова скринька|letterbox|recipiente para recibir correspondencia
el ruido|шум|шум|noise|sonido molesto o intenso
la convivencia|совместное проживание / добрососедство|спільне проживання / добросусідство|living together|relación entre personas que comparten un entorno
las normas de la comunidad|правила сообщества жильцов|правила спільноти мешканців|building rules|reglas de convivencia y uso de espacios comunes
la limpieza del portal|уборка подъезда|прибирання під’їзду|entrance cleaning|aseo de la entrada común del edificio
avisar al administrador|сообщить управляющему|повідомити управителя|notify the property manager|comunicar un asunto al gestor de la finca
¿A quién debo avisar?|Кому я должен сообщить?|Кому я маю повідомити?|Who should I notify?|¿A qué persona debo comunicarlo?
`,`
Hola, buenos días. El ascensor no funciona desde ayer.|Здравствуйте, доброе утро. Лифт не работает со вчерашнего дня.|Вітаю, доброго ранку. Ліфт не працює від учора.|Hello, good morning. The lift hasn't worked since yesterday.|Hola, buenos días. El ascensor está averiado desde ayer.
Sí, otro vecino también ha avisado.|Да, другой сосед тоже сообщил об этом.|Так, інший сусід також повідомив про це.|Yes, another neighbour has also reported it.|Sí, otro vecino ya ha comunicado el problema.
¿A quién debo avisar si vuelve a ocurrir?|Кому сообщить, если это повторится?|Кому повідомити, якщо це повториться?|Who should I notify if it happens again?|¿A qué persona debo comunicárselo si vuelve a pasar?
Puede informar al administrador de fincas.|Можете сообщить управляющему недвижимостью.|Можете повідомити управителя нерухомістю.|You can inform the property manager.|Puede avisar a quien gestiona la comunidad.
¿Me puede facilitar su número de contacto?|Можете дать мне его контактный номер?|Можете дати мені його контактний номер?|Can you give me their contact number?|¿Puede darme el teléfono de contacto?
Claro, se lo paso ahora. Hasta luego.|Конечно, сейчас передам вам. До свидания.|Звичайно, зараз передам вам. До побачення.|Of course, I'll send it to you now. Goodbye.|Por supuesto, se lo envío ahora. Hasta luego.
`,'Vecino A|Vecino B',[
['Hola, buenos días. El ascensor está averiado desde ayer.','Hola, buenos días. Desde ayer no funciona el ascensor.'],
['¿A quién tengo que avisar si vuelve a ocurrir?','¿A quién debo informar si vuelve a pasar?'],
['¿Puede darme su número de contacto?','¿Me puede facilitar su teléfono de contacto?']])
 ]};
 housing.lessons.find(l=>l.id==='rent-contract').variants={'el arrendador':[{es:'el casero',register:{ru:'бытовой вариант',uk:'побутовий варіант',en:'everyday term',es:'uso cotidiano'}}], 'el arrendatario':[{es:'el inquilino',register:{ru:'обычное слово для арендатора жилья',uk:'звичне слово для орендаря житла',en:'common word for a residential tenant',es:'uso habitual para quien alquila una vivienda'}}]};
 root.EsProfeLifeWorkCatalog={...(root.EsProfeLifeWorkCatalog||{}),housing};
 if(typeof module!=='undefined')module.exports={housing};
})(typeof window==='undefined'?globalThis:window);

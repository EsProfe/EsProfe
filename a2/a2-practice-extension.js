/* Additional A2 practice. Answers remain in Spanish in every interface language. */
(function () {
  'use strict';
  const added = {
    26: [
      ['Ahora los niños ___ en el parque. (jugar)', 'están jugando', 'están jugado', 'están juegando'],
      ['En este momento yo ___ un correo. (escribir)', 'estoy escribiendo', 'estoy escribido', 'soy escribiendo'],
      ['¿Qué ___ tú ahora? (hacer)', 'estás haciendo', 'estás hacido', 'eres haciendo']
    ],
    27: [
      ['¿Puedo pagar ___ tarjeta?', 'con', 'en', 'de'],
      ['La falda me queda grande. ¿Tiene una talla más ___?', 'pequeña', 'grande', 'cara'],
      ['Quiero devolver esta camiseta. Aquí tiene el ___.', 'tique', 'andén', 'tenedor'],
      ['Necesito unos zapatos. ¿Dónde está la sección de ___?', 'calzado', 'pescado', 'fruta']
    ],
    28: [
      ['Soy alérgica a los frutos secos. ¿El pastel ___ nueces?', 'lleva', 'cuesta', 'cierra'],
      ['Para beber, un vaso de agua ___ gas, por favor.', 'sin', 'por', 'desde'],
      ['¿Nos puede traer la ___? Queremos pagar.', 'cuenta', 'talla', 'maleta']
    ],
    29: [
      ['Hoy no puedo. ¿Te va bien ___ por la tarde?', 'mañana', 'ayer', 'anoche'],
      ['—¿Quedamos a las seis? —Sí, me parece ___.', 'bien', 'nunca', 'tarde'],
      ['—¿Dónde nos vemos? —___ la entrada del cine.', 'Delante de', 'Hace', 'Después']
    ],
    33: [
      ['«La reunión empieza a las nueve y media». ¿A qué hora empieza?', 'A las 9:30.', 'A las 9:00.', 'A las 10:30.'],
      ['«La farmacia está cerrada hoy. Abre mañana». ¿Cuándo abre?', 'Mañana.', 'Hoy.', 'Ayer.'],
      ['«El autobús sale a las diez; llega a las once». ¿Cuánto dura el viaje?', 'Una hora.', 'Dos horas.', 'Diez horas.'],
      ['«No traigas comida: yo preparo la cena». ¿Qué pide la persona?', 'Que no lleves comida.', 'Que prepares la cena.', 'Que compres comida.'],
      ['«El sábado trabajo. Podemos vernos el domingo». ¿Qué día propone?', 'El domingo.', 'El sábado.', 'El viernes.'],
      ['«Estoy en la biblioteca, junto al parque». ¿Dónde está?', 'En la biblioteca.', 'En el parque.', 'En casa.']
    ],
    34: [
      ['Estas gafas son de nosotros. Son ___.', 'nuestras', 'nuestros', 'nuestro'],
      ['¿Este paraguas es de ti? ¿Es ___?', 'tuyo', 'tuya', 'tuyos'],
      ['Mi coche es rojo y el ___ (ella) es blanco.', 'suyo', 'suya', 'suyas']
    ]
  };
  for (const [id, rows] of Object.entries(added)) {
    const lesson = window['A2_LESSON_' + id];
    if (!lesson || !Array.isArray(lesson.questionBank)) continue;
    for (const [index, [text, answer, wrong1, wrong2]] of rows.entries()) {
      lesson.questionBank.push({id:`a2-src-${String(id).padStart(2, '0')}-practice-${String(index + 1).padStart(3, '0')}`,prompt:{ru:text,uk:text,en:text,es:text},answer,options:[answer,wrong1,wrong2]});
    }
  }
})();

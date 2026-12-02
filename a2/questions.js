'use strict';
const cards=[
{es:'¿Qué?',ru:'Что? Какой?',uk:'Що? Який?',en:'What?',meaning:'Pregunta por una cosa o información.',example:'¿Qué es esto?',trans:{ru:'Что это?',uk:'Що це?',en:'What is this?',es:'Pregunta por una cosa.'}},
{es:'¿Quién?',ru:'Кто?',uk:'Хто?',en:'Who?',meaning:'Pregunta por una persona.',example:'¿Quién es?',trans:{ru:'Кто это?',uk:'Хто це?',en:'Who is it?',es:'Pregunta por una persona.'}},
{es:'¿Dónde?',ru:'Где?',uk:'Де?',en:'Where?',meaning:'Pregunta por un lugar.',example:'¿Dónde está el museo?',trans:{ru:'Где находится музей?',uk:'Де знаходиться музей?',en:'Where is the museum?',es:'Pregunta por un lugar.'}},
{es:'¿De dónde?',ru:'Откуда?',uk:'Звідки?',en:'Where from?',meaning:'Pregunta por el lugar de origen.',example:'¿De dónde eres?',trans:{ru:'Откуда ты?',uk:'Звідки ти?',en:'Where are you from?',es:'Pregunta por el lugar de origen.'}},
{es:'¿Adónde?',ru:'Куда?',uk:'Куди?',en:'Where to?',meaning:'Pregunta por un destino.',example:'¿Adónde vas?',trans:{ru:'Куда ты идёшь?',uk:'Куди ти йдеш?',en:'Where are you going?',es:'Pregunta por un destino.'}},
{es:'¿Cuándo?',ru:'Когда?',uk:'Коли?',en:'When?',meaning:'Pregunta por el momento.',example:'¿Cuándo llegas?',trans:{ru:'Когда ты приедешь?',uk:'Коли ти приїдеш?',en:'When do you arrive?',es:'Pregunta por el momento.'}},
{es:'¿Cómo?',ru:'Как?',uk:'Як?',en:'How?',meaning:'Pregunta por el modo o el estado.',example:'¿Cómo estás?',trans:{ru:'Как ты?',uk:'Як ти?',en:'How are you?',es:'Pregunta por el estado.'}},
{es:'¿Por qué?',ru:'Почему?',uk:'Чому?',en:'Why?',meaning:'Pregunta por la causa.',example:'¿Por qué estudias español?',trans:{ru:'Почему ты изучаешь испанский?',uk:'Чому ти вивчаєш іспанську?',en:'Why are you learning Spanish?',es:'Pregunta por la causa.'}},
{es:'¿Para qué?',ru:'Зачем? Для чего?',uk:'Навіщо? Для чого?',en:'What for?',meaning:'Pregunta por la finalidad.',example:'¿Para qué estudias español?',trans:{ru:'Зачем ты изучаешь испанский?',uk:'Навіщо ти вивчаєш іспанську?',en:'What are you learning Spanish for?',es:'Pregunta por la finalidad.'}},
{es:'¿Cuál?',ru:'Какой? Который?',uk:'Який? Котрий?',en:'Which one?',meaning:'Pregunta por una elección.',example:'¿Cuál prefieres?',trans:{ru:'Какой ты предпочитаешь?',uk:'Який ти обираєш?',en:'Which one do you prefer?',es:'Pregunta por una elección.'}},
{es:'¿Cuánto?',ru:'Сколько?',uk:'Скільки?',en:'How much?',meaning:'Pregunta por una cantidad.',example:'¿Cuánto cuesta?',trans:{ru:'Сколько это стоит?',uk:'Скільки це коштує?',en:'How much does it cost?',es:'Pregunta por una cantidad.'}}
];
const ui={ru:{back:'← К урокам A2',title:'Тренажёр вопросительных слов',intro:'11 основных вопросов на испанском',flip:'Нажми, чтобы перевернуть',prev:'← Назад',next:'Далее →',spanish:'Испанский',translation:'Перевод',definition:'Пояснение',direction:'Поменять стороны',note:'На карточке — вопросительное слово и пример. Переверни её, чтобы увидеть перевод.'},uk:{back:'← До уроків A2',title:'Тренажер питальних слів',intro:'11 основних запитань іспанською',flip:'Натисни, щоб перевернути',prev:'← Назад',next:'Далі →',spanish:'Іспанська',translation:'Переклад',definition:'Пояснення',direction:'Поміняти сторони',note:'На картці — питальне слово та приклад. Переверни її, щоб побачити переклад.'},en:{back:'← Back to A2 lessons',title:'Question words trainer',intro:'11 essential Spanish question words',flip:'Tap to flip',prev:'← Back',next:'Next →',spanish:'Spanish',translation:'Translation',definition:'Explanation',direction:'Swap sides',note:'Each card has a question word and an example. Flip it to see the translation.'},es:{back:'← Volver a A2',title:'Entrenador de preguntas',intro:'11 palabras interrogativas esenciales',flip:'Pulsa para girar',prev:'← Atrás',next:'Siguiente →',spanish:'Español',translation:'Traducción',definition:'Explicación',direction:'Cambiar el lado inicial',note:'Cada tarjeta presenta una palabra interrogativa y un ejemplo. Gírala para ver la explicación.'}};
const $=id=>document.getElementById(id);let lang=new URLSearchParams(location.search).get('lang');if(!ui[lang])lang='ru';let index=0,flipped=false,reverse=true;
function render(){const c=cards[index],t=ui[lang],showTranslation=flipped!==reverse;document.documentElement.lang=lang;$('lang').value=lang;$('back').textContent=t.back;$('title').textContent=t.title;$('intro').textContent=t.intro;$('direction').textContent=t.direction;$('counter').textContent=(index+1)+' / '+cards.length;$('prev').textContent=t.prev;$('next').textContent=t.next;$('prev').disabled=index===0;$('next').disabled=index===cards.length-1;$('side').textContent=showTranslation?(lang==='es'?t.definition:t.translation):t.spanish;$('word').textContent=showTranslation?(lang==='es'?c.meaning:c[lang]):c.es;$('example').textContent=showTranslation?c.trans[lang]:c.example;$('hint').textContent=t.flip;$('card').setAttribute('aria-label',t.flip);$('note').textContent=t.note;}
const audioLabels={ru:{replay:'🔊 Слушать ещё раз',unavailable:'Озвучка недоступна. Проверьте настройки испанского голоса на устройстве.'},uk:{replay:'🔊 Слухати ще раз',unavailable:'Озвучення недоступне. Перевірте налаштування іспанського голосу на пристрої.'},en:{replay:'🔊 Listen again',unavailable:'Speech is unavailable. Check the Spanish voice settings on your device.'},es:{replay:'🔊 Escuchar de nuevo',unavailable:'La voz no está disponible. Revisa los ajustes de voz en español del dispositivo.'}};
function stopSpeech(){if('speechSynthesis' in window)window.speechSynthesis.cancel()}
function playSpanish(){
  const status=$('audio-status');status.textContent='';stopSpeech();
  if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){status.textContent=audioLabels[lang].unavailable;return}
  try{
    const synth=window.speechSynthesis,voices=synth.getVoices();
    const voice=voices.find(v=>/^es[-_]ES$/i.test(v.lang))||voices.find(v=>/^es(?:[-_]|$)/i.test(v.lang));
    if(voices.length&&!voice){status.textContent=audioLabels[lang].unavailable;return}
    const spoken=(cards[index].es+' '+cards[index].example).replace(/(^|[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ])sale(?=$|[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ])/gi,'$1sále');
    const utterance=new SpeechSynthesisUtterance(spoken);
    utterance.lang='es-ES';utterance.rate=.9;if(voice)utterance.voice=voice;
    utterance.onerror=e=>{if(e.error!=='interrupted'&&e.error!=='canceled')status.textContent=audioLabels[lang].unavailable};
    synth.speak(utterance);
  }catch(e){status.textContent=audioLabels[lang].unavailable}
}
function updateAudio(auto){const spanish=flipped===reverse;$('replay').hidden=!spanish;$('replay').textContent=audioLabels[lang].replay;$('audio-status').textContent='';stopSpeech();if(spanish&&auto)playSpanish()}
$('lang').onchange=e=>{lang=e.target.value;render();updateAudio(false)};
$('card').onclick=()=>{flipped=!flipped;render();updateAudio(true)};
$('direction').onclick=()=>{reverse=!reverse;flipped=false;render();updateAudio(true)};
$('prev').onclick=()=>{if(index>0){index--;flipped=false;render();updateAudio(true)}};
$('next').onclick=()=>{if(index<cards.length-1){index++;flipped=false;render();updateAudio(true)}};
$('replay').onclick=playSpanish;
render();updateAudio(false);

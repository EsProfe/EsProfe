"use strict";

/* Shared account entry point for the main platform. The public Supabase
   configuration is loaded from clase/supabase-config.js; access is guarded by
   Supabase Auth and RLS, never by a browser-side secret. */
(() => {
  const config = window.EsProfeSupabaseConfig;
  const client = config && window.supabase?.createClient ? window.supabase.createClient(config.url, config.publishableKey, { auth: { persistSession:true, autoRefreshToken:true, detectSessionInUrl:true } }) : null;
  let user = null, initialized = false;
  const listeners = new Set();
  const copy = {
    ru:{title:"Вход в личный курс",intro:"Регистрация пока бесплатна: сохраняйте прогресс, создавайте личный словарь и возвращайтесь к своим урокам. Чтобы перенести результаты этого сеанса, регистрируйтесь в этой вкладке.",email:"Электронная почта",password:"Пароль (минимум 8 символов)",signIn:"Войти",signUp:"Создать бесплатный профиль",signOut:"Выйти",switchToSignUp:"Нет профиля? Зарегистрироваться",switchToSignIn:"Уже есть профиль? Войти",consent:"Я согласен(-на) с обработкой данных для ведения учебного профиля.",checkMail:"Проверьте почту и подтвердите адрес — затем войдите в личный курс.",welcome:"Профиль открыт.",unavailable:"Сервис входа сейчас недоступен. Свободное обучение продолжает работать.",close:"Закрыть",account:"Аккаунт"},
    uk:{title:"Вхід до персонального курсу",intro:"Реєстрація поки безкоштовна: зберігайте прогрес, створюйте власний словник і повертайтеся до уроків. Щоб перенести результати цього сеансу, реєструйтеся в цій вкладці.",email:"Електронна пошта",password:"Пароль (щонайменше 8 символів)",signIn:"Увійти",signUp:"Створити безкоштовний профіль",signOut:"Вийти",switchToSignUp:"Немає профілю? Зареєструватися",switchToSignIn:"Уже є профіль? Увійти",consent:"Я погоджуюся на обробку даних для ведення навчального профілю.",checkMail:"Перевірте пошту й підтвердьте адресу, а потім увійдіть до персонального курсу.",welcome:"Профіль відкрито.",unavailable:"Сервіс входу зараз недоступний. Вільне навчання працює далі.",close:"Закрити",account:"Акаунт"},
    en:{title:"Sign in to your personal course",intro:"Registration is currently free: save your progress, build your own vocabulary and return to your lessons. Register in this tab to transfer this session’s results.",email:"Email",password:"Password (at least 8 characters)",signIn:"Sign in",signUp:"Create a free profile",signOut:"Sign out",switchToSignUp:"No profile yet? Register",switchToSignIn:"Already have a profile? Sign in",consent:"I agree to the processing of my data for my learning profile.",checkMail:"Check your email and confirm your address, then sign in to your personal course.",welcome:"Your profile is ready.",unavailable:"Sign-in is unavailable right now. Independent learning still works.",close:"Close",account:"Account"},
    es:{title:"Accede a tu curso personal",intro:"El registro es gratuito por ahora: guarda tu progreso, crea tu propio vocabulario y vuelve a tus lecciones. Regístrate en esta pestaña para transferir los resultados de esta sesión.",email:"Correo electrónico",password:"Contraseña (mínimo 8 caracteres)",signIn:"Entrar",signUp:"Crear un perfil gratuito",signOut:"Cerrar sesión",switchToSignUp:"¿Aún no tienes perfil? Regístrate",switchToSignIn:"¿Ya tienes perfil? Entra",consent:"Acepto el tratamiento de mis datos para gestionar mi perfil de aprendizaje.",checkMail:"Revisa tu correo y confirma la dirección; después entra en tu curso personal.",welcome:"Tu perfil está listo.",unavailable:"El acceso no está disponible ahora. El aprendizaje libre sigue funcionando.",close:"Cerrar",account:"Cuenta"}
  };
  const language = () => document.getElementById("language")?.value || "ru";
  const t = () => copy[language()] || copy.ru;
  const emit = () => { listeners.forEach(listener => listener(user)); document.dispatchEvent(new CustomEvent("esprofe:accountChanged", { detail:{user} })); };
  const setUser = next => { if (user?.id !== next?.id) { user = next || null; emit(); } };
  const failure = code => Object.assign(new Error(code), {code});
  async function ensureProfile(owner) { const {data,error}=await client.from("profiles").select("id").eq("id",owner.id).maybeSingle(); if(error)throw error; if(data)return; const result=await client.from("profiles").insert({id:owner.id,display_name:"",role:"student"}); if(result.error&&result.error.code!=="23505")throw result.error; }
  const recoveryCopy = {
    ru:{forgot:"Забыли пароль?",resetTitle:"Восстановление пароля",resetIntro:"Введите почту вашего профиля. Мы отправим ссылку для создания нового пароля.",send:"Отправить ссылку",sent:"Если профиль с этой почтой существует, мы отправили ссылку. Проверьте входящие и папку «Спам».",back:"Вернуться ко входу",newTitle:"Новый пароль",newIntro:"Придумайте новый пароль для вашего профиля.",newPassword:"Новый пароль (минимум 8 символов)",confirm:"Повторите пароль",save:"Сохранить пароль",mismatch:"Пароли не совпадают.",updated:"Пароль изменён. Вы можете продолжать обучение.",error:"Не удалось выполнить запрос. Попробуйте ещё раз или запросите новую ссылку."},
    uk:{forgot:"Забули пароль?",resetTitle:"Відновлення пароля",resetIntro:"Введіть пошту вашого профілю. Ми надішлемо посилання для створення нового пароля.",send:"Надіслати посилання",sent:"Якщо профіль із цією поштою існує, ми надіслали посилання. Перевірте вхідні та папку «Спам».",back:"Повернутися до входу",newTitle:"Новий пароль",newIntro:"Придумайте новий пароль для вашого профілю.",newPassword:"Новий пароль (щонайменше 8 символів)",confirm:"Повторіть пароль",save:"Зберегти пароль",mismatch:"Паролі не збігаються.",updated:"Пароль змінено. Ви можете продовжувати навчання.",error:"Не вдалося виконати запит. Спробуйте ще раз або замовте нове посилання."},
    en:{forgot:"Forgot password?",resetTitle:"Reset your password",resetIntro:"Enter your profile email. We will send a link to create a new password.",send:"Send reset link",sent:"If an account exists for this email, we sent a link. Check your inbox and spam folder.",back:"Back to sign in",newTitle:"New password",newIntro:"Choose a new password for your profile.",newPassword:"New password (at least 8 characters)",confirm:"Repeat password",save:"Save password",mismatch:"Passwords do not match.",updated:"Password updated. You can continue learning.",error:"The request could not be completed. Try again or request a new link."},
    es:{forgot:"¿Olvidaste tu contraseña?",resetTitle:"Recuperar contraseña",resetIntro:"Introduce el correo de tu perfil. Te enviaremos un enlace para crear una contraseña nueva.",send:"Enviar enlace",sent:"Si existe un perfil con este correo, hemos enviado un enlace. Revisa tu bandeja de entrada y spam.",back:"Volver a entrar",newTitle:"Nueva contraseña",newIntro:"Elige una nueva contraseña para tu perfil.",newPassword:"Nueva contraseña (mínimo 8 caracteres)",confirm:"Repite la contraseña",save:"Guardar contraseña",mismatch:"Las contraseñas no coinciden.",updated:"Contraseña actualizada. Puedes seguir aprendiendo.",error:"No se pudo completar la solicitud. Inténtalo de nuevo o solicita otro enlace."}
  };
  const rt=()=>recoveryCopy[language()]||recoveryCopy.ru;
  const recoveryKey="esprofe.passwordRecoveryUser";
  function markRecovery(id){try{if(id)sessionStorage.setItem(recoveryKey,id);else sessionStorage.removeItem(recoveryKey);}catch(_){}}
  function isMarkedRecovery(id){try{return !!id && sessionStorage.getItem(recoveryKey)===id;}catch(_){return false;}}
  async function requestPasswordReset(email) {
    if(!client)throw failure("unavailable");
    const {error}=await client.auth.resetPasswordForEmail(String(email||"").trim(),{redirectTo:window.location.origin+window.location.pathname});
    if(error)throw error;
  }
  let recoveryShownFor=null;
  function showRecoveryWhenReady(id) {
    if(!id || recoveryShownFor===id)return;
    recoveryShownFor=id;
    const show=()=>openPasswordRecovery();
    if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",show,{once:true});
    else setTimeout(show,0);
  }
  if(client)client.auth.onAuthStateChange((event,session)=>{
    if(event==="PASSWORD_RECOVERY" && session?.user){markRecovery(session.user.id);showRecoveryWhenReady(session.user.id);}
    if(event==="SIGNED_OUT"){markRecovery(null);recoveryShownFor=null;}
    setTimeout(()=>setUser(session?.user),0);
  });
  async function init() {
    if(initialized)return user;initialized=true;if(!client)return null;
    const {data,error}=await client.auth.getSession();if(error)throw error;
    setUser(data.session?.user);
    if(isMarkedRecovery(data.session?.user?.id))showRecoveryWhenReady(data.session.user.id);
    return user;
  }
  async function signIn(email,password) { if(!client)throw failure("unavailable"); const {data,error}=await client.auth.signInWithPassword({email,password}); if(error)throw error; setUser(data.user); await ensureProfile(data.user); document.dispatchEvent(new CustomEvent("esprofe:accountReady")); return user; }
  async function signUp(email,password) { if(!client)throw failure("unavailable"); const {data,error}=await client.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin+window.location.pathname}}); if(error)throw error; setUser(data.session?.user); if(data.session?.user){await ensureProfile(data.session.user);document.dispatchEvent(new CustomEvent("esprofe:accountReady"));} return {user:data.user,confirmationRequired:!data.session}; }
  async function signOut() { if(!client)return; const {error}=await client.auth.signOut({scope:"local"}); if(error)throw error; setUser(null); }
  async function verifiedOwner() { if(!client||!user)throw failure("signin"); const {data,error}=await client.auth.getUser(); if(error)throw error; if(!data.user||data.user.id!==user.id)throw failure("signin"); return data.user; }
  function validA1State(state) { return state && typeof state.progress==="object" && !Array.isArray(state.progress) && typeof state.profile==="object" && !Array.isArray(state.profile) && JSON.stringify(state).length<=240000; }
  async function loadA1State() { const owner=await verifiedOwner(); const {data,error}=await client.from("student_a1_state").select("progress,profile,updated_at,schema_version").eq("student_id",owner.id).maybeSingle(); if(error)throw error; return data||null; }
  async function saveA1State(state) { if(!validA1State(state))throw failure("state"); const owner=await verifiedOwner(); const row={student_id:owner.id,progress:state.progress,profile:state.profile,schema_version:1,updated_at:new Date().toISOString()}; const {error}=await client.from("student_a1_state").upsert(row,{onConflict:"student_id"}); if(error)throw error; return row; }
  function dialog() { let node=document.getElementById("studentAccountDialog"); if(node)return node; node=document.createElement("dialog"); node.id="studentAccountDialog"; node.className="student-account-dialog"; document.body.appendChild(node); return node; }
  function openPasswordRecovery() {
    const node=dialog(),labels=t(),r=rt();
    node.innerHTML=`<form method="dialog"><button class="student-account-close" aria-label="${labels.close}">×</button></form><h2>${r.newTitle}</h2><p>${r.newIntro}</p><form id="studentPasswordForm"><label>${r.newPassword}<input name="password" type="password" minlength="8" autocomplete="new-password" required></label><label>${r.confirm}<input name="confirm" type="password" minlength="8" autocomplete="new-password" required></label><button class="student-account-primary" type="submit">${r.save}</button></form><p class="student-account-status" role="status"></p>`;
    const form=node.querySelector("#studentPasswordForm"),status=node.querySelector(".student-account-status");
    form.addEventListener("submit",async event=>{
      event.preventDefault();
      if(form.elements.password.value!==form.elements.confirm.value){status.textContent=r.mismatch;return;}
      const submit=form.querySelector("button[type=submit]");submit.disabled=true;
      try{const {error}=await client.auth.updateUser({password:form.elements.password.value});if(error)throw error;markRecovery(null);recoveryShownFor=null;form.reset();node.innerHTML=`<form method="dialog"><button class="student-account-close" aria-label="${labels.close}">×</button></form><p role="status">${r.updated}</p>`;document.dispatchEvent(new CustomEvent("esprofe:accountReady"));}
      catch(_){status.textContent=r.error;submit.disabled=false;}
    });
    if(!node.open)node.showModal();
  }
  function open() {
    const node=dialog(); let mode="signin";
    const render=(status="")=>{
      const labels=t(),r=rt();
      if(user){
        node.innerHTML=`<form method="dialog"><button class="student-account-close" aria-label="${labels.close}">×</button></form><h2>${labels.account}</h2><p class="student-account-email"></p><button type="button" class="student-account-primary" id="studentAccountSignOut">${labels.signOut}</button><p class="student-account-status" role="status"></p>`;
        node.querySelector(".student-account-email").textContent=user.email||"";
        node.querySelector(".student-account-status").textContent=status;
        node.querySelector("#studentAccountSignOut").addEventListener("click",async()=>{try{await signOut();node.close();}catch(error){render(error.message);}});
        return;
      }
      if(mode==="reset"){
        node.innerHTML=`<form method="dialog"><button class="student-account-close" aria-label="${labels.close}">×</button></form><h2>${r.resetTitle}</h2><p>${r.resetIntro}</p><form id="studentResetForm"><label>${labels.email}<input name="email" type="email" autocomplete="email" required></label><button class="student-account-primary" type="submit">${r.send}</button></form><button type="button" class="student-account-link" id="studentResetBack">${r.back}</button><p class="student-account-status" role="status"></p>`;
        node.querySelector("#studentResetBack").addEventListener("click",()=>{mode="signin";render();});
        node.querySelector("#studentResetForm").addEventListener("submit",async event=>{event.preventDefault();const form=event.currentTarget,submit=form.querySelector("button[type=submit]"),message=node.querySelector(".student-account-status");submit.disabled=true;try{await requestPasswordReset(form.elements.email.value);message.textContent=r.sent;}catch(_){message.textContent=r.error;}finally{submit.disabled=false;}});
        return;
      }
      const registering=mode==="signup",action=registering?labels.signUp:labels.signIn;
      node.innerHTML=`<form method="dialog"><button class="student-account-close" aria-label="${labels.close}">×</button></form><h2>${labels.title}</h2><p>${labels.intro}</p><form id="studentAccountForm"><label>${labels.email}<input name="email" type="email" autocomplete="email" required></label><label>${labels.password}<input name="password" type="password" minlength="8" autocomplete="${registering?"new-password":"current-password"}" required></label>${registering?`<label class="student-account-consent"><input name="consent" type="checkbox" required> ${labels.consent}</label>`:""}<button class="student-account-primary" type="submit">${action}</button></form><button type="button" class="student-account-link" id="studentAccountSwitch">${registering?labels.switchToSignIn:labels.switchToSignUp}</button>${registering?"":`<button type="button" class="student-account-link" id="studentForgotPassword">${r.forgot}</button>`}<p class="student-account-status" role="status"></p>`;
      node.querySelector(".student-account-status").textContent=status;
      node.querySelector("#studentAccountSwitch").addEventListener("click",()=>{mode=registering?"signin":"signup";render();});
      node.querySelector("#studentForgotPassword")?.addEventListener("click",()=>{mode="reset";render();});
      node.querySelector("#studentAccountForm").addEventListener("submit",async event=>{event.preventDefault();const form=event.currentTarget,email=form.elements.email.value.trim(),password=form.elements.password.value,submit=form.querySelector("button[type=submit]");submit.disabled=true;try{const result=registering?await signUp(email,password):await signIn(email,password);render(registering&&result.confirmationRequired?labels.checkMail:labels.welcome);}catch(error){render(error.code==="unavailable"?labels.unavailable:error.message);}finally{submit.disabled=false;}});
    };
    render(); if(!node.open)node.showModal();
  }
  const analytics = Object.freeze({
    async isOwner(){if(!client || !user)return false;const {data,error}=await client.rpc("esprofe_analytics_is_owner");if(error)throw error;return data===true;},
    async record(args){if(!client)throw failure("unavailable");const {data,error}=await client.rpc("esprofe_analytics_record",args);if(error)throw error;return data;},
    async report(args){if(!client || !user)throw failure("signin");const {data,error}=await client.rpc("esprofe_analytics_report",args);if(error)throw error;return data;}
  });
  const feedback=Object.freeze({async request(args){if(!client||!user)throw failure('signin');const {data,error}=await client.rpc('esprofe_feedback_pilot',args);if(error)throw error;return data;}});
  window.EsProfeStudentAccount=Object.freeze({analytics,feedback,teaching:window.EsProfeTeaching?.create(client,{get user(){return user;}}),init,signIn,signUp,signOut,requestPasswordReset,loadA1State,saveA1State,open,get user(){return user;},get available(){return !!client;},subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn);}});
  document.addEventListener("DOMContentLoaded",()=>init().catch(()=>emit()),{once:true});
})();

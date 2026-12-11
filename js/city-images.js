'use strict';
/* Optional city photographs: local illustrations take priority. */
(function(){
  const titles={Santiago:'Santiago de Compostela',Vitoria:'Vitoria-Gasteiz',Zamora:'Zamora, Spain','Ávila':'Ávila, Spain',Guadalajara:'Guadalajara, Spain','Castellón':'Castellón de la Plana','Jaén':'Jaén, Spain','Cáceres':'Cáceres, Spain','Mérida':'Mérida, Spain',Requena:'Requena, Spain',Cartagena:'Cartagena, Spain',Lorca:'Lorca, Spain',Vera:'Vera, Spain',Jerez:'Jerez de la Frontera',Baeza:'Baeza, Spain',Linares:'Linares, Jaén',Adra:'Adra, Spain','Águilas':'Águilas, Murcia',Altea:'Altea, Spain',Alcoy:'Alcoy, Spain'};
  const selected={'Aranjuez':'Palacio Real de Aranjuez.jpg','Dénia':'Vista de Denia desde el castillo, España, 2022-07-13, DD 26-34 PAN.jpg','Antequera':'01 Antequera, Andalusia, Spain.jpg'};
  const photoTitle = city => { const name = city === city.toLocaleUpperCase('es') ? city.charAt(0) + city.slice(1).toLocaleLowerCase('es') : city; return titles[name] || name; };
  const label={ru:'Фотографии городов: авторы и лицензии',uk:'Світлини міст: автори й ліцензії',en:'City photographs: authors and licences',es:'Fotografías de ciudades: autores y licencias'};
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const plain=s=>(new DOMParser().parseFromString(s||'','text/html').body.textContent||'').trim().replace(/\s+/g,' ');
  const batches=(list,n)=>Array.from({length:Math.ceil(list.length/n)},(_,i)=>list.slice(i*n,(i+1)*n));
  async function api(endpoint,params){const q=new URLSearchParams({action:'query',format:'json',origin:'*',...params});const r=await fetch(endpoint+'?'+q);if(!r.ok)throw Error('city images unavailable');return r.json()}
  async function apply(root,lang){
    const nodes=[...root.querySelectorAll('[data-city-photo]')]; if(!nodes.length)return;
    try{
      const cityTitles=[...new Set(nodes.map(n=>photoTitle(n.dataset.cityPhoto)))];
      const responses=await Promise.all(batches(cityTitles,45).map(part=>api('https://en.wikipedia.org/w/api.php',{redirects:'1',prop:'pageimages',piprop:'thumbnail|name',pithumbsize:'300',titles:part.join('|')})));
      const found={};for(const data of responses){const redirects=Object.fromEntries([...(data.query?.normalized||[]),...(data.query?.redirects||[])].map(x=>[x.from,x.to]));const pages=Object.values(data.query?.pages||{});for(const original of cityTitles){let name=original;for(let i=0;i<4&&redirects[name];i++)name=redirects[name];let page=pages.find(p=>p.title===name);if(page?.thumbnail?.source&&page.pageimage)found[original]=page;}}
      const files=[...new Set([...Object.values(found).map(p=>'File:'+p.pageimage),...Object.values(selected).map(name=>'File:'+name)])];if(!files.length)return;
      const infoResponses=await Promise.all(batches(files,45).map(part=>api('https://commons.wikimedia.org/w/api.php',{prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'300',titles:part.join('|')})));
      const info={};for(const data of infoResponses)for(const p of Object.values(data.query?.pages||{})){const x=p.imageinfo?.[0],m=x?.extmetadata||{};if(!x||!m.LicenseShortName?.value||!m.Artist?.value||! /^(CC BY(?:-SA)? [0-9.]+|CC0|Public domain)$/i.test(plain(m.LicenseShortName.value)))continue;info[p.title.slice(5).replace(/ /g,'_')]={author:plain(m.Attribution?.value||m.Artist.value),license:plain(m.LicenseShortName.value),licenseUrl:(m.LicenseUrl?.value||'').replace(/^http:/,'https:'),thumbnail:x.thumburl,url:x.descriptionurl};}
      if(!root.isConnected)return;
      const credits=[];for(const node of nodes){let city=node.dataset.cityPhoto,p=found[photoTitle(city)];if(selected[city]){const special=info[selected[city].replace(/ /g,'_')];if(special?.thumbnail)p={pageimage:selected[city],thumbnail:{source:special.thumbnail}}}let meta=p&&info[p.pageimage.replace(/ /g,'_')];if(!p||!meta||!/^https:\/\/(?:upload|thumb)\.wikimedia\.org\//.test(p.thumbnail.source)||!/^https:\/\/commons\.wikimedia\.org\//.test(meta.url))continue;const img=document.createElement('img');img.src=p.thumbnail.source;img.alt='';img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';const fallback=[...node.childNodes];img.addEventListener('error',()=>node.replaceChildren(...fallback),{once:true});if(!node.isConnected)continue;if(node.hasAttribute('data-city-photo-header')){img.className='course-city-thumb';const a=document.createElement('a');a.href=meta.url;a.target='_blank';a.rel='noopener noreferrer';a.title=meta.author+' · '+meta.license;a.setAttribute('aria-label',city+': '+meta.author+' · '+meta.license);a.appendChild(img);node.replaceChildren(a)}else{node.replaceChildren(img);credits.push({city,...meta});}}
      if(credits.length){const details=document.createElement('details');details.className='course-image-credits';details.innerHTML=`<summary>${esc(label[lang]||label.ru)}</summary><ul>${credits.map(c=>`<li>${esc(c.city)}: ${esc(c.author)} · <a href="${esc(c.licenseUrl||c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.license)}</a> · <a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a></li>`).join('')}</ul>`;root.querySelector('.a1-route')?.append(details);}
    }catch(error){console.warn('City photographs unavailable',error)}
  }
  window.EsProfeCityImages={apply};
})();

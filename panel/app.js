/* ============================================================
   PANEL JAYE GROUP — v3 (12 correcciones)
   WhatsApp (n8n) + Páginas (Apps Script) · refresco 15 s
   ============================================================ */
const BASE='https://n8n-production-8a42.up.railway.app/webhook';
/* 09-12 James ("el panel está demasiado lento"; medido: 103 llamadas a n8n al abrir, la caja de España 5 veces a la vez y
   las confirmaciones de cada país 6 veces): UNA sola llamada en vuelo por ruta. Si la misma consulta GET a n8n ya va en
   camino, las demás se cuelgan de esa y reciben una copia de la misma respuesta. El ?t= de cada llamada no las distingue. */
(function(){ var enVuelo={}; var orig=window.fetch;
  window.fetch=function(u,o){ var url=typeof u==='string'?u:((u&&u.url)||''); var get=!o||!o.method||String(o.method).toUpperCase()==='GET';
    if(!get||url.indexOf(BASE)!==0) return orig.apply(this,arguments);
    var k=url.replace(/([?&])t=\d+(&|$)/,'$1').replace(/[?&]$/,'');
    if(!enVuelo[k]){ var p=orig.apply(this,arguments); enVuelo[k]=p; p.then(function(){ delete enVuelo[k]; },function(){ delete enVuelo[k]; }); }
    return enVuelo[k].then(function(r){ return r.clone(); });
  };
})();
const URL_CONV=BASE+'/leer-conversaciones';
const URL_HIST=BASE+'/historial';
const URL_PAUSA=BASE+'/pausar-activar';
const URL_RESP=BASE+'/responder';
/* Carmen (España, +34): sus chats, respuestas y pausas van por SUS webhooks, así lo que
   respondes sale por el WhatsApp de España y nunca por el de Chile */
const URL_CONV_CARMEN=BASE+'/carmen-conversaciones', URL_HIST_CARMEN=BASE+'/carmen-historial',
      URL_RESP_CARMEN=BASE+'/carmen-responder', URL_PAUSA_CARMEN=BASE+'/carmen-pausar';
/* 24-10: Inês (Portugal, +351): los chats viven en las mismas tablas que Carmen (historial y pausa por los mismos
   webhooks), pero la RESPUESTA del panel sale por el +351 con su propio flujo (seYj4DQTFmxQjT5R) */
const URL_RESP_INES=BASE+'/ines-responder';
/* 20-10: Carmen Rumanía. 27-10: el bot de Rumanía es IOANA (+40 376); estos webhooks ya existen (flujo lXLNAdHgndTw3c4z):
   chats con pais = 'RO' y la respuesta sale por el +40. Si fallan, el panel muestra vacío y sigue funcionando. */
const URL_CONV_CARMEN_RO=BASE+'/carmen-ro-conversaciones', URL_HIST_CARMEN_RO=BASE+'/carmen-ro-historial',
      URL_RESP_CARMEN_RO=BASE+'/carmen-ro-responder', URL_PAUSA_CARMEN_RO=BASE+'/carmen-ro-pausar';
/* 28-10: Lupita (WhatsApp México +52), flujo n8n 3GfiIPQSZd309fBo. Filtran pais='MX'. Responder no envía nada mientras
   Lupita no esté prendida (ENVIO_LISTO=false en n8n). */
const URL_CONV_LUPITA=BASE+'/lupita-mx-conversaciones', URL_HIST_LUPITA=BASE+'/lupita-mx-historial',
      URL_RESP_LUPITA=BASE+'/lupita-mx-responder', URL_PAUSA_LUPITA=BASE+'/lupita-mx-pausar';
/* 03-11: Zofia (WhatsApp Polonia +48). Los flujos de n8n todavía no existen: si el webhook falla, el panel muestra vacío. */
const URL_CONV_ZOFIA=BASE+'/zofia-pl-conversaciones', URL_HIST_ZOFIA=BASE+'/zofia-pl-historial',
      URL_RESP_ZOFIA=BASE+'/zofia-pl-responder', URL_PAUSA_ZOFIA=BASE+'/zofia-pl-pausar';
/* 11-11: la pestaña PERÚ pasó a ser GUATEMALA (James: "reemplaza Perú por Guatemala"). La llave interna "JamesPE"
   ahora es Ana Lucía (WhatsApp +502 3814 9621, historial en contactos_guatemala).
   11-11 (James: "si"): el chat de Ana Lucía va por SUS webhooks (flujo n8n zPg5diRD6oh71XwU), nunca por los de
   Chile/Colombia: lee contactos_guatemala, responde y manda fotos por el +502 y pausa en fin_contactos (lo que mira Ana Lucía). */
/* 13-11 James: el +57 322 es de API; el chat de Colombia tiene que salir COMPLETO. /co-historial devuelve el historial de Valentina
   más todo lo que escribió el cliente (fin_mensajes_in), lo haya procesado el bot o no, con una nota "Sistema" cuando no lo contestó. */
const URL_HIST_CO=BASE+'/co-historial';
/* ===== 13-11 James: NOTIFICACIONES DEL PANEL COMO APP (iPhone/Android/PC), una por cada venta nueva, sin WhatsApp =====
   El panel instalado en pantalla de inicio registra _sw.js (receptor; con guion bajo porque es un ayudante, no diseño) y guarda la suscripción del aparato en n8n (push-suscribir).
   El flujo "Avisos push · venta nueva" manda la notificación por Web Push. La llave pública VAPID es la de fin_push_config. */
const PUSH_VAPID='BO1VXYkg2s5ctkSwXuTO2HHdNBiEVvcTcIPAb36y-M5vYna2MHYvFr6ploeXhKDn-535WNPPcl9pW4Q5rNvkulc';
function _pushB64(s){ var p='='.repeat((4-s.length%4)%4), b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/')), a=new Uint8Array(b.length); for(var i=0;i<b.length;i++) a[i]=b.charCodeAt(i); return a; }
function pushSoportado(){ return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
function pushPintar(){ var b=document.getElementById('btnPush'); if(!b) return;
  var est=!pushSoportado()?'no':(Notification.permission==='granted'&&localStorage.getItem('jaye_push_ok')==='1')?'si':(Notification.permission==='denied'?'bloq':'pend');
  b.style.color=est==='si'?'#22c55e':(est==='bloq'?'#ef4444':'');
  b.title=est==='si'?'Avisos de ventas ACTIVOS en este aparato (toca para probar)':est==='bloq'?'Avisos bloqueados: habilítalos en los ajustes del navegador':est==='no'?'Este navegador no permite avisos. En iPhone: instala el panel en la pantalla de inicio (iOS 16.4+)':'Activar avisos de ventas en este aparato'; }
async function pushRegistrar(){ if(!('serviceWorker' in navigator)) return null; try{ var r=await navigator.serviceWorker.register('_sw.js',{scope:'./'}); await navigator.serviceWorker.ready; return r; }catch(e){ return null; } }
/* 13-11: cuando la activación falla en el aparato, el motivo se manda a n8n (fin_push_diag) para poder verlo sin tener el celular a la mano. */
function pushDiag(motivo){ try{ var ex={perm:(window.Notification&&Notification.permission)||'sin Notification', standalone:!!(navigator.standalone||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)), sw:'serviceWorker' in navigator, push:'PushManager' in window, url:location.href.slice(0,120), v:(document.querySelector('script[src*="app.js"]')||{}).src};
  fetch(BASE+'/push-suscribir',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({diag:motivo,etiqueta:localStorage.getItem('jaye_push_etq')||'',agente:navigator.userAgent.slice(0,200),extra:ex})}).catch(function(){}); }catch(e){} }
async function pushActivar(){
  if(!pushSoportado()){ pushDiag('no soportado'); toast(/iPhone|iPad/.test(navigator.userAgent)?'En iPhone: abre el panel desde el ícono de la pantalla de inicio (iOS 16.4 o más) y vuelve a tocar la campana.':'Este navegador no permite avisos.'); return; }
  try{
    var perm=await Notification.requestPermission(); if(perm!=='granted'){ pushDiag('permiso '+perm); pushPintar(); toast('No se dio permiso para avisos.'); return; }
    var reg=await pushRegistrar(); if(!reg){ pushDiag('sin registro sw'); toast('No pude registrar el receptor de avisos (_sw.js).'); return; }
    var sub=await reg.pushManager.getSubscription(); if(!sub) sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:_pushB64(PUSH_VAPID)});
    var et=(localStorage.getItem('jaye_push_etq')||''); if(!et){ et=prompt('¿Cómo llamo a este aparato? (ej. iPhone James)','iPhone James')||'aparato'; localStorage.setItem('jaye_push_etq',et); }
    var r=await fetch(BASE+'/push-suscribir',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sub:sub.toJSON(),etiqueta:et,agente:navigator.userAgent.slice(0,200)})});
    var j=await r.json().catch(function(){return {};});
    if(j&&j.ok){ localStorage.setItem('jaye_push_ok','1'); pushPintar(); toast('Avisos activados en "'+et+'". Te llega uno por cada venta nueva.'); }
    else { pushDiag('n8n no guardó: '+JSON.stringify(j).slice(0,150)); toast('No se pudo guardar la suscripción. Inténtalo otra vez.'); }
  }catch(e){ pushDiag('error: '+String(e&&e.message||e).slice(0,200)); toast('No se pudo activar: '+String(e&&e.message||e).slice(0,80)); }
}
/* 13-11 (James: "3 ventas entraron, nada de aviso"): al abrir el panel se manda un PULSO con el estado real del aparato
   (permiso, instalado o no, suscripción viva y a qué buzón apunta) para poder diagnosticar sin tener el celular a la mano. */
document.addEventListener('DOMContentLoaded',function(){ pushPintar();
  if(!pushSoportado()){ if(/iPhone|iPad/.test(navigator.userAgent)) pushDiag('pulso: iPhone sin soporte (no instalado o iOS viejo)'); return; }
  pushRegistrar().then(function(reg){ if(!reg){ pushDiag('pulso: sin service worker'); return; }
    reg.pushManager.getSubscription().then(function(s){
      pushDiag('pulso: '+(s?'suscrito · buzón …'+String(s.endpoint).slice(-24):'SIN suscripción')+' · permiso '+Notification.permission+' · ok='+(localStorage.getItem('jaye_push_ok')||'0'));
      if(!s&&localStorage.getItem('jaye_push_ok')==='1'){ localStorage.removeItem('jaye_push_ok'); pushPintar(); } }); }); });
const URL_CONV_ANA=BASE+'/ana-gt-conversaciones', URL_HIST_ANA=BASE+'/ana-gt-historial',
      URL_RESP_ANA=BASE+'/ana-gt-responder', URL_PAUSA_ANA=BASE+'/ana-gt-pausar', URL_IMG_ANA=BASE+'/ana-gt-imagen';
function paisBotWA(c){ return c&&c.bot==='JamesPE'?'GT':((c&&c.loc)||'CL'); }
/* 11-11: un mismo teléfono puede tener chat en Chile/Colombia y con Ana Lucía (el de James): en la pestaña Guatemala se toma
   el de Ana Lucía; en las demás, el que no es de Ana Lucía (igual que antes). */
function convDeTel(tel){ const gt=(typeof fBot!=='undefined'&&fBot==='JamesPE');
  return convos.find(x=>x.tel===tel&&((x.bot==='JamesPE')===gt))||convos.find(x=>x.tel===tel); }
/* 28-10: México como Rumanía. PENDIENTE: México todavía no tiene bot de WhatsApp (nombre por definir con James):
   cuando exista se agregan aquí sus 4 webhooks (/<bot>-mx-conversaciones, -historial, -responder, -pausar). */
const URL_VENTAS=BASE+'/ventas';
const URL_APROBAR=BASE+'/aprobar-pedido';
const URL_EDITARWA=BASE+'/editar-pedido-wa';
const URL_IMG='https://web-production-a5adc.up.railway.app/api/jaye/enviar-imagen';
const URL_HUELLAS=BASE+'/leer-huellas';
const URL_PEDWEB=BASE+'/leer-pedidos-web';   // pedidos de pagina desde Postgres (no Google)
const URL_PEDLANDING=BASE+'/leer-pedidos-landing'; // pedidos de las landings nuevas (bot 'Camila Web')
const URL_EDITPED=BASE+'/editar-pedido-web'; // guardar edicion de un pedido de pagina (datos + estado)
const URL_ABANDONADOS=BASE+'/leer-abandonados'; // abandonados desde Postgres (no Google)
const URL_GENCOPY=BASE+'/generar-copy'; // creador de anuncios: genera copys con IA (Claude)
const URL_BUSCAGEO=BASE+'/buscar-geo'; // buscador de ubicaciones de Meta (ciudades/regiones)
const URL_ASESORCAMP=BASE+'/asesor-campana'; // asesor: recomienda qué hacer con una campaña existente
const URL_DETALLE=BASE+'/detalle-campana'; // detalle de una campaña (todos sus anuncios)
const URL_LEERVIS=BASE+'/leer-visitas'; // visitas de TODAS las páginas desde Postgres (no Google) — cualquier página nueva aparece sola
const URL_MONTAR=BASE+'/montar-campana'; // motor: sube la campaña/anuncios a Meta
const URL_SUBVID=BASE+'/subir-video'; // sube el video en binario (streaming, sin reventar memoria) y devuelve video_id
window.huellaMap={};
async function cargarHuellas(){
  try{
    const r=await fetch(URL_HUELLAS); const arr=await r.json();
    const m={}; (Array.isArray(arr)?arr:[]).forEach(h=>{ if(h&&h.tel8) m[h.tel8]=h; });
    try{ const rc=await fetch(BASE+'/leer-huellas-co?t='+Date.now(),{cache:'no-store'}); const jc=await rc.json();
      ((jc&&jc.huellas)||[]).forEach(h=>{ if(h&&h.tel10) m['co'+h.tel10]=h; }); }catch(e){}
    /* 28-10 James: huella de ESPAÑA aparte (flujo VRYF9q29O7p9VhXo, vista huella_es): clave 'es'+9 dígitos, no se mezcla con Chile */
    try{ const re=await fetch(BASE+'/leer-huellas-es?t='+Date.now(),{cache:'no-store'}); const je=await re.json();
      ((je&&je.huellas)||[]).forEach(h=>{ if(h&&h.tel9) m['es'+h.tel9]=Object.assign({es:1},h); }); }catch(e){}
    /* 13-11 James: "en el panel de aprobación no me aparece la huella" (México). Flujo 4O6hZjMBVlFm4uTe, clave 'mx'+10 dígitos */
    try{ const rm=await fetch(BASE+'/leer-huellas-mx?t='+Date.now(),{cache:'no-store'}); const jm=await rm.json();
      ((jm&&jm.huellas)||[]).forEach(h=>{ if(h&&h.tel10) m['mx'+h.tel10]=h; }); }catch(e){}
    window.huellaMap=m;
    if(typeof refrescarAprob==='function') refrescarAprob();
    else if(typeof renderAprobar==='function') renderAprobar();
  }catch(e){}
}
function huellaBadge(tel){
  var _d=String(tel||'').replace(/\D/g,'');
  var _es=(_d.length===11&&_d.indexOf('34')===0)||(_d.length===9&&/^[67]/.test(_d));
  var _mx=(_d.length===12&&_d.indexOf('52')===0)||(_d.length===13&&_d.indexOf('521')===0);
  var k=(_d.length===12&&_d.indexOf('57')===0)?'co'+_d.slice(-10):_mx?'mx'+_d.slice(-10):_es?'es'+_d.slice(-9):_d.slice(-8); if(!k) return '';
  var h=(window.huellaMap||{})[k];
  var rc, sym, t;
  if(!h || (h.es && h.risk_label==='Sin historial')){ rc='#9aa4b2'; sym='+'; t='Cliente nuevo (sin historial)'; }
  else {
    rc={'Segura':'#1d9e75','Probable':'#caa000','Riesgosa':'#e24b4a','Crítica':'#b71c1c'}[h.risk_label] || ((+h.n_dev||0)>0?'#e24b4a':'#8a93a0');
    sym=(h.risk_label==='Segura' && (+h.n_dev||0)===0)?'✓':'!'; t='Ver alerta del cliente';
  }
  return '<button class="hbtn" onclick="event.stopPropagation();verHuella(this,\''+k+'\')" title="'+t+'" style="border:0;cursor:pointer;width:19px;height:19px;border-radius:50%;background:'+rc+';color:#fff;font-weight:700;font-size:12px;line-height:1;display:inline-flex;align-items:center;justify-content:center;padding:0;margin-left:6px;vertical-align:middle">'+sym+'</button>';
}
function cerrarHuella(){var e=document.getElementById('huellaPop'); if(e) e.remove();}
function verHuella(btn,k){
  cerrarHuella();
  var h=(window.huellaMap||{})[k];
  var dark=document.body.classList.contains('dark')||document.documentElement.classList.contains('dark');
  var bg=dark?'#1b2330':'#fff', bd=dark?'#33415a':'#d8dee8', tx=dark?'#e8edf4':'#1a2433', sub=dark?'#9fb0c6':'#5a6470';
  var d=document.createElement('div'); d.id='huellaPop';
  d.style.cssText='position:fixed;z-index:99999;width:250px;background:'+bg+';border:1px solid '+bd+';border-radius:12px;box-shadow:0 12px 34px rgba(0,0,0,.28);padding:12px 14px;font-size:12.5px;color:'+sub;
  if(!h){
    d.innerHTML='<div style="font-weight:700;margin-bottom:7px;color:'+tx+';display:flex;align-items:center;gap:7px"><span style="width:9px;height:9px;border-radius:50%;background:#9aa4b2;display:inline-block"></span>Cliente nuevo</div>'
      +'<div>Sin historial en tu tienda ni en Dropi. Es la <b style="color:'+tx+'">primera vez</b> que te pide.</div>';
  } else if(h.es){
    /* España: solo nuestra huella (Dropi PRO no tiene huella de plataforma) */
    var ce={'Segura':'#1d9e75','Riesgosa':'#e24b4a'}[h.risk_label]||'#9aa4b2', npe=+h.n_ped||0, nee=+h.n_ent||0, nde=+h.n_dev||0;
    d.innerHTML='<div style="font-weight:700;margin-bottom:9px;color:'+tx+';display:flex;align-items:center;gap:7px"><span style="width:9px;height:9px;border-radius:50%;background:'+ce+';display:inline-block"></span>'+(h.risk_label==='Sin historial'?'Cliente nuevo':h.risk_label)+' · España</div>'
      +'<div style="margin-bottom:6px">Con nosotros: <b style="color:'+tx+'">'+npe+' pedidos</b> · <b style="color:#1d9e75">'+nee+' entregados</b> · <b style="color:'+(nde>0?'#d8472e':'#1d9e75')+'">'+nde+' rehusados/devueltos</b></div>'
      +(h.risk_label==='Riesgosa'?'<div style="color:#d8472e;font-weight:700">Solo con PAGO ANTICIPADO. Contra entrega no.</div>':h.risk_label==='Segura'?'<div>Ya recibió con nosotros sin devolver.</div>':'<div>Sus pedidos todavía no se han entregado.</div>');
  } else {
    var rc={'Segura':'#1d9e75','Probable':'#caa000','Riesgosa':'#d8782e','Crítica':'#e24b4a'}[h.risk_label]||'#8a93a0';
    var np=+h.n_ped||0,nd=+h.n_dev||0,dt=+h.dropi_total||0,dd=+h.dropi_dev||0;
    d.innerHTML='<div style="font-weight:700;margin-bottom:9px;color:'+tx+';display:flex;align-items:center;gap:7px"><span style="width:9px;height:9px;border-radius:50%;background:'+rc+';display:inline-block"></span>'+(h.risk_label||'Cliente')+(h.buyer_type?(' · '+h.buyer_type):'')+'</div>'
      +'<div style="margin-bottom:6px">Tu tienda: <b style="color:'+tx+'">'+np+' pedidos</b> · <b style="color:'+(nd>0?'#d8472e':'#1d9e75')+'">'+nd+' devol.</b></div>'
      +'<div>Dropi (plataforma): <b style="color:'+rc+'">'+(h.risk_label||'?')+'</b><br>'+dt+' pedidos · <b style="color:'+(dd>0?'#d8472e':'#1d9e75')+'">'+dd+' devoluciones</b></div>';
  }
  document.body.appendChild(d);
  var r=btn.getBoundingClientRect(); var W=250, H=d.offsetHeight||130;
  var left=r.right+8;                       /* al lado derecho del icono */
  var top=r.top + r.height/2 - H/2;          /* centrado verticalmente con el icono */
  if(left+W>window.innerWidth-6) left=r.left-W-8;   /* sin espacio a la derecha -> a la izquierda */
  if(left<6) left=6;
  if(top<6) top=6;
  if(top+H>window.innerHeight-6) top=window.innerHeight-H-6;
  d.style.top=top+'px'; d.style.left=left+'px';
}
document.addEventListener('click',function(e){ if(!e.target.closest('.hbtn') && !e.target.closest('#huellaPop')) cerrarHuella(); });
window.addEventListener('scroll',cerrarHuella,true);

/* ---------- Aprobación de pedidos (solo lo aprobado se monta en Dropi) ---------- */
function pnameId(p){ p=(p||'').toLowerCase(); if(p.includes('extract'))return 0; if(p.includes('shilajit'))return 113699; if(p.includes('tornado')||p.includes('drainpro'))return 69746; if(p.includes('nad'))return 120370; return 0; }
function keyPag(o){ return 'pag:'+o.pagina+':'+o.fila; }
function keyWa(o){ return 'wa:'+String(o.tel||'').slice(-8)+'|'+pnameId(o.prod)+'|'+String(o.fecha||'').split(',')[0]; }
/* 23-12 (James: "ese panel sigue demasiado lento"): aprobSet/rechazSet/dudSet/noDudSet LEÍAN y descifraban el JSON de localStorage
   en CADA llamada, y esAprobado/esRechazado se llaman dos veces por venta, en cada país, cada vez que se calculan las bolitas o las
   tablas: miles de lecturas por redibujo (380 ms cada vuelta en el PC, varias veces más en el celular). Ahora cada lista tiene una
   copia en memoria: guardarSet la renueva al escribir y, si OTRA pestaña del panel cambia la lista (evento storage), se tira la copia.
   Las funciones *Set() devuelven una copia nueva (quien la pide la modifica y luego llama a guardarSet), igual que antes. */
var _setsCache={};
function _leerSet(n){ var c=_setsCache[n]; if(c) return c; try{ c=new Set(JSON.parse(localStorage.getItem(n)||'[]')); }catch(e){ c=new Set(); } _setsCache[n]=c; return c; }
window.addEventListener('storage',function(e){ if(!e||e.key===null) _setsCache={}; else delete _setsCache[e.key]; });
function aprobSet(){ return new Set(_leerSet('jaye_aprob')); }
function rechazSet(){ return new Set(_leerSet('jaye_rechaz')); }
function guardarSet(n,s){ _setsCache[n]=new Set(s); try{ localStorage.setItem(n, JSON.stringify([...s])); }catch(e){} }
function esAprobado(k){ return _leerSet('jaye_aprob').has(k); }
function esRechazado(k){ return _leerSet('jaye_rechaz').has(k); }
/* DUDOSAS a mano (James 16-09): "que yo mismo las pueda pasar". jaye_dud = las que
   el mando a Dudosas; jaye_nodud = las que el devolvio a Pendientes aunque el revisor
   las tenga en rojo. La verdad vive en el servidor (pedidos_dudosos) y se baja con
   los aprobados, para que se vea igual en el celular y en el computador. */
function dudSet(){ return new Set(_leerSet('jaye_dud')); }       /* 23-12: copia en memoria, ver _leerSet */
function noDudSet(){ return new Set(_leerSet('jaye_nodud')); }
function marcarDudosa(k){
  var d=dudSet(); d.add(k); guardarSet('jaye_dud',d);
  var n=noDudSet(); if(n.delete(k)) guardarSet('jaye_nodud',n);
  var a=aprobSet(); if(a.delete(k)) guardarSet('jaye_aprob',a);   // 10-11: si estaba aprobada, deja de estarlo (el servidor también la quita)
  if(typeof toast==='function') toast('Pasó a Dudosas');
  refrescarAprob();
  fetch(URL_APROBAR,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:k,accion:'dudosa'})}).catch(function(){});
}
function quitarDudosa(k){
  var n=noDudSet(); n.add(k); guardarSet('jaye_nodud',n);
  var d=dudSet(); if(d.delete(k)) guardarSet('jaye_dud',d);
  if(typeof toast==='function') toast('Volvió a Pendientes');
  refrescarAprob();
  fetch(URL_APROBAR,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:k,accion:'quitar-dudosa'})}).catch(function(){});
}
/* 21-12 (James: "el panel está demasiado lento"): cada cargador compara la respuesta con la anterior y, si es la
   misma, no vuelve a procesar ni a dibujar. Medido antes del cambio: el navegador quedaba trabado unos 8 s de cada
   minuto redibujando todas las tablas (aprobaciones 2,8 s cada 30 s, ventas 1,1 s y conversaciones 1,2 s cada 60 s)
   aunque nada hubiera cambiado. Los datos siguen completos y se piden con la misma frecuencia: solo se ahorra el dibujo. */
var _firmas={};
function _sinCambio(clave,texto){ var f=String(texto); if(_firmas[clave]===f) return true; _firmas[clave]=f; return false; }
async function sincronizarAprob(){
  /* la verdad vive en el servidor: así ves lo mismo desde el celular y el computador */
  try{
    const r=await fetch(BASE+'/leer-aprobados',{cache:'no-store'});
    if(!r.ok) return;
    const _txtA=await r.text();
    if(_sinCambio('aprobados',_txtA)) return;   /* 21-12: nadie aprobó ni rechazó nada desde la última vez: no se redibuja */
    const j=JSON.parse(_txtA);
    const claves=(j.aprobados||j.keys||[]).map(String);
    if(claves.length) guardarSet('jaye_aprob', new Set(claves));
    /* Los ELIMINADOS también se bajan del servidor. Antes vivían solo en el
       localStorage del aparato: si la llave se borraba en el servidor, ese teléfono
       seguía escondiendo la venta para siempre (pasó con Maria Grandon el 3-09). */
    if(Array.isArray(j.rechazados)) guardarSet('jaye_rechaz', new Set(j.rechazados.map(String)));
    if(Array.isArray(j.dudosos)) guardarSet('jaye_dud', new Set(j.dudosos.map(String)));
    if(Array.isArray(j.nodudosos)) guardarSet('jaye_nodud', new Set(j.nodudosos.map(String)));
    refrescarAprob();
  }catch(e){}
}
function refrescarAprob(){ if(typeof renderPedidosWeb==='function') renderPedidosWeb(); if(typeof renderVentasWA==='function') renderVentasWA(); if(typeof renderVentasBot==='function') renderVentasBot(); if(typeof renderAprobar==='function') renderAprobar(); if(typeof renderAprobarPais==='function') renderAprobarPais(); }
function aprobar(k){
  var a=aprobSet(); a.add(k); guardarSet('jaye_aprob',a);
  var r=rechazSet(); if(r.delete(k)) guardarSet('jaye_rechaz',r);   // aprobar manda sobre rechazar
  var dd=dudSet(); if(dd.delete(k)) guardarSet('jaye_dud',dd);      // y sobre dudosa
  refrescarAprob();
  /* El servidor es el que manda: si no confirma, se reintenta y se avisa.
     Antes el error se tragaba en silencio y el pedido quedaba "Aprobado" sin montarse. */
  enviarAprob(k,'aprobar',2);
}
function enviarAprob(k,accion,intentos,rid){
  fetch(URL_APROBAR,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:k,accion:accion,venta_id:rid||''})})
    .then(function(res){
      if(!res.ok) throw new Error('HTTP '+res.status);
      if(typeof toast==='function') toast(accion==='aprobar' ? 'Aprobado ✓ — se monta en el próximo ciclo' : (accion==='eliminar' ? 'Eliminado ✓ — no se montará' : 'Listo ✓'));
    })
    .catch(function(){
      if(intentos>0){ setTimeout(function(){ enviarAprob(k,accion,intentos-1,rid); }, 2500); return; }
      /* se deshace el visto local para que NO te muestre aprobado algo que el servidor no tiene */
      var s=aprobSet(); s.delete(k); guardarSet('jaye_aprob',s);
      var s2=rechazSet(); if(accion==='eliminar'){ s2.delete(k); guardarSet('jaye_rechaz',s2); }
      refrescarAprob();
      if(typeof toast==='function') toast('⚠ No se pudo '+(accion==='eliminar'?'eliminar':'aprobar')+': sin conexión. Intenta otra vez.');
    });
}
function rechazar(k){ eliminar(k); }
/* ELIMINAR: saca el pedido de la lista, lo marca ELIMINADA y lo deja anotado
   para que el montador lo salte aunque algo lo vuelva a aprobar.
   OJO: va con reintentos y avisa si falla. Antes era fetch().catch(){}: el
   panel decia "Rechazado" aunque el servidor no se hubiera enterado, y el
   pedido se montaba igual. Asi se fue el de Flory. */
function eliminar(k,rid){
  if(typeof confirm==='function' && !confirm('¿Eliminar este pedido?\n\nNo se montará en Dropi y sale de la lista. Se puede deshacer.')) return;
  var r=rechazSet(); r.add(k); guardarSet('jaye_rechaz',r);
  var a=aprobSet(); if(a.delete(k)) guardarSet('jaye_aprob',a);
  refrescarAprob();
  enviarAprob(k,'eliminar',2,rid);
}
function deshacerRechazo(k){
  var r=rechazSet(); r.delete(k); guardarSet('jaye_rechaz',r);
  fetch(URL_APROBAR,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:k,accion:'quitar-rechazo'})}).catch(function(){});
  if(typeof toast==='function') toast('Rechazo deshecho — vuelve a Pendientes');
  refrescarAprob();
}
var BTN_APROB='background:var(--brand,#3056c9);color:#fff;border:0;border-radius:8px;padding:5px 12px;font-weight:700;font-size:12.5px;cursor:pointer';
/* Una venta marcada FALTA DIRECCION no se puede aprobar: primero se corrige la
   direccion con "Editar datos". Si sale a Dropi con "pendiente" vuelve devuelta
   y perdemos el flete (paso el 31-08 con Luis Perez). */
/* El estado se graba cuando entra la venta y ahi se queda. Si despues el
   inspector arregla la direccion, el estado sigue diciendo FALTA DIRECCION y el
   boton Aprobar no aparecia nunca: la venta quedaba trabada con una direccion
   que ya sirve (paso con Adriana el 07-09, "Jose Luis del Real 6, frente al
   colegio", 29.990 detenidos). Aca se vuelve a mirar la direccion de AHORA, con
   el mismo criterio del candado: numero de casa, o una referencia con que
   ubicarla. */
function dirSirve(d){
  var t=String(d||'').replace(/\((?:FALTA|falta)[^)]*\)/g,'').replace(/\[[^\]]*\]/g,'').trim();
  if(!t || t.length<8) return false;
  if(/^pendient|^por confirmar|^sin direccion|^no la dio|^desconocid|^por definir|^no indica|direccion pendiente/i.test(t)) return false;
  if(/(^|\b)(solicitar|preguntar|confirmar|contactar|verificar)\b/i.test(t)) return false;  // es un recado, no una direccion
  /* el retiro en sucursal no lleva numero de casa y es una entrega valida */
  if(/retir[ao]\s+en\s+sucursal|sucursal\s+(starken|blue)/i.test(t)) return true;
  /* 28-09: numero con letra pegada ("01625b", "12B", "340a") tambien es numero de casa.
     Antes "Cobquecura 01625b" (Juana, San Bernardo) quedaba en "Corregir direccion" sin boton Aprobar. */
  if(/\b\d{1,5}[a-z]?\b/i.test(t)) return true;
  if(/(casa|sitio|lote|manzana|mz|depto|departamento|parcela|block|bloc|torre|edificio)\s*\.?\s*n?°?\s*[a-z0-9]{1,4}\b/i.test(t)) return true;
  /* Asentamientos que POR DEFINICION no tienen numeracion: una toma, un
     campamento, una comunidad. Ahi el nombre propio del lugar ES la direccion
     -es la que el cartero y el repartidor usan-, asi que exigirle numero es
     trabar una venta que si se puede entregar. Se pide el nombre propio
     (dos palabras despues) para que un "vivo en una toma" suelto no pase.
     David Rodriguez, 06-09: dio "toma Tomas Alba Edison, sector Amanecer" y
     dijo que es la direccion que siempre usa y con la que le entregan. */
  if(/\b(toma|campamento|comunidad|poblaci[oó]n)\s+(de\s+)?[a-záéíóúñ0-9]{3,}\s+[a-záéíóúñ0-9]{2,}/i.test(t)) return true;
  /* "centro del pueblo" es una direccion de verdad en un pueblo chico: ahi el
     cartero sabe quien es cada quien y las casas no tienen numero. Carlos
     Villarroel, 08-09: "Carlos Condell s/n, en el centro del pueblo" en San
     Jose de la Mariquina — se trababa por no traer numero. */
  /* 16-11 James (Guatemala): en el campo GT las casas no tienen número; "Aldea X, a orilla del campo" ES la dirección.
     Alex (El Camán), Isabel (Cabañas), Feliciano (San Vicente Buenabaj) quedaban en "Corregir dirección". */
  if(/\b(aldea|caser[ií]o|cant[oó]n|auxiliatura|orilla|trocha|finca|parcelamiento)\b/i.test(t)) return true;
  return /(color|frente|cerca|al lado|contiguo|pasaje|esquina|porton|portón|reja|negocio|tienda|local|almacen|almacén|escuela|colegio|liceo|sede|iglesia|plaza|cancha|km|kilometro|kilómetro|camino|entrada|subida|bajada|puente|referencia|centro del|pleno centro|azul|verde|roja|rojo|amarill|blanca|blanco|cafe|café|gris|celeste|naranja|beige)/i.test(t);
}
/* Sin nombre la transportadora no entrega y Dropi ni siquiera acepta el pedido.
   El perfil de WhatsApp muchas veces trae el puro numero (08-09: la venta 828,
   Cargador en Penalolen, quedo un dia detenida). Mismo criterio que dirSirve:
   se mira el nombre de AHORA, asi que apenas lo corrigen con "Editar datos" el
   boton Aprobar vuelve solo. */
function nombreSirve(n){
  var t=String(n||'').trim();
  var letras=t.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g,'');
  if(letras.length<3) return false;
  return !/^(cliente|clienta|sin nombre|no lo dio|no indica|no dio|pendiente|por confirmar|desconocid[oa]?|anonimo|anonima|n\/a|na|senor|senora|sr|sra|srta|don|dona|usuario|whatsapp)$/i.test(t.replace(/[.]/g,''));
}
/* el boton para mover la venta entre Pendientes y Dudosas, a mano */
var BTN_DUD='border:1px solid #c62828;background:#fff;color:#c62828;border-radius:8px;padding:4px 9px;font-weight:700;font-size:11.5px;cursor:pointer;margin-left:4px';
var BTN_NODUD='border:1px solid #5f6368;background:#fff;color:#3c4043;border-radius:8px;padding:4px 9px;font-weight:700;font-size:11.5px;cursor:pointer;margin-left:4px';
function btnDud(k,dud){
  return dud ? '<button style="'+BTN_NODUD+'" title="Devolver a Pendientes" onclick="quitarDudosa(&quot;'+k+'&quot;)">↩ Pendiente</button>'
             : '<button style="'+BTN_DUD+'" title="Pasar a la pestaña Dudosas, sin borrarla" onclick="marcarDudosa(&quot;'+k+'&quot;)">⚠ Dudosa</button>';
}
/* 29-09 James: "ponme el boton para yo probarlas". Venta de PAGINA que el cliente ya
   confirmo y el inspector dejo en VERDE: se puede soltar sin esperar la hora. El
   webhook soltar-ya vuelve a revisar todo en el servidor y el montador sigue pidiendo
   VERDE; apretar el boton es la aprobacion de James. */
function soltarYa(k,id){
  if(typeof confirm==='function' && !confirm('¿Soltar esta venta ya, sin esperar la hora?\n\nEl cliente ya confirmó y el inspector la dejó en verde. Se monta en Dropi en el próximo ciclo (≈5 min).')) return;
  /* 28-10 James: "ponme el botón de soltar en España igual que Chile". En España y Portugal el montador (n8n) no espera
     la hora: la espera es solo del panel. Soltar = aprobar ya (la llave es: va a pedidos_aprobados y el montador la toma en ≤3 min). */
  /* 03-11: México NO va aquí: su montador espera la hora como Chile, así que pasa por el webhook soltar-ya (fin_soltar_ya) */
  if(/^(es|gt|co):/.test(String(k))){ aprobar(k); if(typeof toast==='function') toast('Soltada ✓ — se monta en '+(/^gt:/.test(String(k))?'Dropi Guatemala':(/^co:/.test(String(k))?'Dropi Colombia':'Dropi PRO'))+' en el próximo ciclo'); return; }
  fetch(BASE+'/soltar-ya',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({venta_id:String(id)})})
    .then(function(r){ return r.json(); })
    .then(function(j){
      if(j && (j.ok===true || j.ok==='true')){ aprobar(k); if(typeof toast==='function') toast('Soltada ✓ — se monta en el próximo ciclo'); }
      else if(typeof toast==='function') toast('⚠ '+((j&&j.error)||'No se pudo soltar'));
    })
    .catch(function(){ if(typeof toast==='function') toast('⚠ No se pudo soltar: sin conexión. Intenta otra vez.'); });
}
/* 10-10: por qué una venta APROBADA no sale a Dropi (pestaña Trabadas) */
function motivoTrab(x){
  var n=String(x.nivel||'').toUpperCase(), m;
  if(x.abono) m='Esperando el anticipo de $5.000: sale cuando lo pague';
  else if(n==='ROJO') m='El revisor la tiene en ROJO: revisa el motivo y avisa a Claude si igual debe salir';
  else if(n==='AMARILLO') m='El revisor la tiene en AMARILLO: falta corregir algo antes de montarla';
  else if(!n) m='Sin revisar todavía por el revisor';
  else m='Aprobada y en verde, pero no sale: avisa a Claude';
  return '<div style="font-size:11.5px;font-weight:800;color:#b71c1c;margin-bottom:4px;max-width:260px;white-space:normal">⛔ TRABADA · '+m+'</div>';
}
function celdaAprob(k,montadoHtml,rid,faltaDir,prog,enRevision,dud,creadoMs,soltarId){
  if(montadoHtml) return montadoHtml;
  /* 10-11 James: "dame botón dudoso" también en lo aprobado que aún no se monta: al pasarla a Dudosa se le quita la aprobación (no se monta) */
  if(esAprobado(k)) return '<span class="st st-rec"><i></i>Aprobado ⏳</span>'+btnDud(k,false);
  /* 25-09 James: "bloquea la aprobacion por una hora". Hasta ahora el reloj de
     espera era solo un letrero: el boton Aprobar estaba igual y se aprobaba a los
     pocos minutos. Ahora, antes de la hora, en vez del boton va el reloj, y al
     cumplirse relojEspera() pone los botones solo. El montador ademas no manda
     nada a Dropi antes de la hora aunque llegue una aprobacion vieja. */
  var _m = Number(creadoMs)>0 ? Math.floor((Date.now()-Number(creadoMs))/60000) : null;
  if(_m!==null && _m<ESPERA_MIN && !esRechazado(k)){
    var _luego = celdaAprob(k,montadoHtml,rid,faltaDir,prog,enRevision,dud,0);
    var _soltar = soltarId ? '<button class="b-apr" style="margin-left:6px;background:#b45309" title="El cliente confirmó y está en verde: se monta sin esperar la hora" onclick="soltarYa(&quot;'+k+'&quot;,&quot;'+soltarId+'&quot;)">⚡ Soltar ya</button>' : '';
    return '<span data-espera="'+Number(creadoMs)+'" data-luego="'+enAtributo(_luego)+'"><span class="st st-ab" style="background:#eef1f6;color:#3c4a5e"><i style="background:#7a8699"></i>⏳ faltan '+(ESPERA_MIN-_m)+' min</span>'+_soltar+'</span>';
  }
  if(esRechazado(k)) return '<span class="st st-ab"><i></i>Eliminado</span><button class="b-desh" onclick="deshacerRechazo(&quot;'+k+'&quot;)">Deshacer</button>';
  var mover=prog?'':btnDud(k,dud);
  if(faltaDir && enRevision) return '<span class="st st-ab" style="background:#eef1f6;color:#3c4a5e"><i style="background:#7a8699"></i>⏳ El inspector la está revisando</span>'+mover;
  if(faltaDir==='nom') return '<span class="st st-ab" style="background:#fdeaea;color:#a01818"><i style="background:#c62828"></i>Falta el nombre</span>'+mover;
  if(faltaDir) return '<span class="st st-ab" style="background:#fdeaea;color:#a01818"><i style="background:#c62828"></i>Corregir dirección</span>'+mover;
  if(prog) return '<span class="st st-ab" style="background:#fff3e2;color:#b45309"><i style="background:#d97706"></i>'+esc(prog.charAt(0).toUpperCase()+prog.slice(1))+'</span>';
  return '<button class="b-apr" onclick="aprobar(&quot;'+k+'&quot;)">✓ Aprobar</button>'+mover+'<button class="b-rech" title="Eliminar — sale de la lista y no se monta en Dropi" onclick="eliminar(&quot;'+k+'&quot;,&quot;'+(rid||'')+'&quot;)">🗑</button>';
}
/* 28-10 (5ª vuelta, James: "Rumanía se puso para aprobar y no estaba en verde"): la bolita VERDE del menú de países cuenta
   EXACTAMENTE las filas que muestran un botón para actuar ya (✓ Aprobar o ⚡ Soltar ya), con la misma lógica de celdaAprob.
   Antes dependía de que el inspector la marcara VERDE, y el inspector solo corre en Chile y España: en Portugal y Rumanía
   nunca había verde aunque la venta ya tuviera el botón Aprobar. Los mismos argumentos que celdaAprob. */
function sePuedeActuar(k,faltaDir,prog,creadoMs,soltarId){
  if(esAprobado(k)||esRechazado(k)) return false;
  var _m=Number(creadoMs)>0?Math.floor((Date.now()-Number(creadoMs))/60000):null;
  if(_m!==null&&_m<ESPERA_MIN) return !!soltarId;
  if(faltaDir||prog) return false;
  return true;
}

const PAGINAS=[
  {id:'shilajit', nombre:'Shilajit Ultra', url:'https://script.google.com/macros/s/AKfycbzhWqfMJVJiquBdOfOAqkgVFp9dHBphmpEk4CLd4woXSb4A9vIN_1iPq3PkjKKKHCusGQ/exec', color:'#0e8074'},
  {id:'drainpro', nombre:'DRAINPRO',      url:'https://script.google.com/macros/s/AKfycbwRayJ1bThod83lMlvOWSdE8MAedTPLbaxIcrDN301PYUk7SWZoen6pFE5rScYiuvra/exec', color:'#3060ea'}
];

const soloNum=t=>String(t||'').replace(/\D/g,'');
const esc=t=>String(t||'').replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]));
const fmtCLP=n=>'$'+Math.round(n).toLocaleString('es-CL');
const fmtCOP=n=>'$'+Math.round(n).toLocaleString('es-CO');
const fmtGS=n=>'Gs '+Math.round(n).toLocaleString('es-PY');
const numero=v=>{const n=parseFloat(String(v??'').replace(/[^\d.,-]/g,'').replace(/\./g,'').replace(',','.'));return isNaN(n)?0:n;};
/* 03-10 James: si el cliente YA PAGO el anticipo (estado "ABONO PAGADO"), lo que se le cobra al
   recibir es el precio MENOS 5.000 fijos (06-10 James: un solo número, antes 4.700). Es la misma cuenta que hace el montador en Dropi. */
const ANTICIPO_CLP=5000;
const anticipoPagado=o=>/abono pagado/i.test(String((o&&o.estado)||''));
const cobroCLP=(o,txt)=>{ if(!anticipoPagado(o)) return txt; const n=numero(txt); return n>ANTICIPO_CLP?fmtCLP(n-ANTICIPO_CLP):txt; };
const filaAnticipo=(o,txt)=>anticipoPagado(o)?'<div class="dl"><span class="k">Anticipo</span><span class="v" style="color:#1b7f3b;font-weight:800">PAGADO · se descuentan $5.000 del precio '+esc(String(txt))+'</span></div>':'';
const FLAG={CL:'flag-cl',CO:'flag-co',PY:'flag-py',ES:'flag-es',PT:'flag-pt',RO:'flag-ro',MX:'flag-mx',PL:'flag-pl',GT:'flag-gt'};   /* 28-10: México como Rumanía */
/* 26-11: México se sacó del panel una hora y volvió esa misma noche (James: "préndela, sí estaba dando positivo"). Queda como siempre. */
/* El bot del numero chileno se mostraba como 'Carlos' y el de logistica tambien:
   no habia forma de saber cual estabas mirando, y una regla que faltaba en uno se
   buscaba en el otro. La CLAVE interna sigue siendo Carlos (la usan los filtros);
   lo que cambia es solo el nombre que se ve. */
const BOTNOM={Carmen:'Carmen · España',CarmenRO:'Ioana · Rumanía',BotMX:'Lupita · México',BotPL:'Zofia · Polonia',JamesPE:'Ana Lucía · Guatemala',Carlos:'Camila · Chile',Logistica:'Laura · Logística',James:'Valentina · Colombia',Ramon:'Ramón · Paraguay',Redes:'Camila Redes · Chile'};
const BOTLOC={Carmen:'ES',CarmenRO:'RO',BotMX:'MX',BotPL:'PL',JamesPE:'GT',Carlos:'CL',Logistica:'CL',James:'CO',Ramon:'PY',Redes:'CL'};
const BOTCOLOR={Carmen:'linear-gradient(135deg,#aa151b,#e0a800)',CarmenRO:'linear-gradient(135deg,#002B7F,#FCD116)',BotMX:'linear-gradient(135deg,#006847,#CE1126)',BotPL:'linear-gradient(135deg,#DC143C,#8a0d26)',JamesPE:'linear-gradient(135deg,#4997D0,#2a6fa8)',Carlos:'linear-gradient(135deg,#0e8074,#3aa897)',Logistica:'linear-gradient(135deg,#d97706,#f0a94a)',James:'linear-gradient(135deg,#3060ea,#6a92f5)',Ramon:'linear-gradient(135deg,#7c4dd8,#a98aec)',Redes:'linear-gradient(135deg,#d8256b,#f0699b)'};
/* Konecta marca TODO pedido como canal "whatsapp", asi que el canal de verdad se
   cruza por el chat y llega aca dentro del nombre del bot. Sin sufijo = venta
   vieja, de antes del cruce: se muestra "Redes" a secas y no se inventa cual fue. */
const redNombre=r=>r==='ig'?'Instagram':r==='fb'?'Facebook':r==='com'?'Comentario':'Redes';
/* 06-11 James ("que muestre en venta de qué canal, así como Chile"): las ventas de redes de Portugal vienen con bot "Inês Redes FB/IG/Com" */
const redDeBot=b=>!/redes/i.test(b||'')?'':/\big\b|insta/i.test(b)?'ig':/\bfb\b|face|messen/i.test(b)?'fb':/\bcom\b|coment/i.test(b)?'com':'na';
/* la etiqueta solo aparece en las ventas de redes; en las de WhatsApp estorbaria */
const redBadge=o=>(o&&(o.bot==='Redes'||o.red))?'<span class="redchip red-'+(o.red||'na')+'">'+redNombre(o.red)+'</span>':'';
/* Logística no es otro bot con otra memoria: es el MISMO chat del cliente visto por
   el lado de Carlos. La conversación es una sola (Camila sigue leyendo todo); lo que
   cambia es qué se muestra en pantalla. */
const esVistaLog=()=>fBot==='Logistica';
/* los dos se llaman Carlos: en las tarjetas hay que distinguirlos */
const nomCorto=b=>b==='Logistica'?'Laura · Log.':BOTNOM[b].split(' ·')[0];
/* 20-10 (James): en la pestaña de España, Carmen muestra solo los chats +34; en la de Portugal, solo los +351 */
const convDelBot=b=>b==='Logistica'?convos.filter(c=>c.log):convos.filter(c=>c.bot===b&&(b!=='Carmen'||!esEU()||(c.sub||subDeTel(c.tel))===fPais));

let convos=[], ordenes=[], pedidosWeb=[], abandonadosWeb=[], visitasWeb=[], selTel=null;
let pedidosArchivo=[], visitasArchivo=[];   // meses ya archivados (solo Histórico)
let fBot='Carlos', fEst='todas', fPaisV='todas', fProdP='todos', tabConv='conv';
let fCanal='todos';                                   // (8) filtro de canal
let R={tipo:'hoy',desde:null,hasta:null};             // (9) rango de fechas
let Rconv={tipo:'7d',desde:null,hasta:null};          // rango de Conversaciones
let Rvis={tipo:'hoy',desde:null,hasta:null};          // rango de Visitas

/* ---------- fechas (con a. m./p. m.) ---------- */
function fechaOrden(f,h){
  const s=String(f||'').trim(); let d=null;
  let m=s.match(/(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})/);
  if(m) d=new Date(+m[3],+m[2]-1,+m[1]);
  else { const iso=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if(iso) d=new Date(+iso[1],+iso[2]-1,+iso[3]); else { const t=Date.parse(s); if(!isNaN(t)) d=new Date(t); } }
  if(!d||isNaN(d)) return 0;
  const full=String(h||'')+' '+s;
  const hm=full.match(/(\d{1,2}):(\d{2})/);
  if(hm){
    let hh=+hm[1]; const mm=+hm[2];
    if(/p\.?\s?m/i.test(full) && hh<12) hh+=12;
    if(/a\.?\s?m/i.test(full) && hh===12) hh=0;
    d.setHours(hh,mm);
  }
  return d.getTime();
}
/* 02-10 (James): CADA PAÍS CUENTA SU DÍA CON SU HORA. España = Madrid, Chile = Santiago,
   Colombia = Bogotá. En el Resumen general cada venta cae en el día de SU país, y las
   gráficas mezcladas van con el día de Chile (donde está casi toda la venta).
   Antes todo se cortaba a la medianoche del computador (Bogotá) y, como las ventas de Chile
   se leían con su hora escrita, el "hoy" de Chile seguía juntando el día anterior hasta
   las 2 de la mañana de allá. Las ventas guardan el instante exacto (CREADO_MS). */
/* 20-10 (James): Portugal con SU hora (Lisboa, una hora menos que Madrid) */
const ZONA_ES='Europe/Madrid', ZONA_PT='Europe/Lisbon', ZONA_CL='America/Santiago', ZONA_CO='America/Bogota', ZONA_RO='Europe/Bucharest';
const ZONA_MX='America/Mexico_City';
const ZONA_PE='America/Guatemala';   /* 11-11: GUATEMALA (UTC-6, una hora menos que Bogotá). Antes Perú/Lima */
const ZONA_PL='Europe/Warsaw';   /* 03-11: Polonia (misma hora que Madrid) */   /* 28-10: México como Rumanía, con la hora de Ciudad de México */
/* 01-11 James ("las letras en grises oscuros no se notan, ponlas en blanco"): color de los ejes de las
   gráficas según el tema. En oscuro, claro; en claro, el gris de siempre. */
function _esOscuro(){ return document.documentElement.getAttribute('data-theme')==='dark'; }
function _colEje(){ return _esOscuro()?'#d5dce8':'#8a93a0'; }
function _colEjeY(){ return _esOscuro()?'#e6ebf3':'#5a6470'; }
/* 01-11 James ("estos botones no se ven bien", pastillas blancas en el modo oscuro): hay ~47 pastillas y
   botones con el color escrito a mano (style="background:#fff…", "faltan N min", canal, Al recibir…).
   En vez de tocar cada uno, un vigía arregla en oscuro todo lo que se pinte: fondo claro → fondo
   translúcido oscuro, y letra oscura → la misma pero aclarada. Guarda el original y lo devuelve en claro. */
(function(){
  function lum(c){ var m=String(c||'').match(/\d+(\.\d+)?/g); if(!m||m.length<3) return null; if(m[3]!==undefined&&+m[3]<0.5) return null;
    var v=m.slice(0,3).map(function(x){ x=+x/255; return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4); }); return .2126*v[0]+.7152*v[1]+.0722*v[2]; }
  function aclarar(c){ var m=String(c).match(/\d+/g); if(!m) return c; var r=m.slice(0,3).map(function(x){ return Math.round(+x+(255-x)*.8); }); return 'rgb('+r.join(',')+')'; }   /* casi blanco: James quiere que resalten */
  /* 09-12 James ("las letras en rojo sobre rojo: ¿cómo voy a identificar qué dice? nada"): dentro de una fila teñida,
     todo texto escrito en color oscuro (motivo del inspector #b71c1c, zona roja, #8a6100…) sin fondo propio pasa a casi
     blanco. Las pastillas con fondo propio se quedan como están (ya las arregla el vigía). Se deshace en claro. */
  function letrasClaras(tr){
    tr.querySelectorAll('[style*="color"]').forEach(function(e){
      if(e.dataset.oscTx) return; if(e.style.backgroundColor) return;
      var lc=lum(e.style.color); if(lc===null||lc>=0.5) return;
      e.dataset.oscTx=e.style.color; e.style.color=aclarar(e.style.color);
    });
  }
  function arreglar(root){
    if(!root||!root.querySelectorAll) return;
    var lista=root.querySelectorAll('[style*="background"]'); if(root.matches&&root.matches('[style*="background"]')) lista=[root].concat(Array.prototype.slice.call(lista));
    Array.prototype.forEach.call(lista,function(el){
      if(el.dataset.oscOk) return;
      var bg=el.style.backgroundColor, l=lum(bg); if(l===null||l<0.55) return;   /* solo fondos claros */
      el.dataset.oscOk='1'; el.dataset.oscBg=bg; el.dataset.oscFg=el.style.color||''; el.dataset.oscBd=el.style.borderColor||'';
      /* 09-12 James ("en oscuro no logro identificar la roja y la amarilla"): las filas del inspector (ROJO #fdecec / abono
         #fdecea, AMARILLO #fffaeb) no se aplanan a gris: en oscuro van con tinte del mismo color y una franja al borde. */
      var _m=String(bg).match(/\d+/g)||[], _r=+_m[0],_g=+_m[1],_b=+_m[2];
      if(el.tagName==='TR' && _r>=250 && _g<=238 && _b<=238){ el.style.backgroundColor='rgba(198,40,40,.30)'; el.style.boxShadow='inset 5px 0 0 #e53935'; el.dataset.oscSh='1'; letrasClaras(el); return; }
      if(el.tagName==='TR' && _r>=250 && _g>=245 && _b<=240){ el.style.backgroundColor='rgba(232,168,0,.26)'; el.style.boxShadow='inset 5px 0 0 #f0b429'; el.dataset.oscSh='1'; letrasClaras(el); return; }
      el.style.backgroundColor='rgba(255,255,255,.10)';
      var lf=lum(el.style.color); if(lf!==null&&lf<0.5) el.style.color=aclarar(el.style.color);
      if(el.style.borderColor&&lum(el.style.borderColor)>0.5) el.style.borderColor='rgba(255,255,255,.22)';
    });
  }
  function deshacer(){
    document.querySelectorAll('[data-osc-ok]').forEach(function(el){
      el.style.backgroundColor=el.dataset.oscBg; el.style.color=el.dataset.oscFg; el.style.borderColor=el.dataset.oscBd;
      if(el.dataset.oscSh){ el.style.boxShadow=''; delete el.dataset.oscSh; }
      el.querySelectorAll('[data-osc-tx]').forEach(function(e){ e.style.color=e.dataset.oscTx; delete e.dataset.oscTx; });
      delete el.dataset.oscOk; delete el.dataset.oscBg; delete el.dataset.oscFg; delete el.dataset.oscBd;
    });
  }
  function listo(){
    new MutationObserver(function(ms){ if(!_esOscuro()) return; ms.forEach(function(m){ m.addedNodes.forEach(function(n){ if(n.nodeType===1) arreglar(n); }); }); })
      .observe(document.body,{childList:true,subtree:true});
    new MutationObserver(function(){ if(_esOscuro()) arreglar(document.body); else deshacer(); })
      .observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    if(_esOscuro()) arreglar(document.body);
  }
  if(document.body) listo(); else document.addEventListener('DOMContentLoaded',listo);
})();
function zonaPanel(){ var p=(typeof fPais!=='undefined')?fPais:'todos'; return p==='ES'?ZONA_ES:p==='PT'?ZONA_PT:p==='RO'?ZONA_RO:p==='MX'?ZONA_MX:p==='PL'?ZONA_PL:p==='GT'?ZONA_PE:p==='CO'?ZONA_CO:ZONA_CL; }
/* el país de una venta, para el Resumen general (en una pestaña de país manda la del país) */
function zonaVenta(o){
  if(typeof fPais!=='undefined'&&fPais!=='todos') return zonaPanel();
  if(o&&o.sub==='RO') return ZONA_RO;          /* Rumanía (20-10) */
  if(o&&o.sub==='MX') return ZONA_MX;
  if(o&&o.sub==='PL') return ZONA_PL;          /* 03-11: Polonia */
  if(o&&(o.sub==='GT'||o.loc==='GT')) return ZONA_PE;   /* 09-11: Perú */          /* 28-10: México como Rumanía */
  if(o&&o.sub) return o.sub==='PT'?ZONA_PT:ZONA_ES;   /* España / Portugal */
  if(o&&o.loc==='CO') return ZONA_CO;
  return ZONA_CL;
}
/* una fecha escrita en hora de Chile ("02-10-2026, 10:34 p. m.") -> instante real */
function fechaChile(f,h){
  const t=fechaOrden(f,h); if(!t) return 0; const d=new Date(t);
  return _paredZona(d.getFullYear(),d.getMonth()+1,d.getDate(),d.getHours(),d.getMinutes(),ZONA_CL);
}
function _ymdZona(ts,z){ return _fDia(z).format(new Date(ts)); }
/* instante de las 00:00 del día y-m-d en la zona z (Date.UTC acomoda d<1 o d>31) */
/* instante de la hora h:mi del día y-m-d en la zona z (Date.UTC acomoda d<1 o d>31) */
/* RÁPIDO (James 02-10: "quedó muy pesada"): crear un Intl.DateTimeFormat cuesta mucho y se
   hacía por cada venta (miles por pintada). Ahora hay UNO por zona y los cortes del día se
   guardan 30 s. Pasó de ~1,5 s a pocos ms por pintada. */
const _fmtDia={}, _fmtPartes={}, _memoPared={};
function _fDia(z){ return _fmtDia[z]||(_fmtDia[z]=new Intl.DateTimeFormat('en-CA',{timeZone:z,year:'numeric',month:'2-digit',day:'2-digit'})); }
function _fPartes(z){ return _fmtPartes[z]||(_fmtPartes[z]=new Intl.DateTimeFormat('en-US',{timeZone:z,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})); }
function _paredZona(y,m,d,h,mi,z){
  const k=y+'|'+m+'|'+d+'|'+(h||0)+'|'+(mi||0)+'|'+z; if(_memoPared[k]!==undefined) return _memoPared[k];
  const g=Date.UTC(y,m-1,d,h||0,mi||0);
  const p={}; _fPartes(z).formatToParts(new Date(g)).forEach(x=>{p[x.type]=x.value;});
  return (_memoPared[k]=g-(Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute)-g));
}
function _medianocheZona(y,m,d,z){ return _paredZona(y,m,d,0,0,z); }
/* clave del día de un instante, con la fecha del país de la pestaña */
function claveDia(ts){ return _ymdZona(ts,zonaPanel()); }
function diaSemCorto(ts){ return new Date(ts).toLocaleDateString('es-CL',{weekday:'short',timeZone:zonaPanel()}); }
function diaNumero(ts){ return String(+_ymdZona(ts,zonaPanel()).slice(8)); }
const _memoIni={};
function inicioDia(off,zona){
  const z=zona||zonaPanel(), k=z+'|'+off, c=_memoIni[k], ahora=Date.now();
  if(c&&ahora-c.t<30000) return c.v;
  const p=_ymdZona(ahora,z).split('-'), v=_medianocheZona(+p[0],+p[1],+p[2]-off,z);
  _memoIni[k]={t:ahora,v:v}; return v;
}
function enRangoDe(ts,rg,zona){
  if(!ts) return false;
  const z=zona||zonaPanel();
  /* rango de fechas: los días elegidos van de 00:00 a 24:00 del país */
  if(rg.tipo==='fechas'&&rg.desde&&rg.hasta){
    const a=new Date(rg.desde), b=new Date(rg.hasta);
    return ts>=_medianocheZona(a.getFullYear(),a.getMonth()+1,a.getDate(),z)&&ts<_medianocheZona(b.getFullYear(),b.getMonth()+1,b.getDate()+1,z);
  }
  /* 27-10 (James): en el Resumen general el corte es por FECHA y la fecha la pone Colombia.
     Mientras en Bogotá sea 27, cada país muestra SU día 27 (00:00 a 24:00 de su hora): España no
     vuelve a 0 a las 6 p. m. de Bogotá, y lo que venda después (ya 28 en Madrid) sale mañana. */
  if(typeof fPais!=='undefined'&&fPais==='todos'&&zona){
    /* 30-10 (James): México va UNA HORA DETRÁS de Colombia. Con la fecha de Colombia, de 12 a 1 de la
       madrugada de Bogotá México saltaba a un día que allá no había empezado (marcaba 0 y su última hora
       se iba a "Ayer"). Para México la fecha la pone México: cierra a su medianoche (1 a. m. de Bogotá). */
    const cal=(z===ZONA_MX)?ZONA_MX:ZONA_CO;
    const ini=off=>_iniDiaCal(off,z,cal);
    if(rg.tipo==='hoy')  return ts>=ini(0)&&ts<ini(-1);
    if(rg.tipo==='ayer') return ts>=ini(1)&&ts<ini(0);
    if(rg.tipo==='7d')   return ts>=ini(6)&&ts<ini(-1);
    if(rg.tipo==='30d')  return ts>=ini(29)&&ts<ini(-1);
    if(rg.tipo==='mes'){ const p=_ymdZona(Date.now(),cal).split('-'); return ts>=_medianocheZona(+p[0],+p[1],1,z)&&ts<ini(-1); }
    return true;
  }
  if(rg.tipo==='hoy')  return ts>=inicioDia(0,z);
  if(rg.tipo==='ayer') return ts>=inicioDia(1,z)&&ts<inicioDia(0,z);
  if(rg.tipo==='7d')   return ts>=inicioDia(6,z);
  if(rg.tipo==='30d')  return ts>=inicioDia(29,z);
  if(rg.tipo==='mes')  return ts>=inicioMes(z);   /* 26-10 (James): "Este mes" = desde el 1 del mes del país */
  return true;
}
/* medianoche (hora del país z) del día que marca el calendario de la zona cal, corrido off días atrás */
function _iniDiaCal(off,z,cal){ const p=_ymdZona(Date.now(),cal).split('-'); return _medianocheZona(+p[0],+p[1],+p[2]-off,z); }
function inicioMes(z){ z=z||zonaPanel(); var p=_ymdZona(Date.now(),z).split('-'); return _medianocheZona(+p[0],+p[1],1,z); }
const enRango=ts=>enRangoDe(ts,R);
/* una venta en el rango, con el día de SU país (sirve igual en el Resumen general) */
const enRangoO=o=>enRangoDe(o.orden,R,zonaVenta(o));
const TXT_RANGO={hoy:'hoy',ayer:'ayer','7d':'últimos 7 días','30d':'últimos 30 días',mes:'este mes',fechas:'rango elegido'};
const rangoTxt=()=>TXT_RANGO[R.tipo]||'hoy';

/* ---------- WhatsApp: normalizadores ---------- */
function normConv(r){
  const tel=soloNum(r.TELEFONO);
  const bot=String(r.BOT||'').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  const modo=String(r.MODO||'bot').trim().toLowerCase();
  const esR=bot.includes('ramon'); const esJ=bot.includes('james');
  /* 20-10: Carmen Rumanía comparte las tablas de Carmen: un cliente +40 (o el bot "Carmen RO") es de Rumanía, nunca de España */
  const esCR=bot.includes('carmen')&&(/\bro\b|rumania|romania/.test(bot)||/^40\d{9}$/.test(tel));
  const esC=bot.includes('carmen')&&!esCR;
  const esL=bot.includes('lupita');   /* 28-10: Lupita = México, nunca Chile */
  const esZ=bot.includes('zofia');    /* 03-11: Zofia = Polonia, nunca Chile */
  /* 11-11: Perú → GUATEMALA. Los chats viejos de Perú (María o James con +51) ya no se muestran (vieja=true, se filtran).
     Guatemala = Ana Lucía o cualquier +502; usa la llave interna "JamesPE" (la pestaña de Guatemala). */
  const vieja=bot.includes('maria')||(esJ&&/^51\d{9}$/.test(tel));
  const esMa=bot.includes('ana')&&bot.includes('luc')||/^502[345]\d{7}$/.test(tel);
  return {n:r.NOMBRE||tel||'Sin nombre',tel,ultimo:r.ULTIMO_MENSAJE||'',hora:r.HORA||'',fecha:r.FECHA||'',vieja:vieja,
    orden:fechaOrden(r.FECHA,r.HORA),bot:esMa?'JamesPE':esZ?'BotPL':esL?'BotMX':esCR?'CarmenRO':esC?'Carmen':esR?'Ramon':esJ?'James':'Carlos',loc:esMa?'GT':esZ?'PL':esL?'MX':esCR?'RO':esC?'ES':esR?'PY':esJ?'CO':'CL',
    estado:modo==='agente'?'pausada':'activa',msgs:[],loaded:false,
    /* 24-10: país GUARDADO del chat de Carmen/Inês (Inês guarda PT aunque el teléfono sea +57 o +34) */
    sub:esC?(String(r.PAIS||'').toUpperCase()==='PT'||/^351/.test(tel)?'PT':'ES'):'',
    /* marcas que manda la consulta: si Carlos (logística) habló en este chat y su última línea */
    log:(r.LOGISTICA===true||r.LOGISTICA==='true'||r.LOGISTICA==='t'),ultLog:r.ULT_LOG||'',
    /* huella del último mensaje: si cambia, el historial cacheado ya no sirve */
    sig:String(r.FECHA||'')+'|'+String(r.HORA||'')+'|'+String(r.ULTIMO_MENSAJE||'')};
}
function parseHist(txt){
  if(!txt) return [];
  /* "Carlos (logistica)" va ANTES que "Carlos" en la lista: si no, se parte mal la etiqueta */
  /* Algunos flujos firman con un sufijo: "Carlos (logistica) · plantilla confirmacion_pedido:".
     Sin contemplarlo, esa linea NO abria mensaje nuevo y la plantilla se pegaba
     al globo anterior -por eso el chat mostraba a Camila atendiendo cuando la
     ultima que habia escrito era logistica. */
  /* el sufijo no puede comerse el "[" de la marca de tiempo, si no la hora
     "05:30" le sirve de dos puntos y el mensaje sale partido a la mitad */
  const _SUF='(?:\\s*·[^\\n:\\[]{0,60})?';
  const _ROL='(?:Cliente|Asistente|Ramón|Ramon|Carlos \\(logistica\\)|Carlos|James|Agente|Sistema)';
  const parts=String(txt).split(new RegExp('(?='+_ROL+_SUF+'\\s*(?:\\[[^\\]]*\\])?\\s*:)','g'));
  const out=[];
  /* las notas "Sistema:" ahora se muestran como aviso en la conversación (antes se ocultaban
     y cosas importantes como el link del anticipo quedaban invisibles) */
  const _sacaSistema=s=>{const notas=[];const limpio=String(s).replace(/\n?\s*Sistema\s*:([^\n]*)/g,(_,n)=>{if(n.trim())notas.push(n.trim());return '';}).trim();return {limpio,notas};};
  parts.forEach(p=>{p=p.trim();if(!p)return;
    const m=p.match(new RegExp('^('+_ROL+')'+_SUF+'\\s*(?:\\[([^\\]]*)\\])?\\s*:\\s*([\\s\\S]*)$'));
    if(m){const lbl=m[1],time=(m[2]||'').trim();
      if(lbl==='Sistema'){const b=m[3].trim();if(b)out.push({from:'sistema',text:b,time:time});return;}
      const {limpio,notas}=_sacaSistema(m[3]);
      const from=lbl==='Cliente'?'cliente':(lbl==='Agente'?'agente':(lbl==='Carlos (logistica)'?'logistica':'bot'));
      if(limpio)out.push({from,text:limpio,time:time});
      notas.forEach(n=>out.push({from:'sistema',text:n,time:''}));}
    else {const {limpio,notas}=_sacaSistema(p);if(limpio)out.push({from:'cliente',text:limpio,time:''});notas.forEach(n=>out.push({from:'sistema',text:n,time:''}));}
  });
  return out;
}

/* ---------- cargas ---------- */
async function cargarConvos(){
  try{
    /* 21-12: las 6 listas de chats se pedían UNA DETRÁS DE OTRA (Chile → Carmen → Carmen RO → Lupita → Zofia → Ana Lucía),
       7 s al abrir el panel. Ahora salen las 6 al mismo tiempo y se espera a la más lenta. Mismo orden de las filas y mismo
       tratamiento que antes; si un webhook falla o no existe, esa lista queda vacía y las demás siguen. */
    const _traer=(u,o)=>fetch(u,o).then(async r=>{ if(!r.ok) throw new Error(r.status); const j=await r.json(); return Array.isArray(j)?j:(j.body||[]); }).catch(()=>[]);
    const [_dCL,_dES,_dRO,_dMX,_dPL,_dGT]=await Promise.all([
      /* Chile es la lista principal: si falla, se aborta como antes (catch de abajo) y se conserva la lista anterior */
      fetch(URL_CONV).then(async r=>{ const j=await r.json(); return Array.isArray(j)?j:(j.body||[]); }),
      _traer(URL_CONV_CARMEN,{cache:'no-store'}),          /* 28-09: los chats de Carmen (España) viven en sus propias tablas */
      _traer(URL_CONV_CARMEN_RO,{cache:'no-store'}),       /* 20-10: Carmen Rumanía */
      _traer(URL_CONV_LUPITA,{cache:'no-store'}),          /* 28-10: Lupita México */
      _traer(URL_CONV_ZOFIA,{cache:'no-store'}),           /* 03-11: Zofia Polonia */
      _traer(URL_CONV_ANA+'?t='+Date.now(),{cache:'no-store'})   /* 11-11: Ana Lucía Guatemala */
    ]);
    let rows=_dCL.concat(_dES)
      .concat(_dRO.map(x=>Object.assign({},x,{BOT:'Carmen RO'})))
      .concat(_dMX.map(x=>Object.assign({},x,{BOT:'Lupita MX'})))
      .concat(_dPL.map(x=>Object.assign({},x,{BOT:'Zofia PL'})))
      .concat(_dGT.map(x=>Object.assign({},x,{BOT:'Ana Lucia GT'})));
    if(_sinCambio('convos',JSON.stringify(rows))) return;   /* 21-12: ningún chat se movió desde la última vez: no se redibuja la lista */
    const previo={}; convos.forEach(c=>{previo[c.bot+'|'+c.tel]={msgs:c.msgs,loaded:c.loaded,sig:c.sig};});   /* 11-11: por bot, por si el teléfono está en dos países */
    convos=rows.filter(r=>r&&r.TELEFONO).map(normConv).filter(c=>!c.vieja).sort((a,b)=>b.orden-a.orden);   /* 11-11: sin los chats viejos de Perú */
    // solo reusamos lo cacheado si el último mensaje es el mismo; si llegó uno nuevo, se recarga
    convos.forEach(c=>{const p=previo[c.bot+'|'+c.tel];if(p&&p.loaded&&p.sig===c.sig){c.msgs=p.msgs;c.loaded=true;}});
    renderConvList(); renderBots(); renderResumen();
    if(selTel){const c=convDeTel(selTel); if(c){ pintarChatHead(c); if(!c.loaded) refrescarChat(c); }}
  }catch(e){
    const el=document.getElementById('clist');
    if(el && !convos.length) el.innerHTML='<div class="vacio">No pude cargar conversaciones. Reintento…</div>';
  }
}
async function cargarVentas(){
  try{
    const res=await fetch(URL_VENTAS); const _txtV=await res.text();
    if(_sinCambio('ventas',_txtV)) return;   /* 21-12: las mismas ventas que hace un minuto: nada que redibujar */
    const data=JSON.parse(_txtV);
    const rows=Array.isArray(data)?data:(data.body||[]);
    const ords=[]; const _vistas={}; const _es=[]; const _co=[]; const _ro=[]; const _mx=[]; const _pl=[]; const _pe=[];
    rows.forEach(r=>{ if(!r||(!r.NOMBRE&&!r.PRODUCTO))return;
      /* 20-10: RUMANÍA va primero y a su propia lista (lei). Nunca entra a Chile ni a España. */
      if(esFilaRO(r)){ if(!/^ELIMINAD/i.test(String(r.ESTADO||''))) _ro.push(filaRO(r)); return; }
      /* 28-10: MÉXICO como Rumanía: a su propia lista (pesos mexicanos). /ventas no trae PAIS y lo desconocido
         caía en Chile. Las ELIMINADAS (ej. la 7314 de prueba de PayPal) no aparecen en ningún lado. */
      if(esFilaMX(r)){ if(!/^ELIMINAD/i.test(String(r.ESTADO||''))) _mx.push(filaMX(r)); return; }
      /* 03-11: POLONIA como México: a su propia lista (eslotis). Nunca entra a Chile ni a España. */
      if(esFilaPL(r)){ if(!/^ELIMINAD/i.test(String(r.ESTADO||''))) _pl.push(filaPL(r)); return; }
      /* 09-11: PERÚ a su propia lista (soles), ANTES de Colombia: las ventas del bot James con teléfono +51 son de Perú.
         Nunca entran a `ordenes` de Colombia (allí la llave "co:" la toma el montador de Dropi Colombia). */
      /* 11-11: la lista _pe ahora es GUATEMALA (quetzales, llave gt:). Las viejas de Perú no van a ningún lado. */
      if(esFilaPeruVieja(r)) return;
      if(esFilaPE(r)){ if(!/^ELIMINAD/i.test(String(r.ESTADO||''))) _pe.push(filaPE(r)); return; }
      if(/web/i.test(String(r.BOT||''))) return;   // los pedidos de las landings son canal PAGINA, no WhatsApp
      /* 28-09: los pedidos de ESPAÑA y PORTUGAL (bot "Página ES"/"Página PT") van a
         su propia lista, en euros. Antes entraban aquí como venta de Chile y el
         precio "29,90" se leía como 2.990 pesos chilenos. */
      if(esFilaES(r)){ if(!/^ELIMINAD/i.test(String(r.ESTADO||''))) _es.push(filaES(r)); return; }
      if(esFilaCO(r)){ if(!/^ELIMINAD/i.test(String(r.ESTADO||''))) _co.push(filaCO(r)); return; }
      const bot=String(r.BOT||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
      const esR=bot.includes('ramon'); const esJ=bot.includes('james');
      const esRedes=bot.includes('redes');   // ventas que cierra Camila en Facebook e Instagram
      /* de QUE red vino. El flujo escribe el bot como "Camila Redes IG/FB/Com"; si
         no trae sufijo es una venta vieja, de antes de que se guardara el canal. */
      const red=!esRedes?'':bot.includes('instagram')||/\big\b/.test(bot)?'ig'
        :bot.includes('facebook')||/\bfb\b/.test(bot)?'fb'
        :bot.includes('com')?'com':'';
      /* 04-10: Camila registró un pedido mezclado (máscara + máscara + Lymphoria) y los precios quedaron PEGADOS
         ("23500349002950088000"). Ese número se sumaba en "Ventas hoy" ($23.500.349.002.951…) y rompía la tarjeta en
         el celular. Un precio de más de 5 millones no es una venta real: se muestra como INVÁLIDO y no suma. */
      const _precioRaw=numero(r.PRECIO), _precioMalo=_precioRaw>5000000;
      const precio=_precioMalo?0:_precioRaw;
      /* Dos candados antes de contarla como venta:
         1. las ELIMINADAS no existen para el panel ni para los contadores
         2. el mismo telefono + el mismo precio + el mismo dia es UNA venta.
            No se compara el nombre del producto a proposito: Camila lo escribe
            distinto entre un registro y otro ("Baterías" / "Baterias") y por eso
            los duplicados se colaban. Paso con Rodrigo Gonzalez: dos filas con
            un segundo de diferencia contaban como dos ventas. */
      if(/^ELIMINAD/i.test(String(r.ESTADO||''))) return;
      const _dupK=soloNum(r.TELEFONO).slice(-8)+'|'+precio+'|'+String(r.FECHA||'').split(',')[0];
      /* De dos filas del mismo cliente gana la que SI se monto en Dropi. Antes
         ganaba la primera que llegara, y a veces era la marcada "duplicado, no
         se creo otra": el panel decia que la venta no existia cuando en Dropi
         si estaba (paso con Maria Angelica Zuñiga y el pedido #7750172). */
      const _conDropi=/#\d/.test(String(r.ESTADO||''));
      let _pos=-1;
      if(_vistas[_dupK]!==undefined){
        const _prev=ords[_vistas[_dupK]];
        /* solo se pisa la fila guardada si la nueva trae numero de Dropi y la
           anterior no; en cualquier otro caso se descarta la nueva */
        if(!(_conDropi && _prev && !/#\d/.test(String(_prev.estado||'')))) return;
        _pos=_vistas[_dupK];
      }
      const _fila={rid:r.row_number||'',cli:r.NOMBRE||'—',tel:soloNum(r.TELEFONO),prod:r.PRODUCTO||'—',cant:numero(r.CANTIDAD)||1,
        precioNum:precio,precio:_precioMalo?'PRECIO INVÁLIDO':esR?fmtGS(precio):esJ?fmtCOP(precio)+' COP':fmtCLP(precio),
        dir:r.DIRECCION||'—',zona:r.COMUNA||r.CIUDAD||'—',region:r.REGION||r.DEPARTAMENTO||'—',
        nota:String(r.NOTA||'').trim(),   /* lo que pidio el cliente: fecha de entrega u otra instruccion */
        desde:String(r.DESPACHAR_DESDE||'').slice(0,10),  /* fecha que pidio el cliente para recibir */
        /* veredicto del revisor: lee la conversacion 15 min despues de la venta y dice
           si se puede aprobar. Antes esto solo salia por WhatsApp y el 95% no llegaba. */
        revision:String(r.REVISION||'').trim(), nivel:String(r.REVISION_NIVEL||'').trim().toUpperCase(),
        /* instante exacto de la venta, en milisegundos. Viene de la base a proposito:
           calcularlo con la fecha escrita deja el reloj corrido una hora, porque el
           panel se mira desde Bogota (UTC-5) y las ventas van en hora de Chile. */
        creadoMs:Number(r.CREADO_MS)||0,
        bot:esR?'Ramon':esJ?'James':esRedes?'Redes':'Carlos',red:red,loc:esR?'PY':esJ?'CO':'CL',estado:r.ESTADO||'—',
        /* 30-09: las de James (Colombia) se aprueban con SU llave "co:<id>". Con la de Chile ("wa:...") el
           montador de Chile podía tomarlas y crearlas en Dropi Chile. */
        llave:esJ?'co:'+(r.row_number||''):undefined,
        conf:!/abono pendiente/i.test(String(r.ESTADO||'')),abono:/abono pendiente/i.test(String(r.ESTADO||'')),/* abono pendiente = NO confirmada hasta que pague el anticipo */
        montado:/montad/i.test(String(r.ESTADO||'')),
        ordenDropi:(String(r.ESTADO||'').match(/#(\d+)/)||[])[1]||'',
        /* 02-10: el instante REAL (CREADO_MS). La fecha escrita va en hora de Chile y, leída
           en Bogotá, corría la venta 2 horas y la dejaba en el día equivocado */
        fecha:r.FECHA||'',hora:r.HORA||'',orden:Number(r.CREADO_MS)||fechaChile(r.FECHA,r.HORA)};
      if(_pos>=0){ ords[_pos]=_fila; }
      else { _vistas[_dupK]=ords.length; ords.push(_fila); }
    });
    ordenes=ords.sort((a,b)=>b.orden-a.orden);   // (3) recientes primero
    ventasEU=_es.sort((a,b)=>b.orden-a.orden); filtrarEU();
    ventasCO=_co.sort((a,b)=>b.orden-a.orden);
    ventasRO=_ro.sort((a,b)=>b.orden-a.orden);
    ventasMX=_mx.sort((a,b)=>b.orden-a.orden);   /* 28-10: México como Rumanía */
    ventasPL=_pl.sort((a,b)=>b.orden-a.orden);   /* 03-11: Polonia */
    ventasPE=_pe.sort((a,b)=>b.orden-a.orden);   /* 09-11: Perú */
    // contador del canal de redes en el menu
    var _b=document.getElementById('redesBadge');
    if(_b){ var _n=ordenes.filter(o=>o.bot==='Redes').length; _b.textContent=_n; _b.style.display=_n?'':'none'; }
    renderVentasWA(); renderVentasBot(); renderBots(); renderResumen(); renderConvStats(); if(typeof renderAprobar==='function') renderAprobar();
    renderAprobarPais();
  }catch(e){}
}
/* OJO: `clorofila` va ANTES que `foco|solar`, porque si no la clorofila NO se
   cuela por ahi pero si lo haria cualquier nombre que traiga "solar". El orden
   de esta cadena es el que manda: el primero que calza se lleva el nombre.
   24-09: paso exactamente eso con la GUIRNALDA SOLAR. Sus dos primeras ventas
   salieron en el panel contadas como "Foco Solar", que ese dia no vendio nada.
   Por eso `guirnalda|ampolleta` va ANTES que `foco|solar`.
   07-10: la CÁMARA AMPOLLETA WiFi (Dropi 171647) salía contada como "Guirnalda Solar" por la palabra
   "ampolleta". Por eso `cámara ampolleta` va ANTES que `guirnalda|ampolleta` (y NO solo `cámara`: el foco se llama
   "Foco Solar Tipo Cámara"). */
/* 04-10 James: en la ficha del pedido del DESENGRASANTE se ven los regalos que van en la misma orden de Dropi
   (el montador agrega 1 pasta para ollas 150429 + 1 esponja 99877 por cada pack de 2 espumas). Los packs salen del precio. */
const regalosDG=o=>{ if(!/desengras|espuma antigras/i.test(String((o&&o.prod)||''))) return ''; const t=numero((o&&(o.total||o.precio))||0);
  const p=({24500:1,34500:2,44500:3})[t]||0; if(!p) return 'Pasta para ollas + esponja anti óxido (revisar: el precio no está en la escalera)';
  return p+' pasta'+(p>1?'s':'')+' para ollas + '+p+' esponja'+(p>1?'s':'')+' anti óxido · van en la misma orden de Dropi'; };
const nombreCortoProd=s=>{var t=String(s||'');return /zapat/i.test(t)?'Zapatero Colgador':/pesta|masc/i.test(t)?'Máscara Pestañas':/antena/i.test(t)?'Antena TV':/aumento|tr90/i.test(t)?'Gafas TR90':/lente|gafa/i.test(t)?'Lentes One Power':/carga|bater/i.test(t)?'Cargador 12V':/clorofila/i.test(t)?'Clorofila 60 ml':/c[aá]mara.{0,3}ampolleta/i.test(t)?'Cámara Ampolleta':/guirnalda|ampolleta/i.test(t)?'Guirnalda Solar':/foco|solar/i.test(t)?'Foco Solar':/ducha|cabezal/i.test(t)?'Cabezal de Ducha':/shilajit/i.test(t)?'Shilajit Ultra':/lymphoria/i.test(t)?'Lymphoria 60 ml':/drainpro|drenaje/i.test(t)?'DRAINPRO':/organiz/i.test(t)?'Organizador Ropa':/masaj/i.test(t)?'Masajeador Cervical':/almohada|cervical/i.test(t)?'Almohada Cervical':/kinoki|parche/i.test(t)?'Parches Kinoki':/cepillo|parrilla/i.test(t)?'Cepillo Parrilla':t.split('+')[0].trim();};
/* El nombre que se ve en VISITAS. Antes salia el nombre crudo entero
   ("Mascara de Pestañas Flamenco Mega Volume"), que desbordaba la tarjeta y
   se comia la columna de al lado. Ahora se acorta, y a las paginas de la
   tienda nueva se les marca " · tienda" para no confundirlas con la landing
   vieja del mismo producto, que sigue viva y mide aparte. */
const nombrePagVis=function(slug,crudo){
  var s=String(slug||'');
  if(s==='tienda-portada') return 'Tienda Jaye Group';
  var n=nombreCortoProd(crudo||s);
  return /^tienda-/.test(s) ? (n+' · tienda') : n;
};
const mapPedido=r=>({fecha:r.fecha||'',cli:r.nombre||'—',tel:soloNum((r.indicativo||'')+(r.telefono||'')),telRaw:r.telefono||'',
    prod:r.producto,prodCorto:nombreCortoProd(r.producto),color:r.color||'#c9a227',pagina:r.pagina,dir:r.direccion||'—',ref:r.referencia||'',comuna:r.comuna||'—',
    region:r.region||'—',correo:r.correo||'',cant:numero(r.cantidad)||1,totalNum:numero(r.total),
    total:fmtCLP(numero(r.total)),conf:String(r.confirmado||'').toUpperCase()==='SI',
    /* 16-12 James ("¿cómo confirmamos la venta si rechaza el número?"): SI = Meta rechazó la plantilla de confirmación
       (131026, número sin WhatsApp). Sale en la pestaña "Esperando confirmación" para distinguir "no respondió" de "no le llegó". */
    waRech:String(r.wa_rechazado||'').toUpperCase()==='SI',
    dropi:String(r.dropi||'').toUpperCase()==='ENVIADO',fila:r.fila,orden:Number(r.creado_ms)||fechaChile(r.fecha,''),   /* 02-10: instante real, no la hora de Chile leída en Bogotá */
    /* el estado tal cual viene ("Nueva", "ABONO PENDIENTE", "MONTADA DROPI #7820845"):
       de aqui salen el numero de Dropi y el abono pendiente en la vista de Camila */
    estado:String(r.estado||''),
    /* 20-09: veredicto del inspector (ahora tambien revisa las de pagina) */
    revision:String(r.revision||''),nivel:String(r.nivel||''),nota:String(r.nota||''),creadoMs:Number(r.creado_ms)||0,
    montado:String(r.dropi||'').toUpperCase()==='ENVIADO'});
async function cargarPaginas(){
  const conectadas=PAGINAS.filter(p=>p.url);
  let peds=[], abs=[], vis=[], pedsArch=[], visArch=[];
  /* 14-10 (James: "las de página demoran una eternidad"): las 4 llamadas de página se pedían EN FILA, una después de otra
     (pedidos web → landing → abandonados → visitas, 5 a 10 s cada una en n8n = ~26 s). Ahora se disparan las 4 AL MISMO TIEMPO
     y se espera a que lleguen todas: el total pasa a ser el de la más lenta (~10 s). Mismo tratamiento de los datos que antes. */
  const _ahoraVis=Date.now();
  const _usaCacheVis=!!(window._visCache && _ahoraVis-window._visCache.t<300000);
  const [pj,lj,aj,vjNuevo]=await Promise.all([
    fetch(URL_PEDWEB).then(r=>r.json()).catch(()=>null),
    fetch(URL_PEDLANDING).then(r=>r.json()).catch(()=>null),
    fetch(URL_ABANDONADOS).then(r=>r.json()).catch(()=>null),
    _usaCacheVis?Promise.resolve(null):fetch(URL_LEERVIS).then(r=>r.json()).catch(()=>null)
  ]);
  if(_sinCambio('paginas',JSON.stringify([pj,lj,aj,vjNuevo]))) return;   /* 21-12: mismos pedidos, abandonados y visitas: no se redibuja */
  // PEDIDOS DE PAGINA: desde Postgres (confiable, no Google)
  try{ ((pj&&pj.pedidos)||[]).forEach(r=>peds.push(r)); }catch(e){}
  // pedidos de las landings nuevas: mismo canal PAGINA, nunca se mezclan con WhatsApp
  /* Los pedidos de pagina venian marcados `confirmado:'SI'` a la fuerza, asi
     que salian en "Aprobacion de ventas" aunque el cliente no hubiera
     contestado nunca. La regla es: primero confirma el cliente, despues
     aparecen para aprobar. Ahora se respeta lo que dice el endpoint, que
     marca SI solo cuando el cliente toco Confirmar (Modificar no cuenta). */
  try{ ((lj&&lj.pedidos)||[]).forEach(r=>peds.push(Object.assign({},r,{confirmado:String(r.confirmado||'NO').toUpperCase()==='SI'?'SI':'NO',fila:'wa'+r.id,dropi:/montada/i.test(String(r.estado||''))?'ENVIADO':''}))); }catch(e){}
  // ABANDONADOS: desde Postgres (no Google)
  try{ ((aj&&aj.abandonados)||[]).forEach(r=>{ const pg=PAGINAS.find(x=>x.id===r.pagina); abs.push(Object.assign({color:pg?pg.color:'#3060ea'},r)); }); }catch(e){}
  // VISITAS: desde Postgres (NO Google). Cualquier página que reporte aparece sola.
  const COLORVIS={shilajit:'#0e8074',drainpro:'#3060ea',nad:'#b8860b'};
  const COLORROT=['#6cc24a','#9b59b6','#e67e22','#16a085','#c0392b','#2980b9'];
  /* 05-10: las visitas se piden cada 5 min, no cada minuto. Cada llamada deja una ejecución colgada en n8n y el vigía las
     cierra como "error"; con el panel abierto en varios equipos se juntaban decenas y llenaban la cola. */
  try{
    let vj;
    if(_usaCacheVis){ vj=window._visCache.j; }
    else { vj=vjNuevo; if(vj) window._visCache={t:_ahoraVis,j:vj}; }
    if(!vj) throw new Error('sin visitas');
    const rows=Array.isArray(vj)?vj:(vj.visitas||vj.data||[]);
    let ci=0; const ck={};
    rows.forEach(r=>{ const slug=r.pagina||'otro'; let col=COLORVIS[slug]; if(!col){ if(!ck[slug])ck[slug]=COLORROT[(ci++)%COLORROT.length]; col=ck[slug]; }
      vis.push({pagina:slug,producto:r.nombre||slug,color:col,fecha:r.dia,visitas:r.visitas,formulario:r.formularios}); });
  }catch(e){}
  /* Los pedidos de pagina llegan de DOS endpoints (leer-pedidos-web y
     leer-pedidos-landing). Si el mismo pedido sale en los dos, antes se metia
     dos veces: se veia el cliente repetido y salian DOS filtros iguales con el
     mismo producto. Paso el 28-08 con el pedido de Jhoan.
     Se juntan por telefono + producto + total del mismo dia, y de cada par se
     conserva la ficha mas completa (la que trae comuna y direccion), no la
     primera que llego. */
  peds=(function(lista){
    const por={}, orden=[];
    const nrm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
    const completo=r=>(r.comuna?2:0)+(r.direccion?1:0)+(r.id?1:0);
    lista.forEach(function(r){
      const k=soloNum(r.telefono)+'|'+nrm(r.producto).slice(0,14)+'|'
        +String(r.total||r.precio||'').replace(/[^0-9]/g,'')+'|'
        +String(r.fecha||r.creado_en||'').slice(0,10);
      if(!por[k]){ por[k]=r; orden.push(k); return; }
      if(completo(r)>completo(por[k])) por[k]=r;
    });
    return orden.map(k=>por[k]);
  })(peds);
  pedidosWeb=peds.map(mapPedido).sort((a,b)=>b.orden-a.orden);
  /* 04-10 pago anticipado: el que eligio pagar ahora y todavia NO paga no es venta (no cuenta en totales ni gráficos);
     va aparte y solo se muestra en Aprobación como "Esperando el pago". Cuando PayPal confirma, vuelve solo como venta. */
  window.pedEsperaPago=pedidosWeb.filter(o=>/pago\s*pendiente/i.test(o.estado||''));
  pedidosWeb=pedidosWeb.filter(o=>!/pago\s*pendiente/i.test(o.estado||''));
  pedidosArchivo=pedsArch.map(mapPedido);                 // meses ya archivados (solo para Histórico)
  visitasArchivo=visArch;
  /* 27-10 James: carritos de Portugal y España salían en la lista de CHILE. Las páginas de Europa a veces guardan el teléfono
     YA con el indicativo (351910690885) y aquí se le pegaba otra vez (+351351…): no calzaba con ningún país y caía en Chile.
     Ahora no se duplica, y el país sale del INDICATIVO guardado (aunque el número venga mal escrito, ej. "6"). */
  const telAb=(ind,t)=>{ const i=soloNum(ind), n=soloNum(t); return (i && n.indexOf(i)===0 && n.length>i.length+7) ? n : i+n; };
  const paisInd={'34':'ES','351':'PT','40':'RO','57':'CO','56':'CL','52':'MX','48':'PL','502':'GT'};   /* 28-10: +52 = México (como Rumanía) */
  abandonadosWeb=abs.map(r=>({fecha:r.fecha||'',cli:r.nombre||'—',tel:telAb(r.indicativo,r.telefono),pais:paisInd[soloNum(r.indicativo)]||'',
    prod:r.producto,color:r.color,estado:String(r.estado||'').toUpperCase(),comuna:r.comuna||'—',
    dir:r.direccion||'',ref:r.referencia||'',region:r.region||'',correo:r.correo||'',
    cant:numero(r.cantidad)||1,total:fmtCLP(numero(r.total)),totRaw:r.total,contactado:!!r.contactado,contactadoFecha:fechaCorta(r.contactado),orden:fechaChile(r.fecha,'')}))
    .filter(o=>o.estado!=='COMPLETADO')               // (6) solo NO completados
    .sort((a,b)=>b.orden-a.orden);
  visitasWeb=vis;
  renderPedidosWeb(); renderAbandonadosWeb(); renderVisitas(); renderResumen(); if(typeof renderAprobar==='function') renderAprobar();
}

/* ---------- RESUMEN (canal + rango funcionales) ---------- */
function renderResumen(){
  const el=id=>document.getElementById(id);
  /* 28-09: el MISMO tablero sirve a cada país (pestañas de arriba). _ordP/_webP
     dan las ventas del país elegido y fmtMonP las pone en su moneda. */
  const enR  =_ordP().filter(enRangoO);
  const waR  =enR.filter(o=>o.bot!=='Redes');       // WhatsApp puro
  const redR =enR.filter(o=>o.bot==='Redes');       // Facebook e Instagram
  const webR=_webP().filter(enRangoO);
  const usaWA = fCanal==='todos'||fCanal==='wa', usaWeb = fCanal==='todos'||fCanal==='web';
  const usaRed = fCanal==='todos'||fCanal==='redes';
  const lbl=rangoTxt();
  const MON=esEU()?'EUR':fPais==='RO'?'RON':fPais==='MX'?'MXN':fPais==='PL'?'PLN':fPais==='GT'?'GTQ':fPais==='CO'?'COP':'CLP';   /* 28-10: México en pesos mexicanos */
  ['lTot','lWa','lWeb','lMon'].forEach((id,i)=>{ if(el(id)) el(id).textContent=['Ventas totales ('+lbl+')','Ventas por WhatsApp ('+lbl+')','Ventas por página ('+lbl+')','Ventas '+lbl+' · en '+MON][i]; });
  if(el('lRed')) el('lRed').textContent='Ventas por redes ('+lbl+')';
  if(el('kRed')) el('kRed').textContent=usaRed?redR.length:'—';
  if(el('kRedMeta')) el('kRedMeta').textContent=usaRed&&redR.length?fmtMonP(redR.reduce((a,b)=>a+_val(b,'precioNum'),0)):'—';
  if(el('kTot')) el('kTot').textContent=(usaWA?waR.length:0)+(usaRed?redR.length:0)+(usaWeb?webR.length:0);
  if(el('kWa'))  el('kWa').textContent=usaWA?waR.length:'—';
  if(el('kWeb')) el('kWeb').textContent=usaWeb?(PAGINAS.some(p=>p.url)?webR.length:'—'):'—';
  if(el('kWebMeta')) el('kWebMeta').textContent=usaWeb&&PAGINAS.some(p=>p.url)?fmtMonP(webR.reduce((a,b)=>a+_val(b,'totalNum'),0)):'—';
  if(el('kMonedas') && fPais==='todos'){
    /* Resumen: cada moneda por separado y el total en pesos colombianos */
    const s=(arr,campo,m)=>arr.filter(o=>_mon(o)===m).reduce((a,b)=>a+(b[campo]||0),0);
    const tCL=(usaWA?s(waR,'precioNum','CLP'):0)+(usaRed?s(redR,'precioNum','CLP'):0)+(usaWeb?s(webR,'totalNum','CLP'):0);
    const tEU=usaWeb?s(webR,'totalNum','EUR'):0;
    const tCO=(usaWA?s(waR,'precioNum','COP'):0)+(usaRed?s(redR,'precioNum','COP'):0);
    const tRO=usaWeb?s(webR,'totalNum','RON'):0;   /* 20-10: Rumanía en lei */
    const tMX=usaWeb?s(webR,'totalNum','MXN'):0;   /* 28-10: México como Rumanía, en pesos mexicanos */
    const tPL=usaWeb?s(webR,'totalNum','PLN'):0;   /* 03-11: Polonia, en eslotis */
    const tPE=usaWeb?s(webR,'totalNum','GTQ'):0;   /* 09-11: Perú, en soles */
    const tot=TASAS&&(!tRO||TASAS.ron)&&(!tMX||TASAS.mxn)&&(!tPL||TASAS.pln)&&(!tPE||TASAS.gtq)?tCL*TASAS.clp+tEU*TASAS.eur+tCO+(tRO?tRO*TASAS.ron:0)+(tMX?tMX*TASAS.mxn:0)+(tPL?tPL*TASAS.pln:0)+(tPE?tPE*TASAS.gtq:0):null;
    el('lMon').textContent='Ventas '+lbl+' · por moneda';
    el('kMonedas').innerHTML=
      '<div class="mm"><span class="flag flag-cl"></span>'+fmtCLP(tCL)+'<small>CLP</small></div>'+
      '<div class="mm"><span class="flag flag-es"></span>'+fmtEUR(tEU).replace(' €','')+'<small>EUR</small></div>'+
      (tRO?'<div class="mm"><span class="flag flag-ro"></span>'+fmtRON(tRO).replace(' lei','')+'<small>RON</small></div>':'')+
      (tMX?'<div class="mm"><span class="flag flag-mx"></span>'+fmtMXN(tMX).replace(' MXN','')+'<small>MXN</small></div>':'')+
      (tPL?'<div class="mm"><span class="flag flag-pl"></span>'+fmtPLN(tPL).replace(' zł','')+'<small>PLN</small></div>':'')+
      (tPE?'<div class="mm"><span class="flag flag-gt"></span>'+fmtPEN(tPE).replace('Q ','')+'<small>GTQ</small></div>':'')+
      '<div class="mm"><span class="flag flag-co"></span>'+fmtCOP(tCO)+'<small>COP</small></div>'+
      '<div class="mm" style="border-top:1px solid var(--border);padding-top:6px">= '+(tot===null?'sin tasa':fmtCOP(tot))+'<small>total COP</small></div>';
  } else if(el('kMonedas')){
    /* 28-09: lo vendido del país en SU moneda y, debajo, cuánto es en pesos colombianos */
    const tLoc=(usaWA?waR.reduce((a,b)=>a+b.precioNum,0):0)
              +(usaRed?redR.reduce((a,b)=>a+b.precioNum,0):0)
              +(usaWeb?webR.reduce((a,b)=>a+b.totalNum,0):0);
    const tasa=esEU()?(TASAS&&TASAS.eur):fPais==='RO'?(TASAS&&TASAS.ron):fPais==='MX'?(TASAS&&TASAS.mxn):fPais==='PL'?(TASAS&&TASAS.pln):fPais==='GT'?(TASAS&&TASAS.gtq):fPais==='CO'?1:(TASAS&&TASAS.clp);
    const num=esEU()?fmtEUR(tLoc).replace(' €',''):fPais==='RO'?fmtRON(tLoc).replace(' lei',''):fPais==='MX'?fmtMXN(tLoc).replace(' MXN',''):fPais==='PL'?fmtPLN(tLoc).replace(' zł',''):fPais==='GT'?fmtPEN(tLoc).replace('Q ',''):fPais==='CO'?fmtCOP(tLoc):fmtCLP(tLoc);
    el('kMonedas').innerHTML=
      '<div class="mm"><span class="flag '+(FLAG[fPais]||'flag-cl')+'"></span>'+num+'<small>'+MON+'</small></div>'+
      (fPais==='CO'?'':'<div class="mm" style="font-size:13.5px;color:var(--ink-2)">≈ '+(tasa?fmtCOP(tLoc*tasa):'sin tasa')+'<small>COP</small></div>');
  }
  renderChart(); renderPaises(); renderPanelDropi(); renderActividad(); renderTopProd();
  renderPaisTab();
}
function renderActividad(){
  const cont=document.getElementById('actividadReciente'); if(!cont) return;
  const wa=_ordP().map(o=>({cli:o.cli,canal:o.bot==='Redes'?'redes':'wa',red:o.red,prod:o.prod,loc:o.loc,bot:o.bot,money:o.precio,orden:o.orden,
    fecha:o.fecha,hora:o.hora}));
  const web=_webP().map(o=>({cli:o.cli,canal:'web',prod:(o.sub?o.sub+' · ':'')+o.prod,loc:'CL',color:o.color,money:o.sub?o.total:o.total+' CLP',orden:o.orden,fecha:o.fecha}));
  const todo=wa.concat(web).sort((a,b)=>b.orden-a.orden).slice(0,8);
  if(!todo.length){cont.innerHTML='<div class="vacio">Aún no hay ventas.</div>';return;}
  cont.innerHTML='<div class="actfeed">'+todo.map(a=>{
    const bg=(a.canal==='wa'||a.canal==='redes')?(BOTCOLOR[a.bot]||'#0e8074'):(a.color||'#3060ea');
    const ini=String(a.cli||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()||'·';
    return '<div class="actrow"><div class="actav" style="background:'+bg+'">'+esc(ini)+'</div>'+
      '<div class="actinfo"><div class="n1">'+esc(a.cli&&a.cli!=='—'?a.cli:'Cliente')+'</div>'+
      '<div class="n2">'+esc(a.prod)+' · '+esc(a.fecha)+(a.hora?' '+esc(a.hora):'')+'</div></div>'+
      '<span class="actcanal '+(a.canal==='wa'?'act-wa':a.canal==='redes'?('act-redes'+(a.red?' act-'+a.red:'')):'act-web')+'">'+(a.canal==='wa'?'WhatsApp':a.canal==='redes'?redNombre(a.red):'Página')+'</span>'+
      '<div class="actmoney">'+esc(a.money)+'</div></div>';
  }).join('')+'</div>';
}
function renderTopProd(){
  const cont=document.getElementById('topProductos'); if(!cont) return;
  const waR=_ordP().filter(enRangoO), webR=_webP().filter(enRangoO);
  /* Se agrupa por el nombre CORTO, no por el crudo: "Foco Solar Tipo Cámara" y
     "Foco Solar Tipo Camara" son el mismo producto y salian como dos filas.
     Se cuentan VENTAS: una venta es una venta, lleve 1 producto o 20. */
  const prod={};
  const sumar=o=>{const k=nombreCortoProd(o.prod)||'—';prod[k]=(prod[k]||0)+1;};
  if(fCanal!=='web') waR.forEach(sumar);
  if(fCanal!=='wa') webR.forEach(sumar);
  /* 15-10 James ("quitaste la del shampoo" / "que no sea top, que muestre las ventas de todo"): antes se cortaba en 6 y, con
     empates, el 7.º desaparecía. Ahora es "Ventas por producto" y salen todos los que vendieron en el rango. */
  const top=Object.entries(prod).sort((a,b)=>b[1]-a[1]);
  const sub=document.getElementById('topProdSub'); if(sub) sub.textContent=rangoTxt()+' · ventas';
  if(!top.length){cont.innerHTML='<div class="vacio">Sin ventas en el periodo.</div>';return;}
  const max=top[0][1]||1;
  cont.innerHTML=top.map(([n,c])=>'<div class="pais">'+esc(n)+'<div class="track"><i style="width:'+Math.round(c/max*100)+'%;background:#0e8074"></i></div><b>'+c+'</b></div>').join('');
}
/* CUATRO barras por dia: Total, Pagina, WhatsApp y Redes. Antes eran dos y las
   ventas de Facebook e Instagram iban sumadas dentro de WhatsApp, asi que el
   canal de redes no se podia medir. El TOTAL va de primero y es la barra que
   se lee de un vistazo; las otras tres explican de donde salio. */
const CH_SERIES=[
  {k:'web', nom:'Página',   color:'#4a6cf0'},   /* 03-11: colores de la leyenda a juego con los degradados de las barras */
  {k:'wa',  nom:'WhatsApp', color:'#22b56e'},
  {k:'red', nom:'Redes',    color:'#e83a7f'}
];
/* los días del gráfico (mismo criterio de siempre: Hoy/Ayer = 7 días, 30 días, Este mes o el rango elegido) */
function _diasChart(){
  const nD = R.tipo==='30d' ? 30 : R.tipo==='mes' ? +claveDia(Date.now()).slice(8) : (R.tipo==='fechas'&&R.desde&&R.hasta ? Math.min(31,Math.round((R.hasta-R.desde)/864e5)+1) : 7);
  const base = R.tipo==='fechas'&&R.desde ? R.desde : inicioDia(nD-1);
  const dias=[];
  /* +12 h: el mediodía de cada día, para que el cambio de hora nunca lo corra de fecha */
  for(let i=0;i<nD;i++){const t=base+i*864e5+432e5,k=claveDia(t);dias.push({key:k,lbl:nD>10?diaNumero(t):(k===claveDia(Date.now())?'Hoy':diaSemCorto(t)),wa:0,web:0,red:0,mont:0,tot:0});}
  return {nD:nD,dias:dias};
}
/* 03-11 James ("ese gráfico de barras se ve muy básico y feo"): base común de los gráficos de curvas del Resumen (echarts, como Indicadores) */
function _baseCurvas(ejeX,nD){
  const oscuro=document.documentElement.getAttribute('data-theme')==='dark';
  return {grid:{left:34,right:14,top:14,bottom:26},textStyle:{fontFamily:'Inter'},animationDuration:400,
    tooltip:{trigger:'axis',backgroundColor:oscuro?'#131824':'#ffffff',borderColor:oscuro?'#2a3344':'#e9ebf0',textStyle:{color:oscuro?'#ffffff':'#1b2230',fontSize:12}},
    xAxis:{type:'category',boundaryGap:false,data:ejeX,axisLine:{lineStyle:{color:oscuro?'#2a3344':'#e9ebf0'}},axisTick:{show:false},axisLabel:{color:oscuro?'#d5dce8':'#98a1b0',fontSize:11,interval:nD>10?4:0}},
    yAxis:{type:'value',minInterval:1,splitLine:{lineStyle:{color:oscuro?'#222a3b':'#eef0f4'}},axisLabel:{color:oscuro?'#d5dce8':'#98a1b0',fontSize:11}}};
}
/* 03-11 James ("no, el de curvas no lo conozco; deja la barra pero con mejores colores, más profesional"):
   barras con degradado (claro arriba, oscuro abajo), puntas redondeadas y el número encima */
function _barra(nombre,datos,c1,c2,conNumeros,oscuro,extra){
  var s={name:nombre,type:'bar',data:datos,barMaxWidth:26,barGap:'18%',barCategoryGap:'32%',
    itemStyle:{borderRadius:[5,5,0,0],color:{type:'linear',x:0,y:0,x2:0,y2:1,colorStops:[{offset:0,color:c1},{offset:1,color:c2}]}},emphasis:{focus:'series'}};
  if(conNumeros) s.label={show:true,position:'top',fontSize:10.5,fontWeight:800,color:oscuro?'#ffffff':'#1b2230',formatter:function(p){ return p.value||''; }};
  return Object.assign(s,extra||{});
}
/* los colores de cada barra: [claro, oscuro] */
const CH_DEG={ tot:['#f0d58a','#b8860b'], web:['#6b8dff','#2d4fd6'], wa:['#3ddc84','#128c5c'], red:['#ff5c9a','#c2185b'] };
function renderChart(){
  const cont=document.getElementById('chartReal'); if(!cont) return;
  const dc=_diasChart(), nD=dc.nD, dias=dc.dias;
  /* las de redes vienen dentro de `ordenes` marcadas bot==='Redes' (mismo criterio
     que usan la lista de actividad y el contador del menu) */
  _ordP().forEach(o=>{if(!o.orden)return;const d=dias.find(x=>x.key===claveDia(o.orden));if(!d)return;if(o.bot==='Redes')d.red++;else d.wa++;});
  _webP().forEach(o=>{if(!o.orden)return;const d=dias.find(x=>x.key===claveDia(o.orden));if(d)d.web++;});
  /* el filtro de canal decide QUE series se dibujan; el total es la suma de las
     que se ven, para que el numero de arriba siempre cuadre con las curvas */
  const vis = fCanal==='todos' ? CH_SERIES : CH_SERIES.filter(s=>s.k===(fCanal==='web'?'web':fCanal==='redes'?'red':'wa'));
  dias.forEach(d=>{ d.tot=vis.reduce((s,x)=>s+d[x.k],0); });
  const conTotal = vis.length>1;                     /* con un solo canal el total seria la misma curva */
  const lg=document.getElementById('chartLeyenda');
  if(lg) lg.innerHTML=(conTotal?'<span><i style="background:var(--gold)"></i>Total</span>':'')+
    vis.map(s=>`<span><i style="background:${s.color}"></i>${s.nom}</span>`).join('');
  if(typeof echarts==='undefined'){ cont.innerHTML='<div class="vacio">Sin librería de gráficos.</div>'; return; }
  const oscuro=document.documentElement.getAttribute('data-theme')==='dark';
  const series=[];
  /* 03-11 James ("el totalizado no se ve, no lo logro visualizar"): el TOTAL es una barra dorada ANCHA de fondo en cada día
     (en su propio eje para que no comparta el ancho con los canales), con el número grande encima; los canales van adelante,
     más finos, dentro de ella. El número de los canales solo con 7 días o menos. */
  /* (03-11, v=322) James: "solo quería que el NÚMERO del total se viera mejor": cuatro barras iguales como antes;
     el número del total va más grande y en dorado, los de los canales más chicos */
  if(conTotal) series.push(_barra('Total',dias.map(d=>d.tot),CH_DEG.tot[0],CH_DEG.tot[1],nD<=10,oscuro,
    {label:{show:nD<=10,position:'top',fontSize:16,fontWeight:900,color:oscuro?'#ffd666':'#8a6100',formatter:function(p){ return p.value||''; }}}));
  /* 03-11 James ("esos números se ven opacos, no se notan"): los de los canales en blanco puro y más grandes, y el gráfico en SVG
     para que el texto salga nítido (en canvas se veía borroso) */
  vis.forEach(s=>series.push(_barra(s.nom,dias.map(d=>d[s.k]),CH_DEG[s.k][0],CH_DEG[s.k][1],conTotal?nD<=7:nD<=10,oscuro,
    conTotal?{label:{show:nD<=7,position:'top',fontSize:12.5,fontWeight:800,color:oscuro?'#ffffff':'#1b2230',formatter:function(p){ return p.value||''; }}}:{})));
  cont.style.height='230px'; cont.style.padding='0 6px 4px';
  if(cont.querySelector('.vacio')) cont.innerHTML='';
  const inst=echarts.getInstanceByDom(cont)||echarts.init(cont,null,{renderer:'svg'});
  const opt=_baseCurvas(dias.map(d=>d.lbl),nD); opt.xAxis.boundaryGap=true; opt.tooltip.axisPointer={type:'shadow'};
  inst.setOption(Object.assign(opt,{series:series}),true);
  _vigilarTamano(cont);
}
/* 06-11 (James: "los indicadores de Chile quedaron en blanco"): el gráfico se pintaba mientras la pestaña estaba oculta (ancho 0)
   y nadie le avisaba después que ya tenía espacio. Un vigilante de tamaño lo redibuja solo cada vez que el cuadro cambia de ancho
   (al mostrarse la pestaña, al achicar la ventana, en el celular). Vale para todos los gráficos echarts del panel. */
function _vigilarTamano(cont){
  try{
    var inst=echarts.getInstanceByDom(cont); if(inst) setTimeout(function(){ try{ inst.resize(); }catch(e){} },50);
    if(cont._vigia||typeof ResizeObserver==='undefined') return;
    cont._vigia=new ResizeObserver(function(){ var i=echarts.getInstanceByDom(cont); if(i&&cont.clientWidth>0) i.resize(); });
    cont._vigia.observe(cont);
  }catch(e){}
}
/* 03-11 James: "lo que no estoy calculando es las ventas del panel contra las ventas reales que se montan en Dropi".
   Va en el lugar de "Ventas por país" (ya no la necesita). Curva dorada = ventas registradas en el panel; curva verde =
   las que ya están MONTADAS en Dropi (estado "MONTADA DROPI #…" / "DROPI PRO #…"); la franja roja entre las dos = sin montar
   (por aprobar, anticipo sin pagar, anuladas). Respeta el rango y el canal elegidos, como el gráfico de al lado. */
function renderPanelDropi(){
  const cont=document.getElementById('chartDropi'); if(!cont) return;
  const dc=_diasChart(), nD=dc.nD, dias=dc.dias;
  const pon=o=>{ if(!o.orden) return; const d=dias.find(x=>x.key===claveDia(o.orden)); if(!d) return; d.tot++; if(o.montado) d.mont++; };
  if(fCanal!=='web') _ordP().forEach(o=>{ if(fCanal==='redes'&&o.bot!=='Redes') return; if(fCanal==='wa'&&o.bot==='Redes') return; pon(o); });
  if(fCanal==='todos'||fCanal==='web') _webP().forEach(pon);
  /* el resumen de arriba es del RANGO elegido (Hoy = solo hoy), aunque la curva muestre 7 días */
  let rT=0,rM=0;
  const enR=o=>{ if(!enRangoO(o)) return; rT++; if(o.montado) rM++; };
  if(fCanal!=='web') _ordP().forEach(o=>{ if(fCanal==='redes'&&o.bot!=='Redes') return; if(fCanal==='wa'&&o.bot==='Redes') return; enR(o); });
  if(fCanal==='todos'||fCanal==='web') _webP().forEach(enR);
  const sub=document.getElementById('pdSub');
  if(sub) sub.innerHTML=rangoTxt()+' · <b>'+rT+'</b> ventas · <b style="color:#179f6b">'+rM+'</b> montadas · <b style="color:var(--red)">'+(rT-rM)+'</b> sin montar'+(rT?' · '+Math.round(rM/rT*100)+' %':'');
  if(typeof echarts==='undefined'){ cont.innerHTML='<div class="vacio">Sin librería de gráficos.</div>'; return; }
  const oscuro=document.documentElement.getAttribute('data-theme')==='dark';
  /* 03-11 James: "el de Panel vs Dropi ponlo con unas donas": una dona del RANGO elegido. Verde = montadas en Dropi,
     rojo = sin montar; en el centro, las ventas del panel y el % montado. */
  /* 03-11 James: "esos números se ven opacos, no se notan": todo en blanco puro y más grande */
  const pct=rT?Math.round(rM/rT*100):0, txt=oscuro?'#ffffff':'#1b2230', sub2=oscuro?'#ffffff':'#3b4452';
  const opt={textStyle:{fontFamily:'Inter'},animationDuration:500,
    tooltip:{trigger:'item',backgroundColor:oscuro?'#131824':'#ffffff',borderColor:oscuro?'#2a3344':'#e9ebf0',textStyle:{color:txt,fontSize:12},formatter:function(p){ return p.name+': <b>'+p.value+'</b> ('+p.percent+' %)'; }},
    title:[{text:String(rT),left:'center',top:'37%',textStyle:{fontSize:36,fontWeight:900,color:txt}},
           {text:'ventas · '+pct+' % montadas',left:'center',top:'58%',textStyle:{fontSize:13,fontWeight:700,color:sub2}}],
    series:[{type:'pie',radius:['60%','84%'],center:['50%','50%'],avoidLabelOverlap:true,padAngle:2,
      itemStyle:{borderRadius:8,borderColor:oscuro?'#131824':'#ffffff',borderWidth:2},
      label:{show:true,position:'outside',fontSize:13.5,fontWeight:800,color:txt,formatter:function(p){ return p.name+'\n'+p.value+' · '+p.percent+' %'; },lineHeight:18},
      labelLine:{length:12,length2:10,lineStyle:{color:oscuro?'#8a95a8':'#c5cbd6',width:1.5}},
      emphasis:{label:{fontSize:14}}, blur:{label:{opacity:1},itemStyle:{opacity:1}},
      data:[{name:'Montadas',value:rM,itemStyle:{color:{type:'linear',x:0,y:0,x2:1,y2:1,colorStops:[{offset:0,color:CH_DEG.wa[0]},{offset:1,color:CH_DEG.wa[1]}]}}},
            {name:'Sin montar',value:rT-rM,itemStyle:{color:{type:'linear',x:0,y:0,x2:1,y2:1,colorStops:[{offset:0,color:'#ff7a7f'},{offset:1,color:'#c62828'}]}}}]}]};
  if(!rT){ opt.series[0].data=[{name:'Sin ventas',value:1,itemStyle:{color:oscuro?'#2a3344':'#e9ebf0'}}]; opt.series[0].label.show=false; opt.tooltip.show=false; }
  cont.style.height='230px'; cont.style.padding='0 6px 4px';
  if(cont.querySelector('.vacio')) cont.innerHTML='';
  const inst=echarts.getInstanceByDom(cont)||echarts.init(cont);
  inst.setOption(opt,true);
  _vigilarTamano(cont);
}
function renderPaises(){
  const cont=document.getElementById('paisesReal'); if(!cont) return;
  /* 20-10 (James): España y Portugal tienen cada uno su pestaña: aquí sale solo el país elegido */
  if(esEU()){
    const e={n:0,t:0};
    ventasES.filter(enRangoO).forEach(o=>{e.n++;e.t+=o.totalNum;});
    const nom=NOM_EU[fPais], col=fPais==='PT'?'#006600':'#aa151b';
    cont.innerHTML=`<div class="pais"><span class="flag ${FLAG[fPais]}"></span>${nom}<div class="track"><i style="width:${e.n?100:0}%;background:${col}"></i></div><b>${e.n} · ${fmtEUR(e.t)}</b><span class="pct">${e.n?100:0}%</span></div>`;
    const ps0=document.getElementById('paisesSub'); if(ps0) ps0.textContent=rangoTxt()+' · '+nom;
    return;
  }
  /* 20-10: en la pestaña de Rumanía, solo Rumanía */
  if(fPais==='RO'){
    const rr=ventasRO.filter(enRangoO), t=rr.reduce((a,o)=>a+o.totalNum,0);
    cont.innerHTML=`<div class="pais"><span class="flag flag-ro"></span>Rumanía<div class="track"><i style="width:${rr.length?100:0}%;background:#002B7F"></i></div><b>${rr.length} · ${fmtRON(t)}</b><span class="pct">${rr.length?100:0}%</span></div>`;
    const ps1=document.getElementById('paisesSub'); if(ps1) ps1.textContent=rangoTxt()+' · Rumanía';
    return;
  }
  /* 28-10: en la pestaña de México, solo México (como Rumanía) */
  if(fPais==='MX'){
    const rm=ventasMX.filter(o=>enRangoO(o)&&!esPagoPend(o)), tm=rm.reduce((a,o)=>a+o.totalNum,0);
    cont.innerHTML=`<div class="pais"><span class="flag flag-mx"></span>México<div class="track"><i style="width:${rm.length?100:0}%;background:#006847"></i></div><b>${rm.length} · ${fmtMXN(tm)}</b><span class="pct">${rm.length?100:0}%</span></div>`;
    const psM=document.getElementById('paisesSub'); if(psM) psM.textContent=rangoTxt()+' · México';
    return;
  }
  /* 03-11: en la pestaña de Polonia, solo Polonia (como Rumanía) */
  if(fPais==='PL'){
    const rm=ventasPL.filter(enRangoO), tm=rm.reduce((a,o)=>a+o.totalNum,0);
    cont.innerHTML=`<div class="pais"><span class="flag flag-pl"></span>Polonia<div class="track"><i style="width:${rm.length?100:0}%;background:#DC143C"></i></div><b>${rm.length} · ${fmtPLN(tm)}</b><span class="pct">${rm.length?100:0}%</span></div>`;
    const psM=document.getElementById('paisesSub'); if(psM) psM.textContent=rangoTxt()+' · Polonia';
    return;
  }
  /* 09-11: en la pestaña de Perú, solo Perú (como Polonia) */
  if(fPais==='GT'){
    const rm=ventasPE.filter(enRangoO), tm=rm.reduce((a,o)=>a+o.totalNum,0);
    cont.innerHTML=`<div class="pais"><span class="flag flag-gt"></span>Guatemala<div class="track"><i style="width:${rm.length?100:0}%;background:#4997D0"></i></div><b>${rm.length} · ${fmtPEN(tm)}</b><span class="pct">${rm.length?100:0}%</span></div>`;
    const psM=document.getElementById('paisesSub'); if(psM) psM.textContent=rangoTxt()+' · Guatemala';
    return;
  }
  /* 28-09: Paraguay fuera (James), España y Portugal dentro (en euros); 20-10: cada uno en su fila */
  const g={CL:{n:0,t:0},CO:{n:0,t:0},PY:{n:0,t:0},ES:{n:0,t:0},PT:{n:0,t:0},RO:{n:0,t:0},MX:{n:0,t:0},PL:{n:0,t:0},GT:{n:0,t:0}};
  if(fCanal!=='web') ordenes.filter(enRangoO).forEach(o=>{g[o.loc].n++;g[o.loc].t+=o.precioNum;});
  if(fCanal!=='wa') pedidosWeb.filter(enRangoO).forEach(o=>{g.CL.n++;g.CL.t+=o.totalNum;});
  /* 01-10: las de la pagina de Colombia (ventasCO) tampoco entraban en "Ventas por pais" */
  if(fCanal!=='wa') (typeof ventasCO!=='undefined'?ventasCO:[]).filter(enRangoO).forEach(o=>{g.CO.n++;g.CO.t+=o.totalNum;});
  (typeof ventasES!=='undefined'?ventasES:[]).filter(enRangoO).forEach(o=>{g[o.sub].n++;g[o.sub].t+=o.totalNum;});
  (typeof ventasRO!=='undefined'?ventasRO:[]).filter(enRangoO).forEach(o=>{g.RO.n++;g.RO.t+=o.totalNum;});
  (typeof ventasMX!=='undefined'?ventasMX:[]).filter(o=>enRangoO(o)&&!esPagoPend(o)).forEach(o=>{g.MX.n++;g.MX.t+=o.totalNum;});   /* 28-10: México como Rumanía */
  (typeof ventasPL!=='undefined'?ventasPL:[]).filter(enRangoO).forEach(o=>{g.PL.n++;g.PL.t+=o.totalNum;});   /* 03-11: Polonia */
  (typeof ventasPE!=='undefined'?ventasPE:[]).filter(enRangoO).forEach(o=>{g.GT.n++;g.GT.t+=o.totalNum;});   /* 09-11: Perú */
  const tot=g.CL.n+g.CO.n+g.ES.n+g.PT.n+g.RO.n+g.MX.n+g.PL.n+g.GT.n||1;
  const fila=(loc,nom,color,fmt)=>{const p=Math.round(g[loc].n/tot*100);
    return `<div class="pais"><span class="flag ${FLAG[loc]}"></span>${nom}<div class="track"><i style="width:${p}%;background:${color}"></i></div><b>${g[loc].n} · ${fmt(g[loc].t)}</b><span class="pct">${p}%</span></div>`;};
  cont.innerHTML=fila('CL','Chile','#0e8074',fmtCLP)+fila('ES','España','#aa151b',fmtEUR)+fila('PT','Portugal','#006600',fmtEUR)+fila('CO','Colombia','var(--blue)',fmtCOP)+(g.RO.n?fila('RO','Rumanía','#002B7F',fmtRON):'')+(g.MX.n?fila('MX','México','#006847',fmtMXN):'')+(g.PL.n?fila('PL','Polonia','#DC143C',fmtPLN):'')+(g.GT.n?fila('GT','Guatemala','#4997D0',fmtPEN):'');
  const ps=document.getElementById('paisesSub'); if(ps) ps.textContent=rangoTxt()+' · '+(fCanal==='todos'?'todos los canales':fCanal==='wa'?'WhatsApp':'páginas');
}

/* ---------- PEDIDOS WEB ---------- */
function chipsPedidosWeb(){
  const cont=document.getElementById('segProdP'); if(!cont) return;
  const vistas={}; (pedidosPais()||[]).forEach(o=>{ if(o.pagina&&!vistas[o.pagina]) vistas[o.pagina]={id:o.pagina,nombre:o.prodCorto||o.prod||o.pagina,color:o.color||'#c9a227'}; });
  if(visPaisSel()==='CL') PAGINAS.filter(p=>p.url).forEach(p=>{ if(!vistas[p.id]) vistas[p.id]={id:p.id,nombre:p.nombre,color:p.color}; });
  const lista=Object.values(vistas);
  cont.innerHTML='<button class="minitab'+(fProdP==='todos'?' act':'')+'" data-pp="todos">Todos</button>'+
    lista.map(p=>'<button class="minitab'+(fProdP===p.id?' act':'')+'" data-pp="'+p.id+'"><span style="width:8px;height:8px;border-radius:50%;background:'+p.color+';display:inline-block;margin-right:5px"></span>'+esc(p.nombre)+'</button>').join('');
  cont.querySelectorAll('.minitab').forEach(b=>b.addEventListener('click',()=>{ fProdP=b.dataset.pp; chipsPedidosWeb(); renderPedidosWeb(); }));
}
function renderPedidosWeb(){
  if(visPaisSel()==='CO') cargarLlamCO();
  if(esEU(visPaisSel())) cargarConfES();
  var _thL=document.getElementById('thLlamadaCO'); if(_thL) _thL.style.display=visPaisSel()==='CO'?'':'none';
  if(visPaisSel()==='RO') cargarConfRO();
  if(visPaisSel()==='MX') cargarConfMX();   /* 28-10: México como Rumanía */
  if(visPaisSel()==='PL') cargarConfPL();   /* 03-11: Polonia */
  if(visPaisSel()==='GT') cargarConfPE();   /* 09-11: Perú */
  const tb=document.getElementById('tbodyPedidos'); if(!tb) return;
  chipsPedidosWeb();
  const q=(document.getElementById('pbuscar')?.value||'').toLowerCase();
  let arr=pedidosPais();
  if(fProdP!=='todos') arr=arr.filter(o=>o.pagina===fProdP);
  if(q) arr=arr.filter(o=>(o.cli+' '+o.tel+' '+o.comuna).toLowerCase().includes(q));
  if(!arr.length){tb.innerHTML='<tr><td colspan="9" class="vacio">Sin pedidos aquí.</td></tr>';return;}
  tb.innerHTML=arr.slice(0,100).map((o,i)=>`
    <tr onclick="verPedido(${i})">
      <td class="cli">${esc(o.cli)}${huellaBadge(o.tel)}<small>${esc(o.fecha)} · +${o.tel}</small>${guiaBadge(o.tel)}</td>
      <td><span class="pchip"><i style="background:${o.color}"></i>${esc(o.prod)}</span></td>
      <td>${esc(o.comuna)}</td>
      <td>${o.cant}</td>
      <td class="money">${o.total}</td>
      <td>${o.abono?'<span class="st st-rec"><i></i>Abono pendiente</span>':((o.cop?(confirmadoCO(String(o.llave).replace('co:',''),o)||o.chat):o.conf)?'<span class="st st-ok"><i></i>Confirmado</span>':'<span class="st st-rec"><i></i>Pendiente</span>')}</td>${o.cop?'<td>'+chipLlamadaCO(String(o.llave).replace('co:',''))+'</td>':''}
      <td class="cell-aprob" onclick="event.stopPropagation()">${o.cop?(o.dropi?'<span class="st st-ok"><i></i>Montado</span>':(confirmadoCO(String(o.llave).replace('co:',''),o)||o.chat)?celdaAprob(o.llave,'',String(o.llave).replace('co:',''),false,'',false,false,llamadaOkCO(String(o.llave).replace('co:',''))?0:o.creadoMs):esAprobado(o.llave)?'<span class="st st-rec"><i></i>Aprobado ⏳</span>':confirmadoCO(String(o.llave).replace('co:',''),o)||o.chat?'<span style="font-size:12px;color:#15803d;font-weight:700">Lista para aprobar</span><div style="font-size:11px;color:var(--ink-3)">en la pestaña Aprobación</div>':'<span style="font-size:12px;color:var(--ink-3)">Esperando confirmación</span>'):(o.eur&&!o.conf&&!o.dropi&&!esAprobado(o.llave))?'<span style="font-size:12px;color:var(--ink-3)">Esperando confirmación</span>':celdaAprob(o.llave||keyPag(o), o.dropi?'<span class="st st-ok"><i></i>Montado</span>':'','',false,'',false,false,o.creadoMs)}</td>
      <td><svg class="ico-sm chev" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg></td>
    </tr>`).join('');
  window._pedidosF=arr;
}
/* pedidos de página del país elegido, con la misma forma que los de Chile */
function pedidosPais(){
  var P=visPaisSel(); if(P==='CL') return pedidosWeb;
  if(P==='CO') return ventasCO.map(function(o){
    return {cli:o.cli,tel:o.tel,fecha:o.fecha,color:'#A16207',prod:o.prod,comuna:o.zona,region:o.region,
      cant:o.cant,total:fmtCOP(o.totalNum)+' COP',conf:/CONFIRMADO/.test(o.nota)||(/pago:\s*pre/i.test(o.nota)&&!/pago\s*pendiente/i.test(o.estado)),abono:/abono pendiente/i.test(o.estado),dropi:o.montado,dir:o.dir,
      llave:'co:'+o.id,orden:o.orden,creadoMs:o.creadoMs,cop:true,pagina:pagCO(o),nota:o.nota,estado:o.estado};
  });
  /* 20-10: Rumanía, igual que España, en lei y con llave "ro:" */
  if(P==='RO') return ventasRO.filter(function(o){return /p[aá]gina/i.test(o.bot);}).map(function(o){
    return {cli:o.cli,tel:o.tel,fecha:o.fecha,color:'#002B7F',prod:o.prod+' · RO',comuna:o.zona,region:o.region,
      cant:o.cant,total:fmtRON(o.totalNum),conf:(o.montado||confirmadoRO(o))&&!/pago\s*pendiente|falta/i.test(o.estado),abono:false,dropi:o.montado,dir:o.dir,
      llave:'ro:'+o.id,orden:o.orden,creadoMs:o.creadoMs,eur:true,pagina:pagVisRO(o)};
  });
  /* 28-10: México como Rumanía, en pesos mexicanos y con llave "mx:" */
  if(P==='MX') return ventasMX.filter(function(o){return /p[aá]gina/i.test(o.bot)&&!esPagoPend(o);}).map(function(o){
    return {cli:o.cli,tel:o.tel,fecha:o.fecha,color:'#006847',prod:o.prod+' · MX',comuna:o.zona,region:o.region,
      cant:o.cant,total:fmtMXN(o.totalNum),conf:(o.montado||confirmadoMX(o))&&!/pago\s*pendiente|falta/i.test(o.estado),abono:false,dropi:o.montado,dir:o.dir,
      llave:'mx:'+o.id,orden:o.orden,creadoMs:o.creadoMs,eur:true,pagina:pagVisMX(o)};
  });
  /* 03-11: Polonia como Rumanía, en eslotis y con llave "mx:" */
  if(P==='PL') return ventasPL.filter(function(o){return /p[aá]gina/i.test(o.bot);}).map(function(o){
    return {cli:o.cli,tel:o.tel,fecha:o.fecha,color:'#DC143C',prod:o.prod+' · PL',comuna:o.zona,region:o.region,
      cant:o.cant,total:fmtPLN(o.totalNum),conf:(o.montado||confirmadoPL(o))&&!/pago\s*pendiente|falta/i.test(o.estado),abono:false,dropi:o.montado,dir:o.dir,
      llave:'pl:'+o.id,orden:o.orden,creadoMs:o.creadoMs,eur:true,pagina:pagVisPL(o)};
  });
  /* 09-11: Perú como Polonia, en soles y con llave "pe:" (solo las de la página; las del chat de James van por WhatsApp) */
  if(P==='GT') return ventasPE.filter(function(o){return /p[aá]gina/i.test(o.bot);}).map(function(o){
    return {cli:o.cli,tel:o.tel,fecha:o.fecha,color:'#4997D0',prod:o.prod+' · GT',comuna:o.zona,region:o.region,
      cant:o.cant,total:fmtPEN(o.totalNum),conf:(o.montado||confirmadoPE(o))&&!/pago\s*pendiente|falta/i.test(o.estado),abono:false,dropi:o.montado,dir:o.dir,
      llave:'gt:'+o.id,orden:o.orden,creadoMs:o.creadoMs,eur:true,pagina:pagVisPE(o)};
  });
  return ventasES.filter(function(o){return /p[aá]gina/i.test(o.bot);}).map(function(o){
    return {cli:o.cli,tel:o.tel,fecha:o.fecha,color:o.sub==='PT'?'#006600':'#aa151b',prod:o.prod+' · '+o.sub,comuna:o.zona,region:o.region,
      /* 07-10 James: "en España todas aparecen confirmadas sin que el cliente haya confirmado". La columna sale de la
         confirmación REAL (/es-confirmaciones, la misma de Aprobación), no del estado de la venta. */
      cant:o.cant,total:fmtEUR(o.totalNum),conf:(o.montado||confirmadoES(o))&&!/pago\s*pendiente|falta/i.test(o.estado),abono:false,dropi:o.montado,dir:o.dir,
      llave:'es:'+o.id,orden:o.orden,creadoMs:o.creadoMs,eur:true,pagina:pagVisES(o)};
  });
}
function verPedido(i){
  const o=(window._pedidosF||pedidosWeb)[i]; if(!o) return;
  const fila=(k,v)=>`<div class="dl"><span class="k">${k}</span><span class="v">${esc(v)}</span></div>`;
  document.getElementById('mTitulo').textContent=o.cli;
  document.getElementById('mBody').innerHTML=
    fila('Canal','Página · '+o.prod)+fila('Producto',o.prod)+fila('Cantidad',o.cant+' unidades')+(regalosDG(o)?fila('Regalos',regalosDG(o)):'')+
    fila('Teléfono','+'+o.tel)+(o.correo?fila('Correo',o.correo):'')+fila('Dirección',o.dir)+
    (o.ref?fila('Referencia',o.ref):'')+fila('Comuna',o.comuna)+fila('Región',o.region)+
    (o.abono?'<div class="dl"><span class="k">Confirmación del cliente</span><span class="v" style="color:#c62828;font-weight:800">🔴 ABONO PENDIENTE — no aprobar hasta ver el comprobante</span></div>':fila('Confirmación del cliente',o.conf?'CONFIRMADO':'Pendiente'))+fila('Dropi',o.dropi?'ENVIADO':'Pendiente')+fila('Fecha',o.fecha)+
    ((o.eur||o.cop)?'':o.dropi?'<div style="margin-top:12px;font-size:12px;color:var(--ink-3)">Este pedido ya está montado en Dropi. Para cambiar la dirección se edita directo en Dropi.</div>':'<button onclick="editarPedido()" style="width:100%;margin-top:12px;padding:11px;border:1px solid var(--grid);border-radius:10px;background:var(--card);color:var(--ink);font-weight:600;cursor:pointer">✏️ Editar pedido / estado</button>');
  if(!(o.eur||o.cop)) document.getElementById('mBody').innerHTML+=filaAnticipo(o,o.total);
  document.getElementById('mTotal').textContent=(o.eur||o.cop)?o.total:cobroCLP(o,o.total)+' CLP';
  window._pedEdit=o; window._pedEditIdx=i; window._pedEditOrigen='pedidos';
  window._ventaAbierta={cli:o.cli,dir:o.dir+(o.ref?' - '+o.ref:''),region:o.region,tel:o.tel,prod:o.prod,cant:o.cant,precio:o.total};
  document.getElementById('ov').classList.add('open');
}
function editarPedido(){
  const o=window._pedEdit; if(!o) return;
  const inS='width:100%;padding:9px 11px;border:1px solid var(--grid);border-radius:9px;font-size:14px;background:var(--card);color:var(--ink);box-sizing:border-box';
  const row=(k,label,sel)=>'<div style="margin:9px 0"><label style="display:block;font-size:12px;color:var(--ink-3);margin-bottom:4px">'+label+'</label>'+(sel||('<input id="ed_'+k+'" style="'+inS+'">'))+'</div>';
  document.getElementById('mTitulo').textContent='Editar pedido';
  document.getElementById('mBody').innerHTML=
    row('nombre','Nombre')+row('tel','Teléfono')+row('dir','Dirección')+row('ref','Referencia (opcional)')+
    row('comuna','Comuna')+row('region','Región')+row('cant','Cantidad')+
    row('conf','Estado','<select id="ed_conf" style="'+inS+'"><option value="NO">Pendiente</option><option value="SI">Confirmado</option></select>')+
    '<div style="display:flex;gap:8px;margin-top:14px"><button onclick="guardarEdicion()" style="flex:1;padding:11px;border:0;border-radius:10px;background:#6cc24a;color:#fff;font-weight:700;cursor:pointer">Guardar cambios</button><button onclick="volverDeEditar()" style="padding:11px 16px;border:1px solid var(--grid);border-radius:10px;background:var(--card);color:var(--ink);cursor:pointer">Cancelar</button></div>';
  const sv=(k,v)=>{const e=document.getElementById('ed_'+k); if(e) e.value=(v==null||v==='—')?'':String(v);};
  sv('nombre',o.cli); sv('tel',o.telRaw||o.tel); sv('dir',o.dir); sv('ref',o.ref);
  sv('comuna',o.comuna); sv('region',o.region); sv('cant',o.cant);
  document.getElementById('ed_conf').value=o.conf?'SI':'NO';
}
/* Vuelve a la ficha desde donde se abrio el editor. Sin esto, al cancelar
   desde Aprobacion se mostraba otro pedido: verPedido lee de _pedidosF y
   Aprobacion trabaja con _aprobF, que son listas distintas. */
function volverDeEditar(){
  if(window._pedEditOrigen==='aprob') verAprob(window._pedEditIdx);
  else verPedido(window._pedEditIdx);
}
async function guardarEdicion(){
  const o=window._pedEdit; if(!o||!o.fila){ toast('Falta el número de pedido'); return; }
  const g=k=>{const e=document.getElementById('ed_'+k); return e?String(e.value||'').trim():'';};
  /* Los pedidos de pagina llegan de DOS lados y no se guardan igual:
       leer-pedidos-web      -> fila = numero de fila de la planilla, va a
                                editar-pedido-web con order_number.
       leer-pedidos-landing  -> viven en la MISMA tabla que los de WhatsApp y
                                el panel les pone fila = "wa"+id. Esos hay que
                                mandarlos a editar-pedido-wa con el id, no a
                                editar-pedido-web, que no entiende "wa753" y
                                se queda sin guardar nada (Ana Rojas, 07-09). */
  const esLanding=/^wa\d+$/i.test(String(o.fila||''));
  const url=esLanding?URL_EDITARWA:URL_EDITPED;
  const payload=esLanding
    ? {id:String(o.fila).replace(/^wa/i,''),nombre:g('nombre'),direccion:g('dir'),
       comuna:g('comuna'),region:g('region'),cantidad:g('cant').replace(/\D/g,''),
       nota:g('ref')}
    : {order_number:o.fila,nombre:g('nombre'),telefono:g('tel').replace(/\D/g,''),direccion:g('dir'),
       referencia:g('ref'),comuna:g('comuna'),region:g('region'),cantidad:g('cant').replace(/\D/g,''),
       confirmado:(document.getElementById('ed_conf')||{}).value||''};
  try{
    const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    let j=null; try{ j=await r.json(); }catch(e){}
    const ok = r.ok && (Array.isArray(j)? j.length>0 : (!j || j.ok!==false));
    if(ok){ toast('Pedido actualizado ✓'); closeM(); cargarPaginas();
      /* si se edito desde Aprobacion, esa tabla tambien tiene que refrescarse */
      if(window._pedEditOrigen==='aprob' && typeof renderAprobar==='function'){ setTimeout(renderAprobar,600); } }
    else { toast('No se pudo guardar el pedido'); }
  }catch(e){ toast('Error de conexión al guardar'); }
}
async function toggleDropi(i){
  const o=(window._pedidosF||pedidosWeb)[i]; if(!o) return;
  const p=PAGINAS.find(x=>x.id===o.pagina); if(!p||!p.url) return;
  o.dropi=!o.dropi; renderPedidosWeb();
  try{
    await fetch(p.url,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify({tipo:'estado_dropi',fila:o.fila,estado:o.dropi?'ENVIADO':'PENDIENTE'})});
    toast(o.dropi?'Marcado como ENVIADO a Dropi':'Marcado como PENDIENTE');
  }catch(e){}
}

/* ---------- ABANDONADOS ---------- */
function fechaCorta(v){ if(!v) return ''; try{ var d=new Date(v); if(isNaN(d)) return ''; return d.toLocaleString('es-CL',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}); }catch(e){ return ''; } }
function renderAbandonadosWeb(){
  const tb=document.getElementById('tbodyAband'); if(!tb) return;
  if(!PAGINAS.some(p=>p.url)){tb.innerHTML='<tr><td colspan="7" class="vacio">Esperando conexión de las planillas…</td></tr>';return;}
  /* 28-09: aquí solo Chile; los de España/Colombia salen en su país */
  /* 20-11 James: «si no ha pagado no es venta, es carrito abandonado; cuando paga, ahí sí pasa a venta».
     Los pedidos de pago anticipado SIN PAGAR de México salen aquí (arriba), no en ventas. */
  const sinPagar=(visPaisSel()==='MX'?ventasMX:[]).filter(o=>esPagoPend(o)&&o.orden>Date.now()-7*864e5).map(o=>({fecha:o.fecha,cli:o.cli,tel:o.tel,pais:'MX',prod:o.prod,color:'#006847',
    estado:'SIN PAGAR',comuna:o.zona,dir:o.dir,ref:'',region:o.region,correo:'',cant:o.cant,total:fmtMXN(o.totalNum),totRaw:String(o.totalNum),
    contactado:false,contactadoFecha:'',orden:o.orden,sinPagar:true,pedido:o.id}));
  const abCL=sinPagar.concat(abandonadosWeb.filter(o=>(o.pais||paisDeTel(o.tel))===visPaisSel())).sort((a,b)=>b.orden-a.orden);
  if(!abCL.length){tb.innerHTML='<tr><td colspan="7" class="vacio">'+(visPaisSel()==='CL'?'Sin abandonados pendientes. 🎉':'Sin carritos abandonados de '+(NOM_EU[visPaisSel()]||(visPaisSel()==='RO'?'Rumanía':visPaisSel()==='MX'?'México':visPaisSel()==='PL'?'Polonia':visPaisSel()==='GT'?'Guatemala':'Colombia'))+' todavía. A estos clientes no les escribe ningún flujo de Chile.')+'</td></tr>';return;}
  tb.innerHTML=abCL.slice(0,100).map((o,i)=>`
    <tr onclick="verAbandonado(${i})" style="cursor:pointer">
      <td class="cli">${esc(o.cli)}<small>${esc(o.fecha)} · +${o.tel}</small></td>
      <td><span class="pchip"><i style="background:${o.color}"></i>${esc(o.prod)}</span></td>
      <td>${esc(o.comuna)}</td>
      <td>${o.cant}</td>
      <td class="money">${paisDeTel(o.tel)==='CL'?o.total:paisDeTel(o.tel)==='MX'?fmtMXN(numEUR(o.totRaw)):paisDeTel(o.tel)==='PL'?fmtPLN(numEUR(o.totRaw)):paisDeTel(o.tel)==='GT'?fmtPEN(numEUR(o.totRaw)):fmtEUR(numEUR(o.totRaw))}</td>
      <td>${o.sinPagar?'<span class="st st-ab"><i></i>Falta pagar</span><small style="display:block;color:var(--ink-3)">pedido #'+esc(o.pedido)+' · enlace enviado</small>':o.contactado?'<span class="st st-ok"><i></i>✓ Mensaje enviado</span>'+(o.contactadoFecha?'<small style="display:block;color:var(--ink-3)">'+esc(o.contactadoFecha)+'</small>':''):'<span class="st st-ab"><i></i>Sin contactar</span>'}</td>
      <td onclick="event.stopPropagation()"><a class="qr" style="text-decoration:none;cursor:pointer" onclick="crmAbrir('${o.tel}')">WhatsApp</a></td>
    </tr>`).join('');
  window._abandF=abCL.slice(0,100);
}
function verAbandonado(i){
  const o=(window._abandF||abandonadosWeb)[i]; if(!o) return;
  const fila=(k,v)=>`<div class="dl"><span class="k">${k}</span><span class="v">${esc(v)}</span></div>`;
  document.getElementById('mTitulo').textContent=o.cli;
  document.getElementById('mBody').innerHTML=
    fila('Canal','Página · pedido abandonado')+fila('Producto',o.prod)+fila('Cantidad',o.cant+' unidades')+(regalosDG(o)?fila('Regalos',regalosDG(o)):'')+
    fila('Teléfono','+'+o.tel)+(o.correo?fila('Correo',o.correo):'')+
    fila('Dirección',o.dir||'— (no la alcanzó a completar)')+
    (o.ref?fila('Referencia',o.ref):'')+fila('Comuna',o.comuna)+
    (o.region?fila('Región',o.region):'')+
    fila('Estado',o.sinPagar?('Llenó todo y falta pagar · pedido #'+o.pedido+' · cuando pague pasa a ventas'):o.contactado?('Mensaje de recuperación enviado'+(o.contactadoFecha?' · '+o.contactadoFecha:'')):'Sin contactar')+
    fila('Fecha',o.fecha);
  document.getElementById('mTotal').textContent=paisDeTel(o.tel)==='CL'?o.total+' CLP':paisDeTel(o.tel)==='RO'?fmtRON(numEUR(o.totRaw)):paisDeTel(o.tel)==='MX'?fmtMXN(numEUR(o.totRaw)):paisDeTel(o.tel)==='PL'?fmtPLN(numEUR(o.totRaw)):paisDeTel(o.tel)==='GT'?fmtPEN(numEUR(o.totRaw)):fmtEUR(numEUR(o.totRaw));
  window._ventaAbierta={cli:o.cli,dir:(o.dir||'')+(o.ref?' - '+o.ref:''),region:o.region,tel:o.tel,prod:o.prod,cant:o.cant,precio:o.total};
  document.getElementById('ov').classList.add('open');
}

/* ---------- VISITAS ---------- */
let fPagV='todas';
window.setPagV=function(id){ fPagV=id; renderVisitas(); };
/* 28-09: la pantalla de visitas es la MISMA para los tres países; solo cambian los datos
   (James: "el diseño es igual, no así simple"). */
function visPaisSel(){ return esEU()?fPais:fPais==='RO'?'RO':fPais==='MX'?'MX':fPais==='PL'?'PL':fPais==='GT'?'GT':(fPais==='CO'?'CO':'CL'); }   /* 28-10: México como Rumanía */
function pagesVis(){ var P=visPaisSel(), m={}; (visitasWeb||[]).forEach(function(v){ if(!v||!v.pagina||paisDePagVis(v.pagina)!==P) return; var k=npV(v.pagina); if(!m[k]) m[k]={id:k,nombre:nombrePagVis(k,(function(n){ n=n.replace(/ · (España|Portugal)$/,''); return /españa|portugal/i.test(n)?n:n+(/^pt-/.test(k)?' · Portugal':/^es-/.test(k)?' · España':''); })(String(v.producto||''))),color:v.color||'#6cc24a'}; }); var a=Object.keys(m).map(function(k){return m[k];}); return a.length?a:(P==='CL'?PAGINAS.filter(p=>p.url):[]); }
/* pedidos que cuentan en visitas: Chile = pedidos de página; España = ventas de la página ES/PT */
function pedsVis(){
  var P=visPaisSel(); if(P==='CL') return pedidosWeb;
  if(P==='CO') return ventasCO.map(function(o){ return {orden:o.orden,prod:o.prod,pagina:pagCO(o)}; });
  if(P==='RO') return ventasRO.filter(function(o){return /p[aá]gina/i.test(o.bot);}).map(function(o){ return {orden:o.orden,prod:o.prod,pagina:pagVisRO(o)}; });
  if(P==='MX') return ventasMX.filter(function(o){return /p[aá]gina/i.test(o.bot)&&!esPagoPend(o);}).map(function(o){ return {orden:o.orden,prod:o.prod,pagina:pagVisMX(o)}; });   /* 28-10: México como Rumanía */
  if(P==='PL') return ventasPL.filter(function(o){return /p[aá]gina/i.test(o.bot);}).map(function(o){ return {orden:o.orden,prod:o.prod,pagina:pagVisPL(o)}; });   /* 03-11: Polonia */
  if(P==='GT') return ventasPE.filter(function(o){return /p[aá]gina/i.test(o.bot);}).map(function(o){ return {orden:o.orden,prod:o.prod,pagina:pagVisPE(o)}; });   /* 09-11: Perú */
  return ventasES.filter(function(o){return /p[aá]gina/i.test(o.bot);}).map(function(o){ return {orden:o.orden,prod:o.prod,pagina:pagVisES(o)}; });
}
/* 20-10: la página de visitas de una venta de Rumanía (prefijo "ro-") */
function pagVisRO(o){
  var k=nrmNomPag(o.prod);
  /* 04-11: la ficha de Rumanía manda "… · România" (en rumano): se aceptan las dos formas */
  var v=(visitasWeb||[]).find(function(x){ return x&&x.pagina&&npV(x.pagina).indexOf('ro-')===0&&nrmNomPag(String(x.producto||'').replace(/ · (Rumanía|România)$/,''))===k; });
  return v?npV(v.pagina):'ro-otro';
}
/* 28-10: la página de visitas de una venta de México (prefijo "mx-"), como Rumanía */
function pagVisMX(o){
  var k=nrmNomPag(o.prod);
  var v=(visitasWeb||[]).find(function(x){ return x&&x.pagina&&npV(x.pagina).indexOf('mx-')===0&&nrmNomPag(String(x.producto||'').replace(/ · México$/,''))===k; });
  return v?npV(v.pagina):'mx-otro';
}
/* 03-11: la página de visitas de una venta de Polonia (prefijo "pl-"), como Rumanía.
   04-11: la ficha de Polonia manda "… · Polska" (en polaco): se aceptan las dos formas */
function pagVisPL(o){
  var k=nrmNomPag(o.prod);
  var v=(visitasWeb||[]).find(function(x){ return x&&x.pagina&&npV(x.pagina).indexOf('pl-')===0&&nrmNomPag(String(x.producto||'').replace(/ · (Polonia|Polska)$/,''))===k; });
  return v?npV(v.pagina):'pl-otro';
}
/* 09-11: la página de visitas de una venta de Perú (prefijo "pe-"), como Polonia */
function pagVisPE(o){
  var k=nrmNomPag(o.prod);
  var v=(visitasWeb||[]).find(function(x){ return x&&x.pagina&&npV(x.pagina).indexOf('gt-')===0&&nrmNomPag(String(x.producto||'').replace(/ · Guatemala$/,''))===k; });
  return v?npV(v.pagina):'gt-otro';
}
function pagVisES(o){
  var pre=o.sub==='PT'?'pt-':'es-', k=nrmNomPag(o.prod);
  var v=(visitasWeb||[]).find(function(x){ return x&&x.pagina&&npV(x.pagina).indexOf(pre)===0&&nrmNomPag(String(x.producto||'').replace(/ · (España|Portugal)$/,''))===k; });
  return v?npV(v.pagina):pre+'otro';
}
const npV=s=>{ s=String(s||''); if(/^nad/i.test(s)) return 'nad'; if(s==='tienda-balsamo') return 'es-balsamo'; if(/^tienda-es-/.test(s)) return 'es-'+s.slice(10); return s; };  /* tienda-balsamo = la página de España antes del 28-09 */  // nad/nadplus = misma pagina (visitas usan 'nad', pedidos 'nadplus')
/* A que pagina pertenece un pedido, para la vista Pagina (visitas -> formulario
   -> pedidos). El endpoint de pedidos de la tienda marca 'otro' en todo
   producto que no tiene en su lista: el 9-sep el Organizador llevaba 7 ventas
   y la vista decia "Pedidos 0, conversion 0.0%". Las visitas si traen la
   pagina (tienda-organizador) y el nombre del producto, asi que se empareja
   por nombre. NO se pisa o.pagina: de ahi sale la llave de aprobacion (keyPag). */
const nrmNomPag=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'');
function paginaVis(o){
  const p=String((o&&o.pagina)||'');
  if(p&&p!=='otro') return p;
  const k=nrmNomPag(o&&o.prod); if(!k) return p;
  const v=(visitasWeb||[]).find(x=>x&&x.pagina&&nrmNomPag(x.producto)===k);
  return v?v.pagina:p;
}
function renderVisitas(){
  const box=document.getElementById('visitasBox'); if(!box) return;
  const lbl=TXT_RANGO[Rvis.tipo]||'';
  const conectadas=pagesVis();
  /* desplegable de paginas: se llena solo con las que reportan, ordenadas por
     nombre. El punto de color va aparte porque el <option> no lo admite. */
  var _sp=document.getElementById('selPagV');
  if(_sp){
    var _ord=conectadas.slice().sort(function(a,b){return String(a.nombre).localeCompare(String(b.nombre),'es');});
    if(!_ord.some(function(p){return p.id===fPagV;}) && fPagV!=='todas') fPagV='todas';
    _sp.innerHTML='<option value="todas">Todas</option>'
      +_ord.map(function(p){return '<option value="'+esc2(p.id)+'">'+esc2(p.nombre)+'</option>';}).join('');
    _sp.value=fPagV;
    var _dot=document.getElementById('pagDotV');
    if(_dot){ var _sel=_ord.filter(function(p){return p.id===fPagV;})[0];
      _dot.style.background=_sel?_sel.color:'var(--ink-3)'; }
  }
  const pgs=conectadas.filter(p=>fPagV==='todas'||p.id===fPagV);
  // agregados por página, en el rango
  const data=pgs.map(p=>{
    let vis=0,form=0;
    /* 30-10: la visita viene con FECHA sola: se toma a mediodía, como en el gráfico. A medianoche de Colombia
       caía en el día anterior de México y "Hoy" salía en 0 (James: "no marca nada"). */
    visitasWeb.filter(v=>npV(v.pagina)===npV(p.id)&&enRangoDe(fechaOrden(v.fecha,'')+432e5,Rvis)).forEach(v=>{vis+=numero(v.visitas);form+=numero(v.formulario);});
    const peds=pedsVis().filter(o=>npV(paginaVis(o))===npV(p.id)&&enRangoDe(o.orden,Rvis)).length;
    return {id:p.id,nombre:p.nombre,color:p.color,vis,form,peds};
  });
  const tVis=data.reduce((a,b)=>a+b.vis,0), tForm=data.reduce((a,b)=>a+b.form,0), tPed=data.reduce((a,b)=>a+b.peds,0);
  const convT=tVis?(tPed/tVis*100):0, convF=tForm?(tPed/tForm*100):0;

  // KPIs totales
  const kp=document.getElementById('visitasKpis');
  if(kp) kp.innerHTML=
    kpiV('Visitas',tVis.toLocaleString('es-CL'),lbl,'var(--border-2)','var(--ink)','M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z','circle')+
    kpiV('Al formulario',tForm.toLocaleString('es-CL'),(tVis?Math.round(tForm/tVis*100):0)+'% de las visitas','var(--amber-tint)','var(--amber)','M9 11l3 3L22 4','doc')+
    kpiV('Pedidos',tPed.toLocaleString('es-CL'),'cerrados en el periodo','var(--blue-tint)','var(--blue)','','bag')+
    kpiV('Conversión',convT.toFixed(1)+'%',(convF?convF.toFixed(1)+'% desde el formulario':'visita → pedido'),'var(--green-tint)','var(--green)','','up');

  // gráfico por día (visitas/formulario/pedidos)
  const nD = Rvis.tipo==='30d'?30:(Rvis.tipo==='hoy'||Rvis.tipo==='ayer'?7:7);
  const dias=[];
  for(let i=nD-1;i>=0;i--){const t=inicioDia(i)+432e5;dias.push({key:claveDia(t),lbl:i===0?'Hoy':diaSemCorto(t),v:0,f:0,p:0});}
  /* las visitas vienen por FECHA (sin hora): se toman a mediodía para no correrlas de día */
  visitasWeb.filter(v=>paisDePagVis(v.pagina)===visPaisSel()&&(fPagV==='todas'||npV(v.pagina)===npV(fPagV))).forEach(v=>{const t=fechaOrden(v.fecha,'');if(!t)return;const d=dias.find(x=>x.key===claveDia(t+432e5));if(d){d.v+=numero(v.visitas);d.f+=numero(v.formulario);}});
  pedsVis().filter(o=>fPagV==='todas'||npV(paginaVis(o))===npV(fPagV)).forEach(o=>{const d=dias.find(x=>x.key===claveDia(o.orden));if(d)d.p++;});
  const max=Math.max(4,...dias.map(d=>d.v));
  const W=620,m=40,slot=(W-m-10)/nD,bw=Math.min(11,slot*0.24);
  let bars='',labels='';
  dias.forEach((d,i)=>{const x=m+10+i*slot;
    const hv=Math.round(d.v/max*150),hf=Math.round(d.f/max*150),hp=Math.round(d.p/max*150);
    bars+=`<rect x="${x}" y="${186-hv}" width="${bw}" height="${hv||1}" rx="2.5" fill="var(--ink-3)"/>`;
    bars+=`<rect x="${x+bw+2}" y="${186-hf}" width="${bw}" height="${hf||1}" rx="2.5" fill="#c98a16"/>`;
    bars+=`<rect x="${x+2*bw+4}" y="${186-hp}" width="${bw}" height="${hp||1}" rx="2.5" fill="#179f6b"/>`;
    labels+=`<text x="${x+bw*1.5}" y="205" text-anchor="middle" font-size="11" fill="${i===nD-1?'var(--ink)':'var(--ink-3)'}">${d.lbl}</text>`;
  });
  const vc=document.getElementById('visChart');
  if(vc) vc.innerHTML=`<svg viewBox="0 0 620 220" width="100%" height="210" preserveAspectRatio="none" font-family="Inter"><g stroke="var(--grid)" stroke-width="1"><line x1="40" y1="20" x2="610" y2="20"/><line x1="40" y1="65" x2="610" y2="65"/><line x1="40" y1="110" x2="610" y2="110"/><line x1="40" y1="155" x2="610" y2="155"/><line x1="40" y1="186" x2="610" y2="186"/></g>${bars}${labels}</svg>`;
  const vcs=document.getElementById('visChartSub'); if(vcs) vcs.textContent=(fPagV==='todas'?'Todas las páginas':data[0]?data[0].nombre:'')+' · '+lbl;

  // embudo
  const fun=document.getElementById('visFunnel');
  if(fun){
    const paso=(nm,val,base,color)=>{const p=base?Math.round(val/base*100):0;
      return `<div class="cstep"><span class="nm">${nm}</span><div class="track"><i style="width:${Math.max(2,p)}%;background:${color}"></i></div><b>${val.toLocaleString('es-CL')}</b></div>`;};
    fun.innerHTML=paso('Visitas',tVis,tVis,'var(--ink-3)')+paso('Al formulario',tForm,tVis,'var(--amber)')+paso('Pedidos',tPed,tVis,'var(--green)');
  }
  const vfs=document.getElementById('visFunSub'); if(vfs) vfs.textContent=lbl;

  // tarjetas por página
  if(!conectadas.length){ box.innerHTML='<div class="vacio">'+(visPaisSel()==='CL'?'Conecta las planillas para ver visitas.':(visPaisSel()==='CO'?'Colombia todavía no tiene página: no hay visitas que medir.':visPaisSel()==='RO'?'Rumanía todavía no tiene página: no hay visitas que medir.':visPaisSel()==='MX'?'La página de México todavía no tiene visitas.':visPaisSel()==='PL'?'La página de Polonia todavía no tiene visitas.':visPaisSel()==='GT'?'La página de Guatemala todavía no tiene visitas.':'La página de '+(NOM_EU[visPaisSel()]||'España')+' todavía no tiene visitas.'))+'</div>'; return; }
  box.innerHTML=data.map(p=>{
    const conv=p.vis?(p.peds/p.vis*100):0;
    return `<div class="kpi" style="margin-bottom:14px">
      <div class="top-r"><span class="lbl"><span class="pchip"><i style="background:${p.color}"></i>${p.nombre}</span> · ${lbl}</span></div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:6px">
        <div><div class="val" style="font-size:24px">${p.vis.toLocaleString('es-CL')}</div><div class="meta">visitas</div></div>
        <div><div class="val" style="font-size:24px">${p.form.toLocaleString('es-CL')}</div><div class="meta">al formulario</div></div>
        <div><div class="val" style="font-size:24px">${p.peds}</div><div class="meta">pedidos</div></div>
        <div><div class="val" style="font-size:24px;color:var(--green)">${conv.toFixed(1)}%</div><div class="meta">conversión</div></div>
      </div></div>`;
  }).join('') || '<div class="vacio">Sin datos en este periodo.</div>';
}
function kpiV(lbl,val,meta,bg,col){
  return '<div class="kpi"><div class="top-r"><span class="lbl">'+lbl+'</span><span class="icn" style="background:'+bg+';color:'+col+'"><svg class="ico-sm" viewBox="0 0 24 24"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg></span></div><div class="val">'+val+'</div><div class="meta">'+meta+'</div></div>';
}

/* ---------- CONVERSACIONES (por bot, con pestañas Conv/Ventas) ---------- */
const inicialesDe=n=>String(n||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()||'?';
// (3) indicadores de conversión del bot seleccionado, en el rango elegido
function renderConvStats(){
  const cont=document.getElementById('convStats'); if(!cont) return;
  const lbl=TXT_RANGO[Rconv.tipo]||'';
  const base=convDelBot(fBot);
  const cs=base.filter(c=>enRangoDe(c.orden,Rconv));
  const total=base.length;
  /* Carlos no vende: en su vista contamos las ventas de ESOS mismos clientes,
     que es lo que él confirmó o destrabó, no ventas suyas */
  const ventas=esVistaLog()
    ? (function(){const s={};base.forEach(c=>s[soloNum(c.tel)]=1);
        return ordenes.filter(o=>s[soloNum(o.tel)] && enRangoDe(o.orden,Rconv)).length;})()
    : (fBot==='Carmen'?ventasCarmen():fBot==='CarmenRO'?ventasCarmenRO():fBot==='BotMX'?ventasBotMX():fBot==='BotPL'?ventasBotPL():fBot==='JamesPE'?ventasBotPE():ordenes.filter(o=>o.bot===fBot)).filter(o=>enRangoDe(o.orden,Rconv)).length
      /* en «Camila · Chile» las ventas de PAGINA tambien cuentan (ver renderVentasBot) */
      + (fBot==='Carlos' ? (pedidosWeb||[]).filter(p=>enRangoDe(p.orden,Rconv)).length : 0);
  const conAgente=cs.filter(c=>c.estado==='pausada').length;
  const conv=cs.length?(ventas/cs.length*100):0;
  cont.innerHTML=
    '<div class="cs"><div class="lbl">Conversaciones · '+lbl+'</div><div class="val">'+cs.length+'<small>de '+total+' totales</small></div></div>'+
    '<div class="cs"><div class="lbl">Ventas cerradas · '+lbl+'</div><div class="val">'+ventas+'</div></div>'+
    '<div class="cs acc"><div class="lbl">Conversión</div><div class="val">'+conv.toFixed(1)+'%</div></div>'+
    '<div class="cs"><div class="lbl">Atendidas por agente</div><div class="val">'+conAgente+'</div></div>';
}
function pedWebDe(tel){ try{ var t=soloNum(tel); return (pedidosWeb||[]).find(function(p){return soloNum(p.tel)===t;})||null; }catch(e){ return null; } }
function confBadgeHTML(pw){ if(!pw) return ''; return pw.conf ? '<span style="display:inline-block;background:#e6f4ea;color:#0f7a52;font-weight:700;font-size:9.5px;padding:1px 6px;border-radius:6px;margin-right:5px">✅ Confirmó</span>' : '<span style="display:inline-block;background:#fdecea;color:#c0392b;font-weight:700;font-size:9.5px;padding:1px 6px;border-radius:6px;margin-right:5px">⏳ Sin confirmar</span>'; }
/* Los clientes de PAGINA llegan a Conversaciones por la plantilla de
   confirmacion, antes de que WhatsApp entregue un nombre de perfil: en la
   lista y en la cabecera salian como puro numero (56993184212) y James no
   podia reconocer a los compradores de la tienda entre 400 conversaciones.
   Si el nombre es solo digitos y hay un pedido web de ese telefono, se
   muestra el nombre que el cliente escribio en el pedido. */
function nombreConv(c){
  var n=String((c&&c.n)||'').trim();
  if(/^\+?\d{6,}$/.test(n)){ var p=pedWebDe(c.tel); if(p&&p.cli&&p.cli!=='—') return p.cli; }
  return n;
}
function renderConvList(){
  renderConvStats();
  const cont=document.getElementById('clist'); if(!cont) return;
  if((!pedidosWeb||!pedidosWeb.length) && !window._pwTried){ window._pwTried=true; if(typeof cargarPaginas==='function'){ try{ cargarPaginas().then(function(){ renderConvList(); }); }catch(e){} } }
  const q=(document.getElementById('cbuscar')?.value||'').toLowerCase();
  // fusionar pedidos web que aún no tienen conversación (para ver los pendientes de confirmar)
  var _base=convos.slice(), _seen={}; _base.forEach(function(c){ _seen[soloNum(c.tel)]=1; });
  /* OJO: la clave de la pestaña «Camila · Chile» es 'Carlos' con mayuscula
     (BOTNOM/BOTCOLOR). Con 'carlos' en minuscula estas filas no coincidian con
     ningun bot y el cliente de pagina que no habia escrito por WhatsApp no
     aparecia en ninguna lista. 9-sep: James no veia las ventas del Organizador. */
  (pedidosWeb||[]).forEach(function(p){ var t=soloNum(p.tel); if(t && !_seen[t]){ _seen[t]=1; _base.push({tel:t, n:p.cli||t, bot:'Carlos', estado:'activa', ultimo:'📦 Pedido web · '+(p.conf?'confirmado ✅':'esperando confirmación ⏳'), hora:'', fecha:p.fecha||'', orden:p.orden||0}); } });
  /* 12-11 James: los pedidos de la PÁGINA de Colombia que todavía no tienen chat también salen en Valentina · Colombia,
     con si confirmó o no (como los de Chile en Camila) */
  (typeof ventasCO!=='undefined'?ventasCO:[]).forEach(function(o){ if(o.montado||o.bot==='Valentina') return; var t=soloNum(o.tel); if(t.length===10) t='57'+t; if(!t||_seen[t]) return; _seen[t]=1;
    var conf=/CONFIRMADO/i.test(o.nota||''); _base.push({tel:t, n:o.cli||t, bot:'James', loc:'CO', estado:'activa', ultimo:'📦 Pedido página · '+(conf?'confirmó':'esperando confirmación')+' · '+(o.prod||''), hora:'', fecha:o.fecha||'', orden:o.orden||0}); });
  let arr=_base.filter(c=>(esVistaLog()?c.log:c.bot===fBot&&(fBot!=='Carmen'||!esEU()||(c.sub||subDeTel(c.tel))===fPais)) && enRangoDe(c.orden,Rconv));
  if(fEst!=='todas') arr=arr.filter(c=>c.estado===fEst);
  if(q) arr=arr.filter(c=>(c.n+' '+c.tel).toLowerCase().includes(q));
  /* Los pedidos de pagina se agregan al FINAL de la lista, y la lista se corta
     a 150 sin ordenar: con 400 conversaciones, el cliente que compro en la
     tienda hace diez minutos quedaba fuera. Ordenar por fecha antes de cortar
     pone a los de hoy arriba, vengan de WhatsApp o de la pagina. */
  arr=arr.slice().sort((a,b)=>(b.orden||0)-(a.orden||0));
  if(!arr.length){cont.innerHTML='<div class="vacio">Sin conversaciones aquí.</div>';return;}
  cont.innerHTML=arr.slice(0,150).map(c=>`
    <div class="citem ${c.tel===selTel?'sel':''}" onclick="abrirChat('${c.tel}')">
      <div class="cav" style="background:${BOTCOLOR[esVistaLog()?'Logistica':c.bot]}">${inicialesDe(nombreConv(c))}<span class="bdot ${c.estado==='activa'?'bdot-on':'bdot-paused'}"></span></div>
      <div class="cinfo">
        <div class="l1"><span class="nm">${esc(nombreConv(c))}</span><span class="tm">${esc(c.hora||c.fecha)}</span></div>
        <div class="l2">${confBadgeHTML(pedWebDe(c.tel))}${(!esVistaLog()&&c.log)?'<span class="tag-log">Laura</span> ':''}${esc((esVistaLog()&&c.ultLog)?c.ultLog:c.ultimo)||'—'}</div>
      </div>
      <span class="ctag ${c.estado==='activa'?'ctag-bot':'ctag-ag'}">${c.estado==='activa'?'Bot':'Agente'}</span>
    </div>`).join('');
}
function renderVentasBot(){
  const tb=document.getElementById('tbodyVentasBot'); if(!tb) return;
  /* en la vista de Logística no hay ventas propias: se listan las de esos mismos clientes */
  let arr=esVistaLog()
    ? (function(){const s={};convDelBot('Logistica').forEach(c=>s[soloNum(c.tel)]=1);
        return ordenes.filter(o=>s[soloNum(o.tel)]);})()
    : (fBot==='Carmen'?ventasCarmen():fBot==='CarmenRO'?ventasCarmenRO():fBot==='BotMX'?ventasBotMX():fBot==='BotPL'?ventasBotPL():fBot==='JamesPE'?ventasBotPE():ordenes.filter(o=>o.bot===fBot));
  /* Las ventas de PAGINA de Chile tambien van aqui. `ordenes` las excluye a
     proposito (son canal pagina, no WhatsApp), asi que en «Camila · Chile» la
     subpestaña Ventas no mostraba ninguna venta de la tienda: el 9-sep el
     Organizador llevaba 7 ventas y James no veia ni una. Se traen de
     `pedidosWeb` con la misma forma que una fila de WhatsApp, marcadas
     `esWeb` para que la celda de aprobacion use SU llave (keyPag) y no la de
     WhatsApp: con keyWa se aprobaria una fila que no existe. */
  if(!esVistaLog() && fBot==='Carlos' && (pedidosWeb||[]).length){
    const web=pedidosWeb.map(p=>({esWeb:true, rid:'', cli:p.cli, tel:p.tel, prod:p.prod, cant:p.cant,
      precioNum:p.totalNum, precio:p.total, dir:p.dir, zona:p.comuna, region:p.region,
      nota:'', desde:'', revision:'', nivel:'', fecha:p.fecha, hora:'', orden:p.orden||0,
      conf:p.conf, abono:/abono pendiente/i.test(String(p.estado||'')), montado:p.dropi,  /* 03-10: "ABONO PAGADO" ya no cuenta como pendiente */
      ordenDropi:(String(p.estado||'').match(/#(\d+)/)||[])[1]||'', estado:p.estado||'',
      bot:'Carlos', loc:'CL', red:'', pagina:p.pagina, fila:p.fila, color:p.color}));
    arr=arr.concat(web).sort((a,b)=>(b.orden||0)-(a.orden||0));
  }
  if(!arr.length){tb.innerHTML='<tr><td colspan="8" class="vacio">Este bot aún no registra ventas.</td></tr>';return;}
  tb.innerHTML=arr.slice(0,80).map((o,i)=>`
    <tr onclick="verVentaBot(${i})">
      <td class="cli">${esc(o.cli)}${huellaBadge(o.tel)}${redBadge(o)}${o.esWeb?'<span class="redchip" style="background:#e8eefc;color:#3060ea">Página</span>':''}<small>${esc(o.fecha)} ${esc(o.hora)} · +${o.tel}</small>${guiaBadge(o.tel)}</td>
      <td><span class="pchip"><i style="background:${o.esWeb?(o.color||'#3060ea'):'#0e8074'}"></i>${esc(o.prod)}</span></td>
      <td>${esc(o.zona)}</td>
      <td>${o.cant}</td>
      <td class="money">${o.precio}</td>
      <td>${o.abono?'<span class="st st-rec"><i></i>Abono pendiente</span>':(o.conf?'<span class="st st-ok"><i></i>Confirmado</span>':'<span class="st st-rec"><i></i>Pendiente</span>')}</td>
      <td class="cell-aprob" onclick="event.stopPropagation()">${o.esWeb
        ? celdaAprob(keyPag(o), o.montado?'<span class="st st-ok"><i></i>Montado'+(o.ordenDropi?' #'+o.ordenDropi:'')+'</span>':'','',false,'',false,false,o.creadoMs)
        : celdaAprob(o.llave||keyWa(o), o.montado?'<span class="st st-ok"><i></i>Montado'+(o.ordenDropi?' #'+o.ordenDropi:'')+'</span>':'', o.rid, /falta direccion/i.test(String(o.estado||'')),'',false,false,o.creadoMs)}</td>
      <td><svg class="ico-sm chev" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg></td>
    </tr>`).join('');
  window._ventasBotF=arr;
}
function ventasCarmen(){
  /* 23-10: Inês (Portugal, +351) registra sus ventas con bot 'Ines': salen junto a las de Carmen, en la pestaña Portugal */
  return ventasES.filter(function(o){return /^(carmen|in[eê]s)/i.test(o.bot);}).map(function(o){ return {rid:o.id,cli:o.cli,tel:o.tel,prod:o.prod,cant:o.cant,
    precioNum:o.totalNum,precio:fmtEUR(o.totalNum),dir:o.dir,zona:o.zona,region:o.region,nota:o.nota,desde:'',revision:'',nivel:'',fecha:o.fecha,hora:'',
    orden:o.orden,conf:!/pago\s*pendiente|falta/i.test(o.estado),abono:false,montado:o.montado,ordenDropi:(String(o.estado).match(/#(\d+)/)||[])[1]||'',
    estado:o.estado,bot:'Carmen',loc:o.sub,red:redDeBot(o.bot),llave:'es:'+o.id,creadoMs:o.creadoMs,eur:true}; });
}
/* 20-10: las ventas de Carmen Rumanía, en lei y con llave "ro:" */
function ventasCarmenRO(){
  return ventasRO.filter(function(o){return /^carmen/i.test(o.bot);}).map(function(o){ return {rid:o.id,cli:o.cli,tel:o.tel,prod:o.prod,cant:o.cant,
    precioNum:o.totalNum,precio:fmtRON(o.totalNum),dir:o.dir,zona:o.zona,region:o.region,nota:o.nota,desde:'',revision:'',nivel:'',fecha:o.fecha,hora:'',
    orden:o.orden,conf:!/pago\s*pendiente|falta/i.test(o.estado),abono:false,montado:o.montado,ordenDropi:(String(o.estado).match(/#(\d+)/)||[])[1]||'',
    estado:o.estado,bot:'CarmenRO',loc:'RO',red:'',llave:'ro:'+o.id,creadoMs:o.creadoMs,eur:true}; });
}
/* 28-10: México como Rumanía. Las ventas del futuro bot de WhatsApp de México (lo que no es "Página MX"),
   en pesos mexicanos y con llave "mx:". Hoy sale vacía: el bot todavía no existe. */
function ventasBotMX(){
  return ventasMX.filter(function(o){return !/p[aá]gina/i.test(o.bot)&&!esPagoPend(o);}).map(function(o){ return {rid:o.id,cli:o.cli,tel:o.tel,prod:o.prod,cant:o.cant,
    precioNum:o.totalNum,precio:fmtMXN(o.totalNum),dir:o.dir,zona:o.zona,region:o.region,nota:o.nota,desde:'',revision:'',nivel:'',fecha:o.fecha,hora:'',
    orden:o.orden,conf:!/pago\s*pendiente|falta/i.test(o.estado),abono:false,montado:o.montado,ordenDropi:(String(o.estado).match(/#(\d+)/)||[])[1]||'',
    estado:o.estado,bot:'BotMX',loc:'MX',red:'',llave:'mx:'+o.id,creadoMs:o.creadoMs,eur:true}; });
}
/* 03-11: Polonia como Rumanía. Las ventas del futuro bot de WhatsApp de Polonia (lo que no es "Página PL"),
   en eslotis y con llave "mx:". Hoy sale vacía: el bot todavía no existe. */
function ventasBotPL(){
  return ventasPL.filter(function(o){return !/p[aá]gina/i.test(o.bot);}).map(function(o){ return {rid:o.id,cli:o.cli,tel:o.tel,prod:o.prod,cant:o.cant,
    precioNum:o.totalNum,precio:fmtPLN(o.totalNum),dir:o.dir,zona:o.zona,region:o.region,nota:o.nota,desde:'',revision:'',nivel:'',fecha:o.fecha,hora:'',
    orden:o.orden,conf:!/pago\s*pendiente|falta/i.test(o.estado),abono:false,montado:o.montado,ordenDropi:(String(o.estado).match(/#(\d+)/)||[])[1]||'',
    estado:o.estado,bot:'BotPL',loc:'PL',red:'',llave:'pl:'+o.id,creadoMs:o.creadoMs,eur:true}; });
}
/* 11-11: Guatemala (antes Perú). Las ventas del chat de Ana Lucía (lo que no es "Página GT"), en quetzales y con
   llave "gt:" (NUNCA "co:": esa la toma el montador de Dropi Colombia). */
function ventasBotPE(){
  return ventasPE.filter(function(o){return !/p[aá]gina/i.test(o.bot);}).map(function(o){ return {rid:o.id,cli:o.cli,tel:o.tel,prod:o.prod,cant:o.cant,
    precioNum:o.totalNum,precio:fmtPEN(o.totalNum),dir:o.dir,zona:o.zona,region:o.region,nota:o.nota,desde:'',revision:o.revision||'',nivel:o.nivel||'',fecha:o.fecha,hora:'',
    orden:o.orden,conf:!/pago\s*pendiente|falta|abono\s*pendiente/i.test(o.estado),abono:/abono\s*pendiente/i.test(o.estado||''),montado:o.montado,ordenDropi:(String(o.estado).match(/#(\d+)/)||[])[1]||'',
    estado:o.estado,bot:'JamesPE',loc:'GT',red:'',llave:'gt:'+o.id,creadoMs:o.creadoMs,eur:true}; });
}
function verVentaBot(i){window._ventasF=window._ventasBotF;verVenta(i);}
function setTabConv(t){
  tabConv=t;
  document.querySelectorAll('#tabsConv .minitab').forEach(x=>x.classList.toggle('act',x.dataset.t===t));
  document.getElementById('convPanel').style.display = t==='conv'?'':'none';
  document.getElementById('ventasBotPanel').style.display = t==='ventas'?'':'none';
  document.getElementById('segEst').style.display = t==='conv'?'':'none';
  if(t==='ventas') renderVentasBot();
  ajustarStickyTop();
}
function pintarChatHead(c){
  document.getElementById('chNom').textContent=nombreConv(c);
  var _pw=pedWebDe(c.tel);
  var _st=_pw?(_pw.conf?' · <b style="color:#0f7a52">✅ Confirmó su pedido</b>':' · <b style="color:#c0392b">⏳ PENDIENTE de confirmar</b>'):'';
  const _quien=esVistaLog()?'Logistica':c.bot;
  /* quien la atiende de verdad: agente si el bot esta pausado, Carlos si el
     ultimo que escribio fue logistica, y si no el bot de la ficha */
  const _at=esVistaLog()?{nom:BOTNOM.Logistica,col:BOTCOLOR.Logistica}:quienAtiende(c);
  document.getElementById('chTel').innerHTML='+'+c.tel+' · atiende <span class="chquien" style="background:'+_at.col+'">'+esc(_at.nom)+'</span>'+
    (esVistaLog()?' <span style="opacity:.6">· solo lo de logística</span>':'')+_st;
  const av=document.getElementById('chAv'); av.style.background=BOTCOLOR[_quien]; av.textContent=inicialesDe(nombreConv(c));
  const b=document.getElementById('btnPausa'), t=document.getElementById('pauseTxt');
  if(c.estado==='pausada'){b.classList.add('btn-resume');t.textContent='Activar bot';}
  else{b.classList.remove('btn-resume');t.textContent='Pausar bot';}
}
async function abrirChat(tel){
  selTel=tel; renderConvList();
  var c=convDeTel(tel);
  if(!c) c=convos.find(x=>soloNum(x.tel).slice(-8)===soloNum(tel).slice(-8));
  if(!c&&!/^57\d{10}$/.test(soloNum(tel))){ var _p=pedWebDe(tel); if(_p){ c={tel:soloNum(tel), n:_p.cli||tel, bot:'Carlos', estado:'activa', loc:'chile', loaded:true, msgs:[{from:'bot', time:'', text:'📦 Pedido web: '+_p.cant+'x '+_p.prod+' · '+_p.total+' · '+(_p.comuna||'')+'\n'+(_p.conf?'✅ El cliente CONFIRMÓ su pedido.':'⏳ Esperando que el cliente confirme (se le envió la plantilla con botones Confirmar / Modificar).')}]}; } }
  if(!c){
    /* La lista de la izquierda solo trae las conversaciones mas recientes, y
       hay muchas mas ventas que eso: al abrir una de hace unos dias no estaba
       en la lista y el chat no abria, con un aviso de "no encontre esa
       conversacion". El historial NO depende de la lista -se pide por
       telefono-, asi que la conversacion se arma aca y se carga igual. */
    var _o=(typeof ordenes!=='undefined')?ordenes.find(x=>soloNum(x.tel)===soloNum(tel)):null;
    /* 12-11 James: un cliente de Colombia (+57) que solo compró en la página abría como "Camila · Chile" y buscaba
       el historial en Chile ("No pude cargar el historial"). Un +57 es SIEMPRE de Valentina · Colombia. */
    var _co=/^57\d{10}$/.test(soloNum(tel));
    var _vco=_co&&typeof ventasCO!=='undefined'?ventasCO.find(x=>soloNum(x.tel).slice(-10)===soloNum(tel).slice(-10)):null;
    c={tel:soloNum(tel), n:(_o&&_o.cli)||(_vco&&_vco.cli)||soloNum(tel), bot:_co?'James':((_o&&_o.bot)||'Carlos'),
       estado:'activa', loc:_co?'CO':((_o&&_o.loc)||'CL'), loaded:false, msgs:[]};
    convos.unshift(c);
  }
  if(!c) return;
  selTel=c.tel; renderConvList();
  document.getElementById('chatwin').style.display='flex';
  document.getElementById('chatEmpty').style.display='none';
  const g=document.querySelector('#view-conv .convgrid'); if(g) g.classList.add('ver-chat');  // móvil: muestra el chat
  document.body.classList.add('chat-abierto');
  pintarChatHead(c);
  const box=document.getElementById('chmsgs');
  if(!c.loaded){ box.innerHTML='<div class="vacio">Cargando historial…</div>';
    if(!await traerHist(c)){ box.innerHTML='<div class="vacio">No pude cargar el historial.</div>'; return; }
    pintarChatHead(c);   /* recien aca se sabe quien fue el ultimo en escribir */
    renderBubbles(c); return;
  }
  renderBubbles(c);
  refrescarChat(c);   // estaba cacheado: lo pedimos otra vez por si entraron mensajes nuevos
}
// trae el historial de verdad desde n8n. Devuelve true si pudo.
async function traerHist(c){
  try{
    const res=await fetch(c.bot==='JamesPE'?URL_HIST_ANA+'?telefono='+soloNum(c.tel)+'&t='+Date.now():c.bot==='BotPL'?URL_HIST_ZOFIA+'?telefono='+soloNum(c.tel)+'&t='+Date.now():c.bot==='BotMX'?URL_HIST_LUPITA+'?telefono='+soloNum(c.tel)+'&t='+Date.now():c.bot==='CarmenRO'?URL_HIST_CARMEN_RO+'?telefono='+soloNum(c.tel)+'&t='+Date.now():c.bot==='Carmen'?URL_HIST_CARMEN+'?telefono='+soloNum(c.tel)+'&t='+Date.now():(c.bot==='James'&&/^57\d{10}$/.test(soloNum(c.tel)))?URL_HIST_CO+'?telefono='+soloNum(c.tel)+'&t='+Date.now():URL_HIST+'?telefono='+soloNum(c.tel)+'&pais='+paisBotWA(c)+'&t='+Date.now());   /* 09-11: Perú (JamesPE) lee el historial de James con pais=CO */
    const data=await res.json();
    const arr=Array.isArray(data)?data:(data?[data]:[]);
    const row=arr.find(r=>r&&r.historial&&soloNum(r.telefono)===soloNum(c.tel))||arr.find(r=>r&&r.historial);
    if(!row) return c.loaded;              // respuesta vacía: dejamos lo que ya había
    c.msgs=parseHist(row.historial); c.loaded=true; return true;
  }catch(e){ return false; }
}
// refresca en segundo plano el chat abierto cuando entra un mensaje nuevo
async function refrescarChat(c){ if(await traerHist(c) && selTel===c.tel) renderBubbles(c); }
const RE_IMG=/(data:image\/[^\s)]+|https?:\/\/[^\s)]+\.(?:png|jpe?g|webp|gif)(?:\?[^\s)]*)?|https?:\/\/[^\s)]*(?:lookaside|fbcdn|googleusercontent|cloudfront|githubusercontent|jaye-bots\/fotos)[^\s)]*)/ig;
/* 13-11: notas de voz guardadas por el bot (media-wa/<id>.ogg) o cualquier enlace a audio */
const RE_AUD=/(https?:\/\/[^\s)]+\.(?:ogg|oga|opus|mp3|m4a)(?:\?[^\s)]*)?)/ig;
/* Las plantillas se anotan en el historial con una línea "[BOTONES] Confirmar · Modificar".
   Aquí se saca esa línea del texto y se pinta como los botones que ve el cliente. */
function _sacaBotones(t){
  const m=String(t).match(/\n?\[BOTONES\][ \t]*([^\n]*)/);
  if(!m) return {texto:t,botones:[]};
  return {texto:String(t).replace(m[0],'').trim(),
          botones:m[1].split(/\s*·\s*|\s*\|\s*/).map(x=>x.trim()).filter(Boolean)};
}
function cuerpoMensaje(m){
  if(m.img) return '<img class="msgimg" src="'+m.img+'" onclick="ampliarImg(this)" alt="imagen">';
  const _b=_sacaBotones(m.text||'');
  if(_b.botones.length){
    const cuerpo=cuerpoMensaje({text:_b.texto});
    return cuerpo+'<div class="wabtns">'+_b.botones.map(x=>'<span class="wabtn">'+esc(x)+'</span>').join('')+'</div>';
  }
  let t=String(m.text||''); const imgs=t.match(RE_IMG)||[];
  /* 13-11 James ("el número de Colombia es de API: quiero ver todo, audios e imágenes"): las notas de voz que guarda el bot
     en fin_media_wa llegan como enlace .ogg/.mp3 (media-wa) y aquí se pintan con un reproductor; el texto es la transcripción */
  const auds=t.match(RE_AUD)||[];
  /* *negrita* y _cursiva_ como las muestra WhatsApp (se aplica DESPUÉS de escapar) */
  let texto=esc(t.replace(RE_IMG,'').replace(RE_AUD,'').replace(/📷\s*\[imagen[^\]]*\]/gi,'').trim())
    .replace(/(^|[\s(])\*([^*\n]{1,120})\*(?=[\s).,!?:]|$)/g,'$1<b>$2</b>')
    .replace(/(^|[\s(])_([^_\n]{1,120})_(?=[\s).,!?:]|$)/g,'$1<i>$2</i>');
  const fotos=imgs.map(u=>'<img class="msgimg" src="'+u+'" onclick="ampliarImg(this)" alt="imagen">').join('');
  const audios=auds.map(u=>'<audio class="msgaud" controls preload="none" src="'+u+'" style="display:block;max-width:260px;margin-top:6px"></audio>').join('');
  return (audios?audios+(texto?'<br>':''):'')+(texto?texto:'')+(fotos?(texto?'<br>':'')+fotos:'')||'—';
}
/* El historial guarda la marca de tiempo como "DD-MM HH:MM" entre corchetes.
   Antes el chat pintaba ese texto crudo abajo del globo y el dia no se leia por
   ningun lado: dos mensajes de dias distintos se veian pegados. Aca se parte la
   marca en fecha y hora para poder poner el separador de dia, como WhatsApp. */
function _marca(t){
  const m=String(t||'').match(/(\d{1,2})-(\d{1,2})(?:-(\d{2,4}))?\s+(\d{1,2}:\d{2})/);
  if(m) return {dia:m[1].padStart(2,'0')+'-'+m[2].padStart(2,'0'), hora:m[4]};
  const h=String(t||'').match(/^\s*(\d{1,2}:\d{2})\s*$/);
  return {dia:'', hora:h?h[1]:String(t||'').trim()};
}
function _diaTexto(d){
  const hoy=new Date(), ayer=new Date(Date.now()-864e5);
  const f=x=>String(x.getDate()).padStart(2,'0')+'-'+String(x.getMonth()+1).padStart(2,'0');
  if(d===f(hoy)) return 'Hoy · '+d;
  if(d===f(ayer)) return 'Ayer · '+d;
  return d;
}
/* Quien esta atendiendo la conversacion AHORA mismo. No es siempre el bot de la
   ficha: si el bot esta pausado manda el agente, y si el ultimo que escribio fue
   Carlos la clienta va a contestarle a logistica, no a Camila. */
function quienAtiende(c){
  if(c.estado==='pausada') return {nom:'Agente (tú)', col:'linear-gradient(135deg,#7c4dd8,#a98aec)'};
  let ult=null; (c.msgs||[]).forEach(m=>{ if(m.from==='bot'||m.from==='logistica'||m.from==='agente') ult=m; });
  if(ult&&ult.from==='agente')    return {nom:'Agente (tú)', col:'linear-gradient(135deg,#7c4dd8,#a98aec)'};
  if(ult&&ult.from==='logistica') return {nom:BOTNOM.Logistica, col:BOTCOLOR.Logistica};
  return {nom:BOTNOM[c.bot]||c.bot, col:BOTCOLOR[c.bot]||BOTCOLOR.Carlos};
}
function renderBubbles(c){
  const box=document.getElementById('chmsgs');
  /* La conversación guardada es UNA sola. Aquí se decide qué mostrar:
     - en la vista de Logística: solo el cliente y lo que escribió Carlos
     - en la vista de Camila: todo, pero lo de Carlos va marcado en naranja
       para que no se confunda con lo que dijo ella */
  let msgs=c.msgs;
  if(esVistaLog()) msgs=msgs.filter(m=>m.from==='cliente'||m.from==='logistica'||m.from==='sistema');
  if(!msgs.length){box.innerHTML='<div class="vacio">'+(esVistaLog()?'Aquí no ha escrito Laura.':'Sin mensajes todavía.')+'</div>';return;}
  let _diaAct='';
  box.innerHTML=msgs.map(m=>{
    const mk=_marca(m.time);
    /* separador de dia: solo cuando el mensaje TRAE fecha. Los que no la traen
       quedan bajo el ultimo separador, que es como se leen en WhatsApp. */
    let sep='';
    if(mk.dia && mk.dia!==_diaAct){ _diaAct=mk.dia; sep='<div class="chdia"><span>'+esc(_diaTexto(mk.dia))+'</span></div>'; }
    const pie=mk.hora?'<div class="msgh">'+esc((mk.dia?mk.dia+' · ':'')+mk.hora)+'</div>':'';
    if(m.from==='sistema'){const rojo=/link de pago|anticipo|abono|riesgo/i.test(m.text||'');return sep+`<div class="msg m-sys${rojo?' m-sys-rojo':''}"><div class="who">${rojo?'⛔':'⚠'} Sistema</div>${cuerpoMensaje(m)}${pie}</div>`;}
    const cls=m.from==='cliente'?'m-cli':(m.from==='agente'?'m-ag':(m.from==='logistica'?'m-log':'m-bot'));
    const who=m.from==='cliente'?'Cliente':(m.from==='agente'?'Tú · Agente':
      (m.from==='logistica'?'Laura · Logística':BOTNOM[c.bot].split(' ·')[0]+' · Bot'));
    return sep+`<div class="msg ${cls}"><div class="who">${who}</div>${cuerpoMensaje(m)}${pie}</div>`;
  }).join('');
  box.scrollTop=box.scrollHeight;
}
function ampliarImg(el){
  const ov=document.getElementById('imgov');
  document.getElementById('imgovImg').src=el.src;
  ov.classList.add('open');
}
async function togglePausa(){
  const c=convDeTel(selTel); if(!c) return;
  const nuevo=c.estado==='pausada'?'bot':'agente';
  if(c.bot==='JamesPE'){   /* 11-11: Ana Lucía, por SU webhook (fin_contactos.modo es lo que ella mira antes de contestar) */
    try{ const r=await fetch(URL_PAUSA_ANA,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({telefono:soloNum(c.tel),modo:nuevo})});
      const j=await r.json().catch(()=>({})); if(!j||j.ok!==true) throw new Error((j&&j.error)||'No se pudo cambiar el modo');
      c.estado=nuevo==='agente'?'pausada':'activa';
      pintarChatHead(c); renderConvList(); toast(nuevo==='agente'?'Ana Lucía pausada: tú atiendes esta conversación':'Ana Lucía reactivada');
    }catch(e){ toast(String(e.message||'No se pudo cambiar el modo'),'err'); }
    return;
  }
  try{
    await fetch(c.bot==='BotPL'?URL_PAUSA_ZOFIA:c.bot==='BotMX'?URL_PAUSA_LUPITA:c.bot==='CarmenRO'?URL_PAUSA_CARMEN_RO:c.bot==='Carmen'?URL_PAUSA_CARMEN:URL_PAUSA,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({telefono:soloNum(c.tel),modo:nuevo})});
    c.estado=nuevo==='agente'?'pausada':'activa';
    pintarChatHead(c); renderConvList(); toast(nuevo==='agente'?'Bot pausado: tú atiendes esta conversación':'Bot reactivado');
  }catch(e){ toast('No se pudo cambiar el modo','err'); }
}
async function enviarRespuesta(){
  const inp=document.getElementById('chInput'); const t=inp.value.trim(); if(!t||!selTel) return;
  const c=convDeTel(selTel); if(!c) return;
  inp.value=''; c.msgs.push({from:'agente',text:t}); renderBubbles(c);
  /* 11-11: Guatemala (Ana Lucía) sale por el +502 con SU webhook, que además la deja en pausa */
  if(c.bot==='Carmen'||c.bot==='CarmenRO'||c.bot==='BotMX'||c.bot==='BotPL'||c.bot==='JamesPE'){
/* sale por el WhatsApp de España (+34, también para Rumanía); si WhatsApp no lo acepta se avisa y se quita el globo.
       20-10: Carmen Rumanía por SU webhook; nunca por el de Chile */
    try{
      /* 24-10: un chat +351 es de Portugal: se responde por el número de Portugal (+351, Inês), nunca por el +34 */
      const r=await fetch(c.bot==='JamesPE'?URL_RESP_ANA:c.bot==='BotPL'?URL_RESP_ZOFIA:c.bot==='BotMX'?URL_RESP_LUPITA:c.bot==='CarmenRO'?URL_RESP_CARMEN_RO:(c.sub||subDeTel(c.tel))==='PT'?URL_RESP_INES:URL_RESP_CARMEN,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({telefono:soloNum(c.tel),mensaje:t})});
      const j=await r.json().catch(()=>({}));
      if(!j||j.ok!==true) throw new Error((j&&j.error)||'No se pudo enviar');
      c.estado='pausada'; pintarChatHead(c); renderConvList(); refrescarChat(c);
    }catch(e){ c.msgs.pop(); renderBubbles(c); inp.value=t; toast(String(e.message||'No se pudo enviar'),'err'); }
    return;
  }
  try{
    const r=await fetch(URL_RESP,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({telefono:soloNum(c.tel),mensaje:t,pais:paisBotWA(c)})});   /* 09-11: a un +51 se le responde por el +57 de James */
    if(!r.ok) throw 0;
    await fetch(URL_PAUSA,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({telefono:soloNum(c.tel),modo:'agente'})});
    c.estado='pausada'; pintarChatHead(c); renderConvList();
  }catch(e){ toast('No se pudo enviar','err'); }
}
const quickReply=txt=>{const i=document.getElementById('chInput');i.value=txt;i.focus();};

/* (1) enviar imagen como agente */
function sendImg(input){
  const f=input.files&&input.files[0]; input.value=''; if(!f||!selTel) return;
  const c=convDeTel(selTel); if(!c) return;
  if(c.bot==='Carmen'||c.bot==='CarmenRO'||c.bot==='BotMX'||c.bot==='BotPL'){ toast('Las fotos a clientes de '+(c.bot==='BotPL'?'Polonia':c.bot==='BotMX'?'México':c.bot==='CarmenRO'?'Rumanía':(c.sub||subDeTel(c.tel))==='PT'?'Portugal':'España')+' todavía no se mandan desde el panel','err'); return; }
  const rd=new FileReader();
  rd.onload=()=>{
    const img=new Image();
    img.onload=async()=>{
      const MAX=1000; let w=img.width,h=img.height;
      if(w>MAX||h>MAX){const k=MAX/Math.max(w,h);w=Math.round(w*k);h=Math.round(h*k);}
      const cv=document.createElement('canvas');cv.width=w;cv.height=h;
      cv.getContext('2d').drawImage(img,0,0,w,h);
      const dataUrl=cv.toDataURL('image/jpeg',0.85);
      const msgImg={from:'agente',img:dataUrl}; c.msgs.push(msgImg); renderBubbles(c); toast('Enviando imagen…');
      if(c.bot==='JamesPE'){   /* 11-11: Guatemala, por el +502 con SU webhook (ya la deja en pausa) */
        try{ const r=await fetch(URL_IMG_ANA,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({telefono:soloNum(c.tel),imagen:dataUrl,caption:''})});
          const j=await r.json().catch(()=>({})); if(!j||j.ok!==true) throw new Error((j&&j.error)||'No se pudo enviar la imagen');
          c.estado='pausada'; pintarChatHead(c); renderConvList(); toast('Imagen enviada ✓');
        }catch(e){ c.msgs.pop(); renderBubbles(c); toast(String(e.message||'No se pudo enviar la imagen'),'err'); }
        return;
      }
      try{
        const r=await fetch(URL_IMG,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pais:paisBotWA(c),telefono:soloNum(c.tel),imagen:dataUrl,caption:''})});
        if(!r.ok) throw 0;
        await fetch(URL_PAUSA,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({telefono:soloNum(c.tel),modo:'agente'})});
        c.estado='pausada'; pintarChatHead(c); renderConvList(); toast('Imagen enviada ✓');
      }catch(e){ toast('No se pudo enviar la imagen','err'); }
    };
    img.src=rd.result;
  };
  rd.readAsDataURL(f);
}

/* ---------- VENTAS WA (vista global) ---------- */
var fRangoV='hoy';
function _fVms(f){ const m=String(f||'').match(/(\d{1,2})-(\d{1,2})-(\d{4})/); if(!m) return 0; return new Date(+m[3],+m[2]-1,+m[1]).getTime(); }
function renderVentasWA(){
  const tb=document.getElementById('tbodyVentasWA'); if(!tb) return;
  const q=(document.getElementById('vbuscar')?.value||'').toLowerCase();
  let arr=esEU(visPaisSel())?ventasCarmen():visPaisSel()==='RO'?ventasCarmenRO():visPaisSel()==='MX'?ventasBotMX():visPaisSel()==='PL'?ventasBotPL():visPaisSel()==='GT'?ventasBotPE():ordenes.filter(o=>o.loc===visPaisSel());   /* 28-10: México como Rumanía */   /* 28-09: solo el país elegido */
  const _d1=(document.getElementById('vDesde')||{}).value, _d2=(document.getElementById('vHasta')||{}).value;
  if(_d1||_d2){
    const desde=_d1?new Date(_d1+'T00:00:00').getTime():0;
    const hasta=_d2?new Date(_d2+'T00:00:00').getTime()+864e5:Infinity;
    arr=arr.filter(o=>{const ms=_fVms(o.fecha);return ms>=desde&&ms<hasta;});
  } else if(fRangoV!=='todas'){
    const hoy0=new Date(); hoy0.setHours(0,0,0,0);
    const dias={hoy:0,ayer:1,'7d':7,'14d':14}[fRangoV]??0;
    const desde=hoy0.getTime()-dias*864e5;
    const hasta=fRangoV==='ayer'?hoy0.getTime():Infinity;
    arr=arr.filter(o=>{const ms=_fVms(o.fecha);return ms>=desde&&ms<hasta;});
  }
  /* totalizador del rango filtrado (cuenta + plata por pais) */
  (function(){
    const el=document.getElementById('vTotales'); if(!el) return;
    const sum={};
    arr.forEach(o=>{ const v=o.eur?o.precioNum:(Number(String(o.precio||'').replace(/\D/g,''))||0); sum[o.loc]=(sum[o.loc]||0)+v; });
    const MON={CL:'CLP',CO:'COP',PY:'PYG'};
    const partes=Object.keys(sum).map(k=>(k==='ES'||k==='PT')?fmtEUR(sum[k]):k==='RO'?fmtRON(sum[k]):k==='MX'?fmtMXN(sum[k]):k==='PL'?fmtPLN(sum[k]):k==='GT'?fmtPEN(sum[k]):MON[k]+' $'+sum[k].toLocaleString('es-CO'));
    el.textContent=arr.length+' venta'+(arr.length===1?'':'s')+(partes.length?' · '+partes.join(' · '):'');
  })();
  if(fPaisV!=='todas') arr=arr.filter(o=>o.loc===fPaisV);
  if(q) arr=arr.filter(o=>(o.cli+' '+o.prod+' '+o.tel+' '+o.zona).toLowerCase().includes(q));
  if(!arr.length){tb.innerHTML='<tr><td colspan="9" class="vacio">Sin ventas registradas aún.</td></tr>';return;}
  tb.innerHTML=arr.slice(0,100).map((o,i)=>`
    <tr onclick="verVenta(${i})">
      <td class="cli">${esc(o.cli)}${huellaBadge(o.tel)}<small>${esc(o.fecha)} ${esc(o.hora)} · +${o.tel}</small>${guiaBadge(o.tel)}</td>
      <td>${BOTNOM[o.bot].split(' ·')[0]}</td>
      <td><span class="pchip"><i style="background:#0e8074"></i>${esc(o.prod)}</span></td>
      <td><span class="flag ${FLAG[o.loc]}"></span></td>
      <td>${o.cant}</td>
      <td class="money">${o.precio}</td>
      <td>${o.abono?'<span class="st st-rec"><i></i>Abono pendiente</span>':(o.conf?'<span class="st st-ok"><i></i>Confirmado</span>':'<span class="st st-rec"><i></i>Pendiente</span>')}</td>
      <td class="cell-aprob" onclick="event.stopPropagation()">${celdaAprob(o.llave||keyWa(o), o.montado?'<span class="st st-ok"><i></i>Montado'+(o.ordenDropi?' #'+o.ordenDropi:'')+'</span>':'', o.rid, /falta direccion/i.test(String(o.estado||'')),'',false,false,o.creadoMs)}</td>
      <td><svg class="ico-sm chev" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg></td>
    </tr>`).join('');
  window._ventasF=arr;
}
/* NOTA DEL CLIENTE — va ARRIBA de todo y en amarillo: es lo que pidio el cliente
   (una fecha de entrega, llamar antes, etc.). Si no se ve antes de aprobar, el
   pedido sale cuando el cliente no lo quiere y vuelve devuelto. */
function bloqueNota(n){
  /* se limpia el recado INTERNO antes de pintarlo: decia "NOTA DEL CLIENTE:
     NO MONTAR, la direccion no sirve..." y eso no lo pidio el cliente. El aviso
     de direccion tiene su propio bloque (bloqueSinUbicar). */
  n=notaRotulo(n); if(!n) return '';
  return '<div style="margin:0 0 12px;padding:11px 13px;border-radius:11px;background:#fff8e1;'
    +'border:1px solid #f0c419;border-left:5px solid #e8a800">'
    +'<div style="font-size:11.5px;font-weight:800;letter-spacing:.4px;color:#8a6100;margin-bottom:3px">NOTA DEL CLIENTE</div>'
    +'<div style="font-size:14px;font-weight:700;color:#5d4200;line-height:1.35">'+esc(n)+'</div></div>';
}
/* ESPEJO EXACTO de _notaDropi del montador (n8n l682yMOKI6QaiK8d).
   Muestra el texto TAL CUAL se va a imprimir en el rotulo de Dropi, que es lo
   que alcanza a leer el repartidor. No es la nota cruda: los avisos internos
   nuestros se recortan y solo viaja lo que pidio el cliente.
   Si se cambia la funcion del montador, hay que cambiar esta igual. */
function notaRotulo(n){
  var t=String(n||'').trim();
  t=t.replace(/^NO MONTAR: la direccion no sirve[\s\S]*?o una referencia\.\s*/i,'').trim();
  t=t.replace(/^FALTA DIRECCION[:\s-]*/i,'').trim();
  if(!t) return '';
  if(t.length>240) t=t.slice(0,240);
  return t;
}
/* ESPEJO del candado de direccion de Camila (Code in JavaScript2).
   Marca las direcciones que NO tienen con que ubicar al repartidor: ni numero de
   calle, ni numero de casa chico (casa 2, manzana F casa 6), ni una referencia.
   Ojo: cruce, capilla y villa NO cuentan como referencia, son nombres de lugar.
   Esto NO frena la venta, solo la deja a la vista: hoy salen unas 2 al dia asi y
   no las ve nadie hasta que vuelven devueltas. */
function dirSinUbicar(dir,nota){
  var n=String(dir||'').replace(/\((?:FALTA|falta)[^)]*\)/g,'').replace(/\[[^\]]*\]/g,'').trim();
  if(!n||n.length<8) return true;
  if(/^pendient|^por confirmar|^sin direccion|^no la dio|^desconocid|^por definir|^no indica|^n\/a$|^-+$|^\.+$|direccion pendiente/i.test(n)) return true;
  /* el numero se busca SOLO en la calle: en la nota cualquier fecha daria un falso ok */
  if(/\d{2,5}/.test(n)) return false;
  if(/(casa|sitio|lote|manzana|mz|depto|departamento|parcela|n°|nro|numero|número)\s*\.?\s*[a-z]?\s*n?°?\s*\d{1,4}/i.test(n)) return false;
  /* el depto o la casa tambien se identifican por LETRA: "bloc 9, departamento B"
     (Gomez Carreño, Viña del Mar). Espejo del mismo cambio en el candado de Camila. */
  if(/(casa|depto|departamento|block|bloc|torre|edificio)\s*\.?\s*n?°?\s*[a-z0-9]{1,4}\b/i.test(n)) return false;
  /* la referencia sirve igual si viene en la NOTA del cliente y no en la calle: en el
     campo la direccion suele ser "Catarata s/n" y lo util esta todo en la nota. */
  var t=n+' '+String(nota||'');
  /* si mando su ubicacion de WhatsApp no hay nada que preguntarle */
  if(/-?\d{1,2}\.\d{4,}\s*[\/,;]\s*-?\d{1,3}\.\d{4,}/.test(t)) return false;
  if(/(color|frente|cerca|al lado|contiguo|pasaje|esquina|porton|portón|reja|negocio|tienda|local|minimarket|almacen|almacén|escuela|colegio|liceo|sede|iglesia|plaza|cancha|km|kilometro|kilómetro|camino|ruta|entrada|subida|bajada|puente|referencia|azul|verde|roja|rojo|amarill|blanca|blanco|cafe|café|gris|celeste|naranja|beige|condominio|edificio|block|bloc|torre|campamento|fundo|comunidad|preguntar por|lo conocen|la conocen|gps|ubicacion|ubicación)/i.test(t)) return false;
  return true;
}
/* aviso rojo: el repartidor no tiene como encontrarla */
/* "El inspector la esta revisando": solo mientras no hay veredicto Y dentro de los primeros
   30 min. El inspector pasa a los 15 min de la venta (mas su vuelta de 5); si a los 30 no hay
   veredicto -se cayo, o es una venta que el inspector no revisa, como las de pagina- vuelve el
   aviso rojo de siempre, para que ninguna quede gris para siempre. */
function enRevisionInsp(nivel,creadoMs){
  return String(nivel||'')==='' && Number(creadoMs)>0 && (Date.now()-Number(creadoMs)) < 30*60000;
}
function bloqueSinUbicar(dir,montado,nota,enRevision){
  if(!dirSinUbicar(dir,nota)) return '';
  /* todavia sin veredicto del inspector: no se le pide a James que la corrija, porque el
     inspector la va a arreglar leyendo la conversacion (15-09, Etelvina y Maria Isabel) */
  if(!montado && enRevision===true) return '<div style="margin:0 0 12px;padding:11px 13px;border-radius:11px;background:#eef1f6;'
    +'border:1px solid #c9d1dd;border-left:5px solid #7a8699">'
    +'<div style="font-size:11.5px;font-weight:800;letter-spacing:.4px;color:#3c4a5e;margin-bottom:3px">⏳ EL INSPECTOR LA ESTÁ REVISANDO</div>'
    +'<div style="font-size:13.5px;font-weight:600;color:#3c4a5e;line-height:1.35">A la dirección le falta el número. El inspector revisa la conversación a los 15 minutos de la venta y la corrige solo si el cliente dio el número, el local o una referencia. Si después sigue faltando, aquí te avisa.</div></div>';
  return '<div style="margin:0 0 12px;padding:11px 13px;border-radius:11px;background:#fdeaea;'
    +'border:1px solid #e69a9a;border-left:5px solid #c62828">'
    +'<div style="font-size:11.5px;font-weight:800;letter-spacing:.4px;color:#a01818;margin-bottom:3px">SIN CÓMO UBICARLA</div>'
    +'<div style="font-size:13.5px;font-weight:700;color:#7d1414;line-height:1.35">Esta dirección no trae número ni una referencia. '
    +(montado?'Ya salió así — conviene llamar al cliente antes de que el repartidor llegue.':'Pídele el color de la casa, cerca de qué queda, o su ubicación de WhatsApp antes de aprobar.')
    +'</div></div>';
}
/* ESPEJO de _esperaHasta del montador: si el cliente pidio que no le llegue
   todavia, el pedido NO se monta hasta ese dia. Aqui se muestra para que se vea
   por que no ha salido, en vez de parecer trabada. */
function esperaHasta(nota){
  var t=String(nota||'').toLowerCase()
    .replace(/[áà]/g,'a').replace(/[éè]/g,'e').replace(/[íì]/g,'i')
    .replace(/[óò]/g,'o').replace(/[úù]/g,'u');
  if(!t) return null;
  if(!/(no\s+despach|no\s+(lo\s+)?mand|no\s+(me\s+)?envi|antes\s+del?|despues\s+del?|a\s+partir\s+del?|apartir\s+del?|me\s+pagan|cuando\s+(me\s+)?pagu|dia\s+de\s+pago|entregar?\s+(el|a\s+partir))/.test(t)) return null;
  var MES={enero:0,febrero:1,marzo:2,abril:3,mayo:4,junio:5,julio:6,agosto:7,septiembre:8,setiembre:8,octubre:9,noviembre:10,diciembre:11};
  var DIA={domingo:0,lunes:1,martes:2,miercoles:3,jueves:4,viernes:5,sabado:6};
  var hoy=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Santiago'}));
  var y=hoy.getFullYear(),m=hoy.getMonth(),d=hoy.getDate(),cand=null;
  var a=t.match(/(\d{1,2})\s*de\s*([a-z]+)/);
  if(a&&MES[a[2]]!==undefined){var yy=y;if(MES[a[2]]<m)yy=y+1;cand=new Date(yy,MES[a[2]],parseInt(a[1],10));}
  if(!cand){
    var b=t.match(/(?:antes\s+del?|despues\s+del?|a\s+partir\s+del?|apartir\s+del?|el\s+dia|pagan\s+el|paguen\s+el|pago\s+el|el)\s+(\d{1,2})\b/);
    if(b){var nn=parseInt(b[1],10);if(nn>=1&&nn<=31){cand=new Date(y,m,nn);if(nn<d)cand=new Date(y,m+1,nn);}}
  }
  if(!cand){for(var k in DIA){if(new RegExp('\\b'+k+'\\b').test(t)){var s=(DIA[k]-hoy.getDay()+7)%7||7;cand=new Date(y,m,d+s);break;}}}
  if(!cand||isNaN(cand)) return null;
  var dias=Math.round((cand-new Date(y,m,d))/864e5);
  /* igual que el montador: se suelta 2 dias antes para que llegue en la fecha */
  if(dias<=2||dias>45) return null;
  return ('0'+cand.getDate()).slice(-2)+'-'+('0'+(cand.getMonth()+1)).slice(-2)+'-'+cand.getFullYear();
}
/* aviso de retencion: solo si todavia no se monto (si ya salio, no tiene sentido) */
function bloqueEspera(nota,montado){
  if(montado) return '';
  const f=esperaHasta(nota); if(!f) return '';
  return '<div style="margin:0 0 12px;padding:11px 13px;border-radius:11px;background:#e8f1ff;'
    +'border:1px solid #7ea7f0;border-left:5px solid #3060ea">'
    +'<div style="font-size:11.5px;font-weight:800;letter-spacing:.4px;color:#1e4bb8;margin-bottom:3px">NO SALE TODAVÍA</div>'
    +'<div style="font-size:14px;font-weight:700;color:#123a8f;line-height:1.35">Se monta solo el '+esc(f)
    +'<div style="font-size:12px;font-weight:600;margin-top:3px">Lo pidió el cliente. Si lo quieres mandar ya, quítale la fecha a la nota en Editar datos.</div></div></div>';
}
/* fila destacada con lo que sale impreso en la guia — asi no se aprueba a ciegas */
function filaRotulo(nota){
  /* 05-10: pago anticipado. Las marcas internas (pago: pre, pp:, PAGADO paypal) NO van a la guía: el montador manda solo este texto */
  const _n=String(nota||'');
  if(_n.indexOf('PAGADO paypal')>=0) return '<div class="dl" style="align-items:flex-start;background:#e7f6ef;border-radius:9px;padding:7px 9px;margin:2px 0">'
    +'<span class="k" style="color:#05603a;font-weight:800">Va impreso en la guía</span>'
    +'<span class="v" style="white-space:normal;line-height:1.35;color:#05603a;font-weight:800">PEDIDO YA PAGADO - NO COBRAR AL CLIENTE</span></div>';
  if(_n.indexOf('pago: pre')===0) return '<div class="dl"><span class="k">Va impreso en la guía</span><span class="v" style="color:var(--ink-3)">— esperando el pago —</span></div>';
  const t=notaRotulo(nota);
  const vacio=!t;
  return '<div class="dl" style="align-items:flex-start;'+(vacio?'':'background:#fff8e1;border-radius:9px;padding:7px 9px;margin:2px 0')+'">'
    +'<span class="k" style="'+(vacio?'':'color:#8a6100;font-weight:800')+'">Va impreso en la guía</span>'
    +'<span class="v" style="white-space:normal;line-height:1.35;'+(vacio?'color:var(--ink-3)':'color:#5d4200;font-weight:800')+'">'
    +(vacio?'— el cliente no pidió nada —':esc(t))+'</span></div>';
}
function verVenta(i){
  const o=(window._ventasF||ordenes)[i]; if(!o) return;
  const fila=(k,v)=>`<div class="dl"><span class="k">${k}</span><span class="v">${esc(v)}</span></div>`;
  document.getElementById('mTitulo').textContent=o.cli;
  document.getElementById('mBody').innerHTML=
    bloqueNota(o.nota)+bloqueEspera(o.nota,o.montado)+bloqueSinUbicar(o.dir,o.montado,o.nota)+
    fila('Canal',o.esWeb?'Página · '+o.prod:o.red?'Redes · '+redNombre(o.red)+(o.loc==='PT'?' · Inês · Portugal':''):'WhatsApp · '+(o.bot==='BotMX'?'México':o.bot==='BotPL'?'Polonia':o.bot==='JamesPE'?'Ana Lucía · Guatemala':BOTNOM[o.bot]))+fila('País',{CL:'Chile',CO:'Colombia',PY:'Paraguay',ES:'España',PT:'Portugal',RO:'Rumanía',MX:'México',PL:'Polonia',GT:'Guatemala'}[o.loc])+
    fila('Producto',o.prod)+fila('Cantidad',o.cant+' unidades')+(regalosDG(o)?fila('Regalos',regalosDG(o)):'')+fila('Teléfono','+'+o.tel)+
    fila('Dirección',o.dir)+fila('Comuna / Ciudad',o.zona)+fila('Región / Depto.',o.region)+
    filaRotulo(o.nota)+
    (o.abono?'<div class="dl"><span class="k">Confirmación del cliente</span><span class="v" style="color:#c62828;font-weight:800">🔴 ABONO PENDIENTE — no aprobar hasta ver el comprobante</span></div>':fila('Confirmación del cliente',o.conf?'CONFIRMADO':'Pendiente'))+filaDropi(o)+
    fila('Fecha',o.fecha+' '+(o.hora||''))+filaAnticipo(o,o.precio);
  document.getElementById('mTotal').textContent=cobroCLP(o,o.precio);
  window._ventaAbierta=o;
  document.getElementById('ov').classList.add('open');
}
function copiarVenta(){
  const o=window._ventaAbierta; if(!o) return;
  const txt=[o.cli,o.dir+(o.zona&&o.zona!=='—'?' - '+o.zona:''),o.region,'+'+o.tel,o.prod+' x'+o.cant,o.precio].join('\n');
  navigator.clipboard.writeText(txt).then(()=>toast('Datos copiados'));
}
/* El boton lleva a la conversacion DENTRO del panel, no a wa.me: la idea es
   contestarle al cliente desde aca, con el historial a la vista, sin saltar a
   otra aplicacion y sin perder de vista el pedido. */
const waVenta=()=>{const o=window._ventaAbierta;if(o&&typeof crmAbrir==='function')crmAbrir(o.tel);};

/* ---------- BOTS ---------- */
function renderBots(){
  const cont=document.getElementById('botcards'); if(!cont) return;
  const hoyV=ordenes.filter(o=>o.orden>=inicioDia(0));
  /* 28-09: cada país ve solo sus bots (Colombia y Paraguay ya no salen en Chile) */
  /* 28-10: México todavía no tiene bot de WhatsApp: su lista de bots va vacía (PENDIENTE: agregarlo cuando James le ponga nombre) */
  cont.innerHTML=(esEU(visPaisSel())?['Carmen']:visPaisSel()==='RO'?['CarmenRO']:visPaisSel()==='MX'?['BotMX']:visPaisSel()==='PL'?['BotPL']:visPaisSel()==='GT'?['JamesPE']:visPaisSel()==='CO'?['James']:['Carlos','Logistica','Redes']).map(b=>{
    const cs=convDelBot(b);
    const pausadas=cs.filter(c=>c.estado==='pausada').length;
    const ventasHoy=b==='Logistica'
      ? (function(){const s={};cs.forEach(c=>s[soloNum(c.tel)]=1);return hoyV.filter(o=>s[soloNum(o.tel)]).length;})()
      : (b==='Carmen'?ventasCarmen().filter(o=>o.orden>=inicioDia(0,fPais==='PT'?ZONA_PT:ZONA_ES)).length
        :b==='CarmenRO'?ventasCarmenRO().filter(o=>o.orden>=inicioDia(0,ZONA_RO)).length
        :b==='BotPL'?ventasBotPL().filter(o=>o.orden>=inicioDia(0,ZONA_PL)).length
        :b==='JamesPE'?ventasBotPE().filter(o=>o.orden>=inicioDia(0,ZONA_PE)).length
        :b==='BotMX'?ventasBotMX().filter(o=>o.orden>=inicioDia(0,ZONA_MX)).length:hoyV.filter(o=>o.bot===b).length);
    const loc=b==='Carmen'&&fPais==='PT'?'PT':BOTLOC[b];
    return `<div class="botmini">
      <span class="bav" style="background:${BOTCOLOR[b]};width:26px;height:26px;font-size:12px;line-height:26px">${b[0]}</span>
      <b>${nomCorto(b)}</b><span class="flag ${FLAG[loc]}"></span>
      <span class="bmnum" title="conversaciones">💬 ${cs.length}</span>
      <span class="bmnum" title="ventas hoy" style="color:#1f9d55;font-weight:800">🛒 ${ventasHoy}</span>
      <span class="bmnum" title="con agente">👤 ${pausadas}</span>
      <button class="bmbtn" onclick="irConvBot('${b}')" title="Conversaciones">💬</button>
    </div>`;
  }).join('');
}
function irConvBot(b){
  fBot=b; selTel=null;
  document.querySelectorAll('.nav-i[data-bot]').forEach(x=>x.classList.toggle('subact',x.dataset.bot===b));
  document.getElementById('tabVentasLbl').textContent=b==='Logistica'?'Ventas de estos clientes':'Ventas de '+(b==='Carmen'&&fPais==='PT'?'Inês':nomCorto(b));
  mostrarVista('conv'); setTabConv('conv'); renderConvList();
  document.getElementById('vtitle').textContent=b==='Carmen'&&fPais==='PT'?'Inês · Portugal':BOTNOM[b];
  document.getElementById('vsub').textContent=b==='Logistica'
    ? 'Solo lo que escribe Laura: confirmaciones, anticipos, novedades y carritos'
    : 'Conversaciones y ventas de este bot';
}
function irVentasDeBot(b){ irConvBot(b); setTabConv('ventas'); }

/* ---------- HISTÓRICO (filtra datos por mes) ---------- */
let mesSel=null;  // 'YYYY-MM'
const MESNOM=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
function mesDe(ts){ if(!ts) return null; const d=new Date(ts); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2); }
function nombreMes(k){ const p=k.split('-'); return MESNOM[(+p[1])-1]+' '+p[0]; }
const pedidosHist=()=>pedidosWeb.concat(pedidosArchivo);   // vivos + archivados
const visitasHist=()=>visitasWeb.concat(visitasArchivo);
function construirSelectorMeses(){
  const sel=document.getElementById('selMes'); if(!sel) return;
  const set=new Set();
  ordenes.forEach(o=>{const m=mesDe(o.orden); if(m) set.add(m);});
  pedidosHist().forEach(o=>{const m=mesDe(o.orden); if(m) set.add(m);});
  const hoy=new Date(); set.add(hoy.getFullYear()+'-'+('0'+(hoy.getMonth()+1)).slice(-2));
  const meses=[...set].sort().reverse();
  if(!mesSel||!set.has(mesSel)) mesSel=meses[0];
  sel.innerHTML=meses.map(m=>'<option value="'+m+'"'+(m===mesSel?' selected':'')+'>'+nombreMes(m)+'</option>').join('');
  if(!sel._wired){ sel._wired=true; sel.addEventListener('change',()=>{ mesSel=sel.value; renderHistorico(); }); }
}
function renderHistorico(){
  construirSelectorMeses();
  const kp=document.getElementById('histKpis'); if(!kp) return;
  const vWA=ordenes.filter(o=>mesDe(o.orden)===mesSel);
  const vWeb=pedidosHist().filter(o=>mesDe(o.orden)===mesSel);
  const vis=visitasHist().filter(v=>String(v.fecha).match(/(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})/)&&mesDe(fechaOrden(v.fecha,''))===mesSel);
  const totVis=vis.reduce((a,b)=>a+numero(b.visitas),0);
  const conv=totVis?((vWeb.length/totVis*100).toFixed(1)+'%'):'—';
  kp.innerHTML=
    kpi('Ventas totales',vWA.length+vWeb.length,'páginas + WhatsApp','var(--border-2)','var(--ink)')+
    kpi('Por WhatsApp',vWA.length,'Carlos, James, Ramón y Redes','var(--green-tint)','var(--green)')+
    kpi('Por página',vWeb.length,fmtCLP(vWeb.reduce((a,b)=>a+b.totalNum,0))+' CLP','var(--blue-tint)','var(--blue)')+
    kpi('Conversión páginas',conv,totVis+' visitas','var(--violet-tint)','var(--violet)');
  // ventas por país (monedas separadas)
  const g={CL:{n:0,t:0},CO:{n:0,t:0},PY:{n:0,t:0}};
  vWA.forEach(o=>{g[o.loc].n++;g[o.loc].t+=o.precioNum;});
  vWeb.forEach(o=>{g.CL.n++;g.CL.t+=o.totalNum;});
  const tot=g.CL.n+g.CO.n+g.PY.n||1;
  const fila=(loc,nom,color,fmt)=>{const p=Math.round(g[loc].n/tot*100);
    return '<div class="pais"><span class="flag '+FLAG[loc]+'"></span>'+nom+'<div class="track"><i style="width:'+p+'%;background:'+color+'"></i></div><b>'+g[loc].n+' · '+fmt(g[loc].t)+'</b><span class="pct">'+p+'%</span></div>';};
  document.getElementById('histPaises').innerHTML=fila('CL','Chile','#0e8074',fmtCLP)+fila('CO','Colombia','var(--blue)',fmtCOP)+fila('PY','Paraguay','var(--violet)',fmtGS);
  document.getElementById('histPaisSub').textContent=nombreMes(mesSel);
  // ventas por canal (WhatsApp vs Página)
  const totC=(vWA.length+vWeb.length)||1;
  const filaC=(nom,n,color)=>{const p=Math.round(n/totC*100);
    return '<div class="pais">'+nom+'<div class="track"><i style="width:'+p+'%;background:'+color+'"></i></div><b>'+n+' ventas</b><span class="pct">'+p+'%</span></div>';};
  document.getElementById('histCanal').innerHTML=filaC('WhatsApp',vWA.length,'var(--green)')+filaC('Página',vWeb.length,'var(--blue)');
  document.getElementById('histCanalSub').textContent=nombreMes(mesSel)+' · '+(vWA.length+vWeb.length)+' ventas en total';
  // top productos (por cantidad de pedidos)
  const prod={}; [...vWA.map(o=>o.prod),...vWeb.map(o=>o.prod)].forEach(p=>{const k=p||'—';prod[k]=(prod[k]||0)+1;});
  const top=Object.entries(prod).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const maxp=top.length?top[0][1]:1;
  document.getElementById('histProd').innerHTML = top.length? top.map(([n,c])=>
    '<div class="pais">'+esc(n)+'<div class="track"><i style="width:'+Math.round(c/maxp*100)+'%;background:#0e8074"></i></div><b>'+c+'</b></div>').join('')
    : '<div class="vacio">Sin ventas este mes.</div>';
  document.getElementById('histNota').innerHTML='💾 <b>Guardado automático:</b> cada día 1, el mes que termina se archiva en tus planillas (pestañas "Archivo '+mesSel+' …") y el panel arranca el mes nuevo en cero. Aquí puedes consultar cualquier mes. Las ventas de WhatsApp y de páginas, las visitas y la conversión quedan registradas mes a mes.';
}
function kpi(lbl,val,meta,bg,col){
  return '<div class="kpi"><div class="top-r"><span class="lbl">'+lbl+'</span><span class="icn" style="background:'+bg+';color:'+col+'"><svg class="ico-sm" viewBox="0 0 24 24"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg></span></div><div class="val">'+val+'</div><div class="meta">'+meta+'</div></div>';
}

/* ---------- APROBACIÓN UNIFICADA (página + WhatsApp en una sola lista) ---------- */
let fAprob='pend';
/* 20-09 James: filtro por canal en Ventas por aprobar. Se recuerda en el aparato. */
let fCanalAprob=(function(){ try{ return localStorage.getItem('jaye_canal_aprob')||'todos'; }catch(e){ return 'todos'; } })();
function setCanalAprob(c){ fCanalAprob=c; try{ localStorage.setItem('jaye_canal_aprob',c); }catch(e){} renderAprobar(); }
function canalGrupo(x){ return x.canal==='Página'?'pagina':(x.canal==='WhatsApp'?'whatsapp':'redes'); }
function pintarCanalAprob(arr){
  const el=document.getElementById('canalAprob'); if(!el) return;
  const money=x=>Number(String(x.total||'').replace(/[^0-9]/g,''))||0;
  const g={todos:{n:0,s:0},whatsapp:{n:0,s:0},pagina:{n:0,s:0},redes:{n:0,s:0}};
  arr.forEach(x=>{ const k=canalGrupo(x); g[k].n++; g[k].s+=money(x); g.todos.n++; g.todos.s+=money(x); });
  const NOM={todos:'Todos',whatsapp:'WhatsApp',pagina:'Página',redes:'Redes'};
  el.innerHTML=Object.keys(NOM).map(k=>'<button type="button" onclick="setCanalAprob(\x27'+k+'\x27)" style="border:1.5px solid '+(fCanalAprob===k?'#0e8074':'#dcdfe3')+';background:'+(fCanalAprob===k?'#0e8074':'#fff')+';color:'+(fCanalAprob===k?'#fff':'#26332e')+';border-radius:999px;padding:6px 12px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer">'+NOM[k]+' <span style="opacity:.85;font-weight:600">'+g[k].n+' · $'+g[k].s.toLocaleString('es-CL')+'</span></button>').join('');
}
document.querySelectorAll('#segAprob .minitab').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('#segAprob .minitab').forEach(x=>x.classList.remove('act'));
  b.classList.add('act'); fAprob=b.dataset.a; renderAprobar();
}));
/* ---- veredicto del revisor ----
   El revisor lee la conversacion COMPLETA 15 minutos despues de la venta (incluido
   lo que el cliente dijo despues de registrarla) y deja un nivel. Se pinta aca, al
   lado del boton Aprobar, porque el aviso por WhatsApp casi nunca llega: de 913
   avisos en 7 dias fallaron 872. */
const REV={
  ROJO:    {bg:'#c62828',fg:'#fff',fila:'#fdecec',txt:'#8c1d1d',et:'🔴 NO APROBAR'},
  AMARILLO:{bg:'#e8a800',fg:'#3d2c00',fila:'#fffaeb',txt:'#8a6100',et:'🟡 REVISAR'},
  VERDE:   {bg:'#0e8074',fg:'#fff',fila:'',        txt:'#0e8074',et:'✓ revisada'}
};
/* La hora de espera: las ventas se aprueban una hora despues de registradas, a
   proposito, para darle tiempo al cliente a cambiar de idea, corregir la direccion
   o cancelar. El panel dice cuanto falta y cuando ya se puede. Sin esto se
   aprobaba a los 3, 5 y 13 minutos y salian pedidos ya cancelados. */
const ESPERA_MIN=60; /* 25-09 James: "bloquea la aprobacion por una hora" (antes 180, pero era solo un letrero: el boton aprobaba igual) */
function minutosDe(x){ return x.creadoMs ? Math.floor((Date.now()-x.creadoMs)/60000) : null; }
function pastilla(bg,fg,txt){ return '<span style="display:inline-block;margin-left:6px;background:'+bg+';color:'+fg+';font-size:10.5px;font-weight:800;padding:2px 8px;border-radius:999px;vertical-align:middle">'+txt+'</span>'; }
const enAtributo=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
function chipRev(x){
  if(x.st==='montado') return '';                       /* ya salio, no hay nada que decidir */
  const r=REV[x.nivel];
  const luego = !r                ? pastilla('#e8eaed','#5f6368','⏳ sin revisar')
              : x.nivel==='VERDE' ? pastilla('#0e8074','#fff','✓ se puede aprobar')
              :                     pastilla(r.bg,r.fg,r.et);
  const m=minutosDe(x);
  if(m===null || m>=ESPERA_MIN) return luego;
  /* El numero iba quemado dentro del chip y la tabla no se vuelve a dibujar sola,
     asi que se quedaba diciendo "faltan 54 min" media hora despues. Ahora el chip
     carga el instante de la venta y lo que tiene que decir al cumplirse la hora;
     relojEspera() se encarga de irlo bajando. */
  return '<span data-espera="'+x.creadoMs+'" data-luego="'+enAtributo(luego)+'">'
    + pastilla('#e8eaed','#5f6368','⏳ faltan '+(ESPERA_MIN-m)+' min')+'</span>';
}
/* Baja los relojes de espera sin volver a dibujar la tabla: toca solo ese texto,
   asi no cierra las filas abiertas ni pierde el scroll. Cada 20 s alcanza de
   sobra para un contador que va en minutos. */
function relojEspera(){
  document.querySelectorAll('[data-espera]').forEach(function(el){
    const ms=Number(el.getAttribute('data-espera'))||0;
    if(!ms) return;
    const falta=ESPERA_MIN-Math.floor((Date.now()-ms)/60000);
    if(falta>0){
      const p=el.querySelector('span');
      if(p) p.textContent=(el.getAttribute('data-frase')||'⏳ faltan {n} min').replace('{n}',falta);
    }else{
      el.outerHTML=el.getAttribute('data-luego')||'';
    }
  });
}
setInterval(relojEspera,20000);
/* 15-12 James "¿por qué no aparece su nota?": la razón por la que se retuvo una venta (RETENIDA / CANCELADA / DESCARTADA,
   anotada en la nota) se ve también cuando el revisor la dejó en verde. */
function motivoNota(x){
  const p=String(x.nota||'').split(' · ').filter(s=>/^(RETENIDA|CANCELADA|DESCARTADA)/.test(s.trim()));
  if(!p.length) return '';
  return '<small style="display:block;color:#b45309;font-weight:800;white-space:normal;line-height:1.3;margin-top:2px">⚠ '+esc(p.join(' · '))+'</small>';
}
function motivoRev(x){
  const r=REV[x.nivel];
  if(!r||x.nivel==='VERDE'||!x.revision||x.revision==='sin problemas') return motivoNota(x);
  return '<small style="display:block;color:'+r.txt+';font-weight:700;white-space:normal;line-height:1.3;margin-top:2px">'+esc(x.revision)+'</small>'+motivoNota(x);
}
/* el mismo veredicto, en grande, dentro del detalle del cliente */
/* "Pendiente" tapaba los rechazos: Natalia decia Pendiente cuando Dropi la habia
   rechazado por no tener contra entrega, y no habia forma de saberlo desde el
   panel. Ahora, si la venta trae un motivo, se muestra en rojo tal cual. */
function filaDropi(o){
  /* arma su propio HTML: "fila" es local de cada ficha y desde aqui no existe */
  const dl=(k,v,est)=>'<div class="dl"><span class="k">'+k+'</span><span class="v"'+(est?' style="'+est+'"':'')+'>'+v+'</span></div>';
  const e=String(o.estado||"");
  if(o.montado) return dl("Montado en Dropi",esc("SÍ"+(o.ordenDropi?" · orden #"+o.ordenDropi:"")));
  if(/TRABAD|RECHAZ|FALTA/i.test(e)){
    const m=e.replace(/^TRABADO:s*/i,"").replace(/^Dropi rechazos*-s*/i,"").replace(/^d+.s*/,"").trim();
    return dl("Montado en Dropi","NO SALIÓ — "+esc(m),"color:#c62828;font-weight:800;white-space:normal;text-align:right");
  }
  return dl("Montado en Dropi","Pendiente");
}
function bloqueRev(o){
  const n=String(o.nivel||'').toUpperCase(), r=REV[n];
  const m=minutosDe(o);
  if(!o.montado && m!==null && m<ESPERA_MIN){
    /* mismo reloj que el chip de la fila: el detalle se queda abierto un buen rato
       y sin esto el "faltan N min" tampoco se movia */
    return '<div data-espera="'+o.creadoMs+'" data-frase="⏳ Faltan {n} min para poder aprobarla" data-luego="'+enAtributo(bloqueRevYa(o,n,r))+'" style="background:#f1f3f4;border-left:4px solid #9aa0a6;padding:10px 12px;border-radius:8px;margin-bottom:10px">'
      +'<span style="display:block;color:#3c4043;font-weight:800;font-size:12.5px;margin-bottom:4px">⏳ Faltan '+(ESPERA_MIN-m)+' min para poder aprobarla</span>'
      +'<div style="color:#5f6368;line-height:1.4;white-space:normal">Se espera una hora desde la venta por si el cliente cambia la dirección, pone una condición o la cancela.</div></div>';
  }
  return bloqueRevYa(o,n,r);
}
function bloqueRevYa(o,n,r){
  if(!r) return '<div class="dl"><span class="k">Revisión</span><span class="v" style="color:#7a7a7a">Todavía sin revisar — el revisor pasa a los 15 min de la venta</span></div>';
  if(n==='VERDE') return '<div class="dl"><span class="k">Revisión</span><span class="v" style="color:#0e8074;font-weight:700">✓ Revisada, sin problemas — se puede aprobar</span></div>';
  return '<div style="background:'+r.fila+';border-left:4px solid '+r.bg+';padding:10px 12px;border-radius:8px;margin-bottom:10px">'
    +'<div style="color:'+r.bg+';font-weight:800;font-size:12.5px;margin-bottom:4px">'+r.et+'</div>'
    +'<div style="color:'+r.txt+';font-weight:600;line-height:1.4;white-space:normal">'+esc(o.revision||'')+'</div></div>';
}
/* Que cuenta como DUDOSA: el revisor la marco ROJO (no aprobar), le falta el
   anticipo de $5.000, la nota dice que hay que escribirle al cliente, o le falta
   la direccion o el nombre. Todo lo demas pendiente es de verdad aprobable. */
/* ZONA ROJA (James 16-09): donde mas se devuelve. La venta NO se bloquea: se va a
   Dudosas con su aviso rojo y James revisa a mano el historial del cliente antes de
   aprobar. Dos motivos, medidos con los pedidos cerrados de la tienda 241123:
   - comuna con 6+ pedidos cerrados y 40%+ de devolucion (lista del 16-09, revisarla
     cada semana con los datos nuevos). Promedio de la tienda: 24%.
   - direccion rural o sin numero: 38% de devolucion contra 20% de las urbanas. */
const ZONA_ROJA_COMUNAS={'SAN CARLOS':67,'COLINA':67,'LA SERENA':60,'TALCA':50,'PENALOLEN':50,
  'NUEVA IMPERIAL':50,'LINARES':43,'LOS ANGELES':42,'COQUIMBO':40};
const RURAL_RE=/\b(parcela|parcelas|sector|lote|loteo|sitio|km|kil[oó]metro|camino|fundo|hijuela|comunidad|rural|localidad|villorrio|ruta|chacra|predio|cruce|s\/n|sin n[uú]mero|campo)\b/i;
/* retiro en sucursal: no tiene numero de calle pero no es rural */
const SUCURSAL_RE=/oficina starken|sucursal|punto blue|agencia starken|retiro en/i;
function normComuna(s){ return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase().replace(/\s+/g,' ').trim(); }
function zonaRoja(x){
  const o=(x&&x.raw)||{}; const m=[];
  /* 08-10 James "quitale el rojo": la venta ya revisada a mano (direccion ubicada, referencia agregada) no se vuelve a marcar */
  if(String(o.revision||x.revision||'').indexOf('REVISADA A MANO')===0) return m;
  const c=normComuna(x.comuna||o.comuna||o.zona);
  if(ZONA_ROJA_COMUNAS[c]) m.push('Comuna '+c+': '+ZONA_ROJA_COMUNAS[c]+'% de devolución');
  const d=String(o.dir||'');
  if(d && d!=='—' && !SUCURSAL_RE.test(d) && (RURAL_RE.test(d) || !/[0-9]/.test(d))) m.push('Dirección rural o sin número');
  return m;
}
function esDudosa(x){
  /* James 16-09: NADA pasa solo a Dudosas. Todas las ventas llegan a Pendientes y
     es el quien decide con el boton "Dudosa" cuales mover. Antes se movian solas
     las riesgosas, las de anticipo, "no aprobar", zona roja y falta de direccion. */
  if(noDudSet().has(x.k)) return false;
  return dudSet().has(x.k);
}
/* 04-10 James: "como España: que aparezca la forma de pago". Pago anticipado con PayPal (-10 %): el servidor ya comprobó el cobro
   con PayPal; el montador lo manda SIN RECAUDO al aprobar. Lo demás es pago al recibir. */
function pillPagoCL(x){
  var st='display:inline-block;margin-left:6px;border-radius:999px;padding:2px 8px;font-size:10.5px;font-weight:800;vertical-align:middle;';
  var n=String(x.pago||'');
  if(/pago:\s*pre/i.test(n)&&/PAGADO paypal/.test(n)) return '<span style="'+st+'background:#e3f6ea;color:#15803d">💳 PAGADO con PayPal · verificado · va SIN RECAUDO</span>';
  if(/pago:\s*pre/i.test(n)) return '<span style="'+st+'background:#fff3e2;color:#b45309">💳 Pago anticipado · esperando el pago</span>';
  return '<span style="'+st+'background:#eef2f7;color:#475569">💵 Al recibir</span>';
}
function renderAprobar(){
  const tb=document.getElementById('tbodyAprobar'); if(!tb) return;
  const dosDias=Date.now()-2*864e5;
  /* Lo que NO está montado necesita atención, así que se mira 7 días atrás, no 2.
     Con la ventana de 2 días, el de Alejandro (31-08) llevaba 3 días invisible y el
     de Sandra (01-09) otros 2: ninguno de los dos aparecía en ninguna pestaña. */
  const sieteDias=Date.now()-7*864e5;
  const items=[];
  /* 04-10 pago anticipado: el que eligio pagar ahora y todavia no paga sale como 'Esperando el pago' (no se aprueba) */
  (pedidosWeb||[]).concat(window.pedEsperaPago||[]).forEach(o=>{ var _espPago=/pago\s*pendiente/i.test(String(o.estado||''));
    /* 16-12 James ("a mí me aparece en el panel cuando ya el cliente confirmó… ¿qué estás planteando?"): las ventas de página
       SIN confirmar antes se descartaban aquí y no salían en ninguna pestaña (239 en 30 días, 43 con número sin WhatsApp).
       Ahora van a la pestaña "Esperando confirmación" (como en los demás países), 7 días atrás, sin botón de aprobar. */
    var _espConf=!o.conf && !_espPago;
    if(_espConf && (o.dropi || /ELIMINAD|CANCELAD|DUPLICAD/i.test(String(o.estado||'')) || (o.creadoMs||0) < sieteDias)) return;
    const k=keyPag(o);
    items.push({k,raw:o,canal:'Página',pago:String(o.nota||''),cli:o.cli,tel:o.tel,fecha:o.fecha,prod:o.prod,color:o.color,comuna:o.comuna,cant:o.cant,total:cobroCLP(o,o.total),orden:o.orden,revision:o.revision||'',nivel:o.nivel||'',creadoMs:o.creadoMs||0,abono:!!(o.abono||/abono pendiente/i.test(String(o.estado||''))),
      waRech:!!o.waRech,
      st:_espPago?'esperapago':(_espConf?'esperaconf':(o.dropi?'montado':(esAprobado(k)?'aprobado':(esRechazado(k)?'rechazado':'pendiente'))))});
  });
  /* 27-10 James: 'un cliente paga y se olvida, eso no puede pasar jamás'. Carmela #4140 pagó el anticipo el 11-10 y estuvo 16 días
     invisible porque lo no montado solo se miraba 7 días atrás. Con PAGO RECIBIDO (anticipo pagado o PayPal verificado) o TRABADA,
     se mira 45 días atrás. El resto sigue igual (7 días sin montar, 2 días montado). */
  const cuarentaYCinco=Date.now()-45*864e5;
  const _pagoRecibido=o=>/abono pagado|trabad/i.test(String(o.estado||'')) || /PAGADO paypal/.test(String(o.nota||''));
  (ordenes||[]).forEach(o=>{ if(o.loc!=='CL') return; if(o.orden < (o.montado?dosDias:(_pagoRecibido(o)?cuarentaYCinco:sieteDias))) return; const k=keyWa(o);
    /* 05-10 pago anticipado por WhatsApp (link personal): la marca interna "pago: pre · -10 % · precio normal · pp:" no es NOTA del
       cliente; va en la pildora de pago. Y el que todavia no paga sale "Esperando el pago" (no se aprueba). */
    var _preW=/^pago:\s*pre/i.test(String(o.nota||'')), _espW=/pago\s*pendiente/i.test(String(o.estado||''));
    var _notaW=_preW?String(o.nota||'').split(' · ').filter(function(x){ return !/^(pago:\s*pre|[−-]10 %|precio normal|pp:|PAGADO paypal)/i.test(x.trim()); }).join(' · '):(o.nota||'');
    /* rid = id de la fila. SIN esto el borrado se hacia por telefono+fecha y dos
       ventas del mismo cliente el mismo dia se borraban LAS DOS (paso el 3-09 con
       Maria Grandon). El servidor ya tiene el candado; solo hay que mandarle el id. */
    items.push({k,raw:o,rid:o.rid||'',canal:o.bot==='Redes'?redNombre(o.red):'WhatsApp',  /* James 15-09: las de redes decian WhatsApp */cli:o.cli,tel:o.tel,fecha:o.fecha,prod:o.prod,color:'#0e8074',comuna:o.zona,cant:o.cant,total:cobroCLP(o,o.precio),orden:o.orden,abono:!!o.abono,nota:_notaW,pago:String(o.nota||''),desde:o.desde||'',faltaDir:(/falta (direccion|numero)/i.test(String(o.estado||'')) && !dirSirve(o.dir)) ? true : (!nombreSirve(o.cli) ? 'nom' : false),
      revision:o.revision||'',nivel:o.nivel||'',creadoMs:o.creadoMs||0,
      st:_espW?'esperapago':(o.montado?'montado':(esAprobado(k)?'aprobado':(esRechazado(k)?'rechazado':'pendiente')))});
  });
  /* PROGRAMADAS: el cliente pidió una fecha. Salen de Pendientes para que no se
     despachen antes de tiempo (pasó con Sonia Ruth: pidió el 20 de octubre y salió
     al día siguiente) y VUELVEN solas 3 días antes de la fecha. */
  /* Se cuenta en DIAS DE CALENDARIO, no en horas: si el cliente pidio el 15,
     tiene que aparecer en Pendientes el 12, sin importar la hora del dia. */
  const _hoyCL=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Santiago'}));
  const hoyDia=Date.UTC(_hoyCL.getFullYear(),_hoyCL.getMonth(),_hoyCL.getDate());
  items.forEach(x=>{
    const p=String(x.desde||'').split('-');
    const d = p.length===3 ? Date.UTC(+p[0],+p[1]-1,+p[2]) : 0;
    x.diasFalta = d ? Math.round((d-hoyDia)/864e5) : 0;
    /* Cuantos dias antes tiene que salir, segun la zona: Santiago llega en 1 a 3
       dias habiles y las regiones en 2 a 4. Con 3 dias fijos para todo el pais, un
       pedido de region aparecia tarde y llegaba despues de la fecha que pidio el
       cliente — justo por haberlo esperado. Es la misma regla del montador. */
    const _reg = String((x.raw && x.raw.region) || x.region || '').toUpperCase();
    x.margen = /METROP/.test(_reg) ? 3 : 4;
    /* 25-09 James: la programada que NO contesto la plantilla no se aprueba. Se queda
       en Programadas mientras tenga fecha; el flujo "Programadas · preguntar y soltar"
       le pregunta 5 dias CORRIDOS antes (sab y dom cuentan) y, cuando confirma, le
       quita la fecha y cae sola en Pendientes. */
    const _pregunta = d ? d - 5*864e5 : 0;
    x.prog = !!(d && x.st!=='montado');
    x.vuelve = !x.prog ? '' : (hoyDia >= _pregunta ? 'esperando que confirme'
      : 'se le pregunta el '+new Date(_pregunta).toLocaleDateString('es-CL',{day:'2-digit',month:'2-digit',timeZone:'UTC'}));
  });
  const nProg=items.filter(x=>x.prog).length;
  const bp=document.getElementById('numProg');
  if(bp){ bp.style.display=nProg?'':'none'; bp.textContent=nProg; }
  /* DUDOSAS (James 16-09): lo que esta pendiente pero NO se puede aprobar tal cual
     -el revisor la puso en rojo, le falta el anticipo, hay que escribirle al cliente,
     o no tiene direccion o nombre- se va a su propia pestaña. Pendientes queda solo
     con lo que de verdad esta para aprobar. No se borra nada: es solo otra vista. */
  items.forEach(x=>{ x.zr = x.st==='montado' ? [] : zonaRoja(x); x.dud = x.st==='pendiente' && !x.prog && esDudosa(x); });
  const nDud=items.filter(x=>x.dud).length;
  const bd=document.getElementById('numDud');
  if(bd){ bd.style.display=nDud?'':'none'; bd.textContent=nDud; }
  /* 06-10 James: los de PAGO ANTICIPADO con descuento que todavia no pagan van a su propia pestaña "Esperando pago"
     (NO los anticipos por mala huella: esos son ABONO y siguen en Pendientes/Dudosas). */
  const nPago=items.filter(x=>x.st==='esperapago').length;
  const bpg=document.getElementById('numPago');
  if(bpg){ bpg.style.display=nPago?'':'none'; bpg.textContent=nPago; }
  /* 10-10 James: "que esas ventas trabadas me aparezcan en el panel en una pestaña". TRABADA = ya la aprobaste y a los 80 min de
     registrada todavía no está en Dropi (el montador sube en 15-20 min). Se dice el motivo para que no se pierda en silencio. */
  items.forEach(x=>{ x.trab = x.st==='aprobado' && !x.prog && !esRechazado(x.k) && !x.abono /* James 10-10: lo que espera el ANTICIPO no es trabada */ && !(x.raw && /abono|pago pendiente/i.test(String(x.raw.estado||''))) /* las que James mandó a NO enviar (08-10) no son trabadas */ && x.creadoMs && (Date.now()-x.creadoMs) > 80*60000
    && !/CANCELAD|RECHAZADA POR|ELIMINAD/i.test(String((x.raw&&x.raw.estado)||''))   /* las canceladas a propósito no son trabadas */
    /* 10-10: las de PÁGINA programadas no traen 'desde'; el revisor escribe "sale el AAAA-MM-DD". Con fecha futura NO es trabada (Gabriela Osorio) */
    && !((function(){ var m=/sale el (\d{4}-\d{2}-\d{2})/.exec(String(x.revision||'')); return m && Date.parse(m[1]+'T23:59:59-03:00') > Date.now(); })()); });
  const nTrab=items.filter(x=>x.trab).length;
  const btr=document.getElementById('numTrab');
  if(btr){ btr.style.display=nTrab?'':'none'; btr.textContent=nTrab; }
  /* 16-12: ventas de página sin confirmar; el número rojo son las que ni siquiera recibieron la plantilla (número sin WhatsApp) */
  const nConf=items.filter(x=>x.st==='esperaconf').length, nConfRech=items.filter(x=>x.st==='esperaconf'&&x.waRech).length;
  const bcf=document.getElementById('numConf');
  if(bcf){ bcf.style.display=nConf?'':'none'; bcf.textContent=nConf+(nConfRech?' · '+nConfRech+' sin WhatsApp':''); bcf.style.background=nConfRech?'#b91c1c':'#d97706'; }
  const nPend=items.filter(x=>x.st==='pendiente' && !x.prog && !x.dud).length;
  const bg=document.getElementById('badgeAprobar');
  if(bg){ bg.style.display=(nPend&&!esEU()&&fPais!=='CO'&&fPais!=='RO'&&fPais!=='MX'&&fPais!=='PL'&&fPais!=='GT')?'':'none'; bg.textContent=nPend; }   /* 28-10: en México no sale el contador de Chile */
  /* 28-10 James (3 vueltas): en el menú de países la bolita VERDE = por aprobar que el inspector marcó VERDE ("✓ se puede
     aprobar") Y que ya cumplieron la espera de una hora; las verdes que aún dicen "faltan X min" no se pueden aprobar y no van
     en ninguna bolita (pasan a verde solas al cumplir la hora). La ROJA = las que faltan (pendientes que NO están en verde:
     sin revisar, amarillas o rojas). Chile 6 pendientes con 4 verdes = 2 rojas. */
  /* 28-10 (4ª vuelta, James: "Chile tiene unas para soltar ya y ni siquiera me aparecen en verde"): VERDE = las que puedes
     ATENDER YA: inspector en verde, estén o no dentro de la hora (dentro de la hora tienen el botón "⚡ Soltar ya"). */
  /* 28-10 (5ª vuelta): VERDE = la fila muestra "✓ Aprobar" o "⚡ Soltar ya" (misma lógica que la celda, sePuedeActuar). */
  const pendL=items.filter(x=>x.st==='pendiente' && !x.prog && !x.dud);
  const nVerde=pendL.filter(x=>sePuedeActuar(x.k,x.faltaDir,x.vuelve,esperaCL(x),soltarIdCL(x))).length;
  const nRojo=pendL.length-nVerde;
  var pnCL=document.getElementById('pnNumCL'); if(pnCL) pnCL.textContent=nRojo||'';
  var pvCL=document.getElementById('pnVerdeCL'); if(pvCL) pvCL.textContent=nVerde||'';
  window._nPendCL=nPend; var pcl=document.getElementById('pendCL'); if(pcl) pcl.textContent=nPend; /* 21-10: el aviso de Chile en Resumen */
  agRiesgoCalc(items.filter(x=>x.st!=='esperaconf'));   /* 16-12: lo que espera confirmación no cuenta como pendiente de riesgo */
  /* 23-12 (James: "demasiado lento"): contadores y riesgo ya calculados; la TABLA de Chile solo se dibuja si la vista "Aprobación"
     está en pantalla (al entrar a la vista, mostrarVista la dibuja). */
  if(typeof vistaAprobarVisible==='function'&&!vistaAprobarVisible()) return;
  /* LO MAS NUEVO ARRIBA, lo mas viejo abajo. Sin excepciones y sin separar por
     estado: la lista se lee como llegan las ventas.
     Antes los pendientes subian y entre ellos mandaba la antiguedad, para que una
     venta de la manana no se hundiera. James lo pidio al reves el 07-09: al abrir
     el panel quiere ver primero lo que acaba de entrar. */
  let arr=items.sort((a,b)=>b.orden-a.orden);
  /* 09-12 James ("igual que España y México"): la APROBADA se queda en Pendientes, marcada "Aprobado ⏳", hasta que el montador la
     crea en Dropi (pasa a montado y se va sola). Antes se iba de la lista en el acto y quedaba invisible hasta Trabadas (80 min). */
  if(fAprob==='pend')  arr=arr.filter(x=>(x.st==='pendiente' || x.st==='aprobado') && !x.prog && !x.dud);
  if(fAprob==='pago')  arr=arr.filter(x=>x.st==='esperapago');
  if(fAprob==='conf')  arr=arr.filter(x=>x.st==='esperaconf').sort((a,b)=>(b.waRech?1:0)-(a.waRech?1:0)||b.orden-a.orden);   /* 16-12: primero las que no recibieron la plantilla */
  if(fAprob==='dud')   arr=arr.filter(x=>x.dud);
  if(fAprob==='trab')  arr=arr.filter(x=>x.trab);
  if(fAprob==='prog'){ arr=arr.filter(x=>x.prog).sort((a,b)=>Date.parse(a.desde)-Date.parse(b.desde)); }
  /* 20-09: totales por canal de lo que muestra la pestaña, y despues se filtra por el canal elegido */
  pintarCanalAprob(arr);
  if(fCanalAprob!=='todos') arr=arr.filter(x=>canalGrupo(x)===fCanalAprob);
  window._aprobF=arr;
  if(!arr.length){ tb.innerHTML='<tr><td colspan="8" class="vacio">'+(fAprob==='pend'?'Nada por aprobar. 🎉':(fAprob==='prog'?'Ninguna venta con fecha pedida por el cliente.':(fAprob==='dud'?'Ninguna venta dudosa.':(fAprob==='pago'?'Nadie esperando pagar con tarjeta.':(fAprob==='conf'?'Nadie esperando confirmar: todas las ventas de página de los últimos 7 días ya confirmaron.':(fAprob==='trab'?'Ninguna venta aprobada trabada. Todo lo aprobado ya salió a Dropi.':'Sin ventas recientes.'))))))+'</td></tr>'; return; }
  tb.innerHTML=arr.slice(0,100).map((x,i)=>`
    <tr onclick="verAprob(${i})"${x.abono?' style="background:#fdecea"':(REV[x.nivel]&&REV[x.nivel].fila?' style="background:'+REV[x.nivel].fila+'"':'')}>
      <td class="cli">${esc(x.cli)}${huellaBadge(x.tel)}${chipRev(x)}${pillPagoCL(x)}${x.abono?'<span style="display:inline-block;margin-left:6px;background:#c62828;color:#fff;font-size:10.5px;font-weight:800;padding:2px 8px;border-radius:999px;vertical-align:middle">ANTICIPO SIN PAGAR</span>':''}${(x.zr&&x.zr.length)?'<span title="'+esc(x.zr.join(' · '))+'" style="display:inline-block;margin-left:6px;background:#b71c1c;color:#fff;font-size:10.5px;font-weight:800;padding:2px 8px;border-radius:999px;vertical-align:middle">ZONA ROJA</span>':''}${x.prog?'<span style="display:inline-block;margin-left:6px;background:#d97706;color:#fff;font-size:10.5px;font-weight:800;padding:2px 8px;border-radius:999px;vertical-align:middle">📅 '+esc(x.desde)+' · en '+x.diasFalta+' días</span>':''}${x.nota?'<span style="display:inline-block;margin-left:6px;background:#e8a800;color:#3d2c00;font-size:10.5px;font-weight:800;padding:2px 8px;border-radius:999px;vertical-align:middle">NOTA</span>':''}<small>${esc(x.fecha)} · +${x.tel}</small>${x.nota?'<small style="display:block;color:#8a6100;font-weight:700;white-space:normal;line-height:1.3;margin-top:2px">'+esc(x.nota)+'</small>':''}${(x.zr&&x.zr.length)?'<small style="display:block;color:#b71c1c;font-weight:700;white-space:normal;line-height:1.3;margin-top:2px">Zona roja · '+esc(x.zr.join(' · '))+' · revisar historial antes de aprobar</small>':''}${motivoRev(x)}</td>
      <td>${x.canal}</td>
      <td><span class="pchip"><i style="background:${x.color}"></i>${esc(x.prod)}</span></td>
      <td>${esc(x.comuna||'—')}</td>
      <td>${x.cant}</td>
      <td class="money">${x.total}</td>
      <td class="cell-aprob" onclick="event.stopPropagation()">${x.trab?motivoTrab(x):''}${x.st==='esperaconf'?(x.waRech?'<span style="font-size:12px;color:#b91c1c;font-weight:800">La plantilla NO le llegó</span><div style="font-size:11px;color:#b91c1c;white-space:normal;line-height:1.3">número sin WhatsApp (131026): le sale SMS y correo con enlace para confirmar; si no responde, hay que llamarla</div>':'<span style="font-size:12px;color:#d97706;font-weight:700">Esperando confirmación</span><div style="font-size:11px;color:var(--ink-3);white-space:normal;line-height:1.3">la plantilla le llegó y todavía no aprieta Confirmar</div>'):x.st==='esperapago'?'<span style="font-size:12px;color:#b45309;font-weight:700">Esperando el pago</span><div style="font-size:11px;color:var(--ink-3)">se aprueba cuando PayPal lo confirme</div>':celdaAprob(x.k, x.st==='montado'?'<span class="st st-ok"><i></i>Montado</span>':'', x.rid||'', x.faltaDir, x.vuelve, enRevisionInsp(x.nivel, x.creadoMs), !!x.dud, esperaCL(x), soltarIdCL(x))}</td>
      <td onclick="event.stopPropagation()"><a class="qr" style="text-decoration:none;cursor:pointer" onclick="crmAbrir('${x.tel}')">WhatsApp</a></td>
    </tr>`).join('');
}
/* 05-10 James: lo ya pagado con PayPal no espera la hora */
function esperaCL(x){ return /PAGADO paypal/.test(String(x.pago||''))?0:x.creadoMs; }
/* id para "⚡ Soltar ya" en Chile: inspector VERDE, sin anticipo pendiente, pendiente y no programada (misma regla en la fila y en la bolita) */
function soltarIdCL(x){
  if(!(x.nivel==='VERDE' && !x.abono && x.st==='pendiente' && !x.prog)) return '';
  return x.canal==='Página' ? String((x.raw&&x.raw.fila)||'').replace(/^wa/,'') : (x.canal==='WhatsApp' ? String(x.rid||'') : '');
}
/* detalle del cliente al hacer clic en una fila de Aprobación (página o WhatsApp) */
function verAprob(i){
  const x=(window._aprobF||[])[i]; if(!x) return; const o=x.raw||{};
  const fila=(k,v)=>`<div class="dl"><span class="k">${k}</span><span class="v">${esc(v)}</span></div>`;
  document.getElementById('mTitulo').textContent=o.cli||x.cli;
  const zrHtml=(x.zr&&x.zr.length)?'<div style="background:#fdecea;border-left:4px solid #b71c1c;padding:10px 12px;border-radius:8px;margin-bottom:10px"><div style="color:#b71c1c;font-weight:800;font-size:12.5px;margin-bottom:4px">ZONA ROJA · revisar el historial del cliente antes de aprobar</div><div style="color:#7f1d1d;font-weight:600;line-height:1.4;white-space:normal">'+esc(x.zr.join(' · '))+'</div></div>':'';
  if(x.canal==='Página'){
    document.getElementById('mBody').innerHTML=zrHtml+bloqueRev(o)+bloqueNota(o.nota||'')+
      fila('Canal','Página · '+o.prod)+fila('Producto',o.prod)+fila('Cantidad',o.cant+' unidades')+(regalosDG(o)?fila('Regalos',regalosDG(o)):'')+
      fila('Teléfono','+'+o.tel)+(o.correo?fila('Correo',o.correo):'')+fila('Dirección',o.dir)+
      (o.ref?fila('Referencia',o.ref):'')+fila('Comuna',o.comuna)+fila('Región',o.region)+
      (o.abono?'<div class="dl"><span class="k">Confirmación del cliente</span><span class="v" style="color:#c62828;font-weight:800">🔴 ABONO PENDIENTE — no aprobar hasta ver el comprobante</span></div>':fila('Confirmación del cliente',o.conf?'CONFIRMADO':'Pendiente'))+fila('Dropi',o.dropi?'ENVIADO':'Pendiente')+fila('Fecha',o.fecha)+filaAnticipo(o,o.total);
    document.getElementById('mTotal').textContent=cobroCLP(o,o.total)+' CLP';
    /* Los pedidos de pagina tambien se editan desde aca. Antes solo se podia
       desde la pestaña Pedidos, asi que uno que llegaba con la direccion mala
       -"Casa", el de Ana Rojas el 07-09- no se podia corregir donde se aprueba.
       Se reusa el mismo formulario; _pedEditOrigen recuerda de donde se entro
       para que Cancelar y Guardar vuelvan a la pantalla correcta. */
    window._pedEdit=o; window._pedEditIdx=i; window._pedEditOrigen='aprob';
    if(!o.dropi){
      document.getElementById('mBody').innerHTML+=
        '<div style="margin-top:10px"><button class="b-copy" onclick="editarPedido()">✎ Editar datos</button></div>';
    }
    window._ventaAbierta={cli:o.cli,dir:o.dir+(o.ref?' - '+o.ref:''),region:o.region,tel:o.tel,prod:o.prod,cant:o.cant,precio:cobroCLP(o,o.total)};
  }else{
    document.getElementById('mBody').innerHTML=zrHtml+
      bloqueRev(o)+bloqueNota(o.nota)+bloqueEspera(o.nota,o.montado)+bloqueSinUbicar(o.dir,o.montado,o.nota,enRevisionInsp(o.nivel,o.creadoMs))+
      fila('Canal',(o.bot==='Redes'?'Redes · '+redNombre(o.red)+' · ':'WhatsApp · ')+(BOTNOM[o.bot]||''))+fila('País',{CL:'Chile',CO:'Colombia',PY:'Paraguay',ES:'España',PT:'Portugal',RO:'Rumanía',MX:'México',PL:'Polonia',GT:'Guatemala'}[o.loc]||'—')+
      fila('Producto',o.prod)+fila('Cantidad',o.cant+' unidades')+(regalosDG(o)?fila('Regalos',regalosDG(o)):'')+fila('Teléfono','+'+o.tel)+
      fila('Dirección',o.dir)+fila('Comuna / Ciudad',o.zona)+fila('Región / Depto.',o.region)+
      filaRotulo(o.nota)+
      (o.abono?'<div class="dl"><span class="k">Confirmación del cliente</span><span class="v" style="color:#c62828;font-weight:800">🔴 ABONO PENDIENTE — no aprobar hasta ver el comprobante</span></div>':fila('Confirmación del cliente',o.conf?'CONFIRMADO':'Pendiente'))+filaDropi(o)+
      fila('Fecha',o.fecha+' '+(o.hora||''))+filaAnticipo(o,o.precio)+
      (o.rid&&!o.montado?'<div style="margin-top:10px"><button class="b-copy" onclick="editarAprob('+i+')">✎ Editar datos</button></div>':'');
    document.getElementById('mTotal').textContent=cobroCLP(o,o.precio);
    window._ventaAbierta=o;
  }
  document.getElementById('ov').classList.add('open');
}
/* editar un pedido de WhatsApp antes de aprobarlo (los montados en Dropi ya no se tocan desde acá) */
function editarAprob(i){
  const x=(window._aprobF||[])[i]; if(!x) return; const o=x.raw||{};
  /* etiqueta ARRIBA y campo a todo el ancho: antes la direccion quedaba en una
     rendijita y no se podia leer ni corregir bien (James, 31-08). */
  const EST='width:100%;box-sizing:border-box;padding:9px 11px;border:1px solid var(--border);border-radius:9px;background:var(--surface-2);color:inherit;font:inherit;font-size:13.5px';
  const f=(k,id)=>'<div style="margin-bottom:11px"><label for="'+id+'" style="display:block;font-size:12px;color:var(--ink-3);font-weight:600;margin-bottom:4px">'+k+'</label><input id="'+id+'" style="'+EST+'"></div>';
  const fArea=(k,id)=>'<div style="margin-bottom:11px"><label for="'+id+'" style="display:block;font-size:12px;color:var(--ink-3);font-weight:600;margin-bottom:4px">'+k+'</label><textarea id="'+id+'" rows="3" style="'+EST+';resize:vertical;line-height:1.45"></textarea></div>';
  document.getElementById('mBody').innerHTML=
    f('Nombre','edN')+fArea('Dirección (calle, número, depto, referencias)','edD')+
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'+f('Comuna','edC')+f('Región','edR')+'</div>'+
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'+f('Cantidad','edQ')+f('Total CLP','edP')+'</div>'+
    /* Nota del cliente: es lo unico de este formulario que se IMPRIME en el rotulo
       de Dropi, o sea lo que alcanza a leer el repartidor. Por eso va marcada en
       amarillo y con el aviso de que sale en la guia. */
    '<div style="margin-bottom:11px"><label for="edNota" style="display:block;font-size:12px;color:#8a6100;font-weight:800;margin-bottom:4px">NOTA DEL CLIENTE — sale impresa en el rótulo de Dropi</label>'
      +'<textarea id="edNota" rows="2" placeholder="Ej: de lunes a jueves en casa, viernes no está" style="'+EST+';resize:vertical;line-height:1.45;border-color:rgba(216,165,46,.55);background:rgba(216,165,46,.07)"></textarea>'
      +'<div style="font-size:11px;color:var(--ink-3);margin-top:3px">Lo que pidió el cliente para su entrega. Déjala vacía si no pidió nada.</div></div>'+
    '<div style="display:flex;gap:8px;margin-top:12px"><button class="b-apr" onclick="guardarAprob('+i+')">💾 Guardar cambios</button><button class="b-rech" style="width:auto;padding:0 14px" onclick="verAprob('+i+')">Cancelar</button></div>';
  const set=(id,v)=>{document.getElementById(id).value=v==null?'':String(v);};
  set('edN',o.cli); set('edD',o.dir); set('edC',o.zona); set('edR',o.region); set('edQ',o.cant); set('edP',o.precioNum);
  set('edNota',o.nota);
}
async function guardarAprob(i){
  const x=(window._aprobF||[])[i]; if(!x) return; const o=x.raw||{};
  const val=id=>document.getElementById(id).value.trim();
  /* la nota va SIEMPRE en el cuerpo, aunque venga vacia: asi tambien se puede
     borrar una nota mal puesta. Los demas campos vacios no pisan lo que ya hay. */
  const body={id:String(o.rid||''),nombre:val('edN'),direccion:val('edD'),comuna:val('edC'),region:val('edR'),cantidad:val('edQ'),precio:val('edP'),nota:val('edNota')};
  try{
    const r=await fetch(URL_EDITARWA,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    if(!r.ok) throw 0;
    if(body.nombre) o.cli=body.nombre;
    if(body.direccion) o.dir=body.direccion;
    if(body.comuna) o.zona=body.comuna;
    if(body.region) o.region=body.region;
    if(body.cantidad) o.cant=numero(body.cantidad)||o.cant;
    if(body.precio){ o.precioNum=numero(body.precio); o.precio=fmtCLP(o.precioNum); }
    o.nota=body.nota;
    renderAprobar(); if(typeof renderVentasWA==='function') renderVentasWA();
    const ni=(window._aprobF||[]).findIndex(y=>y.k===x.k);
    verAprob(ni>=0?ni:i);
  }catch(e){ alert('No pude guardar los cambios. Revisa la conexión e intenta de nuevo.'); }
}

/* ---------- navegación ---------- */
const TITULOS={
  novedades:['Novedades','Pedidos detenidos - escribeles tu, las mas nuevas arriba'],
  listanegra:['Lista negra','Clientes con devoluciones — anticipo obligatorio si vuelven a comprar'],
  cancelar:['Cancelaciones','El cliente canceló y el pedido ya está montado · tú decides si se cancela en Dropi'],
  direcciones:['Direcciones incompletas','Pedidos que NO se aprueban hasta corregir la dirección — contáctalos tú de parte de logística'],
  crm:['CRM · Clientes','Novedades, garantías, avisos y seguimiento — todo en un solo lugar'],resumen:['Resumen general','Todos los canales · monedas separadas por país'],
  ganancia:['Ganancia','Lo que entra de Dropi menos devoluciones, Meta y bots · en pesos colombianos'],
  finanzas:['Finanzas','P&L, costos, devoluciones y rentabilidad por producto · Chile · en COP'],
  dropi:['Dropi · Guías','Estado de cada guía actualizado con Dropi · seguimiento'],
  radar:['Radar de productos','Lo que se está vendiendo en Dropi, medido por el inventario que se mueve'],
  fases:['Cierre por fases','Cada noche a las 21:00 se mide anuncio y página de cada campaña · tú respondes Sí o No · nada se cambia solo'],
  ia:['Costo de la IA','Tokens reales de cada bot, sumados por n8n cada 30 min desde las respuestas de Anthropic · precio de lista de Haiku 4.5 · solo los flujos cuyo nodo HTTP guarda la respuesta'],
  efectividad:['Efectividad de entrega','Por producto y país, con los pedidos reales de Dropi: entregados, devueltos, en camino y las causales de devolución · % solo sobre pedidos cerrados'],
  calc:['Calculadora de combos','Costo y precio de venta por combo (1/2/3) en CLP · flete repartido'],
  aprobar:['Aprobación de ventas','Página + WhatsApp · solo lo que apruebes se monta en Dropi'],
  pedidos:['Pedidos de páginas','Shilajit y DRAINPRO · confirmación y estado Dropi'],
  abandonados:['Pedidos abandonados','Solo los no completados · recuperación automática'],
  visitas:['Visitas y conversión','Métricas de las páginas'],
  entregas:['Entregas de mensajes','Acuse real de WhatsApp · si no llegó, escríbele tú'],
  conv:['Conversaciones','WhatsApp'],
  anuncios:['Creador de anuncios','Sube tu video → la IA escribe los copys → eliges los que sirven'],
  bots:['Ventas y control de bots','WhatsApp y redes · Carlos, James, Ramón y Camila Redes'],
  historico:['Histórico','Consulta cualquier mes · todo queda guardado'],
  config:['Configuración','Ajustes del panel']};
// calcula dónde deben pegarse los encabezados de tabla: justo debajo de la barra superior + filtros fijos de la vista
function ajustarStickyTop(){
  const top=document.querySelector('.top');
  let off=top?top.offsetHeight:64;
  const v=document.querySelector('.view.act');
  if(v){
    const f=v.querySelector('.filters');
    if(f && getComputedStyle(f).position==='sticky' && f.offsetParent!==null) off+=f.offsetHeight;
  }
  document.documentElement.style.setProperty('--th-top', off+'px');
}
/* ---------- Cancelaciones (25-09): cliente cancelo y el pedido YA esta montado.
   James: "el inspector se equivoca y cancela lo que no debe, mejor que me avisa a mi
   y reviso yo". NADA se cancela solo: solo el boton, con confirmacion. El flujo n8n
   4ZfNTLxTRltwQ04V solo acepta ventas de esta lista y relee Dropi antes de marcar. ---------- */
function _cnEsc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
function cargarCancelar(){
  var tb=document.getElementById('tbodyCancelar');
  if(tb && document.getElementById('view-cancelar').classList.contains('act')) tb.innerHTML='<tr><td colspan="5" class="vacio">Cargando…</td></tr>';
  fetch(BASE+'/cancelar-pendientes',{cache:'no-store'}).then(function(r){return r.json();}).then(function(d){
    var filas=((d&&d.filas)||[]).filter(function(f){return f&&f.venta_id;});
    var badge=document.getElementById('badgeCancelar');
    if(badge){ badge.textContent=filas.length; badge.style.display=filas.length?'':'none'; }
    filas=filas.filter(function(f){ return paisDeTel(f.telefono)===visPaisSel(); });   /* solo el país elegido */
    if(!tb) return;
    if(!filas.length){ tb.innerHTML='<tr><td colspan="5" class="vacio">✅ Ningún cliente canceló con el pedido ya montado.</td></tr>'; return; }
    tb.innerHTML=filas.map(function(f){
      var tel=String(f.telefono||'').replace(/\D/g,'');
      var motivo=String(f.motivo||'').replace(/^YA MONTADA · /,'');
      var puede=f.se_puede==='SE_PUEDE';
      var accion=puede
        ? '<button onclick="cnCancelar(\''+f.venta_id+'\',this)" style="font-size:12px;padding:7px 12px;border:0;border-radius:8px;background:#e1283c;color:#fff;font-weight:800;cursor:pointer;margin:0 6px 6px 0">⛔ Cancelar en Dropi</button>'
        : '<span style="display:inline-block;font-size:11.5px;color:#d98200;font-weight:700;margin:0 6px 6px 0">Ya tiene guía: por API no se puede.<br>Anúlalo en el panel de Dropi.</span><br>';
      accion+='<button onclick="crmAbrir(\''+tel+'\')" style="font-size:11.5px;padding:6px 10px;border:0;border-radius:8px;background:#25D366;color:#fff;font-weight:700;cursor:pointer;margin:0 6px 6px 0">💬 Chat</button>'+
        '<button onclick="cnDescartar(\''+f.venta_id+'\',this)" style="font-size:11.5px;padding:6px 10px;border:1px solid var(--border);border-radius:8px;background:var(--surface-2);color:var(--ink-2);font-weight:700;cursor:pointer">No cancelar</button>';
      return '<tr>'+
        '<td><b>'+_cnEsc(f.nombre||'—')+'</b><br><span style="color:#8a93a0;font-size:11.5px">+'+tel+' · venta '+f.venta_id+'</span></td>'+
        '<td>'+_cnEsc(f.producto||'')+'<br><span style="color:#8a93a0;font-size:11.5px">$'+Number(String(f.precio||0).replace(/\D/g,'')||0).toLocaleString('es-CO')+'</span></td>'+
        '<td style="font-size:12.5px;max-width:380px">'+_cnEsc(motivo)+'</td>'+
        '<td><b>#'+_cnEsc(f.order_id)+'</b><br><span style="font-size:11.5px;color:'+(puede?'#1f9d55':'#d98200')+';font-weight:700">'+_cnEsc(f.estado_dropi||'PENDIENTE')+'</span>'+(f.guia?'<br><span style="color:#8a93a0;font-size:11px">guía '+_cnEsc(f.guia)+'</span>':'')+(f.resultado?'<br><span style="color:#d33;font-size:11px">'+_cnEsc(f.resultado)+'</span>':'')+'</td>'+
        '<td style="white-space:nowrap">'+accion+'</td>'+
      '</tr>';
    }).join('');
  }).catch(function(){ if(tb) tb.innerHTML='<tr><td colspan="5" class="vacio">No se pudo cargar (¿flujo «Aviso · cliente cancelo con pedido montado» activo en n8n?).</td></tr>'; });
}
function _cnEnviar(body,btn){
  if(btn){ btn.disabled=true; btn.textContent='Enviando…'; }
  return fetch(BASE+'/cancelar-dropi',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
    .then(function(r){return r.json();})
    .then(function(j){ alert(j&&j.resultado?j.resultado:'Sin respuesta de n8n.'); cargarCancelar(); })
    .catch(function(){ alert('No se pudo conectar con n8n. No se canceló nada.'); cargarCancelar(); });
}
function cnCancelar(id,btn){
  if(!confirm('¿Cancelar este pedido en Dropi?\n\nNo tiene vuelta atrás.')) return;
  _cnEnviar({venta_id:String(id),accion:'cancelar'},btn);
}
function cnDescartar(id,btn){
  if(!confirm('¿Lo revisaste y NO se cancela? Sale de esta lista y el pedido sigue normal.')) return;
  _cnEnviar({venta_id:String(id),accion:'descartar'},btn);
}
cargarCancelar(); setInterval(cargarCancelar, 300000);

/* ---------- Direcciones incompletas: no se aprueban; James contacta y puede pausar a Camila ---------- */
function cargarDirecciones(){
  var tb=document.getElementById('tbodyDirecciones'); if(!tb) return;
  tb.innerHTML='<tr><td colspan="6" class="vacio">Cargando…</td></tr>';
  fetch(BASE+'/direcciones-incompletas').then(function(r){return r.json();}).then(function(d){
    var filas=(d&&d.filas)?d.filas:(Array.isArray(d)?d:(d?[d]:[]));
    filas=filas.filter(function(f){return f&&f.id;});
    var badge=document.getElementById('badgeDirecciones');
    if(badge){ badge.textContent=filas.length; badge.style.display=filas.length?'':'none'; }
    if(!filas.length){ tb.innerHTML='<tr><td colspan="6" class="vacio">✅ Sin direcciones pendientes — todo limpio.</td></tr>'; return; }
    tb.innerHTML=filas.map(function(f){
      var tel=String(f.telefono||'').replace(/\D/g,'');
      var pausado=f.etapa==='humano';
      var btnPausa=pausado
        ? '<button onclick="dirPausar(\''+tel+'\',\'reactivar\')" style="font-size:11.5px;padding:6px 10px;border:1px solid #1f9d55;border-radius:8px;background:#1f9d55;color:#fff;cursor:pointer;font-weight:700">▶️ Reactivar Camila</button>'
        : '<button onclick="dirPausar(\''+tel+'\',\'pausar\')" style="font-size:11.5px;padding:6px 10px;border:1px solid var(--border);border-radius:8px;background:var(--surface-2);color:var(--ink-2);cursor:pointer;font-weight:700">⏸️ Pausar Camila</button>';
      return '<tr>'+
        '<td><b>'+(f.nombre||'—')+'</b><br><span style="color:#8a93a0;font-size:11.5px">+'+tel+' · '+(f.fecha||'')+'</span>'+(pausado?'<br><span style="color:#d98200;font-size:11px;font-weight:700">⏸️ Camila en pausa — lo llevas tú</span>':'')+'</td>'+
        '<td>'+(f.producto||'')+'<br><span style="color:#8a93a0;font-size:11.5px">$'+Number(f.precio||0).toLocaleString('es-CO')+'</span></td>'+
        '<td style="color:#d33;font-weight:600">'+(f.direccion||'(vacía)')+'</td>'+
        '<td>'+(f.comuna||'')+'</td>'+
        '<td>'+(f.estado||'')+'</td>'+
        '<td style="white-space:nowrap"><button onclick="crmAbrir(\''+tel+'\')" style="font-size:11.5px;padding:6px 10px;border:0;border-radius:8px;background:#25D366;color:#fff;font-weight:700;cursor:pointer;margin-right:6px">💬 Abrir chat</button>'+btnPausa+'</td>'+
      '</tr>';
    }).join('');
  }).catch(function(){ tb.innerHTML='<tr><td colspan="6" class="vacio">No se pudo cargar (¿flujo «Panel: direcciones incompletas» activo en n8n?).</td></tr>'; });
}
function dirPausar(tel,accion){
  fetch(BASE+'/pausar-bot',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({telefono:tel,accion:accion})})
    .then(function(){ cargarDirecciones(); })
    .catch(function(){ alert('No se pudo '+accion+'. Revisa el flujo en n8n.'); });
}

/* ---------- Lista negra (clientes con devoluciones) ---------- */
var _lnFilas=[];
function cargarListaNegra(){
  var tb=document.getElementById('tbodyListanegra'); if(!tb) return;
  tb.innerHTML='<tr><td colspan="6" class="vacio">Cargando…</td></tr>';
  fetch(BASE+'/lista-negra').then(function(r){return r.json();}).then(function(d){
    var arrLN=(d&&d.filas)?d.filas:(Array.isArray(d)?d:(d?[d]:[]));
    _lnFilas=arrLN.filter(function(f){return f&&f.telefono;});
    var badge=document.getElementById('badgeListanegra');
    if(badge){ badge.textContent=_lnFilas.length; badge.style.display=_lnFilas.length?'':'none'; }
    lnFiltrar();
  }).catch(function(){ tb.innerHTML='<tr><td colspan="6" class="vacio">No se pudo cargar (¿flujo «Panel: lista negra» activo en n8n?).</td></tr>'; });
}
function lnToggle(ix){ var d=document.getElementById('lnDet'+ix); if(d) d.style.display = d.style.display==='none' ? '' : 'none'; }
function lnFiltrar(){
  var tb=document.getElementById('tbodyListanegra'); if(!tb) return;
  var q=(document.getElementById('lnBuscar')||{value:''}).value.toLowerCase().trim();
  var filas=_lnFilas.filter(function(f){
    if(paisDeTel(f.telefono)!==visPaisSel()) return false;   /* solo el país elegido */
    if(!q) return true;
    return String(f.nombre||'').toLowerCase().indexOf(q)>=0 || String(f.telefono||'').indexOf(q.replace(/\D/g,''))>=0;
  });
  if(!filas.length){ tb.innerHTML='<tr><td colspan="6" class="vacio">Sin resultados.</td></tr>'; return; }
  tb.innerHTML=filas.map(function(f,ix){
    var tel=String(f.telefono||'').replace(/\D/g,'');
    var devs=f.devoluciones||[];
    var det=devs.map(function(dv){ return '<div style="padding:4px 0;border-bottom:1px solid var(--border-2)">📦 <b>'+(dv.producto||'')+'</b> · $'+Number(dv.monto||0).toLocaleString('es-CO')+' · devuelto el <b>'+(dv.fecha||'')+'</b> · '+(dv.motivo||'')+'</div>'; }).join('') || '<i>Sin detalle de pedidos devueltos.</i>';
    return '<tr style="cursor:pointer" onclick="lnToggle('+ix+')">'+
      '<td style="font-weight:600;color:#d33">🚫 '+(f.nombre||'(sin nombre)')+'</td>'+
      '<td>+'+tel+'</td>'+
      '<td style="text-align:center"><b>'+(f.devueltos||1)+'</b> de '+(f.total||1)+' pedido(s)</td>'+
      '<td>'+(f.ultimo_producto||'—')+'</td>'+
      '<td style="color:#8a93a0;font-size:12px">'+(f.motivo||'—')+'</td>'+
      '<td><button onclick="crmAbrir(\''+tel+'\')" style="font-size:11.5px;padding:6px 10px;border:0;border-radius:8px;background:var(--surface-2);color:var(--ink-2);border:1px solid var(--border);font-weight:700;cursor:pointer">💬 Chat</button></td>'+
    '</tr>'+
      '<tr id="lnDet'+ix+'" style="display:none"><td colspan="6" style="background:var(--surface-2);font-size:12px;padding:10px 18px">'+det+'</td></tr>';
  }).join('');
}

/* ---------- Estado de guia real (Dropi) por telefono ---------- */
var _guias={};
function cargarGuias(){
  fetch(BASE+'/estado-guias').then(function(r){return r.json();}).then(function(d){
    var filas=(d&&d.filas)||[];
    var m={};
    filas.forEach(function(f){ var t8=String(f.tel_norm||'').slice(-8); if(t8 && !m[t8]) m[t8]=f; });
    _guias=m;
    if(typeof renderPedidosWeb==='function') try{renderPedidosWeb();}catch(e){}
    if(typeof renderVentasWA==='function') try{renderVentasWA();}catch(e){}
  }).catch(function(){});
}
function guiaBadge(tel){
  var g=_guias[String(tel||'').replace(/\D/g,'').slice(-8)];
  if(!g||!g.estado) return '';
  var e=String(g.estado).toUpperCase();
  var color= e.indexOf('ENTREG')>=0?'#1f9d55'
    : (e.indexOf('NOVEDAD')>=0||e.indexOf('DEVOL')>=0||e.indexOf('RECHAZ')>=0)?'#c62828'
    : (e.indexOf('REPARTO')>=0||e.indexOf('TRANSITO')>=0||e.indexOf('DESTINO')>=0)?'#1565c0'
    : '#8a93a0';
  var txt=e.replace(/_/g,' ');
  return '<br><span style="display:inline-block;margin-top:3px;font-size:10.5px;font-weight:800;color:#fff;background:'+color+';border-radius:999px;padding:1px 8px">🚚 '+txt+(g.guia?' · '+g.guia:'')+'</span>';
}
cargarGuias(); setInterval(cargarGuias, 180000);

/* ---------- Novedades: lo primero que hay que atacar ---------- */
function nvToggle(ix){ var d=document.getElementById("nvDet"+ix); if(d) d.style.display = d.style.display==="none" ? "" : "none"; }
function cargarNovedades(){
  var tb=document.getElementById("tbodyNovedades"); if(!tb) return;
  tb.innerHTML='<tr><td colspan="7" class="vacio">Cargando...</td></tr>';
  fetch(BASE+"/novedades-panel").then(function(r){return r.json();}).then(function(d){
    var filas=((d&&d.filas)||[]).filter(function(f){return f&&f.pedido;});
    var conResp=filas.filter(function(f){return f.respondio;}).length;
    var badge=document.getElementById("badgeNovedades");
    if(badge){ badge.textContent=conResp?(conResp+"/"+filas.length):filas.length; badge.style.display=filas.length?"":"none"; }
    filas=filas.filter(function(f){ return paisDeTel(f.telefono)===visPaisSel(); });   /* solo el país elegido */
    conResp=filas.filter(function(f){return f.respondio;}).length;
    var av=document.getElementById("avisoNovedades");
    if(av){
      av.innerHTML = conResp
        ? '<div style="display:flex;align-items:center;gap:10px;padding:11px 15px;border:1px solid #0e8074;background:rgba(14,128,116,.09);border-radius:11px;font-size:13px">'+
          '<b style="color:#0e8074;font-size:15px">'+conResp+'</b>'+
          '<span style="color:var(--ink-2)">'+(conResp===1?'cliente ya respondi&oacute; con la soluci&oacute;n y est&aacute; esperando':'clientes ya respondieron con la soluci&oacute;n y est&aacute;n esperando')+'. Salen de primeros.</span></div>'
        : '<div style="padding:11px 15px;border:1px solid var(--border);background:var(--surface-2);border-radius:11px;font-size:13px;color:var(--ink-2)">Ning&uacute;n cliente ha respondido todav&iacute;a.</div>';
    }
    if(!filas.length){ tb.innerHTML='<tr><td colspan="7" class="vacio">Sin novedades pendientes.</td></tr>'; return; }
    /* ORDEN PARA LLAMAR, no para mirar. Primero el que ya contesto y esta esperando:
       ese se cierra en una llamada. Despues, el que lleva mas dias parado, que es al
       que menos tiempo le queda antes de que la transportadora lo devuelva.
       El 07-09 el promedio hasta atender una novedad era de 45 horas y 55 de 63
       devoluciones se perdieron con el aviso ya puesto. */
    filas.sort(function(a,b){
      var ra=a.respondio?1:0, rb=b.respondio?1:0;
      if(ra!==rb) return rb-ra;
      return (Number(b.dias)||0)-(Number(a.dias)||0);
    });
    tb.innerHTML=filas.map(function(f,ix){
      var tel=String(f.telefono||"").replace(/\D/g,""); if(tel.length===9) tel="56"+tel;
      var mot=String(f.motivo||"").toUpperCase();
      var esDir = mot.indexOf("DIRECCION")>=0 || mot.indexOf("UBICA")>=0;
      var colorMot = esDir ? "#d98200" : "#c62828";
      var resp = !!f.respondio;
      var fondo = resp ? 'background:rgba(14,128,116,.07)' : '';
      var sol = resp
        ? '<div style="margin-top:3px;padding:7px 10px;border-left:3px solid #0e8074;background:rgba(14,128,116,.10);border-radius:0 8px 8px 0;font-size:12.5px;color:var(--ink)"><b style="color:#0e8074">Dijo:</b> '+String(f.solucion||"").replace(/</g,"&lt;")+'</div>'
        : '';
      var dicho = f.ultimo_mensaje_cliente ? ('"'+String(f.ultimo_mensaje_cliente).replace(/</g,"&lt;")+'" ('+(f.cuando_escribio||"")+')') : "nunca ha escrito";
      var det='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;font-size:12.5px">'+
        '<div><b>Pedido Dropi:</b> #'+f.pedido+'</div>'+
        '<div><b>Guia:</b> '+(f.guia||"-")+' ('+(f.transportadora||"")+')</div>'+
        '<div><b>Telefono:</b> +'+tel+'</div>'+
        '<div><b>Recaudo:</b> $'+Number(f.recaudo||0).toLocaleString("es-CO")+'</div>'+
        '<div style="grid-column:1/-1"><b>Direccion registrada:</b> '+(f.direccion||"-")+'</div>'+
        '<div style="grid-column:1/-1"><b>Lo ultimo que escribio:</b> '+dicho+'</div>'+
        '<div><b>Avisos automaticos:</b> '+(f.avisos_enviados||0)+'</div>'+
        '<div><b>Camila:</b> '+(f.etapa==="humano"?"en pausa (lo llevas tu)":"activa")+'</div></div>';
      var accion = f.etapa==="humano" ? "reactivar" : "pausar";
      var icono  = f.etapa==="humano" ? "\u25B6\uFE0F" : "\u23F8\uFE0F";
      var chip = resp
        ? '<span style="display:inline-block;background:#0e8074;color:#fff;border-radius:6px;font-size:10.5px;font-weight:800;padding:2px 7px;margin-bottom:3px">RESPONDI&Oacute; '+(f.cuando_respondio||"")+'</span><br>'
        : '';
      return '<tr style="cursor:pointer;'+fondo+'" onclick="nvToggle('+ix+')">'+
        '<td style="white-space:nowrap;font-weight:700">'+(f.entro||"")+'</td>'+
        '<td>'+chip+'<b>'+(f.nombre||"-")+'</b><br><span style="color:#8a93a0;font-size:11.5px">+'+tel+'</span></td>'+
        '<td>'+(f.producto||"")+'<br><span style="color:#8a93a0;font-size:11.5px">$'+Number(f.recaudo||0).toLocaleString("es-CO")+'</span>'+sol+'</td>'+
        '<td style="color:'+colorMot+';font-weight:700;font-size:12px">'+(f.motivo||"")+'</td>'+
        '<td style="text-align:center">'+(f.dias||0)+'</td>'+
        '<td style="text-align:center">'+(f.avisos_enviados||0)+'</td>'+
        '<td style="white-space:nowrap" onclick="event.stopPropagation()">'+
          /* LLAMAR va de primero y mas grande: una novedad se salva por telefono, no
             por chat. De 21 novedades abiertas el 07-09, 17 ya habian escrito algo y
             ninguna se habia atendido. */
          '<a href="tel:+'+tel+'" style="display:inline-block;font-size:11.5px;padding:6px 11px;border:0;border-radius:8px;background:#1565c0;color:#fff;font-weight:800;cursor:pointer;margin-right:5px;text-decoration:none">\uD83D\uDCDE Llamar</a>'+
          '<button onclick="crmAbrir(\''+tel+'\')" style="font-size:11.5px;padding:6px 10px;border:0;border-radius:8px;background:'+(resp?'#0e8074':'#25D366')+';color:#fff;font-weight:700;cursor:pointer;margin-right:5px">\uD83D\uDCAC '+(resp?'Gestionar':'Escribirle')+'</button>'+
          '<button onclick="dirPausar(\''+tel+'\',\''+accion+'\')" style="font-size:11.5px;padding:6px 9px;border:1px solid var(--border);border-radius:8px;background:var(--surface-2);color:var(--ink-2);font-weight:700;cursor:pointer">'+icono+'</button>'+
        '</td></tr>'+
        '<tr id="nvDet'+ix+'" style="display:none"><td colspan="7" style="background:var(--surface-2);padding:12px 18px">'+det+'</td></tr>';
    }).join("");
  }).catch(function(){ tb.innerHTML='<tr><td colspan="7" class="vacio">No se pudo cargar (flujo Panel: novedades activo en n8n?).</td></tr>'; });
}

/* ---------- Novedades · sub-pestaña ESTADISTICA ----------
   OJO con dos cosas al leer estos numeros:
   1) la tasa de entrega se mide sobre pedidos CERRADOS (entregado o devuelto). Un pedido
      en camino todavia no es ni bueno ni malo; meterlo en el denominador falsea todo.
   2) "RECHAZADO POR CLIENTE" NO significa que el cliente rechazo: la transportadora usa
      esa causal tambien cuando no ubica ni contacta al destinatario. El rechazo real es
      "DESTINATARIO RECHAZA ENTREGA". Por eso se separan en la tabla de motivos. */
var _novTab = 'pend', _novStats = null;

function _nsMoneda(n){ return '$' + Math.round(Number(n)||0).toLocaleString('es-CL'); }
function _nsColor(t){
  if(t === null || t === undefined) return '#8a93a0';
  if(t >= 90) return '#0e8074';
  if(t >= 80) return '#7a9a1e';
  if(t >= 70) return '#d98200';
  return '#c62828';
}
function _nsTarjeta(v, et, sub, col){
  return '<div style="flex:1;min-width:150px;background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:14px 16px">'+
    '<div style="font-size:11px;color:#8a93a0;font-weight:700;letter-spacing:.5px">'+et+'</div>'+
    '<div style="font-size:24px;font-weight:800;color:'+(col||'var(--ink)')+';margin:2px 0">'+v+'</div>'+
    '<div style="font-size:11.5px;color:#8a93a0">'+(sub||'')+'</div></div>';
}
function _nsTabla(titulo, nota, filas, etiqueta){
  if(!filas || !filas.length) return '';
  var h = '<div class="panel" style="margin-top:14px"><div class="tbl-head"><h2 style="font-size:15px">'+titulo+'</h2>'+
    (nota ? '<span style="font-size:12px;color:#8a93a0">'+nota+'</span>' : '')+'</div>'+
    '<div style="overflow-x:auto;padding:4px"><table style="min-width:660px"><thead><tr>'+
    '<th>'+etiqueta+'</th><th>Pedidos</th><th>Cerrados</th><th>Entreg.</th><th>Devuel.</th>'+
    '<th>Entrega</th><th>Novedad</th><th>Plata parada</th></tr></thead><tbody>';
  h += filas.map(function(x){
    var t = (x.tasa === null || x.tasa === undefined) ? null : Number(x.tasa);
    var c = _nsColor(t);
    var barra = t === null ? '' :
      '<div style="display:inline-block;width:52px;height:6px;background:var(--surface-2);border-radius:3px;overflow:hidden;vertical-align:middle;margin-right:7px">'+
      '<div style="width:'+t+'%;height:100%;background:'+c+'"></div></div>';
    return '<tr><td style="font-weight:600">'+String(x.k||'').slice(0,34)+'</td>'+
      '<td>'+x.t+'</td><td>'+x.cerr+'</td><td>'+x.e+'</td><td>'+x.d+'</td>'+
      '<td style="white-space:nowrap">'+barra+'<b style="color:'+c+'">'+(t===null?'—':t+'%')+'</b></td>'+
      '<td>'+(x.n||0)+'</td><td style="color:'+(Number(x.plata)>0?'#c62828':'#8a93a0')+'">'+(Number(x.plata)>0?_nsMoneda(x.plata):'—')+'</td></tr>';
  }).join('');
  return h + '</tbody></table></div></div>';
}

function pintarNovStats(d){
  var c = document.getElementById('novStats'); if(!c) return;
  var r = d.resumen || {};
  /* sin esto los th quedan sticky y el encabezado flota en medio de la tabla */
  var css = '<style>#novStats th{position:static}#novStats td{padding:9px 12px}#novStats table{width:100%}</style>';
  var tasaEnt = r.cerrados ? Math.round(100*r.entregados/r.cerrados) : null;
  var tasaDev = r.cerrados ? Math.round(100*r.devueltos/r.cerrados) : null;

  var h = css + '<div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:4px">'+
    _nsTarjeta((tasaEnt===null?'—':tasaEnt+'%'), 'TASA DE ENTREGA', r.entregados+' de '+r.cerrados+' cerrados', _nsColor(tasaEnt))+
    _nsTarjeta((tasaDev===null?'—':tasaDev+'%'), 'TASA DE DEVOLUCION', r.devueltos+' devueltos', '#c62828')+
    _nsTarjeta(r.novedades||0, 'NOVEDADES ABIERTAS', _nsMoneda(r.plata_novedad)+' recuperables', '#d98200')+
    _nsTarjeta(_nsMoneda(r.plata_devuelta), 'YA PERDIDO', 'en devoluciones', '#c62828')+
    _nsTarjeta(r.en_curso||0, 'EN CAMINO', 'aun sin definir')+
    '</div>';

  h += '<div style="background:var(--surface-2);border-left:4px solid #d8a52e;border-radius:8px;padding:11px 15px;margin:12px 0;font-size:12.5px;line-height:1.55;color:var(--ink-2)">'+
    '<b>Como leer esto.</b> La tasa se mide solo sobre pedidos <b>cerrados</b> (entregado o devuelto): '+
    'los '+(r.en_curso||0)+' que van en camino todavia no son ni buenos ni malos y no cuentan. '+
    'Y ojo con el motivo: <b>&laquo;RECHAZADO POR CLIENTE&raquo; no quiere decir que el cliente lo rechazo</b> &mdash; '+
    'la transportadora usa esa misma causal cuando no ubica ni contacta al destinatario. '+
    'El rechazo de verdad es <b>&laquo;DESTINATARIO RECHAZA ENTREGA&raquo;</b>.</div>';

  /* motivos */
  var mot = d.motivos || [];
  if(mot.length){
    var totMot = mot.reduce(function(s,x){ return s+Number(x.n||0); },0);
    h += '<div class="panel" style="margin-top:14px"><div class="tbl-head"><h2 style="font-size:15px">Por que se caen</h2>'+
      '<span style="font-size:12px;color:#8a93a0">motivo que reporta la transportadora</span></div>'+
      '<div style="overflow-x:auto;padding:4px"><table style="min-width:600px"><thead><tr>'+
      '<th>Motivo</th><th>Casos</th><th>%</th><th>Terminaron devueltos</th><th>Plata</th><th>&iquest;Rechazo real?</th></tr></thead><tbody>'+
      mot.map(function(x){
        var real = x.real === true || x.real === 't';
        return '<tr><td style="font-weight:600">'+String(x.k||'').slice(0,36)+'</td><td>'+x.n+'</td>'+
          '<td>'+(totMot?Math.round(100*x.n/totMot):0)+'%</td><td>'+x.d+'</td>'+
          '<td style="color:#c62828">'+_nsMoneda(x.plata)+'</td>'+
          '<td>'+(real
            ? '<span style="background:#fdecec;color:#c62828;padding:3px 9px;border-radius:20px;font-size:11px;font-weight:700">SI</span>'
            : '<span style="background:var(--surface-2);color:#8a93a0;padding:3px 9px;border-radius:20px;font-size:11px;font-weight:700">no necesariamente</span>')+'</td></tr>';
      }).join('')+'</tbody></table></div></div>';
  }

  /* ---- HUELLA: lo que Dropi ya sabia del cliente ANTES de despachar ---- */
  var hu = d.huella || [];
  if(hu.length){
    /* la cuenta se hace con la plata DEVUELTA, que es la perdida de verdad.
       La novedad no entra: todavia se recupera. */
    var riesg  = hu.filter(function(x){ return /riesg|critic/i.test(x.k); });
    var perdiR = riesg.reduce(function(s,x){ return s+Number(x.plata_dev||0); },0);  /* plata YA perdida */
    var devR   = riesg.reduce(function(s,x){ return s+Number(x.d||0); },0);          /* pedidos devueltos */
    var despR  = riesg.reduce(function(s,x){ return s+Number(x.t||0); },0);          /* pedidos despachados */
    var perdiT = Number(r.plata_devuelta)||0;
    if(perdiR > 0 && perdiT > 0){
      h += '<div style="background:#fdecec;border-left:4px solid #c62828;border-radius:8px;padding:13px 16px;margin:14px 0;font-size:13px;line-height:1.6;color:var(--ink)">'+
        '<b style="color:#c62828">El '+Math.round(100*perdiR/perdiT)+'% de lo que has perdido en devoluciones es de clientes que Dropi ya tenia marcados como riesgosos.</b><br>'+
        'Les despachaste <b>'+despR+' pedidos</b>; te devolvieron <b>'+devR+'</b>, por <b>'+_nsMoneda(perdiR)+'</b>. '+
        'Esos clientes se podian filtrar antes de despachar: pedirles anticipo o no montarles el pedido.</div>';
    }
    h += '<div class="panel" style="margin-top:14px"><div class="tbl-head"><h2 style="font-size:15px">&#128101; Huella del cliente</h2>'+
      '<span style="font-size:12px;color:#8a93a0">lo que Dropi sabia del cliente ANTES de despachar &middot; &iquest;predice?</span></div>'+
      '<div style="overflow-x:auto;padding:4px"><table style="min-width:720px"><thead><tr>'+
      '<th>Huella</th><th>Pedidos</th><th>Cerrados</th><th>Entreg.</th><th>Devuel.</th><th>Entrega</th>'+
      '<th>Plata PERDIDA</th><th>Novedad</th><th>En novedad</th></tr></thead><tbody>'+
      hu.map(function(x){
        var t = (x.tasa===null||x.tasa===undefined) ? null : Number(x.tasa);
        var c2 = _nsColor(t);
        /* el fondo lo marca la devolucion real, no la etiqueta */
        var devuelve = Number(x.d) > 0;
        var barra = t===null ? '' :
          '<div style="display:inline-block;width:52px;height:6px;background:var(--surface-2);border-radius:3px;overflow:hidden;vertical-align:middle;margin-right:7px">'+
          '<div style="width:'+t+'%;height:100%;background:'+c2+'"></div></div>';
        return '<tr'+(devuelve?' style="background:#fdecec"':'')+'>'+
          '<td style="font-weight:700;color:'+(devuelve?'#c62828':'var(--ink)')+'">'+x.k+'</td>'+
          '<td>'+x.t+'</td><td>'+x.cerr+'</td><td>'+x.e+'</td>'+
          '<td style="font-weight:700;color:'+(devuelve?'#c62828':'#8a93a0')+'">'+x.d+'</td>'+
          '<td style="white-space:nowrap">'+barra+'<b style="color:'+c2+'">'+(t===null?'—':t+'%')+'</b></td>'+
          '<td style="font-weight:700;color:'+(Number(x.plata_dev)>0?'#c62828':'#8a93a0')+'">'+(Number(x.plata_dev)>0?_nsMoneda(x.plata_dev):'—')+'</td>'+
          '<td style="color:'+(Number(x.n)>0?'#d98200':'#8a93a0')+'">'+(x.n||0)+'</td>'+
          '<td style="color:'+(Number(x.plata_nov)>0?'#d98200':'#8a93a0')+'">'+(Number(x.plata_nov)>0?_nsMoneda(x.plata_nov):'—')+'</td></tr>';
      }).join('')+'</tbody></table></div>'+
      '<div style="padding:6px 16px 12px;font-size:12px;color:#8a93a0">La <b>plata perdida</b> es la de pedidos ya devueltos. '+
      'La columna <b>en novedad</b> todav&iacute;a se puede recuperar y no cuenta como p&eacute;rdida.</div></div>';
  }

  /* ---- CLIENTES que se estan devolviendo, con su huella ---- */
  /* OJO (correccion de James, 04-09): NO se marca a un cliente por tener una novedad.
     La novedad todavia se recupera; la devolucion ya es plata perdida. El fondo de la
     fila se pinta por DEVOLUCION REAL, no por la etiqueta de riesgo de Dropi. */
  var cl = d.clientes || [];
  if(cl.length){
    var conDev = cl.filter(function(x){ return Number(x.devueltos) > 0; });
    var soloNov = cl.filter(function(x){ return Number(x.devueltos) === 0; });
    var plataDev = conDev.reduce(function(s,x){ return s+Number(x.plata_dev||x.plata||0); },0);
    var plataNov = soloNov.reduce(function(s,x){ return s+Number(x.plata_nov||x.plata||0); },0);

    var fila = function(x, esDev){
      var mala = /riesg|critic/i.test(x.hl||'');
      var sinH = /sin/i.test(x.hl||'');
      var col = mala ? '#c62828' : (sinH ? '#8a93a0' : (/probable/i.test(x.hl||'') ? '#d98200' : '#0e8074'));
      /* el fondo lo decide la DEVOLUCION, no la huella */
      var bg = esDev ? '#fdecec' : 'transparent';
      var hist = Number(x.h_tot)>0
        ? Number(x.h_tot)+' pedidos · '+x.h_ent+' entregados · '+(Number(x.h_dev)>0?'<b style="color:#c62828">'+x.h_dev+' devueltos</b>':'<span style="color:#0e8074">'+x.h_dev+' devueltos</span>')
        : '<span style="color:#8a93a0">sin historial</span>';
      return '<tr style="background:'+bg+'">'+
        '<td style="font-weight:600">'+String(x.nombre||'').slice(0,24)+'</td>'+
        '<td style="font-size:12px;color:#8a93a0">+'+String(x.telefono||'')+'</td>'+
        '<td><span style="background:'+col+';color:#fff;padding:3px 9px;border-radius:20px;font-size:11px;font-weight:700">'+String(x.hl||'-')+'</span></td>'+
        '<td style="font-size:12px">'+String(x.bt||'-')+'</td>'+
        '<td style="font-size:12px">'+hist+'</td>'+
        '<td style="font-weight:700;color:'+(Number(x.devueltos)>0?'#c62828':'#8a93a0')+'">'+x.devueltos+'</td>'+
        '<td style="color:'+(Number(x.novedades)>0?'#d98200':'#8a93a0')+'">'+x.novedades+'</td>'+
        '<td style="font-weight:700;color:'+(esDev?'#c62828':'#d98200')+'">'+_nsMoneda(esDev ? (x.plata_dev||x.plata) : (x.plata_nov||x.plata))+'</td>'+
        '<td style="font-size:11.5px;color:#8a93a0">'+String(x.zonas||'').slice(0,22)+'</td>'+
        '<td style="font-size:11.5px;color:#8a93a0">'+String(x.transp||'').slice(0,14)+'</td></tr>';
    };
    var cab = '<div style="overflow-x:auto;padding:4px"><table style="min-width:920px"><thead><tr>'+
      '<th>Cliente</th><th>Tel&eacute;fono</th><th>Huella</th><th>Tipo</th><th>Historial en Dropi</th>'+
      '<th>Devuel.</th><th>Novedad</th><th>Plata</th><th>Zona</th><th>Transp.</th></tr></thead><tbody>';

    if(conDev.length){
      h += '<div class="panel" style="margin-top:14px"><div class="tbl-head">'+
        '<h2 style="font-size:15px;color:#c62828">&#128683; Clientes que SI devolvieron</h2>'+
        '<span style="font-size:12px;color:#8a93a0">plata perdida &middot; '+conDev.length+' clientes &middot; '+_nsMoneda(plataDev)+'</span></div>'+
        cab + conDev.map(function(x){ return fila(x,true); }).join('') + '</tbody></table></div></div>';
    }
    if(soloNov.length){
      h += '<div class="panel" style="margin-top:14px"><div class="tbl-head">'+
        '<h2 style="font-size:15px;color:#d98200">&#9888;&#65039; Clientes con novedad abierta &mdash; todav&iacute;a se recuperan</h2>'+
        '<span style="font-size:12px;color:#8a93a0">NO devolvieron &middot; '+soloNov.length+' clientes &middot; '+_nsMoneda(plataNov)+' por salvar</span></div>'+
        '<div style="padding:8px 16px 0;font-size:12.5px;color:var(--ink-2)">Estos no perdieron nada todav&iacute;a. '+
        'Una novedad no es una devoluci&oacute;n: se gestiona y el pedido sigue.</div>'+
        cab + soloNov.map(function(x){ return fila(x,false); }).join('') + '</tbody></table></div></div>';
    }
  }

  /* ---- ZONA x TRANSPORTADORA: donde conviene cambiar ---- */
  var zt = d.zona_transp || [];
  if(zt.length){
    var porReg = {};
    zt.forEach(function(x){ (porReg[x.region] = porReg[x.region] || []).push(x); });
    var conDos = Object.keys(porReg).filter(function(k){ return porReg[k].length > 1; });
    h += '<div class="panel" style="margin-top:14px"><div class="tbl-head"><h2 style="font-size:15px">&#128666; Zona &times; transportadora</h2>'+
      '<span style="font-size:12px;color:#8a93a0">minimo 3 cerrados &middot; donde hay dos, se puede comparar y cambiar</span></div>';
    if(conDos.length){
      h += '<div style="padding:8px 16px 0;font-size:12.5px;color:var(--ink-2)">Regiones donde tienes las dos y se pueden comparar: <b>'+conDos.join(', ')+'</b></div>';
    }
    h += '<div style="overflow-x:auto;padding:4px"><table style="min-width:700px"><thead><tr>'+
      '<th>Region</th><th>Transportadora</th><th>Pedidos</th><th>Cerrados</th><th>Entreg.</th><th>Entrega</th><th>Plata parada</th><th></th></tr></thead><tbody>'+
      Object.keys(porReg).sort(function(a,b){
        var ma=Math.min.apply(null,porReg[a].map(function(x){return x.tasa===null?999:Number(x.tasa);}));
        var mb=Math.min.apply(null,porReg[b].map(function(x){return x.tasa===null?999:Number(x.tasa);}));
        return ma-mb;
      }).map(function(reg){
        var fs = porReg[reg];
        var mejor = fs.reduce(function(a,b){ return (Number(b.tasa)||0) > (Number(a.tasa)||0) ? b : a; }, fs[0]);
        return fs.map(function(x,i){
          var t = (x.tasa===null||x.tasa===undefined) ? null : Number(x.tasa);
          var c2 = _nsColor(t);
          var gana = fs.length>1 && x.tr===mejor.tr;
          var barra = t===null ? '' :
            '<div style="display:inline-block;width:52px;height:6px;background:var(--surface-2);border-radius:3px;overflow:hidden;vertical-align:middle;margin-right:7px">'+
            '<div style="width:'+t+'%;height:100%;background:'+c2+'"></div></div>';
          return '<tr'+(fs.length>1?' style="background:var(--surface-2)"':'')+'>'+
            '<td style="font-weight:600">'+(i===0?String(reg).slice(0,24):'')+'</td>'+
            '<td style="font-weight:600">'+x.tr+'</td><td>'+x.t+'</td><td>'+x.cerr+'</td><td>'+x.e+'</td>'+
            '<td style="white-space:nowrap">'+barra+'<b style="color:'+c2+'">'+(t===null?'—':t+'%')+'</b></td>'+
            '<td style="color:'+(Number(x.plata)>0?'#c62828':'#8a93a0')+'">'+(Number(x.plata)>0?_nsMoneda(x.plata):'—')+'</td>'+
            '<td>'+(gana?'<span style="background:#0e8074;color:#fff;padding:2px 8px;border-radius:20px;font-size:10.5px;font-weight:700">MEJOR AQUI</span>':'')+'</td></tr>';
        }).join('');
      }).join('')+'</tbody></table></div></div>';
  }

  h += _nsTabla('Por region', 'minimo 5 pedidos cerrados &middot; de peor a mejor', d.regiones, 'Region');
  h += _nsTabla('Por comuna', 'minimo 4 pedidos cerrados', d.comunas, 'Comuna');
  h += _nsTabla('Por producto', 'minimo 5 pedidos cerrados', d.productos, 'Producto');
  h += _nsTabla('Por transportadora', 'minimo 5 pedidos cerrados', d.transportadoras, 'Transportadora');

  h += '<div style="text-align:right;font-size:11.5px;color:#8a93a0;padding:12px 4px">Ultimos 60 dias &middot; actualizado '+(d.actualizado||'')+
    ' &middot; <a href="#" onclick="cargarNovStats(1);return false" style="color:var(--ink-2);font-weight:700">Actualizar</a></div>';
  c.innerHTML = h;
}

function cargarNovStats(forzar){
  var c = document.getElementById('novStats'); if(!c) return;
  if(_novStats && !forzar){ pintarNovStats(_novStats); return; }
  c.innerHTML = '<div class="vacio" style="padding:26px">Calculando estad&iacute;stica&hellip;</div>';
  fetch(BASE+'/novedades-stats').then(function(r){ return r.json(); }).then(function(d){
    if(Array.isArray(d)) d = d[0] || {};
    _novStats = d;
    pintarNovStats(d);
  }).catch(function(){
    c.innerHTML = '<div class="vacio" style="padding:26px">No se pudo cargar (&iquest;flujo &laquo;Panel: estadistica de novedades&raquo; activo en n8n?).</div>';
  });
}

/* el segmento se engancha una sola vez, al cargar la pagina */
document.addEventListener('DOMContentLoaded', function(){
  var seg = document.getElementById('segNov'); if(!seg) return;
  seg.querySelectorAll('button').forEach(function(b){
    b.addEventListener('click', function(){ novTab(b.dataset.nov); });
  });
});

function novTab(t){
  /* la estadística de novedades es de Dropi Chile: fuera de Chile solo la lista */
  var bSt=document.querySelector('#segNov button[data-nov="stats"]'); if(bSt) bSt.style.display=visPaisSel()==='CL'?'':'none';
  if(visPaisSel()!=='CL') t='pend';
  _novTab = t;
  var p = document.getElementById('novPend'), s = document.getElementById('novStats');
  if(p) p.style.display = (t === 'pend' ? '' : 'none');
  if(s) s.style.display = (t === 'stats' ? '' : 'none');
  var seg = document.getElementById('segNov');
  if(seg) seg.querySelectorAll('button').forEach(function(b){ b.classList.toggle('act', b.dataset.nov === t); });
  if(t === 'stats') cargarNovStats();
  else cargarNovedades();
}

function _entPinta(a, cod){
  if(a === 'read')      return ['#0e8074','LEIDO'];
  if(a === 'delivered') return ['#0e8074','LLEGO'];
  if(a === 'sent')      return ['#d98200','EN CAMINO'];
  if(a === 'failed')    return ['#c62828','NO LLEGO' + (cod ? ' ('+cod+')' : '')];
  return ['#8a93a0','SIN DATO'];
}
function cargarEntregas(){
  var tb = document.getElementById('tbodyEntregas'); if(!tb) return;
  tb.innerHTML = '<tr><td colspan="6" class="vacio">Cargando...</td></tr>';
  fetch(visPaisSel()==='CO'?BASE+'/entregas-co?tipo=pagina':BASE+'/entregas-pagina').then(function(r){return r.json();}).then(function(d){
    var f = ((d && d.filas) || []).filter(function(x){ return x && x.id; });
    var malos = f.filter(function(x){ return x.acuse === 'failed'; }).length;
    _urgPag = malos; _badgeEntregas();
    f = f.filter(function(x){ return paisDeTel(x.telefono)===visPaisSel(); });   /* solo el país elegido */
    var cnt = {read:0, delivered:0, sent:0, failed:0, nada:0};
    f.forEach(function(x){ cnt[x.acuse ? x.acuse : 'nada']++; });
    var res = document.getElementById('resumenEntregas');
    if(res) res.innerHTML =
      _entChip('#0e8074','Llegaron', cnt.read + cnt.delivered) +
      _entChip('#c62828','No llegaron', cnt.failed) +
      _entChip('#d98200','En camino', cnt.sent) +
      _entChip('#8a93a0','Sin dato', cnt.nada);
    if(!f.length){ tb.innerHTML = '<tr><td colspan="6" class="vacio">Sin pedidos de pagina.</td></tr>'; return; }
    tb.innerHTML = f.map(function(x){
      var tel = String(x.telefono||'').replace(/\D/g,''); if(tel.length===9) tel = '56'+tel;
      var p = _entPinta(x.acuse, x.acuse_codigo);
      var hora = x.confirm_wa ? new Date(x.confirm_wa).toLocaleString('es-CL',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}) : '-';
      var nota = x.enlace === 'aproximado' ? '<br><span style="color:#8a93a0;font-size:10.5px">por hora</span>' : '';
      return '<tr>'+
        '<td style="white-space:nowrap"><b>JG-'+x.id+'</b><br><span style="color:#8a93a0;font-size:11px">'+(x.estado||'')+'</span></td>'+
        '<td>'+(x.nombre||'-')+'<br><span style="color:#8a93a0;font-size:11.5px">+'+tel+'</span></td>'+
        '<td>'+(x.producto||'')+' x'+(x.cantidad||1)+'<br><span style="color:#8a93a0;font-size:11.5px">$'+Number(x.precio||0).toLocaleString(visPaisSel()==='CO'?'es-CO':'es-CL')+'</span></td>'+
        '<td style="white-space:nowrap;font-size:12px">'+hora+'</td>'+
        '<td style="white-space:nowrap"><span style="color:'+p[0]+';font-weight:800;font-size:12px">'+p[1]+'</span>'+nota+'</td>'+
        '<td><button onclick="crmAbrir(\''+tel+'\')" style="font-size:11.5px;padding:6px 10px;border:0;border-radius:8px;background:#25D366;color:#fff;font-weight:700;cursor:pointer">\uD83D\uDCAC Escribirle</button></td>'+
      '</tr>';
    }).join('');
  }).catch(function(){ tb.innerHTML = '<tr><td colspan="6" class="vacio">No se pudo cargar (flujo Panel: entregas de pagina activo?).</td></tr>'; });
}
/* DESPACHOS: guia generada -> Carlos aviso -> le llego.
   Antes esto no se veia en ninguna parte: la pestaña solo miraba los pedidos de
   pagina y solo el mensaje de confirmacion, asi que un pedido despachado sin
   avisar quedaba invisible y el cliente no sabia que iba en camino. */
var _entTab='despachos', _urgDesp=0, _urgPag=0;
function _badgeEntregas(){
  var b=document.getElementById('badgeEntregas'); if(!b) return;
  var n=_urgDesp+_urgPag; b.textContent=n; b.style.display=n?'':'none';
}
function entTab(t){
  _entTab = t || 'despachos';
  var d = _entTab==='despachos';
  document.getElementById('cajaDespachos').style.display = d ? '' : 'none';
  document.getElementById('cajaPagina').style.display    = d ? 'none' : '';
  document.getElementById('entTabDesp').classList.toggle('act', d);
  document.getElementById('entTabPag').classList.toggle('act', !d);
  if(d) cargarDespachos(); else cargarEntregas();
}
function cargarDespachos(){
  var tb = document.getElementById('tbodyDespachos'); if(!tb) return;
  tb.innerHTML = '<tr><td colspan="7" class="vacio">Cargando...</td></tr>';
  fetch(visPaisSel()==='CO'?BASE+'/entregas-co?tipo=despachos':BASE+'/despachos-panel').then(function(r){return r.json();}).then(function(d){
    var f = ((d && d.filas) || []).filter(function(x){ return x && x.id; });
    var sinAvisar = f.filter(function(x){ return x.alerta; }).length;
    var b = document.getElementById('badgeDesp');
    if(b){ b.textContent = sinAvisar; b.style.display = sinAvisar ? '' : 'none'; }
    _urgDesp = sinAvisar; _badgeEntregas();
    f = f.filter(function(x){ return paisDeTel(x.telefono)===visPaisSel(); });   /* solo el país elegido */
    var cnt = {lleg:0, camino:0, fallo:0, nada:0};
    f.forEach(function(x){
      if(!x.avisado_en) return;
      if(x.acuse==='read'||x.acuse==='delivered') cnt.lleg++;
      else if(x.acuse==='sent') cnt.camino++;
      else if(x.acuse==='failed') cnt.fallo++;
      else cnt.nada++;
    });
    var res = document.getElementById('resumenEntregas');
    if(res) res.innerHTML =
      _entChip('#c62828','Sin avisar (van en camino)', sinAvisar) +
      _entChip('#0e8074','Les llegó', cnt.lleg) +
      _entChip('#d98200','En camino', cnt.camino) +
      _entChip('#8a93a0','Sin dato', cnt.nada);
    if(!f.length){ tb.innerHTML = '<tr><td colspan="7" class="vacio">Sin despachos en los últimos 14 días.</td></tr>'; return; }
    tb.innerHTML = f.map(function(x){
      var tel = String(x.telefono||'').replace(/\D/g,'');
      var _co = tel.length===12 && tel.indexOf('57')===0;
      if(!_co && tel.length===8) tel = '9'+tel;
      if(!_co && tel.indexOf('56')!==0) tel = '56'+tel;
      var blue = /BLUE/i.test(String(x.transportadora||''));
      var link = _co ? 'https://www.google.com/search?q='+encodeURIComponent((x.transportadora||'')+' rastreo guia '+x.guia)
               : blue ? 'https://www.blue.cl/seguimiento/?guia='+x.guia
                      : 'https://www.starken.cl/seguimiento?codigo='+x.guia;
      var av = x.avisado_en
        ? '<span style="color:#0e8074;font-weight:700;font-size:12px">SÍ · '+new Date(x.avisado_en).toLocaleString('es-CL',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+'</span>'
        : '<span style="color:'+(x.alerta?'#c62828':'#8a93a0')+';font-weight:800;font-size:12px">'+(x.alerta?'NO · va en camino':'no (ya cerró)')+'</span>';
      var p = x.avisado_en ? _entPinta(x.acuse, x.acuse_codigo) : ['#8a93a0','—'];
      return '<tr'+(x.alerta?' style="background:#fdecec"':'')+'>'+
        '<td style="white-space:nowrap"><b>#'+x.id+'</b><br><span style="color:#8a93a0;font-size:11px">'+(x.estado||'')+'</span></td>'+
        '<td>'+(x.nombre||'-')+'<br><span style="color:#8a93a0;font-size:11.5px">+'+tel+'</span></td>'+
        '<td>'+(x.producto||'')+' x'+(x.cantidad||1)+'<br><span style="color:#8a93a0;font-size:11.5px">'+(x.ciudad||'')+'</span></td>'+
        '<td style="white-space:nowrap"><a href="'+link+'" target="_blank" rel="noopener" style="color:#0e8074;font-weight:700;font-size:12px">'+x.guia+'</a><br><span style="color:#8a93a0;font-size:11px">'+(x.transportadora||'')+'</span></td>'+
        '<td style="white-space:nowrap">'+av+'</td>'+
        '<td style="white-space:nowrap"><span style="color:'+p[0]+';font-weight:800;font-size:12px">'+p[1]+'</span></td>'+
        '<td><button onclick="crmAbrir(\''+tel+'\')" style="font-size:11.5px;padding:6px 10px;border:0;border-radius:8px;background:#25D366;color:#fff;font-weight:700;cursor:pointer">💬 Escribirle</button></td>'+
      '</tr>';
    }).join('');
  }).catch(function(){ tb.innerHTML = '<tr><td colspan="7" class="vacio">No se pudo cargar (flujo Panel: despachos activo?).</td></tr>'; });
}
function _entChip(color, txt, n){
  return '<div style="display:flex;align-items:center;gap:7px;padding:7px 13px;border:1px solid var(--border);border-radius:10px;background:var(--surface-2)">'+
    '<span style="width:9px;height:9px;border-radius:50%;background:'+color+'"></span>'+
    '<span style="font-size:12.5px;color:var(--ink-2)">'+txt+'</span>'+
    '<b style="font-size:14px;color:'+color+'">'+n+'</b></div>';
}

function mostrarVista(v){
  document.querySelectorAll('.view').forEach(x=>x.classList.remove('act'));
  (document.getElementById('view-'+v)||document.getElementById('view-resumen')).classList.add('act');
  document.querySelectorAll('.nav-i[data-view]').forEach(x=>x.classList.toggle('act',x.dataset.view===v&&!x.dataset.bot));
  const t=TITULOS[v]||TITULOS.resumen;
  document.getElementById('vtitle').textContent=t[0];
  document.getElementById('vsub').textContent=t[1];
  if(v==='aprobar'){ if(typeof renderAprobar==='function') renderAprobar(); if(typeof renderAprobarPais==='function') renderAprobarPais(); }   /* 23-12: la tabla se dibuja al entrar (fuera de la vista ya no se dibuja) */
  if(v==='direcciones') cargarDirecciones();
  if(v==='cancelar') cargarCancelar();
  if(v==='novedades') novTab(_novTab);
  if(v==='listanegra') cargarListaNegra();
  if(v==='historico') renderHistorico();
  if(v==='visitas') renderVisitas();
  if(v==='entregas') entTab(_entTab);
  if(v==='finanzas'||v==='dropi'){ if(!window._finCargado){ cargarFinanzas(); } else { renderFinanzas(); _renderFinTabla(window._finPedidos); } }
  if(v==='calc') cargarCalc();
  if(v==='radar') cargarRadar();
  if(v==='fases') cargarFases();
  if(v==='ia') cargarIA();
  if(v==='efectividad') cargarEfectividad();
  if(v==='crm') cargarCrm();
  if(typeof cerrarDrawer==='function') cerrarDrawer();
  if(typeof volverLista==='function') volverLista();   // vuelve a la lista al cambiar de vista
  ajustarStickyTop();
}
window.addEventListener('resize', ajustarStickyTop);
setTimeout(ajustarStickyTop, 300);
/* ===== 29-11 CIERRE POR FASES (James "dale"): el aviso de las 21:00 llega al celular y aquí se responde Sí o No. Lee /fases-pendientes y escribe /fases-responder. Solo lee Meta: nada cambia campañas. ===== */
var _fasDatos=null;
function _fasEsc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
function _fasN(n){ n=Number(n); return isFinite(n)&&n!==0?Math.round(n).toLocaleString('es-CO'):'—'; }
function _fasCuando(t){ if(!t) return ''; var d=new Date(t); return isNaN(d)?String(t):d.toLocaleString('es-CO',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}); }
function fasesBadge(n){ var b=document.getElementById('badgeFases'); if(!b) return; b.textContent=n; b.style.display=n>0?'inline-block':'none'; }
async function cargarFases(){
  var cont=document.getElementById('fasPendientes'); if(!cont) return;
  try{
    var r=await fetch(BASE+'/fases-pendientes',{cache:'no-store'}); var j=await r.json(); if(Array.isArray(j)) j=j[0]||{}; _fasDatos=j;
    var pend=j.pendientes||[], filas=j.filas||[], ult=j.ultimas||[], c=j.corrida||null;
    fasesBadge(pend.length);
    cont.innerHTML=pend.length?pend.map(function(p){
      return '<div class="fas-q" id="fasq'+p.id+'"><b>'+_fasEsc(p.nombre)+'</b><p>'+_fasEsc(p.pregunta)+'</p><small>'+_fasEsc(p.dato||'')+' · preguntado '+_fasCuando(p.creado)+'</small><div style="margin-top:10px">'+
        '<button type="button" class="fas-btn fas-si" onclick="fasesResponder('+p.id+',\'si\')">Sí, hazlo</button><button type="button" class="fas-btn fas-no" onclick="fasesResponder('+p.id+',\'no\')">No, déjalo así</button></div></div>';
    }).join(''):'<div class="vacio" style="padding:14px 16px">No hay preguntas pendientes.</div>';
    var rc=document.getElementById('fasResumen'), rq=document.getElementById('fasCorridaCuando');
    if(rc) rc.textContent=c?(c.titulo+'\n'+c.cuerpo):'Todavía no ha corrido ningún cierre (el primero sale hoy a las 21:00, hora de Bogotá).';
    if(rq) rq.textContent=c?('corrió '+_fasCuando(c.corrido)+' · aviso al celular: '+(c.enviados||'sin dato')):'';
    var tb=document.getElementById('fasTabla');
    if(tb) tb.innerHTML=filas.length?filas.map(function(f){
      var sem=function(x){ return '<span class="fas-sem fas-'+_fasEsc(x||'POCO')+'">'+_fasEsc(x||'—')+'</span>'; };
      return '<tr><td>'+_fasEsc(String(f.dia||'').slice(5,10))+'</td><td>'+_fasEsc(f.pais)+'</td><td title="'+_fasEsc(f.campaign_name)+'">'+_fasEsc(String(f.campaign_name||'').slice(0,34))+'</td><td title="'+_fasEsc(f.adset_name)+'">'+_fasEsc(String(f.adset_name||'').slice(0,30))+(f.estado==='PAUSED'?' <small style="color:#991b1b">(pausado)</small>':'')+'</td>'+
        '<td>'+_fasN(f.gasto)+'</td><td>'+_fasN(f.clics)+'</td><td>'+_fasN(f.cpc)+'</td><td>'+_fasN(f.ini_pago)+(f.cx_pago?' <small>('+_fasN(f.cx_pago)+')</small>':'')+'</td><td>'+(Number(f.ventas_panel)?Number(f.ventas_panel).toLocaleString('es-CO',{maximumFractionDigits:1}):'—')+'</td><td><b>'+_fasN(f.cx_venta)+'</b></td><td>'+sem(f.f1)+'</td><td>'+sem(f.f2)+'</td><td style="font-size:12px">'+_fasEsc(f.toca)+'</td></tr>';
    }).join(''):'<tr><td colspan="13" class="vacio">Sin mediciones todavía.</td></tr>';
    var tu=document.getElementById('fasUltimas');
    if(tu) tu.innerHTML=ult.length?ult.map(function(u){ return '<tr><td>'+_fasCuando(u.respondido)+'</td><td>'+_fasEsc(u.nombre)+'</td><td style="font-size:12.5px">'+_fasEsc(u.pregunta)+'</td><td><b style="color:'+(u.estado==='si'?'#15803d':'#991b1b')+'">'+(u.estado==='si'?'Sí':'No')+'</b></td></tr>'; }).join(''):'<tr><td colspan="4" class="vacio">—</td></tr>';
  }catch(e){ cont.innerHTML='<div class="vacio" style="padding:14px 16px;color:#991b1b">Sin dato: no se pudo leer el cierre ('+_fasEsc(e&&e.message||e)+').</div>'; }
}
async function fasesResponder(id,resp){
  var caja=document.getElementById('fasq'+id); if(caja) caja.style.opacity='.5';
  try{
    var r=await fetch(BASE+'/fases-responder',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:id,respuesta:resp,nota:''})});
    var j=await r.json(); if(Array.isArray(j)) j=j[0]; if(!j||!j.id) throw new Error('la pregunta ya estaba respondida o no existe');
    toast(resp==='si'?'Anotado: SÍ. Lo preparo y te lo muestro antes de montar nada.':'Anotado: NO. Se queda como está.');
    cargarFases();
  }catch(e){ if(caja) caja.style.opacity='1'; toast('No se pudo guardar la respuesta: '+String(e&&e.message||e).slice(0,80)); }
}
/* ===== 04-12 COSTO DE LA IA (James "haz el punto 3"): lee /ia-uso (flujo n8n nWGrOZ3gVk1lnjDy, tabla fin_ia_uso). Solo lee. ===== */
function _iaUsd(n){ n=Number(n); return isFinite(n)?('$'+n.toLocaleString('es-CO',{minimumFractionDigits:2,maximumFractionDigits:2})):'—'; }
async function cargarIA(){
  var td=document.getElementById('iaDias'), tf=document.getElementById('iaFlujos'), m=document.getElementById('iaMarca');
  if(!td||!tf) return;
  td.innerHTML='<tr><td colspan="3" class="vacio">Cargando…</td></tr>'; tf.innerHTML='<tr><td colspan="9" class="vacio">Cargando…</td></tr>';
  try{
    var r=await fetch(BASE+'/ia-uso',{cache:'no-store'}); var j=await r.json();
    if(Array.isArray(j)) j=j[0]||{}; if(j&&j.r) j=j.r;
    var dias=j.dias||[], flujos=j.flujos||[], marca=j.marca||null;
    td.innerHTML=dias.length?dias.map(function(d){
      return '<tr><td>'+_fasEsc(d.dia)+(d.dia===j.hoy?' <small style="color:#8a93a0">(hoy, va corriendo)</small>':'')+'</td><td>'+_fasN(d.llamadas)+'</td><td><b>'+_iaUsd(d.usd)+'</b></td></tr>';
    }).join(''):'<tr><td colspan="3" class="vacio">Sin dato: la tabla todavía no tiene filas.</td></tr>';
    tf.innerHTML=flujos.length?flujos.map(function(f){
      return '<tr><td>'+_fasEsc(String(f.dia||'').slice(5,10))+'</td><td title="'+_fasEsc(f.flujo)+'">'+_fasEsc(String(f.flujo||'').slice(0,40))+'</td><td>'+_fasN(f.llamadas)+'</td><td>'+_fasN(f.sin_cache)+'</td><td>'+_fasN(f.esc_5m)+'</td><td>'+_fasN(f.esc_1h)+'</td><td>'+_fasN(f.lectura)+'</td><td>'+_fasN(f.salida)+'</td><td><b>'+_iaUsd(f.usd)+'</b></td></tr>';
    }).join(''):'<tr><td colspan="9" class="vacio">Sin dato.</td></tr>';
    if(m) m.textContent=marca?('última suma '+_fasCuando(marca.actualizado)+' · '+_fasEsc(j.precios||'')):(j.precios||'');
  }catch(e){
    td.innerHTML='<tr><td colspan="3" class="vacio" style="color:#991b1b">Sin dato: no se pudo leer /ia-uso ('+_fasEsc(e&&e.message||e)+').</td></tr>';
    tf.innerHTML='<tr><td colspan="9" class="vacio" style="color:#991b1b">Sin dato.</td></tr>';
  }
}
/* ===== 16-12 EFECTIVIDAD DE ENTREGA POR PRODUCTO (James: "ahora la pestaña de efectividad… por producto"): lee /efectividad-entrega
   (flujo n8n "Panel · Efectividad de entrega por producto"), pedidos REALES de Dropi (CL/MX/GT) y Dropi PRO (ES/PT/RO/PL). Solo lee.
   % de entrega y de devolución SOLO sobre pedidos cerrados (entregados + devueltos): lo que sigue en camino no se adivina. ===== */
var _efDias=60, _efPais=null, _efProd=null, _efDatos=null;
var EF_PAISES=[['todos','Todos'],['CL','Chile'],['MX','México'],['GT','Guatemala'],['ES','España'],['PT','Portugal'],['RO','Rumanía'],['PL','Polonia']];
var EF_NOM={todos:'Todos los países',CL:'Chile',MX:'México',GT:'Guatemala',ES:'España',PT:'Portugal',RO:'Rumanía',PL:'Polonia',CO:'Colombia'};
var EF_EU={ES:1,PT:1,RO:1,PL:1};
var EF_COL={ent:'#1d9e75',dev:'#c0392b',cam:'#7c93d8',can:'#98a1b0',amar:'#d97706'};
function _efN(n){ n=Number(n); return isFinite(n)?n.toLocaleString('es-CO'):'—'; }
function _efPct(n){ return (n==null||n===''||!isFinite(Number(n)))?'—':(Number(n).toLocaleString('es-CO',{maximumFractionDigits:1})+' %'); }
function _efNivel(pd,cerr){ if(!cerr||cerr<10) return 'POCO'; var p=Number(pd); return p>=30?'ROJA':(p>=20?'AMAR':'OK'); }
function _efColNivel(n){ return n==='ROJA'?EF_COL.dev:(n==='AMAR'?EF_COL.amar:(n==='OK'?EF_COL.ent:EF_COL.can)); }
function _efSem(pd,cerr){
  var n=_efNivel(pd,cerr);
  if(n==='POCO') return '<span class="fas-sem fas-POCO" title="menos de 10 pedidos cerrados: todavía no dice nada">pocos</span>';
  return '<span class="fas-sem fas-'+n+'">'+_efPct(pd)+'</span>';
}
function _efSurf(){ try{ return getComputedStyle(document.documentElement).getPropertyValue('--surface').trim()||'#ffffff'; }catch(e){ return '#ffffff'; } }
function _efInk(){ try{ return getComputedStyle(document.documentElement).getPropertyValue('--ink').trim()||'#0f1729'; }catch(e){ return '#0f1729'; } }
function _efGrid(){ return (document.documentElement.getAttribute('data-theme')==='dark')?'#2a3344':'#eef0f2'; }
function _efChart(id,opt,alto){
  var el=document.getElementById(id); if(!el||typeof echarts==='undefined') return;
  if(alto) el.style.height=alto+'px';
  if(el.querySelector('.vacio')) el.innerHTML='';
  var inst=echarts.getInstanceByDom(el)||echarts.init(el,null,{renderer:'svg'});
  inst.setOption(opt,true); _vigilarTamano(el); return inst;
}
function _efVacio(id,txt){ var el=document.getElementById(id); if(!el) return; var i=echarts.getInstanceByDom(el); if(i) i.dispose(); el.innerHTML='<div class="vacio" style="padding:40px 16px;text-align:center">'+_fasEsc(txt)+'</div>'; }
function efDias(d){ _efDias=d; cargarEfectividad(true); }
function efPais(p){ _efPais=p; _efProd=null; renderEfectividad(); }
function efProd(nombre){ _efProd=(_efProd===nombre)?null:nombre; renderEfectividad(); }
/* al entrar desde el menú toma el país elegido a la izquierda; con los botones de días conserva la subpestaña */
async function cargarEfectividad(conservar){
  var k=document.getElementById('efKpis'); if(!k) return;
  if(!conservar||_efPais===null) _efPais=(typeof fPais!=='undefined'&&fPais&&fPais!=='todos')?fPais:'todos';
  document.querySelectorAll('#efSeg .minitab[data-d]').forEach(function(b){ b.classList.toggle('act',Number(b.dataset.d)===_efDias); });
  k.innerHTML='<div class="vacio" style="padding:10px 0">Leyendo los pedidos de Dropi…</div>';
  try{
    var r=await fetch(BASE+'/efectividad-entrega?dias='+_efDias,{cache:'no-store'}); var j=await r.json();
    if(Array.isArray(j)) j=j[0]||{}; if(j&&j.data) j=j.data; _efDatos=j;
    renderEfectividad();
  }catch(e){
    k.innerHTML='<div class="vacio" style="padding:10px 0;color:#991b1b">Sin dato: no se pudo leer /efectividad-entrega ('+_fasEsc(e&&e.message||e)+').</div>';
    ['efTabla','efPaises'].forEach(function(id){ var t=document.getElementById(id); if(t) t.innerHTML='<tr><td colspan="10" class="vacio" style="color:#991b1b">Sin dato.</td></tr>'; });
  }
}
function renderEfectividad(){
  var j=_efDatos; if(!j) return;
  var pais=_efPais==='todos'?null:_efPais;
  var pp=j.por_pais||[], byP={}; pp.forEach(function(p){ byP[p.pais]=p; });
  if(pais&&!byP[pais]){ /* el país elegido a la izquierda no tiene pedidos en Dropi (Colombia) → se muestra todo */ }
  /* ---- subpestañas por país ---- */
  var tabs=document.getElementById('efTabs');
  if(tabs) tabs.innerHTML=EF_PAISES.filter(function(x){ return x[0]==='todos'||byP[x[0]]; }).map(function(x){
    var n=x[0]==='todos'?pp.reduce(function(a,p){ return a+Number(p.pedidos||0); },0):Number(byP[x[0]].pedidos||0);
    return '<button type="button" class="minitab'+(_efPais===x[0]?' act':'')+'" onclick="efPais(\''+x[0]+'\')">'+(x[0]!=='todos'&&typeof FLAG!=='undefined'&&FLAG[x[0]]?'<span class="flag '+FLAG[x[0]]+'"></span>':'')+_fasEsc(x[1])+' <i>'+_efN(n)+'</i></button>';
  }).join('');
  /* ---- totales del país (o de todos) ---- */
  var tot={pedidos:0,entregados:0,devueltos:0,cancelados:0,en_camino:0};
  pp.forEach(function(p){ if(pais&&p.pais!==pais) return; ['pedidos','entregados','devueltos','cancelados','en_camino'].forEach(function(c){ tot[c]+=Number(p[c]||0); }); });
  var cerr=tot.entregados+tot.devueltos, pctE=cerr?100*tot.entregados/cerr:null, pctD=cerr?100*tot.devueltos/cerr:null, niv=_efNivel(pctD,cerr);
  var filas=pais?(j.por_pais_producto||[]).filter(function(x){ return x.pais===pais; }):(j.por_producto||[]);
  var conDatos=filas.filter(function(f){ return (Number(f.entregados)+Number(f.devueltos))>=20; });
  var peor=conDatos.slice().sort(function(a,b){ return Number(b.pct_devolucion)-Number(a.pct_devolucion); })[0];
  var mejor=conDatos.slice().sort(function(a,b){ return Number(a.pct_devolucion)-Number(b.pct_devolucion); })[0];
  var k=document.getElementById('efKpis');
  if(k) k.innerHTML=
    '<div class="ef-kpi"><small>Pedidos en Dropi</small><b>'+_efN(tot.pedidos)+'</b><span>'+_efN(cerr)+' cerrados · '+_efN(tot.en_camino)+' en camino · '+_efN(tot.cancelados)+' cancelados</span>'+
      '<div class="ef-bar"><i style="width:'+(tot.pedidos?100*tot.entregados/tot.pedidos:0)+'%;background:'+EF_COL.ent+'"></i><i style="width:'+(tot.pedidos?100*tot.devueltos/tot.pedidos:0)+'%;background:'+EF_COL.dev+'"></i><i style="width:'+(tot.pedidos?100*tot.en_camino/tot.pedidos:0)+'%;background:'+EF_COL.cam+'"></i></div></div>'+
    '<div class="ef-kpi"><small>Efectividad de entrega</small><b style="color:'+EF_COL.ent+'">'+_efPct(pctE)+'</b><span>'+_efN(tot.entregados)+' entregados de '+_efN(cerr)+' cerrados</span></div>'+
    '<div class="ef-kpi"><small>Devolución</small><b style="color:'+_efColNivel(niv)+'">'+_efPct(pctD)+'</b><span>'+_efN(tot.devueltos)+' devueltos · '+(niv==='ROJA'?'por encima del 30 %':(niv==='AMAR'?'entre 20 y 30 %':(niv==='OK'?'por debajo del 20 %':'pocos pedidos cerrados')))+'</span></div>'+
    '<div class="ef-kpi"><small>En camino</small><b style="color:'+EF_COL.cam+'">'+_efN(tot.en_camino)+'</b><span>'+(tot.pedidos?Math.round(100*tot.en_camino/tot.pedidos):0)+' % de los pedidos todavía sin cerrar</span></div>'+
    '<div class="ef-kpi"><small>Peor producto</small><b style="font-size:17px;color:'+EF_COL.dev+'" title="'+(peor?_fasEsc(peor.producto):'')+'">'+(peor?_fasEsc(String(peor.producto).length>46?String(peor.producto).slice(0,44)+'…':peor.producto):'—')+'</b><span>'+(peor?_efPct(peor.pct_devolucion)+' de devolución · '+_efN(Number(peor.entregados)+Number(peor.devueltos))+' cerrados':'ningún producto con 20 cerrados')+'</span></div>'+
    '<div class="ef-kpi"><small>Mejor producto</small><b style="font-size:17px;color:'+EF_COL.ent+'" title="'+(mejor?_fasEsc(mejor.producto):'')+'">'+(mejor?_fasEsc(String(mejor.producto).length>46?String(mejor.producto).slice(0,44)+'…':mejor.producto):'—')+'</b><span>'+(mejor?_efPct(mejor.pct_entrega)+' de entrega · '+_efN(Number(mejor.entregados)+Number(mejor.devueltos))+' cerrados':'')+'</span></div>';
  var m=document.getElementById('efMarca');
  if(m) m.textContent=EF_NOM[_efPais]+' · últimos '+_efDias+' días por fecha de creación del pedido en Dropi · leído '+_fasCuando(j.generado)+' · % calculados solo sobre pedidos cerrados (entregados + devueltos)';
  /* ---- gráfico 1: entrega por producto (barras apiladas al 100 %) ---- */
  var top=filas.filter(function(f){ return (Number(f.entregados)+Number(f.devueltos))>=5; }).slice(0,14);
  var s1=document.getElementById('efSub1'); if(s1) s1.textContent=top.length?('% sobre pedidos cerrados · '+top.length+' productos con 5 o más cerrados · a la derecha, cuántos cerró cada uno'):'';
  if(!top.length) _efVacio('efChProd','Sin productos con pedidos cerrados en este rango.');
  else{
    var inv=top.slice().reverse(), surf=_efSurf();
    _efChart('efChProd',{
      tooltip:{trigger:'axis',axisPointer:{type:'shadow'},formatter:function(ps){ var f=inv[ps[0].dataIndex]; return '<b>'+_fasEsc(f.producto)+'</b><br>Entregados: '+_efN(f.entregados)+' ('+_efPct(f.pct_entrega)+')<br>Devueltos: '+_efN(f.devueltos)+' ('+_efPct(f.pct_devolucion)+')<br>En camino: '+_efN(f.en_camino)+' · Cancelados: '+_efN(f.cancelados); }},
      legend:{bottom:0,itemWidth:10,itemHeight:10,textStyle:{color:_colEje(),fontSize:11},data:['Entregados','Devueltos']},
      grid:{left:4,right:64,top:4,bottom:30,containLabel:true},
      xAxis:{type:'value',max:100,axisLabel:{fontSize:10,color:_colEje(),formatter:'{value} %'},splitLine:{lineStyle:{color:_efGrid()}}},
      yAxis:{type:'category',data:inv.map(function(f){ return f.producto; }),axisLabel:{fontSize:11,color:_colEjeY(),width:150,overflow:'truncate'},axisTick:{show:false},axisLine:{show:false}},
      series:[
        {name:'Entregados',type:'bar',stack:'p',barWidth:'62%',data:inv.map(function(f){ return Number(f.pct_entrega)||0; }),itemStyle:{color:EF_COL.ent,borderColor:surf,borderWidth:1,borderRadius:[4,0,0,4]},label:{show:true,position:'insideLeft',distance:6,color:'#fff',fontSize:10.5,fontWeight:'bold',formatter:function(p){ return p.value>=14?Math.round(p.value)+' %':''; }}},
        {name:'Devueltos',type:'bar',stack:'p',data:inv.map(function(f){ return Number(f.pct_devolucion)||0; }),itemStyle:{color:EF_COL.dev,borderColor:surf,borderWidth:1,borderRadius:[0,4,4,0]},label:{show:true,position:'right',distance:6,color:_colEje(),fontSize:10.5,formatter:function(p){ var f=inv[p.dataIndex]; return Math.round(p.value)+' % · '+_efN(Number(f.entregados)+Number(f.devueltos)); }}}
      ]
    },Math.max(220,top.length*30+56));
  }
  /* ---- gráfico 2: causales (país elegido) o comparativo de países (Todos) ---- */
  var t2=document.getElementById('efTit2'), s2=document.getElementById('efSub2'), nota=document.getElementById('efCausNota');
  if(!pais){
    if(t2) t2.innerHTML='&#127758; Devolución por país'; if(s2) s2.textContent='% sobre cerrados · a la derecha, cuántos cerró cada país'; if(nota) nota.textContent='Toca un país arriba para ver sus causales.';
    var ps=pp.filter(function(p){ return (Number(p.entregados)+Number(p.devueltos))>0; }).sort(function(a,b){ return Number(a.pct_devolucion)-Number(b.pct_devolucion); });
    if(!ps.length) _efVacio('efChCaus','Sin pedidos cerrados.');
    else _efChart('efChCaus',{
      tooltip:{trigger:'axis',axisPointer:{type:'shadow'},formatter:function(q){ var p=ps[q[0].dataIndex]; return '<b>'+_fasEsc(EF_NOM[p.pais]||p.pais)+'</b><br>Entregados: '+_efN(p.entregados)+' ('+_efPct(p.pct_entrega)+')<br>Devueltos: '+_efN(p.devueltos)+' ('+_efPct(p.pct_devolucion)+')<br>En camino: '+_efN(p.en_camino); }},
      grid:{left:4,right:70,top:4,bottom:8,containLabel:true},
      xAxis:{type:'value',max:function(v){ return Math.max(40,Math.ceil(v.max/10)*10); },axisLabel:{fontSize:10,color:_colEje(),formatter:'{value} %'},splitLine:{lineStyle:{color:_efGrid()}}},
      yAxis:{type:'category',data:ps.map(function(p){ return EF_NOM[p.pais]||p.pais; }),axisLabel:{fontSize:11,color:_colEjeY()},axisTick:{show:false},axisLine:{show:false}},
      series:[{type:'bar',barWidth:'58%',data:ps.map(function(p){ var c=Number(p.entregados)+Number(p.devueltos); return {value:Number(p.pct_devolucion)||0,itemStyle:{color:_efColNivel(_efNivel(p.pct_devolucion,c)),borderRadius:[0,4,4,0]}}; }),label:{show:true,position:'right',distance:6,color:_colEje(),fontSize:10.5,formatter:function(q){ var p=ps[q.dataIndex]; return Math.round(q.value)+' % · '+_efN(Number(p.entregados)+Number(p.devueltos)); }}}]
    },Math.max(200,ps.length*34+40));
  }else{
    var fuente=_efProd?filas.find(function(f){ return f.producto===_efProd; }):byP[pais];
    var caus=(fuente&&fuente.causales)||[], totDev=Number(fuente&&fuente.devueltos||0), sumC=caus.reduce(function(a,c){ return a+Number(c.n); },0);
    if(t2) t2.innerHTML='&#128269; Causales de devolución'+(_efProd?' · '+_fasEsc(_efProd):'');
    if(s2) s2.textContent=_efProd?'solo este producto · toca otra vez la fila para volver al país':(EF_NOM[pais]+' · todos los productos');
    if(EF_EU[pais]){ _efVacio('efChCaus','Dropi PRO no entrega la causal de cada devolución: aquí solo se ve el estado (rehusado o rechazado).'); if(nota) nota.textContent=''; }
    else if(!caus.length){ _efVacio('efChCaus','Sin devoluciones con causal en este rango.'); if(nota) nota.textContent=''; }
    else{
      var cs=caus.slice().reverse();
      _efChart('efChCaus',{
        tooltip:{trigger:'axis',axisPointer:{type:'shadow'},formatter:function(q){ var c=cs[q[0].dataIndex]; return '<b>'+_fasEsc(c.motivo)+'</b><br>'+_efN(c.n)+' devoluciones · '+(totDev?Math.round(100*c.n/totDev):0)+' % de las devueltas'; }},
        grid:{left:4,right:56,top:4,bottom:8,containLabel:true},
        xAxis:{type:'value',axisLabel:{show:false},splitLine:{show:false},axisLine:{show:false}},
        yAxis:{type:'category',data:cs.map(function(c){ return String(c.motivo).charAt(0)+String(c.motivo).slice(1).toLowerCase(); }),axisLabel:{fontSize:11,color:_colEjeY(),width:170,overflow:'truncate'},axisTick:{show:false},axisLine:{show:false}},
        series:[{type:'bar',barWidth:'58%',data:cs.map(function(c){ return Number(c.n); }),itemStyle:{color:EF_COL.dev,borderRadius:[0,4,4,0]},label:{show:true,position:'right',distance:6,color:_colEje(),fontSize:10.5,fontWeight:'bold',formatter:function(q){ return _efN(q.value)+' · '+(totDev?Math.round(100*q.value/totDev):0)+' %'; }}}]
      },Math.max(200,cs.length*34+40));
      if(nota) nota.textContent=_efN(totDev)+' devoluciones en total; '+_efN(sumC)+' con causal escrita por la transportadora'+(totDev>sumC?' · '+_efN(totDev-sumC)+' sin causal':'')+'.';
    }
  }
  /* ---- gráfico 3: semana a semana (barras apiladas, una sola escala: pedidos) ---- */
  var sem=(j.por_semana||[]).filter(function(s){ return s.pais===(pais||'todos'); }).sort(function(a,b){ return a.semana<b.semana?-1:1; });
  if(!sem.length) _efVacio('efChSem','Sin pedidos en este rango.');
  else{
    var lbl=sem.map(function(s){ var d=new Date(s.semana+'T12:00:00'); return isNaN(d)?s.semana:d.toLocaleDateString('es-CO',{day:'2-digit',month:'short'}); }), surf3=_efSurf();
    _efChart('efChSem',{
      tooltip:{trigger:'axis',axisPointer:{type:'shadow'},formatter:function(ps){ var s=sem[ps[0].dataIndex], c=Number(s.entregados)+Number(s.devueltos); return '<b>Semana del '+lbl[ps[0].dataIndex]+'</b><br>Pedidos: '+_efN(s.pedidos)+'<br>Entregados: '+_efN(s.entregados)+' · Devueltos: '+_efN(s.devueltos)+(c?' → '+Math.round(100*s.devueltos/c)+' % de devolución':'')+'<br>En camino: '+_efN(s.en_camino)+' · Cancelados: '+_efN(s.cancelados); }},
      legend:{bottom:0,itemWidth:10,itemHeight:10,textStyle:{color:_colEje(),fontSize:11},data:['Entregados','Devueltos','En camino']},
      grid:{left:4,right:12,top:26,bottom:30,containLabel:true},
      xAxis:{type:'category',data:lbl,axisLabel:{fontSize:10,color:_colEje(),interval:sem.length>20?Math.ceil(sem.length/14)-1:0},axisTick:{show:false}},
      yAxis:{type:'value',axisLabel:{fontSize:10,color:_colEje()},splitLine:{lineStyle:{color:_efGrid()}}},
      series:[
        {name:'Entregados',type:'bar',stack:'s',barWidth:'60%',data:sem.map(function(s){ return Number(s.entregados); }),itemStyle:{color:EF_COL.ent,borderColor:surf3,borderWidth:1}},
        {name:'Devueltos',type:'bar',stack:'s',data:sem.map(function(s){ return Number(s.devueltos); }),itemStyle:{color:EF_COL.dev,borderColor:surf3,borderWidth:1}},
        {name:'En camino',type:'bar',stack:'s',data:sem.map(function(s){ return Number(s.en_camino); }),itemStyle:{color:EF_COL.cam,borderColor:surf3,borderWidth:1,borderRadius:[4,4,0,0]},label:{show:true,position:'top',distance:4,color:_colEje(),fontSize:10,fontWeight:'bold',formatter:function(q){ var s=sem[q.dataIndex], c=Number(s.entregados)+Number(s.devueltos); return c>=10?Math.round(100*s.devueltos/c)+' %':''; }}}
      ]
    },250);
  }
  /* ---- tablas ---- */
  var tb=document.getElementById('efTabla');
  if(tb) tb.innerHTML=filas.length?filas.map(function(f){
    var c=(Number(f.entregados)||0)+(Number(f.devueltos)||0);
    return '<tr class="'+(_efProd===f.producto?'sel':'')+'" onclick="efProd(\''+_fasEsc(f.producto).replace(/'/g,'&#39;')+'\')"><td><b>'+_fasEsc(f.producto)+'</b></td><td>'+_fasEsc(pais?(EF_NOM[f.pais]||f.pais):(f.paises||''))+'</td><td>'+_efN(f.pedidos)+'</td><td>'+_efN(f.entregados)+'</td><td>'+_efN(f.devueltos)+'</td><td>'+_efN(f.cancelados)+'</td><td>'+_efN(f.en_camino)+'</td><td><b>'+_efPct(f.pct_entrega)+'</b></td><td>'+_efSem(f.pct_devolucion,c)+'</td><td style="font-size:12px;color:var(--ink-2);max-width:360px">'+_fasEsc(f.motivos||'—')+'</td></tr>';
  }).join(''):'<tr><td colspan="10" class="vacio">Sin pedidos de Dropi en este país para ese rango.</td></tr>';
  var tp=document.getElementById('efPaises'), pan=document.getElementById('efPanelPaises');
  if(pan) pan.style.display=pais?'none':'';
  if(tp) tp.innerHTML=pp.length?pp.map(function(p){
    return '<tr style="cursor:pointer" onclick="efPais(\''+p.pais+'\')"><td><b>'+_fasEsc(EF_NOM[p.pais]||p.pais)+'</b></td><td>'+_efN(p.pedidos)+'</td><td>'+_efN(p.entregados)+'</td><td>'+_efN(p.devueltos)+'</td><td>'+_efN(p.cancelados)+'</td><td>'+_efN(p.en_camino)+'</td><td><b>'+_efPct(p.pct_entrega)+'</b></td><td>'+_efSem(p.pct_devolucion,(Number(p.entregados)||0)+(Number(p.devueltos)||0))+'</td></tr>';
  }).join(''):'<tr><td colspan="8" class="vacio">Sin pedidos de Dropi en ese rango.</td></tr>';
}
/* badge al abrir el panel + ?vista=fases desde el aviso del celular */
document.addEventListener('DOMContentLoaded',function(){
  fetch(BASE+'/fases-pendientes',{cache:'no-store'}).then(function(r){return r.json();}).then(function(j){ if(Array.isArray(j)) j=j[0]||{}; fasesBadge((j.pendientes||[]).length); }).catch(function(){});
  try{ var v=new URLSearchParams(location.search).get('vista'); if(v==='fases') setTimeout(function(){ mostrarVista('fases'); },400); }catch(e){}
});
document.querySelectorAll('.nav-i[data-view]').forEach(n=>n.addEventListener('click',()=>{
  if(n.dataset.bot){ irConvBot(n.dataset.bot); if(n.dataset.tab==='ventas') setTabConv('ventas'); return; }
  document.querySelectorAll('.nav-i[data-bot]').forEach(x=>x.classList.remove('subact'));
  mostrarVista(n.dataset.view);
}));

/* ---------- filtros UI ---------- */
document.querySelectorAll('#segCanal button').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('#segCanal button').forEach(x=>x.classList.remove('act'));b.classList.add('act');
  fCanal=b.dataset.c; renderResumen();
}));
document.querySelectorAll('#segFechaV button').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('#segFechaV button').forEach(x=>x.classList.remove('act'));b.classList.add('act');
  var d1=document.getElementById('vDesde'),d2=document.getElementById('vHasta');
  if(d1)d1.value=''; if(d2)d2.value='';
  fRangoV=b.dataset.f; renderVentasWA();
}));
function vRangoCustom(){
  document.querySelectorAll('#segFechaV button').forEach(x=>x.classList.remove('act'));
  renderVentasWA();
}
document.querySelectorAll('#segEst button').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('#segEst button').forEach(x=>x.classList.remove('act'));b.classList.add('act');
  fEst=b.dataset.e;renderConvList();
}));
document.querySelectorAll('#segRconv button').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('#segRconv button').forEach(x=>x.classList.remove('act'));b.classList.add('act');
  Rconv={tipo:b.dataset.r,desde:null,hasta:null}; renderConvList();
}));
document.querySelectorAll('#segRvis button').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('#segRvis button').forEach(x=>x.classList.remove('act'));b.classList.add('act');
  Rvis={tipo:b.dataset.r,desde:null,hasta:null}; renderVisitas();
}));
/* el filtro de paginas ahora es el desplegable #selPagV, que llama a setPagV
   desde su onchange; ya no hay botones que escuchar aqui */
document.querySelectorAll('#segPaisV .minitab').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('#segPaisV .minitab').forEach(x=>x.classList.remove('act'));b.classList.add('act');
  fPaisV=b.dataset.p;renderVentasWA();
}));
document.querySelectorAll('#segProdP .minitab').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('#segProdP .minitab').forEach(x=>x.classList.remove('act'));b.classList.add('act');
  fProdP=b.dataset.pp;renderPedidosWeb();
}));
document.querySelectorAll('#tabsConv .minitab').forEach(b=>b.addEventListener('click',()=>setTabConv(b.dataset.t)));
['cbuscar','vbuscar','pbuscar'].forEach(id=>{const e=document.getElementById(id);if(e)e.addEventListener('input',()=>{renderConvList();renderVentasWA();renderPedidosWeb();});});
const ci=document.getElementById('chInput'); if(ci) ci.addEventListener('keydown',e=>{if(e.key==='Enter')enviarRespuesta();});
/* (9) rango funcional */
const rangeSeg=document.getElementById('rangeSeg'), drr=document.getElementById('daterange');
if(rangeSeg){rangeSeg.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
  rangeSeg.querySelectorAll('button').forEach(x=>x.classList.remove('act'));b.classList.add('act');
  if(b.dataset.r==='fechas'){ if(drr) drr.hidden=false; return; }
  if(drr) drr.hidden=true;
  R={tipo:b.dataset.r,desde:null,hasta:null};
  renderResumen();
}));}
const btnAplicar=document.getElementById('btnAplicarFechas');
if(btnAplicar) btnAplicar.addEventListener('click',()=>{
  const d=document.getElementById('fDesde').value, h=document.getElementById('fHasta').value;
  if(!d||!h){toast('Elige las dos fechas','err');return;}
  R={tipo:'fechas',desde:new Date(d+'T00:00').getTime(),hasta:new Date(h+'T00:00').getTime()};
  renderResumen(); toast('Rango aplicado');
});

/* ---------- toast / modal ---------- */
function toast(msg,tipo){
  let t=document.getElementById('toast');
  if(!t){t=document.createElement('div');t.id='toast';document.body.appendChild(t);}
  t.textContent=msg; t.className='show'+(tipo==='err'?' err':'');
  clearTimeout(t._h); t._h=setTimeout(()=>t.className='',2600);
}
const closeM=()=>document.getElementById('ov').classList.remove('open');

/* ---------- tema claro / oscuro ---------- */
const ICO_SOL='<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>';
const ICO_LUNA='<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>';
function aplicarTema(t){
  const dark=t==='dark';
  document.documentElement.setAttribute('data-theme', dark?'dark':'light');
  try{ localStorage.setItem('jaye_tema', dark?'dark':'light'); }catch(e){}
  const ic=document.getElementById('temaIcon'); if(ic) ic.innerHTML = dark?ICO_SOL:ICO_LUNA;
}
function toggleTema(){ aplicarTema(document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark'); }
(function(){ let t='light'; try{ t=localStorage.getItem('jaye_tema')||'light'; }catch(e){} aplicarTema(t); })();

/* ---------- menú móvil (cajón) + chat móvil ---------- */
function abrirDrawer(){ document.querySelector('.side').classList.add('open'); document.getElementById('drawerov').classList.add('open'); }
function cerrarDrawer(){ document.querySelector('.side').classList.remove('open'); document.getElementById('drawerov').classList.remove('open'); }
function volverLista(){ const g=document.querySelector('#view-conv .convgrid'); if(g) g.classList.remove('ver-chat'); document.body.classList.remove('chat-abierto'); }
const esMovil=()=>window.matchMedia('(max-width:760px)').matches;

/* ---------- arranque (15 s) ---------- */
/* ===================== DROPI · FINANZAS ===================== */
const URL_PEDIDOS_DROPI=BASE+'/leer-pedidos-dropi';
const URL_GASTO_META=BASE+'/leer-gasto-meta';
const URL_PL_PRODUCTO=BASE+'/leer-pl-producto';
window._finPedidos=[]; window._finMeta=[]; window._finPLProd=[]; window._finRango='15'; window._finEstado=''; window._finBuscar=''; window._finCargado=false; window._fDesde=''; window._fHasta='';
var _finCG=null,_finCD=null;
function _cop(n){return '$'+Math.round(+n||0).toLocaleString('es-CO');}
function _finDesde(){ if(window._fDesde) return window._fDesde; var r=window._finRango; if(r==='all') return '2000-01-01'; var d=new Date(); if(r==='mes'){ d.setDate(1); } else if(r!=='hoy'){ d.setDate(d.getDate()-(parseInt(r,10)-1)); } return d.toISOString().slice(0,10); }
function _finHasta(){ return window._fHasta || '2999-12-31'; }
function _enR(d){ d=String(d||'').slice(0,10); return d && d>=_finDesde() && d<=_finHasta(); }
function _esTransito(e){return /TR[AÁ]NSITO|REPARTO|DESTINO|PREPARAD|ESPERA|GUIA/i.test(e);}
async function _finJ(u){ try{ var r=await fetch(u); var j=await r.json(); return Array.isArray(j)?j:null; }catch(e){ return null; } }
async function cargarFinanzas(){
  /* 21-12: las tres llamadas salen a la vez (antes una detrás de otra) y si nada cambió no se redibuja */
  var _tres=await Promise.all([_finJ(URL_PEDIDOS_DROPI),_finJ(URL_GASTO_META),_finJ(URL_PL_PRODUCTO)]);
  var p=_tres[0], m=_tres[1], pl=_tres[2];
  var _igualFin=_sinCambio('finanzas',JSON.stringify([p,m,pl]));
  if(_igualFin && window._finCargado) return;
  window._finPedidos=p||[]; window._finMeta=m||[]; window._finPLProd=pl||[]; window._finCargado=true;
  renderFinanzas(); _renderFinTabla(window._finPedidos);
  if(p===null){ var tb=document.getElementById('tbodyDropi'); if(tb) tb.innerHTML='<tr><td colspan="8" class="vacio">No se pudieron cargar los pedidos (¿webhook activo en n8n?).</td></tr>'; }
}
function _periodoLabel(){
  var ms=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  function f(s){ var p=String(s).split('-'); return parseInt(p[2],10)+' '+ms[parseInt(p[1],10)-1]; }
  if(window._finRango==='all'&&!window._fDesde) return 'todo el histórico';
  var d=_finDesde(), h=window._fHasta||new Date().toISOString().slice(0,10);
  return f(d)+' → '+f(h)+' '+String(d).split('-')[0];
}
function renderFinanzas(){
  var ped=window._finPedidos||[], meta=window._finMeta||[];
  // COHORTE: solo los pedidos MONTADOS (creados) en el período; se clasifican por su estado actual → SUMAN exacto
  var montados=0,entregados=0,devueltos=0,enCamino=0,cancelados=0,ingresos=0,costo=0,flete=0;
  // EN PROCESO (en camino/novedad): "cash in transit" — NO es ingreso aún, se mide aparte
  var procVal=0,procCosto=0,procFlete=0;
  ped.forEach(function(p){
    if(!_enR(p.creado_en)) return;
    montados++;
    var est=(p.estado||'').toUpperCase();
    if(/ENTREGAD/.test(est)){ entregados++; ingresos+=+p.recaudo||0; costo+=+p.costo||0; flete+=+p.flete||0; }
    else if(/DEVOL|RECHAZ/.test(est)){ devueltos++; flete+=+p.flete||0; }
    else if(/CANCELAD/.test(est)){ cancelados++; }
    else { enCamino++; procVal+=+p.recaudo||0; procCosto+=+p.costo||0; procFlete+=+p.flete||0; }
  });
  var ads=0; meta.forEach(function(m){ if(_enR(m.fecha)) ads+=+m.gasto||0; });
  var ganancia=ingresos-costo-flete-ads, resueltos=entregados+devueltos;
  var pctDev=resueltos?Math.round(devueltos/resueltos*100):0, margen=ingresos?Math.round(ganancia/ingresos*100):0;
  // PROYECCIÓN: aplico la tasa histórica de entrega del propio cohorte a lo que está en proceso
  // Tasa de entrega del período; si el período aún no tiene pedidos cerrados
  // (todo va en camino), se usa la HISTÓRICA de todos los pedidos: asumir 0%
  // de entrega proyectaba pérdida total con 6 pedidos recién montados.
  var _hEnt=0,_hDev=0;
  (window._finPedidos||[]).forEach(function(q){var e2=(q.estado||'').toUpperCase();
    if(/ENTREGAD/.test(e2))_hEnt++; else if(/DEVOL|RECHAZ/.test(e2))_hDev++;});
  var tasaHist=(_hEnt+_hDev)?_hEnt/(_hEnt+_hDev):0.7;
  var tasaEnt=resueltos?entregados/resueltos:tasaHist;
  var tasaEsHist=!resueltos;
  // todas las en-proceso pagan flete (se entreguen o se devuelvan); ingreso y costo solo en las que se proyecta entregar
  var ganProy=ganancia + (procVal*tasaEnt) - (procCosto*tasaEnt) - procFlete;
  // COSTO DE OPERACIÓN PROMEDIO por venta ENTREGADA: producto + flete (incl. devoluciones) + pauta, todo ÷ entregados
  // => el % de devolución queda cargado solo (lo que se gastó en lo no entregado lo pagan las entregadas)
  var opProd=entregados?costo/entregados:0, opFlete=entregados?flete/entregados:0, opMeta=entregados?ads/entregados:0, opProm=opProd+opFlete+opMeta;
  var pe=document.getElementById('finPeriodo'); if(pe) pe.textContent=_periodoLabel();
  var kpi=function(l,vv,col,sub){return '<div style="background:#f4f6f9;border-radius:12px;padding:11px 13px"><div style="font-size:11.5px;color:#8a93a0">'+l+'</div><div style="font-size:19px;font-weight:700;margin-top:2px;color:'+(col||'#1a2433')+'">'+vv+'</div>'+(sub?'<div style="font-size:10.5px;color:#8a93a0;margin-top:1px">'+sub+'</div>':'')+'</div>';};
  var K=document.getElementById('finKpis'); if(K) K.innerHTML=
    kpi('Montados (ventas)',montados,'#1a2433','= entreg+dev+camino+canc')+
    kpi('Entregados',entregados,'#0f7a52')+
    kpi('Devueltos',devueltos+' · '+pctDev+'%',pctDev>20?'#c0392b':'#1a2433','% de resueltos')+
    kpi('En camino',enCamino,'#185fa5',_cop(procVal)+' en proceso')+
    kpi('Cancelados',cancelados,'#8a93a0')+
    kpi('Ingresos (realizado)',_cop(ingresos),'#1a2433','solo entregados')+kpi('Costo producto',_cop(costo),'#1a2433',procCosto?('+ '+_cop(procCosto)+' en camino'):'')+kpi('Flete',_cop(flete),'#1a2433',procFlete?('entregas + devol. · + '+_cop(procFlete)+' en camino'):'entregas + devol.')+kpi('Publicidad',_cop(ads))+
    kpi('Costo op. prom/venta',_cop(opProm),'#b06a00','prod '+_cop(opProd)+' · flete '+_cop(opFlete)+' · meta '+_cop(opMeta)+' · dev '+pctDev+'% cargado')+
    kpi('Ganancia neta',_cop(ganancia),ganancia>=0?'#0f7a52':'#c0392b','margen '+margen+'%')+
    kpi('Ganancia proyectada',_cop(ganProy),ganProy>=0?'#0f7a52':'#c0392b','al cerrar lo en proceso ('+Math.round(tasaEnt*100)+'% entrega'+(tasaEsHist?' histórica':'')+')');
  _renderFinCharts(ped,meta,_finDesde());
  _renderPL(ingresos,costo,flete,ads);
  _renderDevBars(ped);
  _renderUnit(); _renderAds();
}
/* === Estado de resultados (P&L por capas) === */
function _renderPL(ing,cogs,flete,ads){
  var cm1=ing-cogs, cm2=cm1-flete, cm3=cm2-ads;
  var pc=function(v){ return ing?Math.round(v/ing*100)+'%':'—'; };
  var row=function(lbl,val,bold,col,pct){ return '<div style="display:flex;justify-content:space-between;padding:'+(bold?'9px':'6px')+' 8px;'+(bold?'background:#f4f6f9;border-radius:8px;margin:3px 0;':'')+'font-size:'+(bold?'13.5px':'13px')+';'+(bold?'font-weight:700':'')+'"><span style="color:'+(bold?'#1a2433':'#5a6470')+'">'+lbl+'</span><span style="display:flex;gap:12px"><b style="color:'+(col||'#1a2433')+';min-width:96px;text-align:right">'+_cop(val)+'</b><span style="color:#8a93a0;min-width:38px;text-align:right;font-weight:400">'+(pct||'')+'</span></span></div>'; };
  var el=document.getElementById('finPL'); if(!el) return;
  el.innerHTML=
    row('Ingresos (entregados)',ing,false,'#1a2433','100%')+
    row('− Costo de producto (COGS)',-cogs,false,'#c0392b')+
    row('= Margen bruto (CM1)',cm1,true,'#1a2433',pc(cm1))+
    row('− Flete (entregas + devoluciones)',-flete,false,'#c0392b')+
    row('= Contribución antes de pauta (CM2)',cm2,true,'#1a2433',pc(cm2))+
    row('− Publicidad (Meta)',-ads,false,'#c0392b')+
    row('= GANANCIA NETA (CM3)',cm3,true,cm3>=0?'#0f7a52':'#c0392b',pc(cm3));
  // waterfall
  _renderWaterfall(ing,cogs,flete,ads,cm3);
}
var _echW=null;
function _renderWaterfall(ing,cogs,flete,ads,neta){
  var el=document.getElementById('finWaterfall'); if(!el||!el.offsetWidth||typeof echarts==='undefined') return;
  _echW=echarts.getInstanceByDom(el)||echarts.init(el);
  var cats=['Ingresos','Costo','Flete','Pauta','Ganancia'];
  var base=[0, ing-cogs, ing-cogs-flete, ing-cogs-flete-ads, 0];
  var vals=[ing, cogs, flete, ads, Math.max(neta,0)];
  var colors=['#1d9e75','#c0392b','#c0392b','#c0392b',neta>=0?'#0f7a52':'#c0392b'];
  _echW.setOption({tooltip:{trigger:'axis',axisPointer:{type:'shadow'},formatter:function(p){var i=p[0].dataIndex;return cats[i]+': '+_cop(vals[i]);}},grid:{left:46,right:8,top:10,bottom:24},
    xAxis:{type:'category',data:cats,axisLabel:{fontSize:9,color:_colEje()},axisTick:{show:false}},yAxis:{type:'value',axisLabel:{fontSize:9,color:_colEje(),formatter:function(x){return '$'+(x/1e6).toFixed(1)+'M';}},splitLine:{lineStyle:{color:'#eef0f2'}}},
    series:[{type:'bar',stack:'t',itemStyle:{color:'transparent'},data:base},{type:'bar',stack:'t',data:vals.map(function(v,i){return {value:v,itemStyle:{color:colors[i],borderRadius:[3,3,0,0]}};})}]},true); _echW.resize();
}
function _renderUnit(){
  var arr=window._finPLProd||[], tb=document.getElementById('tbodyUnit'); if(!tb) return;
  if(!arr.length){ tb.innerHTML='<tr><td colspan="10" class="vacio">Activa «Leer PL Producto» en n8n para ver esto.</td></tr>'; return; }
  tb.innerHTML=arr.map(function(p){ var v=+p.entregados||0, u=+p.unidades||0;
    // TODO por VENTA (orden entregada), NO por unidad: la pauta/CAC se paga por venta; el costo de producto ya viene ×cantidad (promo 2x)
    var udsV=v?u/v:0;                  // unidades por venta (revela los packs: ~2 = 2x)
    var prV=v?(+p.ingresos)/v:0;       // precio promedio por venta
    var coV=v?(+p.costo)/v:0;          // costo producto por venta (ya incluye el ×2 del pack)
    var flV=v?(+p.flete)/v:0;          // flete por venta (1 envío, incl. devoluciones)
    var caV=v?(+p.publicidad)/v:0;     // CAC: pauta por VENTA, no por unidad
    var opV=coV+flV+caV, mgV=prV-opV;
    var dp=(+p.entregados+ +p.devueltos)?Math.round(+p.devueltos/(+p.entregados+ +p.devueltos)*100):0;
    return '<tr><td><b>'+esc(p.producto)+'</b></td><td>'+v+'</td><td>'+udsV.toFixed(1)+'</td><td class="money">'+_cop(prV)+'</td><td class="money">'+_cop(coV)+'</td><td class="money">'+_cop(flV)+'</td><td class="money" style="color:#b06a00">'+_cop(caV)+'</td><td class="money" style="font-weight:700">'+_cop(opV)+'</td><td class="money" style="font-weight:700;color:'+(mgV>=0?'#0f7a52':'#c0392b')+'">'+_cop(mgV)+'</td><td style="color:'+(dp>25?'#c0392b':'#5a6470')+'">'+dp+'%</td></tr>';
  }).join('');
}
var _echAds=null;
function _renderAds(){
  var arr=(window._finPLProd||[]).filter(function(p){return (+p.publicidad||0)>0;}).sort(function(a,b){return (+b.publicidad)-(+a.publicidad);});
  var el=document.getElementById('finAdsBar'), tab=document.getElementById('finAdsTab');
  if(arr.length && el && el.offsetWidth && typeof echarts!=='undefined'){
    _echAds=echarts.getInstanceByDom(el)||echarts.init(el);
    _echAds.setOption({tooltip:{trigger:'axis',axisPointer:{type:'shadow'},valueFormatter:function(x){return _cop(x);}},grid:{left:4,right:14,top:8,bottom:8,containLabel:true},
      xAxis:{type:'value',axisLabel:{fontSize:9,color:_colEje(),formatter:function(x){return '$'+(x/1e6).toFixed(1)+'M';}},splitLine:{lineStyle:{color:'#eef0f2'}}},
      yAxis:{type:'category',data:arr.map(function(p){return p.producto;}).reverse(),axisLabel:{fontSize:10,color:_colEjeY()},axisTick:{show:false}},
      series:[{type:'bar',data:arr.map(function(p){return +p.publicidad;}).reverse(),itemStyle:{color:'#e0a800',borderRadius:[0,4,4,0]}}]},true); _echAds.resize();
  }
  if(tab){ if(!arr.length){ tab.innerHTML='<div class="vacio" style="padding:10px">Activa «Leer PL Producto».</div>'; }
    else tab.innerHTML='<table style="width:100%;font-size:12px"><thead><tr style="color:#8a93a0;text-align:left"><th style="padding:5px 6px;font-weight:500">Producto</th><th style="padding:5px 6px;font-weight:500">Pauta</th><th style="padding:5px 6px;font-weight:500">CAC/vta</th></tr></thead><tbody>'+
      arr.map(function(p){ var v=+p.entregados||0,cac=v?(+p.publicidad)/v:0; return '<tr style="border-top:0.5px solid #eef0f2"><td style="padding:5px 6px">'+esc(p.producto)+'</td><td style="padding:5px 6px;font-weight:600">'+_cop(p.publicidad)+'</td><td style="padding:5px 6px;color:#b06a00">'+_cop(cac)+'</td></tr>'; }).join('')+'</tbody></table>'; }
}
var _echBP=null,_echBC=null;
function _barH(el,data,color){
  if(!el||!el.offsetWidth||typeof echarts==='undefined') return null;
  var inst=echarts.getInstanceByDom(el)||echarts.init(el);
  inst.setOption({tooltip:{trigger:'axis',axisPointer:{type:'shadow'}},grid:{left:4,right:34,top:6,bottom:6,containLabel:true},
    xAxis:{type:'value',axisLabel:{show:false},splitLine:{show:false},axisLine:{show:false}},
    yAxis:{type:'category',data:data.map(function(d){return d.name;}).reverse(),axisLabel:{fontSize:10,color:_colEjeY()},axisTick:{show:false},axisLine:{show:false}},
    series:[{type:'bar',data:data.map(function(d){return d.value;}).reverse(),barWidth:'58%',itemStyle:{color:color,borderRadius:[0,5,5,0]},label:{show:true,position:'right',fontSize:10,fontWeight:'bold',color:'#1a2433'}}]},true); inst.resize(); return inst;
}
function _datTab(rows,n){ return '<table style="width:100%;font-size:12px"><tbody>'+rows.map(function(x){ var pct=n?Math.round(x.value/n*100):0; return '<tr style="border-top:0.5px solid #eef0f2"><td style="padding:4px 6px;color:#5a6470">'+esc(x.name)+'</td><td style="padding:4px 6px;text-align:right;font-weight:600">'+x.value+'</td><td style="padding:4px 6px;text-align:right;color:#8a93a0;width:42px">'+pct+'%</td></tr>'; }).join('')+'</tbody></table>'; }
function _renderDevBars(ped){
  var prod={},caus={},n=0;
  ped.forEach(function(p){ var est=(p.estado||'').toUpperCase(); if(!/DEVOL|RECHAZ/.test(est)) return; if(!_enR(p.creado_en)) return;
    var pr=_shortProd(p.producto); prod[pr]=(prod[pr]||0)+1;
    var m=(p.motivo_devolucion||'Sin motivo'); m=m.charAt(0).toUpperCase()+m.slice(1).toLowerCase(); caus[m]=(caus[m]||0)+1; n++; });
  var t=document.getElementById('finDevTot'); if(t) t.textContent=n+' devoluciones en el período';
  function L(o){ return Object.keys(o).map(function(k){return {name:k,value:o[k]};}).sort(function(a,b){return b.value-a.value;}); }
  var dp=L(prod), dc=L(caus);
  _echBP=_barH(document.getElementById('finDevProdBar'),dp,'#e24b4a');
  _echBC=_barH(document.getElementById('finCausalesBar'),dc,'#d8782e');
  var tp=document.getElementById('finDevProdTab'), tc=document.getElementById('finCausalesTab');
  if(tp) tp.innerHTML=n?_datTab(dp,n):'<div class="vacio" style="padding:8px">Sin devoluciones.</div>';
  if(tc) tc.innerHTML=n?_datTab(dc,n):'';
}
var _echDP=null,_echCa=null;
function _shortProd(s){ s=(s||'').toUpperCase();
  if(s.indexOf('SHILAJIT')>=0)return'Shilajit'; if(/POLVO|DRENAJE|DRAINPRO/.test(s))return'Polvo Limpiador';
  if(s.indexOf('NAD')>=0)return'NAD+'; if(s.indexOf('FREIDORA')>=0)return'Freidora'; if(s.indexOf('MAGNESIO')>=0)return'Magnesio';
  if(/COL[AÁ]GENO/.test(s))return'Colágeno'; if(s.indexOf('CANDIDA')>=0)return'Cándida'; if(s.indexOf('SELLADOR')>=0)return'Sellador'; if(s.indexOf('FAJA')>=0)return'Faja';
  return (s.charAt(0)+s.slice(1).toLowerCase()).split(' ').slice(0,2).join(' '); }
function _donutPro(el,data){
  if(typeof echarts==='undefined'||!el||!el.offsetWidth) return null;
  var inst=echarts.getInstanceByDom(el)||echarts.init(el);
  var total=data.reduce(function(a,b){return a+b.value;},0);
  inst.setOption({
    color:['#e24b4a','#d8782e','#e0a800','#1d9e75','#378ADD','#7c4dd8','#d4537e','#5a6470'],
    tooltip:{trigger:'item',formatter:'{b}<br/><b>{c}</b> · {d}%'},
    legend:{type:'scroll',bottom:0,left:'center',textStyle:{fontSize:10,color:_colEjeY()},itemWidth:11,itemHeight:11,icon:'circle'},
    graphic:[{type:'text',left:'center',top:'40%',style:{text:String(total),fontSize:26,fontWeight:'bold',fill:'#1a2433'}},{type:'text',left:'center',top:'53%',style:{text:'devol.',fontSize:11,fill:'#8a93a0'}}],
    series:[{type:'pie',radius:['48%','75%'],center:['50%','46%'],avoidLabelOverlap:true,
      itemStyle:{borderRadius:7,borderColor:'#fff',borderWidth:2,shadowBlur:16,shadowColor:'rgba(40,50,70,.22)',shadowOffsetX:2,shadowOffsetY:5},
      label:{show:true,position:'outside',formatter:'{d}%',fontSize:11,fontWeight:'bold',color:'#1a2433'},
      labelLine:{length:9,length2:9,lineStyle:{color:'#cdd5df'}},
      emphasis:{scaleSize:9,itemStyle:{shadowBlur:24}},
      data:data}]
  },true);
  inst.resize(); return inst;
}
var _PAL=['#e24b4a','#d8782e','#e0a800','#1d9e75','#378ADD','#7c4dd8','#d4537e','#5a6470'];
function _webglOK(){ try{var c=document.createElement('canvas'); return !!(window.WebGLRenderingContext&&(c.getContext('webgl')||c.getContext('experimental-webgl')));}catch(e){return false;} }
function _gpe(s,e,k,h){ var sr=s*Math.PI*2,er=e*Math.PI*2; return {
  u:{min:-Math.PI,max:Math.PI*3,step:Math.PI/32}, v:{min:0,max:Math.PI*2,step:Math.PI/20},
  x:function(u,v){ if(u<sr)return Math.cos(sr)*(1+Math.cos(v)*k); if(u>er)return Math.cos(er)*(1+Math.cos(v)*k); return Math.cos(u)*(1+Math.cos(v)*k); },
  y:function(u,v){ if(u<sr)return Math.sin(sr)*(1+Math.cos(v)*k); if(u>er)return Math.sin(er)*(1+Math.cos(v)*k); return Math.sin(u)*(1+Math.cos(v)*k); },
  z:function(u,v){ if(u<-Math.PI*0.5)return Math.sin(u); if(u>Math.PI*2.5)return Math.sin(u)*h; return Math.sin(v)>0?h:-1; } }; }
function getPie3D(pieData,inner){
  var series=[],sum=0,sv=0,ev=0,k=typeof inner!=='undefined'?(1-inner)/(1+inner):1/3;
  for(var i=0;i<pieData.length;i++){ sum+=pieData[i].value;
    var it={name:pieData[i].name,type:'surface',parametric:true,wireframe:{show:false},pieData:pieData[i],itemStyle:{}};
    if(pieData[i].itemStyle&&pieData[i].itemStyle.color) it.itemStyle.color=pieData[i].itemStyle.color; series.push(it); }
  for(var j=0;j<series.length;j++){ ev=sv+series[j].pieData.value; series[j].pieData.startRatio=sv/sum; series[j].pieData.endRatio=ev/sum;
    series[j].parametricEquation=_gpe(sv/sum,ev/sum,k,1.6); sv=ev; }
  return { tooltip:{formatter:function(p){ for(var x=0;x<series.length;x++){ if(series[x].name===p.seriesName){var d=series[x].pieData; return p.seriesName+'<br/><b>'+d.value+'</b> · '+Math.round((d.endRatio-d.startRatio)*100)+'%';} } return p.seriesName; }},
    legend:{type:'scroll',bottom:0,left:'center',textStyle:{fontSize:10,color:_colEjeY()},itemWidth:11,itemHeight:11,icon:'circle'},
    xAxis3D:{min:-1,max:1},yAxis3D:{min:-1,max:1},zAxis3D:{min:-1,max:1},
    grid3D:{show:false,boxHeight:5,top:'-4%',viewControl:{alpha:40,beta:25,distance:215,rotateSensitivity:1,zoomSensitivity:0,panSensitivity:0,autoRotate:true,autoRotateSpeed:9}},
    series:series }; }
function _pie3D(el,data){ if(!el||!el.offsetWidth) return null;
  try{ var inst=echarts.getInstanceByDom(el)||echarts.init(el); inst.setOption(getPie3D(data,0.5),true); inst.resize(); return inst; }
  catch(e){ return _donutPro(el,data); } }
function _renderDevDonuts(ped){
  var prod={},caus={},n=0;
  ped.forEach(function(p){ var est=(p.estado||'').toUpperCase(); if(!/DEVOL|RECHAZ/.test(est)) return; if(!_enR(p.creado_en)) return;
    var pr=_shortProd(p.producto); prod[pr]=(prod[pr]||0)+1;
    var m=(p.motivo_devolucion||'Sin motivo'); m=m.charAt(0).toUpperCase()+m.slice(1).toLowerCase(); caus[m]=(caus[m]||0)+1; n++; });
  var t=document.getElementById('finDevTot'); if(t) t.textContent=n+' devoluciones en el período';
  function mk(o){ return Object.keys(o).map(function(k){return {name:k,value:o[k]};}).sort(function(a,b){return b.value-a.value;}).map(function(x,i){ x.itemStyle={color:_PAL[i%_PAL.length]}; return x; }); }
  var dp=mk(prod), dc=mk(caus);
  if(!n){ dp=[{name:'Sin devoluciones',value:1,itemStyle:{color:'#cdd5df'}}]; dc=dp.slice(); }
  var use3d=_webglOK()&&typeof echarts!=='undefined';
  var R=use3d?_pie3D:_donutPro;
  _echDP=R(document.getElementById('echDevProd'),dp);
  _echCa=R(document.getElementById('echCausales'),dc);
}
window.addEventListener('resize',function(){ try{[_echGan,_echDev,_echW,_echAds,_echBP,_echBC].forEach(function(c){if(c)c.resize();});}catch(e){} });
function _renderPLProd(){
  var arr=window._finPLProd||[], tb=document.getElementById('tbodyPLProd'); if(!tb) return;
  if(!arr.length){ tb.innerHTML='<tr><td colspan="8" class="vacio">Sin datos.</td></tr>'; return; }
  tb.innerHTML=arr.map(function(p){ var gan=(+p.ingresos||0)-(+p.costo||0)-(+p.flete||0)-(+p.publicidad||0);
    var dp=(+p.entregados+ +p.devueltos)?Math.round(+p.devueltos/(+p.entregados+ +p.devueltos)*100):0;
    return '<tr><td><b>'+esc(p.producto)+'</b></td><td>'+p.pedidos+'</td><td style="color:'+(dp>25?'#c0392b':'#5a6470')+'">'+dp+'%</td>'+
      '<td class="money">'+_cop(p.ingresos)+'</td><td class="money">'+_cop(p.costo)+'</td><td class="money">'+_cop(p.flete)+'</td><td class="money" style="color:#b06a00">'+_cop(p.publicidad)+'</td>'+
      '<td class="money" style="font-weight:700;color:'+(gan>=0?'#0f7a52':'#c0392b')+'">'+_cop(gan)+'</td></tr>';
  }).join('');
}
var _echGan=null,_echDev=null;
function _renderFinCharts(ped,meta,desde){
  if(typeof echarts==='undefined') return;
  var dias={},byDev={},metaDay={};
  function dd(d){return String(d||'').slice(0,10);}
  ped.forEach(function(p){ var est=(p.estado||'').toUpperCase();
    if(/ENTREGAD/.test(est)){ var d=dd(p.entregado_en); if(_enR(d)){ dias[d]=dias[d]||{ing:0,gas:0}; dias[d].ing+=+p.recaudo||0; dias[d].gas+=(+p.costo||0)+(+p.flete||0); } }
    if(/DEVOL|RECHAZ/.test(est)){ var c=dd(p.actualizado_en||p.creado_en); if(_enR(c)) byDev[c]=(byDev[c]||0)+1; }
  });
  meta.forEach(function(m){ if(_enR(m.fecha)) metaDay[m.fecha]=+m.gasto||0; });
  var labels=Object.keys(Object.assign({},dias,byDev,metaDay)).filter(function(d){return _enR(d);}).sort();
  var ing=labels.map(function(d){return dias[d]?Math.round(dias[d].ing):0;});
  var gas=labels.map(function(d){return (dias[d]?dias[d].gas:0)+(metaDay[d]||0);});
  var gan=labels.map(function(d,i){return ing[i]-gas[i];});
  var dev=labels.map(function(d){return byDev[d]||0;});
  var lab=labels.map(function(d){return d.slice(5);});
  var g=document.getElementById('finChartGan'), v=document.getElementById('finChartDev');
  if(g&&g.offsetWidth){ _echGan=echarts.getInstanceByDom(g)||echarts.init(g);
    _echGan.setOption({color:['#1d9e75','#e0a800','#378ADD'],tooltip:{trigger:'axis',axisPointer:{type:'shadow'},valueFormatter:function(x){return _cop(x);}},
      legend:{bottom:0,textStyle:{fontSize:10,color:_colEjeY()},itemWidth:11,itemHeight:11,icon:'roundRect'},
      grid:{left:46,right:10,top:12,bottom:36},
      xAxis:{type:'category',data:lab,axisLabel:{fontSize:9,color:_colEje()},axisTick:{show:false},axisLine:{lineStyle:{color:'#d8dee8'}}},
      yAxis:{type:'value',axisLabel:{fontSize:9,color:_colEje(),formatter:function(x){return '$'+(x/1e6).toFixed(1)+'M';}},splitLine:{lineStyle:{color:'#eef0f2'}}},
      series:[{name:'Ingresos',type:'bar',data:ing,itemStyle:{borderRadius:[4,4,0,0]}},{name:'Gasto',type:'bar',data:gas,itemStyle:{borderRadius:[4,4,0,0]}},{name:'Ganancia',type:'bar',data:gan,itemStyle:{borderRadius:[4,4,0,0]}}]},true); _echGan.resize(); }
  if(v&&v.offsetWidth){ _echDev=echarts.getInstanceByDom(v)||echarts.init(v);
    _echDev.setOption({tooltip:{trigger:'axis',axisPointer:{type:'shadow'}},grid:{left:30,right:10,top:12,bottom:24},
      xAxis:{type:'category',data:lab,axisLabel:{fontSize:9,color:_colEje()},axisTick:{show:false},axisLine:{lineStyle:{color:'#d8dee8'}}},
      yAxis:{type:'value',minInterval:1,axisLabel:{fontSize:9,color:_colEje()},splitLine:{lineStyle:{color:'#eef0f2'}}},
      series:[{name:'Devoluciones',type:'bar',data:dev,itemStyle:{color:'#e24b4a',borderRadius:[4,4,0,0]}}]},true); _echDev.resize(); }
}
function _estChip(est){ var e=(est||'').toUpperCase(),bg='#eef0f2',c='#5a6470';
  if(/ENTREGAD/.test(e)){bg='#e1f5ee';c='#0f6e56';} else if(/DEVOL|RECHAZ/.test(e)){bg='#fcebeb';c='#a32d2d';}
  else if(/NOVEDAD/.test(e)){bg='#fbf0d4';c='#8a5a00';} else if(_esTransito(e)){bg='#e6f1fb';c='#185fa5';}
  return '<span style="font-size:11px;background:'+bg+';color:'+c+';padding:2px 8px;border-radius:9px;white-space:nowrap">'+(est||'—')+'</span>';
}
function _ganOf(p){ var e=(p.estado||'').toUpperCase(); if(/DEVOL|RECHAZ/.test(e)) return -(+p.flete||0); return (+p.recaudo||0)-(+p.costo||0)-(+p.flete||0); }
function _renderFinTabla(ped){
  var est=window._finEstado, q=(window._finBuscar||'').toLowerCase();
  var arr=(ped||[]).filter(function(p){
    if(est && !(new RegExp(est,'i')).test(p.estado||'')) return false;
    if(q){ if((((p.cliente||'')+' '+(p.guia||'')+' '+(p.producto||'')+' '+(p.telefono||'')).toLowerCase()).indexOf(q)<0) return false; }
    return true;
  });
  var tb=document.getElementById('tbodyDropi'); if(!tb) return;
  if(!arr.length){ tb.innerHTML='<tr><td colspan="8" class="vacio">Sin pedidos en este filtro.</td></tr>'; return; }
  var grp={},T={rec:0,cos:0,fle:0,gan:0};
  arr.forEach(function(p){ var k=_shortProd(p.producto); var g=grp[k]||(grp[k]={n:0,rec:0,cos:0,fle:0,gan:0}); var gn=_ganOf(p);
    g.n++; g.rec+=+p.recaudo||0; g.cos+=+p.costo||0; g.fle+=+p.flete||0; g.gan+=gn;
    T.rec+=+p.recaudo||0; T.cos+=+p.costo||0; T.fle+=+p.flete||0; T.gan+=gn; });
  var gk=Object.keys(grp).sort(function(a,b){return grp[b].n-grp[a].n;});
  var sumRows=gk.map(function(k){ var g=grp[k]; return '<tr style="background:#f7f9fb"><td><b style="color:#1a2433">'+esc(k)+'</b> <small style="color:#8a93a0">'+g.n+' guía'+(g.n>1?'s':'')+'</small></td><td></td><td></td><td></td><td class="money">'+_cop(g.rec)+'</td><td class="money">'+_cop(g.cos)+'</td><td class="money">'+_cop(g.fle)+'</td><td class="money" style="color:'+(g.gan>=0?'#0f7a52':'#c0392b')+';font-weight:600">'+_cop(g.gan)+'</td></tr>'; }).join('');
  var totRow='<tr style="background:#e7ebf1;font-weight:700;border-top:2px solid #cfd8e3;border-bottom:2px solid #cfd8e3"><td>'+arr.length+' guías</td><td></td><td></td><td style="color:#5a6470">TOTAL</td><td class="money">'+_cop(T.rec)+'</td><td class="money">'+_cop(T.cos)+'</td><td class="money">'+_cop(T.fle)+'</td><td class="money" style="color:'+(T.gan>=0?'#0f7a52':'#c0392b')+'">'+_cop(T.gan)+'</td></tr>';
  tb.innerHTML=sumRows+totRow+arr.slice(0,300).map(function(p){
    var gan=_ganOf(p), e2=(p.estado||'').toUpperCase(), proj=!/ENTREGAD|DEVOL|RECHAZ/.test(e2);
    return '<tr><td class="cli">'+esc(p.cliente||'—')+'<small>+'+(p.telefono||'')+(p.motivo_devolucion?(' · '+esc(p.motivo_devolucion)):'')+'</small></td>'+
      '<td>'+esc((p.producto||'').slice(0,26))+' <small>x'+(p.cantidad||1)+'</small></td>'+
      '<td>'+(p.guia?('<span style="font-variant-numeric:tabular-nums">'+esc(p.guia)+'</span>'):'—')+'</td>'+
      '<td>'+_estChip(p.estado)+'</td><td class="money">'+_cop(p.recaudo)+'</td><td class="money">'+_cop(p.costo)+'</td><td class="money">'+_cop(p.flete)+'</td>'+
      '<td class="money" style="color:'+(gan>=0?'#0f7a52':'#c0392b')+';font-weight:600">'+(proj?('<span style="color:#9aa4b2">'+_cop(gan)+'*</span>'):_cop(gan))+'</td></tr>';
  }).join('');
}
document.addEventListener('click',function(e){
  var r=e.target.closest&&e.target.closest('#finRango .minitab'); if(r){ document.querySelectorAll('#finRango .minitab').forEach(function(b){b.classList.remove('act');}); r.classList.add('act'); window._finRango=r.dataset.r; window._fDesde=''; window._fHasta=''; var di=document.getElementById('finDesde'),hi=document.getElementById('finHasta'); if(di)di.value=''; if(hi)hi.value=''; renderFinanzas(); }
  var s=e.target.closest&&e.target.closest('#finEstado .minitab'); if(s){ document.querySelectorAll('#finEstado .minitab').forEach(function(b){b.classList.remove('act');}); s.classList.add('act'); window._finEstado=s.dataset.e; _renderFinTabla(window._finPedidos); }
});
document.addEventListener('change',function(e){ if(e.target&&(e.target.id==='finDesde'||e.target.id==='finHasta')){ window._fDesde=(document.getElementById('finDesde')||{}).value||''; window._fHasta=(document.getElementById('finHasta')||{}).value||''; document.querySelectorAll('#finRango .minitab').forEach(function(b){b.classList.remove('act');}); renderFinanzas(); } });
document.addEventListener('input',function(e){ if(e.target&&e.target.id==='finBuscar'){ window._finBuscar=e.target.value; _renderFinTabla(window._finPedidos); } });
/* 09-12 James ("entregas al día, como Chile"): los pedidos de Dropi se vuelven a pedir cada 2 min en TODAS las vistas
   (antes: cada 3 min y solo con Finanzas o Dropi abiertas). Con la pestaña oculta no se pide nada. */
setInterval(function(){ if(document.hidden) return; cargarFinanzas(); }, 120000);

/* 14-10 (James: "el panel de Chile demora una eternidad"): medido en local, al abrir el panel la MISMA tanda de 6 webhooks salía
   5 veces seguidas (la carga inicial + cada "visibilitychange" del navegador + la recarga de la lista de pedidos). La primera tanda
   respondía en 3,8 s; las repetidas se apilaban en n8n hasta 31 s. Dos candados:
     1. Carga única: si una carga de convos/ventas/páginas/huellas ya está en curso, la llamada nueva se cuelga de esa (no dispara otra).
     2. Al volver a la pestaña, solo se recarga si la última carga terminó hace más de 15 s. */
function _cargaUnica(fn){ var enCurso=null; return function(){ if(enCurso) return enCurso; enCurso=Promise.resolve().then(fn).catch(function(){}).then(function(){ enCurso=null; window._ultimaCarga=Date.now(); }); return enCurso; }; }
cargarConvos=_cargaUnica(cargarConvos); cargarVentas=_cargaUnica(cargarVentas); cargarPaginas=_cargaUnica(cargarPaginas); cargarHuellas=_cargaUnica(cargarHuellas);
/* 23-12 (James: "ese panel sigue demasiado lento"): ARRANQUE ESCALONADO. Medido: al abrir salían 25 llamadas de golpe y n8n las
   atendía en fila (cada una 1,4-3,7 s; solas tardan 0,3-1 s). Ahora primero ventas, páginas, huellas y cajas; 2 s después los chats
   de los 5 bots (cargarConvos) y las 6 confirmaciones por país (las dispara renderAprobarPais cuando _arranqueListo es true). */
window._arranqueListo=false;
cargarVentas(); cargarPaginas(); cargarHuellas(); sincronizarAprob();
setTimeout(function(){ window._arranqueListo=true; cargarConvos(); if(typeof renderAprobarPais==='function') renderAprobarPais(); },2000);
/* 22-09: de 15 s a 60 s. Cada vuelta llama a 5 flujos de n8n y n8n guarda cada
   respuesta completa (Control Ventas WA sola pesa 629 KB por llamada, ~1 GB al dia).
   Eso era el grueso del gasto de Railway. Aprobado por James el 22-09. */
/* 10-10: si la pestaña está oculta (James tiene el panel abierto en otra pestaña o minimizado) no se refresca nada:
   cada vuelta son ~2,4 MB y 5 llamadas a n8n que nadie está mirando. Al volver a la pestaña se refresca enseguida. */
setInterval(()=>{ if(document.hidden) return; cargarConvos();cargarVentas();cargarPaginas(); },60000);
setInterval(()=>{ if(document.hidden) return; sincronizarAprob(); },30000);   // las aprobaciones se leen del servidor, no del navegador
setInterval(()=>{ if(document.hidden) return; cargarHuellas(); },300000);
document.addEventListener('visibilitychange',()=>{ if(!document.hidden){ if(Date.now()-(window._ultimaCarga||0)<15000) return; cargarConvos();cargarVentas();cargarPaginas();sincronizarAprob(); } });
fechaCabecera();

/* ====================== ASESOR IA (botón flotante + chat) ====================== */
const URL_AGENTE=BASE+'/agente-finanzas';
const URL_METAACCION=BASE+'/meta-accion';
window._agHist=[]; window._agBusy=false; window._agInit=false;
function agToggle(){ var p=document.getElementById('agPanel'); if(!p) return; p.classList.toggle('open');
  if(p.classList.contains('open')){
    if(!window._agInit){ window._agInit=true;
      agPush('a','Hola James. Soy tu asesor: contable, Meta Ads y riesgo de clientes. Veo tus numeros reales de Dropi y Meta. Preguntame o usa un atajo de abajo.'); }
    agAlertaRiesgo();
    setTimeout(function(){ var t=document.getElementById('agText'); if(t) t.focus(); },80); } }
/* Aviso de clientes riesgosos: cuenta los PENDIENTES de aprobacion que son Riesgosa/Critica */
window._agRiesgo=[];
function agRiesgoCalc(items){
  var pend=(items||[]).filter(function(x){return x.st==='pendiente';});
  var out=[];
  pend.forEach(function(x){ var k=String(x.tel||'').replace(/\D/g,'').slice(-8); var h=(window.huellaMap||{})[k];
    if(h && /RIESG|CR[IÍ]TIC/i.test(h.risk_label||'')) out.push({cli:x.cli,tel:x.tel,risk:h.risk_label,dev:(+h.dropi_dev||0),tot:(+h.dropi_total||0)}); });
  window._agRiesgo=out;
  var b=document.getElementById('agAlert'); if(b){ if(out.length){ b.style.display='flex'; b.textContent=out.length; } else b.style.display='none'; }
}
function agAlertaRiesgo(){ var arr=window._agRiesgo||[]; var ex=document.getElementById('agRiesgoMsg'); if(ex) ex.remove();
  if(!arr.length) return; var m=document.getElementById('agMsgs'); if(!m) return;
  var l=arr.slice(0,6).map(function(r){return '- '+(r.cli||'Cliente')+' ('+r.risk+', '+r.dev+'/'+r.tot+' devueltos en Dropi)';}).join('\n');
  var d=document.createElement('div'); d.id='agRiesgoMsg'; d.className='agMsg a'; d.style.borderColor='#e24b4a';
  d.innerHTML=agMd('ALERTA DE RIESGO: tienes '+arr.length+' cliente(s) riesgoso(s) esperando aprobacion:\n'+l+'\n\nRevisalos antes de aprobar. Dime si quieres que te diga cuales bloquear.');
  m.appendChild(d); m.scrollTop=m.scrollHeight; }
function agAuto(t){ t.style.height='auto'; t.style.height=Math.min(t.scrollHeight,96)+'px'; }
function agKey(e){ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); agSend(); } }
function agChip(txt){ var t=document.getElementById('agText'); if(t){ t.value=txt; } agSend(); }
function agEsc(s){ return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function agMd(s){ s=agEsc(s);
  // Texto PLANO serio: fuera asteriscos, codigo, encabezados y tablas
  s=s.replace(/\*\*([^*]+)\*\*/g,'$1');           // sin negritas markdown
  s=s.replace(/\*([^*\n]+)\*/g,'$1');              // sin italicas
  s=s.replace(/`+([^`]*)`+/g,'$1');                // sin codigo
  s=s.replace(/^\s{0,3}#{1,6}\s*/gm,'');            // sin encabezados #
  s=s.replace(/^\s*\|(.*)\|\s*$/gm,function(m,c){return c.replace(/\|/g,'   ').trim();}); // tablas -> texto
  s=s.replace(/^\s*[-*•]\s+/gm,'• ');               // vinetas limpias
  s=s.replace(/\n{3,}/g,'\n\n');
  s=s.replace(/\n/g,'<br>');
  return s; }
function agPush(role,text){ var m=document.getElementById('agMsgs'); if(!m) return null;
  var d=document.createElement('div'); d.className='agMsg '+(role==='u'?'u':'a'); d.innerHTML=role==='u'?agEsc(text):agMd(text);
  m.appendChild(d); m.scrollTop=m.scrollHeight; return d; }
function agDots(on){ var m=document.getElementById('agMsgs'); if(!m) return;
  var ex=document.getElementById('agDots'); if(ex) ex.remove();
  if(on){ var d=document.createElement('div'); d.id='agDots'; d.className='agDots'; d.innerHTML='<i></i><i></i><i></i>'; m.appendChild(d); m.scrollTop=m.scrollHeight; } }
async function agSend(){ if(window._agBusy) return; var t=document.getElementById('agText'); if(!t) return;
  var q=(t.value||'').trim(); if(!q) return;
  t.value=''; agAuto(t); agPush('u',q); window._agHist.push({role:'user',content:q});
  window._agBusy=true; var sb=document.getElementById('agSend'); if(sb) sb.disabled=true; agDots(true);
  try{
    var r=await fetch(URL_AGENTE,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({pregunta:q, historial:window._agHist.slice(-10), pais:'CL'})});
    var txt=await r.text(); var resp='';
    try{ var j=JSON.parse(txt); resp=j.respuesta||j.text||j.output||j.answer||(j.content&&j.content[0]&&j.content[0].text)||txt; }
    catch(e){ resp=txt; }
    agDots(false); if(!resp||!resp.trim()) resp='No pude generar respuesta. Revisa que el flujo «Agente Finanzas» esté activo en n8n.';
    // separar acciones propuestas de Meta (ACCIONES_JSON: [...]) del texto
    var acciones=[]; var mm=resp.match(/ACCIONES_JSON:\s*(\[[\s\S]*\])\s*$/);
    if(mm){ try{ acciones=JSON.parse(mm[1]); }catch(e){} resp=resp.slice(0,mm.index).trim(); }
    agPush('a',resp); window._agHist.push({role:'assistant',content:resp});
    if(acciones&&acciones.length) agAcciones(acciones);
  }catch(err){ agDots(false); agPush('a','No me pude conectar al cerebro (n8n). Verifica que el webhook «agente-finanzas» esté activo.'); }
  window._agBusy=false; var sb2=document.getElementById('agSend'); if(sb2) sb2.disabled=false;
}
/* Tarjetas de accion de Meta con boton Autorizar (nada se ejecuta sin clic) */
function agAcciones(arr){ var m=document.getElementById('agMsgs'); if(!m) return;
  arr.forEach(function(a){ if(!a||!a.campania_id||!a.tipo) return;
    var lbl=a.tipo==='pausar'?('Pausar campaña: '+(a.nombre||a.campania_id))
      :a.tipo==='activar'?('Activar campaña: '+(a.nombre||a.campania_id))
      :('Presupuesto «'+(a.nombre||a.campania_id)+'» → $'+Number(a.valor||0).toLocaleString('es-CO')+'/día');
    var d=document.createElement('div'); d.className='agAccion';
    d.innerHTML='<div class="agAccT">Acción en Meta · requiere tu autorización</div><div class="agAccL">'+agEsc(lbl)+'</div>'+
      '<div class="agAccB"><button class="agOk">Autorizar</button><button class="agNo">Cancelar</button></div>';
    var done=false;
    d.querySelector('.agOk').onclick=function(){ if(done)return; done=true; agEjecutar(a,d); };
    d.querySelector('.agNo').onclick=function(){ d.querySelector('.agAccB').innerHTML='<span class="agAccMsg" style="color:#8a93a0">Cancelado.</span>'; };
    m.appendChild(d); });
  m.scrollTop=m.scrollHeight; }
async function agEjecutar(a,d){ var b=d.querySelector('.agAccB'); b.innerHTML='<span class="agAccMsg" style="color:#8a6d12">Ejecutando…</span>';
  try{ var r=await fetch(URL_METAACCION,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({campania_id:a.campania_id,tipo:a.tipo,valor:a.valor,nombre:a.nombre})});
    var j=await r.json(); var ok=j&&j.ok;
    b.innerHTML='<span class="agAccMsg" style="color:'+(ok?'#0f7a52':'#c0392b')+'">'+agEsc(j&&j.mensaje?j.mensaje:(ok?'Listo':'No se pudo'))+'</span>';
  }catch(e){ b.innerHTML='<span class="agAccMsg" style="color:#c0392b">No me pude conectar para ejecutar.</span>'; } }

/* ====================== RADAR DE PRODUCTOS (Dropi) ======================
   Nuestro "Dropdata": el backend guarda cada madrugada una foto del inventario
   del catálogo de Dropi, y el stock que baja de un día a otro son las unidades
   que se vendieron. Nada estimado. Dropi no publica ventas por ningún lado.
   ====================================================================== */
/* El radar vive en su PROPIO servicio (repo jamesoterof-ship-it/radar-jaye), aparte
   de Konecta: el 10-ago-2026 un barrido dentro del backend de clientes congeló
   producción 30 min. Servicio, repo y base propios — no comparte nada. */
const URL_RADAR='https://radar-jaye-production.up.railway.app/api/jaye/radar';
const RADAR_CAT={Colombia:'https://app.dropi.co/dashboard/search',
                 Chile:'https://app.dropi.cl/dashboard/search',
                 /* España es Dropi PRO (otra plataforma): su catálogo busca con ?search= */
                 'España':'https://dropipro.com/app/products'};
/* El enlace REAL al producto: el catálogo de Dropi lee el parámetro ?q= y busca.
   (No existe una URL directa a la ficha del producto — se probaron
   /dashboard/product-details/ID y similares y todas rebotan al inicio.) */
function radDropiURL(nombre){
  var par=(radarPais==='España')?'?search=':'?q=';
  return (RADAR_CAT[radarPais]||RADAR_CAT.Colombia)+par+encodeURIComponent(nombre||'');
}
/* Banderas DIBUJADAS, no emoji: Windows no pinta los emoji de bandera y salían
   como cuadros vacíos. */
const RADAR_BANDERA={
  Colombia:'<svg width="18" height="12" viewBox="0 0 6 4" style="border-radius:2px;vertical-align:-1px">'
    +'<rect width="6" height="2" fill="#FCD116"/><rect y="2" width="6" height="1" fill="#003893"/>'
    +'<rect y="3" width="6" height="1" fill="#CE1126"/></svg>',
  Chile:'<svg width="18" height="12" viewBox="0 0 9 6" style="border-radius:2px;vertical-align:-1px">'
    +'<rect width="9" height="3" fill="#fff"/><rect y="3" width="9" height="3" fill="#D52B1E"/>'
    +'<rect width="3" height="3" fill="#0039A6"/>'
    +'<path d="M1.5 0.6l.28.86h.9l-.73.53.28.86-.73-.53-.73.53.28-.86-.73-.53h.9z" fill="#fff"/></svg>',
  'España':'<svg width="18" height="12" viewBox="0 0 6 4" style="border-radius:2px;vertical-align:-1px">'
    +'<rect width="6" height="4" fill="#AA151B"/><rect y="1" width="6" height="2" fill="#F1BF00"/></svg>'
};
var radarPais='Colombia', radarFecha='', radarVentana=14, radarDatos=null;

function radNum(v){ return Number(v||0).toLocaleString('es-CO'); }
function radPlata(v){
  /* España va en euros, con coma decimal y el símbolo detrás (3,99 €) */
  if(radarPais==='España') return Number(v||0).toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
  return '$'+Number(v||0).toLocaleString(radarPais==='Chile'?'es-CL':'es-CO');
}
function radEsc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){
  return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
/* El ID de Dropi: se copia con un clic para pegarlo en el buscador de Dropi. */
function radCopiarId(el,id){
  var previo=el.textContent;
  var ok=function(){ el.textContent='ID '+id+' copiado'; setTimeout(function(){ el.textContent=previo; },1400); };
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(id).then(ok,function(){ radCopiarFallback(id,ok); }); }
    else radCopiarFallback(id,ok);
  }catch(e){ radCopiarFallback(id,ok); }
}
function radCopiarFallback(id,ok){
  try{
    var t=document.createElement('textarea'); t.value=id;
    t.style.position='fixed'; t.style.opacity='0'; document.body.appendChild(t);
    t.select(); document.execCommand('copy'); document.body.removeChild(t); ok();
  }catch(e){}
}
function radMedalla(i){ return 'rad-med'+(i===0?' o1':i===1?' o2':i===2?' o3':''); }
function radFoto(p){ return p.imagen
  ? '<img class="rad-foto" loading="lazy" src="'+radEsc(p.imagen)+'" alt="">'
  : '<div class="rad-foto"></div>'; }

/* ---------- carga principal ---------- */
async function cargarRadar(){
  var cont=document.getElementById('radarDia'); if(!cont) return;
  cont.innerHTML='<tr><td colspan="3" class="vacio">Cargando…</td></tr>';
  try{
    var u=URL_RADAR+'/panel?pais='+encodeURIComponent(radarPais)
         +'&dias='+radarVentana+'&limite_dia=50&limite_top=25'
         +(radarFecha?'&fecha='+radarFecha:'');
    var d=await (await fetch(u)).json();
    radarDatos=d;
    radarPintaPaises();
    if(!d.listo){
      document.getElementById('radarChips').innerHTML=
        '<div class="rad-cp">'+radEsc(d.mensaje||'Sin datos todavía')+'</div>';
      cont.innerHTML='<tr><td colspan="3" class="vacio">'+radEsc(d.mensaje||'Todavía no hay dos fotos para comparar.')+'</td></tr>';
      document.getElementById('radarTop').innerHTML='<tr><td colspan="3" class="vacio">—</td></tr>';
      return;
    }
    radarFecha=d.fecha;
    radarPintaChips(d); radarPintaTitular(d); radarPintaFechas(d);
    radarPintaDia(d); radarPintaTop(d);
  }catch(e){
    cont.innerHTML='<tr><td colspan="3" class="vacio">No me pude conectar con el radar.</td></tr>';
  }
}

function radarPintaPaises(){
  var c=document.getElementById('radarPaises'); if(!c) return;
  var lista=[{p:'Colombia'},{p:'Chile'},{p:'España'}];
  c.innerHTML=lista.map(function(x){
    var act=x.p===radarPais;
    return '<button class="rad-pais'+(act?' on':'')+'" onclick="radarVerPais(\''+x.p+'\')">'
      +(RADAR_BANDERA[x.p]||'')+' <span style="margin-left:5px">'+x.p+'</span></button>';
  }).join('');
}
function radarVerPais(p){ radarPais=p; radarFecha=''; cargarRadar(); }

function radarPintaChips(d){
  var r=d.resumen||{}, c=document.getElementById('radarChips'); if(!c) return;
  var cambio=r.cambio_pct;
  var cb=cambio===null||cambio===undefined ? ''
    : ' <span class="'+(cambio>=0?'rad-sube':'rad-baja')+'">'+(cambio>=0?'▲':'▼')+' '+Math.abs(cambio)+'%</span>';
  /* 22-09: James apagó el radar de Colombia (consumía full en Railway). La foto del
     22-09 quedó a medias (3999/4000 páginas) y el panel la pintaba "barriendo" para
     siempre. Aquí se dice la verdad: apagado, con datos hasta esa fecha.
     28-09: Colombia PRENDIDO otra vez con el radar nuevo (guarda solo lo que cambia). */
  var RADAR_APAGADO={};
  var cob=RADAR_APAGADO[d.pais]?'<span class="rad-baja" title="Radar apagado el '+RADAR_APAGADO[d.pais]+' por James. Datos hasta esa fecha.">apagado '+RADAR_APAGADO[d.pais]+'</span>'
    :(r.catalogo&&r.barrido_completo)?'<span class="rad-sube">completo</span>'
    :'<span class="rad-baja">barriendo</span>';
  c.innerHTML=
     '<div class="rad-cp"><span class="et">'+radEsc(d.fecha)+' · '+radEsc(d.pais)+'</span></div>'
    +'<div class="rad-cp" style="border-color:#c9a227"><span class="et">Unidades</span> <b>'+radNum(r.unidades)+'</b>'+cb+'</div>'
    +'<div class="rad-cp"><span class="et">Productos con venta</span> <b>'+radNum(r.productos)+'</b></div>'
    +'<div class="rad-cp"><span class="et">Proveedores activos</span> <b>'+radNum(r.proveedores)+'</b></div>'
    +'<div class="rad-cp"><span class="et">Costo promedio</span> <b>'+radPlata(r.ticket)+'</b></div>'
    +'<div class="rad-cp"><span class="et">Catálogo vigilado</span> <b>'+radNum(r.catalogo)+'</b> '+cob+'</div>';
}

function radarPintaTitular(d){
  var r=d.resumen||{}, box=document.getElementById('radarTitular'); if(!box) return;
  var c=r.cambio_pct;
  box.style.display='flex';
  var ico=document.getElementById('radarTitIco');
  if(c===null||c===undefined){ ico.textContent='•'; ico.style.background='#eef1f5'; ico.style.color='#8a93a0'; }
  else if(c>=0){ ico.textContent='▲'; ico.style.background='#e6f6ee'; ico.style.color='#1e8e5a'; }
  else { ico.textContent='▼'; ico.style.background='#fdecea'; ico.style.color='#c0392b'; }
  document.getElementById('radarTitH').textContent=
    c===null||c===undefined ? d.pais+': '+radNum(r.unidades)+' unidades el '+d.fecha
    : d.pais+(c>=0?' subió ':' bajó ')+Math.abs(c)+'% frente al día anterior';
  document.getElementById('radarTitP').textContent=
    radNum(r.unidades)+' unidades en '+radNum(r.productos)+' productos activos, de '
    +radNum(r.proveedores)+' proveedores. Comparado contra el '+d.compara_con+'.';
}

function radarPintaFechas(d){
  var c=document.getElementById('radarFechas'); if(!c) return;
  var dias=['dom','lun','mar','mié','jue','vie','sáb'];
  c.innerHTML=(d.fechas||[]).slice(0,14).map(function(f){
    var p=f.split('-'), fe=new Date(+p[0],+p[1]-1,+p[2]);
    return '<button class="rad-fe'+(f===d.fecha?' on':'')+'" onclick="radarVerFecha(\''+f+'\')">'
      +'<span>'+dias[fe.getDay()]+'</span><b>'+(+p[2])+'</b></button>';
  }).join('');
}
function radarVerFecha(f){ radarFecha=f; cargarRadar(); }

/* Barritas de los últimos días + flecha de tendencia. Si todavía no hay con qué
   comparar (un solo día medido) se muestra "—", nunca una flecha inventada. */
function radarTendencia(p){
  var s=p.serie||[], t=p.tendencia;
  var color = t==null ? '#8a93a0' : (t>0?'#1e8e5a':t<0?'#c0392b':'#8a93a0');
  var texto = t==null ? (s.length<2?'primer día':'estable')
            : (t>0?'▲ +':t<0?'▼ ':'')+(t===0?'estable':Math.abs(t)+'%');
  var barras='';
  if(s.length){
    var max=Math.max.apply(null,s)||1;
    barras='<span class="rad-spark" style="color:'+color+'">'
      + s.slice(-7).map(function(v){
          return '<i style="height:'+Math.max(3,Math.round(v/max*20))+'px"></i>'; }).join('')
      +'</span>';
  }
  return '<div style="font-size:11px;font-weight:750;color:'+color+'">'+texto+'</div>'+barras;
}

function radarFilaProducto(p,i,derecha){
  return '<tr onclick="abrirFichaRadar('+p.id+')">'
    +'<td><div class="'+radMedalla(i)+'">'+(i+1)+'</div></td>'
    +'<td><div class="rad-prod">'+radFoto(p)+'<div>'
      +'<div class="rad-nom">'+radEsc(p.nombre)+'</div>'
      +'<div class="rad-meta">'+radEsc(p.proveedor||'')+(p.ciudad?' · '+radEsc(p.ciudad):'')+'</div>'
    +'</div></div></td>'
    +'<td>'+radarTendencia(p)+'</td>'
    +'<td style="text-align:right"><div class="rad-und">'+radNum(p.vendidas)+'</div>'
      +'<div style="font-size:10.5px;color:#8a93a0">'+derecha(p)+'</div></td>'
    +'<td style="text-align:right"><a href="'+radDropiURL(p.nombre)+'" target="_blank" rel="noopener"'
      +' onclick="event.stopPropagation()" title="Abrir en Dropi"'
      +' style="color:#8a6d10;text-decoration:none;font-size:15px">↗</a></td></tr>';
}

function radarPintaDia(d){
  var lista=d.dia||[], q=(document.getElementById('radarBuscar')||{}).value||'';
  if(q.trim()){ var s=q.trim().toLowerCase();
    lista=lista.filter(function(p){ return (p.nombre||'').toLowerCase().indexOf(s)>=0
      || (p.proveedor||'').toLowerCase().indexOf(s)>=0 || (p.ciudad||'').toLowerCase().indexOf(s)>=0; }); }
  var b=document.getElementById('radarDia');
  b.innerHTML=lista.length
    ? lista.map(function(p,i){ return radarFilaProducto(p,i,function(x){ return radPlata(x.precio); }); }).join('')
    : '<tr><td colspan="5" class="vacio">Ningún producto se movió ese día.</td></tr>';
  document.getElementById('radarDiaSub').textContent=d.fecha+' · '+radNum((d.resumen||{}).productos)+' con movimiento';
  document.getElementById('radarDiaPie').innerHTML='Mostrando '+lista.length
    +' · todos con nombre, proveedor y precio a la vista';
}

function radarPintaTop(d){
  var lista=d.top||[], b=document.getElementById('radarTop');
  // El ranking viene ordenado por PROMEDIO DIARIO de la ventana (no por el pico de
  // un día): ganador es el que sostiene ventas, y por eso se muestra el promedio.
  b.innerHTML=lista.length
    ? lista.map(function(p,i){ return radarFilaProducto(p,i,function(x){
        return x.promedio+'/día'+(x.margen==null?'':' · '+x.margen+'%'); }); }).join('')
    : '<tr><td colspan="5" class="vacio">Todavía no hay ventana de '+radarVentana+' días.</td></tr>';
  var dm=lista.length?(lista[0].dias_medidos||1):0;
  document.getElementById('radarTopPie').innerHTML='Ordenado por promedio diario · ventana desde el '
    +radEsc(d.ventana_desde||'')+' ('+dm+' día'+(dm===1?'':'s')+' medido'+(dm===1?'':'s')+')'
    +' · sin candados: aquí no se oculta nada';
}

/* ---------- la ficha del producto ---------- */
async function abrirFichaRadar(id){
  var velo=document.getElementById('radarVelo'), caja=document.getElementById('radarFicha');
  velo.classList.add('on'); caja.innerHTML='<div class="vacio">Cargando…</div>';
  try{
    var d=await (await fetch(URL_RADAR+'/producto?id='+id+'&pais='+encodeURIComponent(radarPais)
                             +'&dias='+radarVentana)).json();
    if(!d.encontrado){ caja.innerHTML='<div class="vacio">No encontré ese producto.</div>'; return; }
    caja.innerHTML=radarFichaHTML(d);
    radarDibujaCurva(d.serie);
  }catch(e){ caja.innerHTML='<div class="vacio">No me pude conectar.</div>'; }
}
function cerrarFicha(){ document.getElementById('radarVelo').classList.remove('on'); }

function radarFichaHTML(d){
  var p=d.producto, t=d.totales, enlace=radDropiURL(p.nombre);
  var chip=function(x){ return '<span style="font-size:10.5px;border:1px solid var(--border);border-radius:6px;padding:2px 8px;color:var(--ink-2)">'+x+'</span>'; };
  var filas=d.serie.slice().reverse().map(function(s,i,arr){
    var prev=arr[i+1], cambio='—', col='#8a93a0';
    if(s.vendidas!=null && prev && prev.vendidas){
      var c=Math.round((s.vendidas-prev.vendidas)/prev.vendidas*100);
      cambio=(c>=0?'▲ ':'▼ ')+Math.abs(c)+'%'; col=c>=0?'#1e8e5a':'#c0392b';
    }
    return '<tr><td>'+s.fecha.slice(5).split('-').reverse().join('/')+'</td>'
      +'<td style="text-align:right">'+radNum(s.stock)+'</td>'
      +'<td style="text-align:right"><b>'+(s.vendidas==null?'—':radNum(s.vendidas))+'</b></td>'
      +'<td style="text-align:right;color:'+col+';font-weight:700">'+cambio+'</td></tr>';
  }).join('');
  return ''
   +'<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding-bottom:12px;border-bottom:1px solid var(--border)">'
   + (p.imagen?'<img class="rad-foto" style="width:54px;height:54px" src="'+radEsc(p.imagen)+'" alt="">':'<div class="rad-foto" style="width:54px;height:54px"></div>')
   +'<div><h3 style="margin:0;font-size:16px;font-weight:780">'+radEsc(p.nombre)+'</h3>'
   +'<div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:5px">'
   + (p.id!=null?'<span title="ID en Dropi — clic para copiar" onclick="radCopiarId(this,\''+radEsc(p.id)+'\')" style="font-size:10.5px;border:1px solid var(--border);border-radius:6px;padding:2px 8px;color:var(--ink-2);cursor:pointer;font-weight:700;background:#f4f6f9">ID '+radEsc(p.id)+'</span>':'')
   + chip(radEsc(p.proveedor||'—')) + (p.ciudad?chip(radEsc(p.ciudad)):'') + (p.categoria?chip(radEsc(p.categoria)):'')
   + chip(radPlata(p.precio)+' costo') + (p.margen!=null?chip(p.margen+'% margen'):'')
   + (p.stock!=null?chip(radNum(p.stock)+' en stock'):'')
   +'</div></div></div>'
   +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:9px;padding:13px 0;border-bottom:1px solid var(--border)">'
   +'<div class="rad-k"><span class="r">Total vendido</span><span class="v">'+radNum(t.vendidas)+'</span><span class="p">en '+t.dias+' día(s)</span></div>'
   +'<div class="rad-k"><span class="r">Promedio diario</span><span class="v">'+t.promedio+'</span><span class="p">por día</span></div>'
   +'<div class="rad-k"><span class="r">Máximo diario</span><span class="v">'+radNum(t.maximo)+'</span><span class="p">'+(t.dia_maximo||'—')+'</span></div>'
   +'<div class="rad-k"><span class="r">Días con venta</span><span class="v">'+t.dias_con_venta+' / '+t.dias+'</span><span class="p">'+(t.dias&&t.dias_con_venta===t.dias?'vende todos los días':'con movimiento')+'</span></div>'
   +'</div>'
   +'<div style="display:grid;grid-template-columns:1.4fr 1fr;gap:14px;padding-top:13px" id="radarFichaBody">'
   +'<div><div style="font-size:13px;font-weight:750;margin-bottom:6px">Tendencia de ventas</div>'
   +'<canvas id="radarCurva" height="150"></canvas></div>'
   +'<div><div style="font-size:13px;font-weight:750;margin-bottom:6px">Detalle diario</div>'
   +'<table style="font-size:12px"><thead><tr><th>Fecha</th><th style="text-align:right">Stock</th>'
   +'<th style="text-align:right">Ventas</th><th style="text-align:right">Cambio</th></tr></thead>'
   +'<tbody>'+filas+'</tbody></table></div></div>'
   +'<div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:13px;margin-top:13px;border-top:1px solid var(--border)">'
   +'<a href="'+enlace+'" target="_blank" rel="noopener" style="border:1px solid #c9a227;color:#8a6d10;'
   +'border-radius:8px;padding:7px 15px;font-size:12.5px;font-weight:650;text-decoration:none">Ver en Dropi ↗</a>'
   +'<button onclick="cerrarFicha()" style="border:1px solid var(--border);background:var(--surface-2);'
   +'color:var(--ink-2);border-radius:8px;padding:7px 15px;font-size:12.5px;font-weight:650;cursor:pointer">Cerrar</button>'
   +'</div>';
}

function radarDibujaCurva(serie){
  var cv=document.getElementById('radarCurva'); if(!cv||!cv.getContext) return;
  var datos=serie.filter(function(s){ return s.vendidas!=null; });
  if(!datos.length){ return; }
  var an=cv.parentNode.clientWidth||420, al=150;
  cv.width=an*2; cv.height=al*2; cv.style.width=an+'px'; cv.style.height=al+'px';
  var g=cv.getContext('2d'); g.scale(2,2); g.clearRect(0,0,an,al);
  var max=Math.max.apply(null,datos.map(function(s){return s.vendidas;}))||1;
  var px=function(i){ return datos.length<2?an/2:12+i*((an-24)/(datos.length-1)); };
  var py=function(v){ return al-22-(v/max)*(al-40); };
  g.strokeStyle='#e3e8ee'; g.lineWidth=1; g.setLineDash([3,4]);
  [0.25,0.5,0.75].forEach(function(f){ var y=al-22-(f*(al-40));
    g.beginPath(); g.moveTo(10,y); g.lineTo(an-10,y); g.stroke(); });
  g.setLineDash([]);
  g.strokeStyle='#1e8e5a'; g.lineWidth=2.5; g.lineJoin='round'; g.beginPath();
  datos.forEach(function(s,i){ i?g.lineTo(px(i),py(s.vendidas)):g.moveTo(px(i),py(s.vendidas)); });
  g.stroke();
  g.fillStyle='#c9a227';
  g.beginPath(); g.arc(px(datos.length-1),py(datos[datos.length-1].vendidas),4,0,7); g.fill();
  g.fillStyle='#8a93a0'; g.font='10px Segoe UI';
  datos.forEach(function(s,i){ if(i===0||i===datos.length-1||datos.length<6)
    g.fillText(s.fecha.slice(8)+'/'+s.fecha.slice(5,7),px(i)-11,al-6); });
}

document.addEventListener('DOMContentLoaded',function(){
  var b=document.getElementById('radarBuscar');
  if(b) b.addEventListener('input',function(){ if(radarDatos&&radarDatos.listo) radarPintaDia(radarDatos); });
  var v=document.getElementById('radarVentana');
  if(v) v.addEventListener('click',function(e){
    var t=e.target.closest('button'); if(!t) return;
    v.querySelectorAll('button').forEach(function(x){ x.classList.toggle('on',x===t); });
    radarVentana=+t.dataset.d||7; cargarRadar(); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') cerrarFicha(); });
});

/* ====================== CALCULADORA DE COMBOS ====================== */
const URL_CALC=BASE+'/calc-productos';
window._calcProds=[]; window._calcPrecios={};
async function cargarCalc(){ var sel=document.getElementById('calcProd'); if(!sel) return;
  if(!window._calcProds.length){ try{ var r=await fetch(URL_CALC); var a=await r.json(); window._calcProds=Array.isArray(a)?a:(a.data||a.objects||[]); }catch(e){} }
  if(!sel.dataset.ready){
    var html='<option value="">— elige un producto —</option>';
    window._calcProds.forEach(function(p,i){ html+='<option value="'+i+'">'+esc(p.nombre||('id '+p.producto_id))+'</option>'; });
    html+='<option value="nuevo">+ Producto nuevo (escribo el costo)</option>';
    sel.innerHTML=html; sel.dataset.ready='1';
  }
  // promedios GLOBALES fijos del histórico (transporte entre regiones, Meta, devolución) — editables
  var g=window._calcProds[0]||{};
  var setIf=function(id,val){ var el=document.getElementById(id); if(el&&!el.value&&val!=null) el.value=val; };
  setIf('calcFlete',g.flete_prom_clp); setIf('calcCac',g.cac_prom_clp); setIf('calcDevol',g.devol_prom_pct);
  renderCalc();
}
function calcPick(){ var sel=document.getElementById('calcProd'); var v=sel.value; window._calcPrecios={};
  if(v!=='' && v!=='nuevo'){ var p=window._calcProds[+v];
    if(p){ document.getElementById('calcCosto').value=p.costo_unit_clp||''; } }  // solo el COSTO cambia por producto; transporte/Meta/devolución quedan en el promedio fijo
  renderCalc(); }
function calcReset(){ window._calcPrecios={}; renderCalc(); }
function calcSetMk(n){ var el=document.getElementById('calcMarkup'); if(el) el.value=n; window._calcPrecios={}; renderCalc(); }
function _fclp(n){ return '$'+Math.round(n||0).toLocaleString('es-CL'); }
function _calcCarga(){ var d=(+(document.getElementById('calcDevol')||{}).value||0)/100; if(d<0)d=0; if(d>=0.95)d=0.95; return 1/(1-d); }
function renderCalc(){ var tb=document.getElementById('calcBody'); if(!tb) return;
  var costo=+(document.getElementById('calcCosto')||{}).value||0;
  var flete=+(document.getElementById('calcFlete')||{}).value||0;
  var cac=+(document.getElementById('calcCac')||{}).value||0;
  var mk=+(document.getElementById('calcMarkup')||{}).value||0;
  var carga=_calcCarga();
  if(!costo){ tb.innerHTML='<tr><td colspan="9" class="vacio">Elige un producto o escribe el costo unitario.</td></tr>'; return; }
  var flC=Math.round(flete*carga), caC=Math.round(cac*carga);
  tb.innerHTML=[1,2,3].map(function(n){
    var cp=costo*n, ct=cp+flC+caC, sug=Math.round(ct*(1+mk/100));
    var pr=(window._calcPrecios[n]!=null)?window._calcPrecios[n]:sug;
    var gan=pr-ct, mg=pr?Math.round(gan/pr*100):0;
    return '<tr><td><b>Combo x'+n+'</b></td><td>'+n+'</td><td class="money">'+_fclp(cp)+'</td><td class="money">'+_fclp(flC)+'</td><td class="money" style="color:#b06a00">'+_fclp(caC)+'</td><td class="money" style="font-weight:700">'+_fclp(ct)+'</td>'+
      '<td><input type="number" inputmode="numeric" data-n="'+n+'" value="'+pr+'" oninput="calcPrecio('+n+',this.value)"></td>'+
      '<td class="money" style="font-weight:700;color:'+(gan>=0?'#0f7a52':'#c0392b')+'">'+_fclp(gan)+'</td>'+
      '<td style="color:'+(mg>=0?'#0f7a52':'#c0392b')+'">'+mg+'%</td></tr>';
  }).join('');
}
function calcPrecio(n,v){ window._calcPrecios[n]= (v===''?null:(+v||0));
  var costo=+(document.getElementById('calcCosto')||{}).value||0, flete=+(document.getElementById('calcFlete')||{}).value||0, cac=+(document.getElementById('calcCac')||{}).value||0;
  var carga=_calcCarga();
  var ct=costo*n+Math.round(flete*carga)+Math.round(cac*carga), pr=window._calcPrecios[n]||0, gan=pr-ct, mg=pr?Math.round(gan/pr*100):0;
  var inp=document.querySelector('#calcBody input[data-n="'+n+'"]'); if(!inp) return;
  var tds=inp.closest('tr').querySelectorAll('td');
  tds[7].textContent=_fclp(gan); tds[7].style.color=gan>=0?'#0f7a52':'#c0392b';
  tds[8].textContent=mg+'%'; tds[8].style.color=mg>=0?'#0f7a52':'#c0392b';
}

/* ---------- Creador de anuncios IA (profesional) ---------- */
var AD_PAISES={
  Chile:{num:'+56 9 6477 5539',numId:'966653193207908',pixel:'Jaye Hogar',pixelId:'1249894010361489'},
  Colombia:{num:'+57 314 5021958',numId:'1134195636445391',pixel:'Colombia',pixelId:'963855752775059'},
  Paraguay:{num:'+595 975 357165',numId:'1114986368370031',pixel:'JAYE PARAGUAY',pixelId:'2162367424167882'}
};
var AD_PAGE={nombre:'Jaye Group',id:'1021271641058424'};
var AD_NUMS=[{id:'966653193207908',label:'🇨🇱 +56 9 6477 5539 (Chile)'},{id:'1134195636445391',label:'🇨🇴 +57 314 5021958 (Colombia)'},{id:'1114986368370031',label:'🇵🇾 +595 975 357165 (Paraguay)'}];
var AD_PIXELS=[{id:'1249894010361489',label:'Jaye Hogar (Chile)'},{id:'963855752775059',label:'Colombia'},{id:'2162367424167882',label:'JAYE PARAGUAY'},{id:'1503126321234302',label:'GUATEMALA'},{id:'966394032414530',label:'JAYE STORE'}];
var AD_COUNTRIES='Afganistán,Albania,Alemania,Andorra,Angola,Arabia Saudita,Argelia,Argentina,Armenia,Australia,Austria,Bélgica,Bolivia,Brasil,Bulgaria,Canadá,Chile,China,Chipre,Colombia,Corea del Sur,Costa Rica,Croacia,Cuba,Dinamarca,Ecuador,Egipto,El Salvador,Emiratos Árabes Unidos,Eslovaquia,Eslovenia,España,Estados Unidos,Estonia,Filipinas,Finlandia,Francia,Grecia,Guatemala,Honduras,Hungría,India,Indonesia,Irlanda,Israel,Italia,Japón,Letonia,Lituania,Luxemburgo,Malasia,Marruecos,México,Nicaragua,Nigeria,Noruega,Nueva Zelanda,Países Bajos,Panamá,Paraguay,Perú,Polonia,Portugal,Puerto Rico,Reino Unido,República Checa,República Dominicana,Rumania,Rusia,Singapur,Sudáfrica,Suecia,Suiza,Tailandia,Turquía,Ucrania,Uruguay,Venezuela,Vietnam'.split(',');
var AD_PRODUCTS=['DRAINPRO','Shilajit Ultra',"NAD+ Men's Complex"];
var AD_CTAS_ALL=[{v:'WHATSAPP_MESSAGE',t:'Enviar mensaje (WhatsApp)'},{v:'MESSAGE_PAGE',t:'Enviar mensaje'},{v:'SHOP_NOW',t:'Comprar'},{v:'ORDER_NOW',t:'Pedir ahora'},{v:'LEARN_MORE',t:'Más información'},{v:'SIGN_UP',t:'Registrarte'},{v:'SUBSCRIBE',t:'Suscribirte'},{v:'GET_OFFER',t:'Conseguir oferta'},{v:'GET_QUOTE',t:'Solicitar presupuesto'},{v:'CONTACT_US',t:'Contáctanos'},{v:'APPLY_NOW',t:'Solicitar ahora'},{v:'DOWNLOAD',t:'Descargar'},{v:'BOOK_TRAVEL',t:'Reservar'},{v:'DONATE_NOW',t:'Donar'},{v:'WATCH_MORE',t:'Ver más'},{v:'LISTEN_NOW',t:'Escuchar ahora'},{v:'CALL_NOW',t:'Llamar ahora'},{v:'GET_DIRECTIONS',t:'Cómo llegar'},{v:'SEE_MENU',t:'Ver menú'},{v:'BUY_TICKETS',t:'Comprar entradas'},{v:'GET_SHOWTIMES',t:'Ver horarios'},{v:'REQUEST_TIME',t:'Solicitar hora'},{v:'SAVE',t:'Guardar'},{v:'NO_BUTTON',t:'Sin botón'}];
var AD_PAGEPIC='https://graph.facebook.com/'+AD_PAGE.id+'/picture?type=square&width=96&height=96';
var _adAds=[]; var _adCopyPool=null;
function adCtaUpd(){ var s=document.getElementById('adCta'); if(!s) return; var cur=s.value; if(!s.children.length) s.innerHTML=AD_CTAS_ALL.map(function(c){return '<option value="'+c.v+'">'+c.t+'</option>';}).join(''); if(cur){ s.value=cur; } else { s.value=(_adDest==='whatsapp'?'WHATSAPP_MESSAGE':'SHOP_NOW'); } }
function adCtaLabel(v){ if(!v) return ''; for(var k=0;k<AD_CTAS_ALL.length;k++){ if(AD_CTAS_ALL[k].v===v) return AD_CTAS_ALL[k].t; } return v; }
function adFill(){
  var pl=document.getElementById('adPaisList'); if(pl&&!pl.children.length) pl.innerHTML=AD_COUNTRIES.map(function(c){return '<option value="'+c+'">';}).join('');
  var prl=document.getElementById('adProdList'); if(prl&&!prl.children.length) prl.innerHTML=AD_PRODUCTS.map(function(c){return '<option value="'+c+'">';}).join('');
  var ns=document.getElementById('adNum'); if(ns&&!ns.children.length) ns.innerHTML=AD_NUMS.map(function(n){return '<option value="'+n.id+'">'+n.label+'</option>';}).join('');
  var px=document.getElementById('adPixel'); if(px&&!px.children.length) px.innerHTML=AD_PIXELS.map(function(p){return '<option value="'+p.id+'">'+p.label+'</option>';}).join('');
}
var _adFiles=[]; var _adDest='whatsapp';
function waSvg(color,size){ size=size||15; return '<svg viewBox="0 0 24 24" width="'+size+'" height="'+size+'" fill="'+(color||'currentColor')+'" style="flex-shrink:0;vertical-align:-2px" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>'; }
function adChip(t){ return '<span style="background:var(--surface-2);border:1px solid var(--border);border-radius:999px;padding:4px 11px;color:var(--ink-2)">'+t+'</span>'; }
function adPaisUpd(){
  var pais=(document.getElementById('adPais')||{}).value||'';
  var def=AD_PAISES[pais];
  if(def){ var ns=document.getElementById('adNum'); if(ns) ns.value=def.numId; var px=document.getElementById('adPixel'); if(px) px.value=def.pixelId; }
  var a=document.getElementById('adAuto'); if(a) a.innerHTML=adChip('📄 Página: '+AD_PAGE.nombre)+adChip('💡 Elige número y pixel arriba (puedes cambiarlos)');
  adNombreSug();
}
function adNombreSug(){
  var nom=document.getElementById('adNombre'); if(!nom||nom.dataset.edit) return;
  var pais=(document.getElementById('adPais')||{}).value||'Chile';
  var prod=(document.getElementById('adProd')||{}).value||'';
  var d=new Date(); var f=(''+d.getDate()).padStart(2,'0')+'-'+(''+(d.getMonth()+1)).padStart(2,'0');
  nom.value=pais+' · '+prod+' · '+f;
}
function adDestUpd(){ var w=document.getElementById('adLinkWrap'); if(w) w.style.display=(_adDest==='link')?'':'none'; var nw=document.getElementById('adNumWrap'); if(nw) nw.style.display=(_adDest==='whatsapp')?'':'none'; adCtaUpd(); if(_adAds.length) renderGaleria(); }
function adSugPresup(){ document.getElementById('adPresup').value=50000; if(typeof toast==='function')toast('Sugerido: 50.000 COP/día para empezar y que Meta aprenda'); }
var _adGeos=[]; var _geoTimer=null;
function adGeoBuscar(){
  clearTimeout(_geoTimer);
  var q=document.getElementById('adUbic').value.trim(); var sug=document.getElementById('adGeoSug');
  if(q.length<2){ sug.style.display='none'; sug.innerHTML=''; return; }
  _geoTimer=setTimeout(function(){
    var pais=(document.getElementById('adPais')||{}).value||'';
    sug.style.display='block'; sug.innerHTML='<div style="padding:8px 11px;color:#8a93a0;font-size:12px">Buscando…</div>';
    fetch(URL_BUSCAGEO+'?q='+encodeURIComponent(q)+'&pais='+encodeURIComponent(pais)).then(function(r){return r.json();}).then(function(j){
      var arr=(j&&j.data)||[];
      if(!arr.length){ sug.innerHTML='<div style="padding:8px 11px;color:#8a93a0;font-size:12px">Sin resultados.</div>'; return; }
      sug.innerHTML=arr.map(function(x){ return '<div class="adGeoItem" data-k="'+x.key+'" data-n="'+String(x.name).replace(/"/g,'&quot;')+'" style="padding:8px 11px;cursor:pointer;font-size:13px;border-bottom:1px solid var(--border);color:var(--ink)">'+String(x.name).replace(/</g,'&lt;')+' <span style="color:#8a93a0;font-size:11px">'+(x.type==='city'?'ciudad':'región')+'</span></div>'; }).join('');
      [].slice.call(sug.querySelectorAll('.adGeoItem')).forEach(function(it){ it.addEventListener('click',function(){ adGeoAdd(it.dataset.k,it.dataset.n); }); });
    }).catch(function(){ sug.innerHTML='<div style="padding:8px 11px;color:#8a93a0;font-size:12px">No se pudo buscar (activa "Buscar Geo Meta" en n8n).</div>'; });
  },350);
}
function adGeoAdd(key,name){ if(!_adGeos.some(function(g){return g.key===key;})) _adGeos.push({key:key,name:name}); document.getElementById('adUbic').value=''; document.getElementById('adGeoSug').style.display='none'; adGeoRender(); }
function adGeoDel(key){ _adGeos=_adGeos.filter(function(g){return String(g.key)!==String(key);}); adGeoRender(); }
function adGeoRender(){
  var box=document.getElementById('adGeoChips'); if(!box) return;
  if(!_adGeos.length){ box.innerHTML='<span style="font-size:11.5px;color:#8a93a0">Vacío = todo el país</span>'; return; }
  box.innerHTML=_adGeos.map(function(g){ return '<span style="display:inline-flex;align-items:center;gap:5px;background:var(--surface-2);border:1px solid var(--border);border-radius:999px;padding:3px 4px 3px 10px;font-size:12px;color:var(--ink)">'+String(g.name).replace(/</g,'&lt;')+'<button type="button" onclick="adGeoDel(\''+g.key+'\')" style="border:0;background:none;color:#8a93a0;cursor:pointer;font-size:15px;line-height:1;padding:0 3px">×</button></span>'; }).join('');
}
function adFilePick(){
  var sel=[].slice.call((document.getElementById('adFile')||{}).files||[]);
  sel.forEach(function(f){ if(!_adFiles.some(function(g){return g.name===f.name&&g.size===f.size;})) _adFiles.push(f); });
  var inp=document.getElementById('adFile'); if(inp) inp.value='';
  adFileRender();
}
function adFileDel(i){ _adFiles.splice(i,1); adFileRender(); }
function adDragOver(e){ e.preventDefault(); var z=document.getElementById('adDropZone'); if(z) z.style.background='var(--surface)'; }
function adDragLeave(e){ var z=document.getElementById('adDropZone'); if(z) z.style.background='var(--surface-2)'; }
function adDrop(e){ e.preventDefault(); adDragLeave(e); var fs=(e.dataTransfer&&e.dataTransfer.files)?[].slice.call(e.dataTransfer.files):[]; fs.forEach(function(f){ if(/image|video/.test(f.type) && !_adFiles.some(function(g){return g.name===f.name&&g.size===f.size;})) _adFiles.push(f); }); adFileRender(); }
function adFileRender(){
  var nImg=_adFiles.filter(function(f){return /image/.test(f.type);}).length, nVid=_adFiles.filter(function(f){return /video/.test(f.type);}).length;
  var fn=document.getElementById('adFileName'); if(fn) fn.textContent='';
  var tip=document.getElementById('adCreaTip'); if(tip) tip.textContent=_adFiles.length?('('+nVid+' video, '+nImg+' imagen) → '+_adFiles.length+' anuncios'):'La IA recomienda 4-6 creativos (cada uno = un anuncio)';
  var list=document.getElementById('adFileList');
  if(list) list.innerHTML=_adFiles.map(function(f,i){ return '<span style="display:inline-flex;align-items:center;gap:6px;background:var(--surface-2);border:1px solid var(--border);border-radius:8px;padding:4px 5px 4px 9px;font-size:12px;color:var(--ink);margin:4px 5px 0 0">'+(/video/.test(f.type)?'🎬':'🖼️')+' '+esc2(f.name).slice(0,26)+'<button type="button" onclick="adFileDel('+i+')" title="Quitar" style="border:0;background:none;color:#8a93a0;cursor:pointer;font-size:15px;line-height:1;padding:0 3px">×</button></span>'; }).join('');
}
function pick(arr,i){ if(!arr||!arr.length) return ''; return arr[i%arr.length]; }
function win(arr,start,n){ if(!arr||!arr.length) return []; var o=[]; for(var k=0;k<Math.min(n,arr.length);k++) o.push(arr[(start+k)%arr.length]); return o; }
function generarAnuncios(){
  if(!_adFiles.length){ if(typeof toast==='function')toast('Sube al menos un video o imagen'); return; }
  var prod=document.getElementById('adProd').value, desc=document.getElementById('adDesc').value.trim(), pais=document.getElementById('adPais').value, link=(document.getElementById('adLinkProd')||{}).value||'', estudio=(document.getElementById('adEstudio')||{}).value||'';
  if(_adTarget){ prod=_adTarget.nombre; pais=_adTarget.pais||pais; estudio=(_adTarget.copy||'')+' '+estudio; link=''; }
  var btn=document.getElementById('adGenBtn'); var old=btn.textContent; btn.disabled=true; btn.textContent='Mirando creativos… 👀';
  var panel=document.getElementById('adGaleriaPanel'); panel.style.display='block';
  document.getElementById('adGaleria').innerHTML='<div class="vacio" style="grid-column:1/-1">La IA está mirando cada imagen/video y escribiendo el copy de cada uno… 👀✍️</div>';
  document.getElementById('adMontaMsg').innerHTML='';
  // un copy POR creativo: la IA VE la imagen (o un fotograma del video) y escribe el copy que coincide con ESE visual
  _adAds=_adFiles.map(function(){ return { textos:['…'], titulares:[''], descripciones:[''], cargando:true }; });
  renderGaleria();
  Promise.all(_adFiles.map(function(f,i){
    return _adVisualImg(f).then(function(img){
      return fetch(URL_GENCOPY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({producto:prod,descripcion:desc,copy_actual:'',pais:pais,link:link,estudio:estudio,img:img})})
        .then(function(r){return r.json();})
        .then(function(j){ if(j&&j.textos&&j.textos.length){ _adAds[i]={ textos:win(j.textos,0,3), titulares:win(j.titulares,0,3), descripciones:win(j.descripciones,0,3) }; } else { _adAds[i]={ textos:['(no se pudo, dale 🔄)'], titulares:[''], descripciones:[''] }; } renderGaleria(); })
        .catch(function(){ _adAds[i]={ textos:['(error, dale 🔄)'], titulares:[''], descripciones:[''] }; renderGaleria(); });
    });
  })).then(function(){ btn.disabled=false; btn.textContent=old; renderGaleria(); });
}
function renderGaleria(){
  var g=document.getElementById('adGaleria'); if(!g) return;
  if(!_adAds.length){ g.innerHTML='<div class="vacio" style="grid-column:1/-1">Sin anuncios. Sube creativos y dale "Generar anuncios".</div>'; return; }
  var destino=_adDest;
  var ctaEl=document.getElementById('adCta'); var ctaTxt=(ctaEl&&ctaEl.selectedIndex>=0)?ctaEl.options[ctaEl.selectedIndex].text:'Más información';
  if(_adTarget&&_adTarget.cta) ctaTxt=adCtaLabel(_adTarget.cta)||ctaTxt;
  var dom= destino==='whatsapp' ? 'Mensaje de WhatsApp' : ((document.getElementById('adLink').value||'jaye-group.com').replace(/^https?:\/\//,'').split('/')[0]);
  g.innerHTML=_adAds.map(function(ad,i){
    var f=_adFiles[i]; var crea;
    if(f && /image/.test(f.type)) crea='<img src="'+URL.createObjectURL(f)+'" style="width:100%;display:block;aspect-ratio:1/1;object-fit:cover">';
    else if(f && /video/.test(f.type)) crea='<video src="'+URL.createObjectURL(f)+'" controls muted playsinline preload="metadata" style="width:100%;height:auto;display:block;background:#000"></video>';
    else crea='<div style="aspect-ratio:1/1;background:var(--surface-2);display:flex;align-items:center;justify-content:center;color:#8a93a0;font-size:12px">creativo</div>';
    var ctaBtn= destino==='whatsapp' ? (waSvg('#25D366',13)+' '+esc2(ctaTxt)) : esc2(ctaTxt);
    var variantes='<details style="border-top:1px solid var(--border)"><summary style="padding:6px 10px;font-size:10.5px;color:#8a93a0;cursor:pointer">📋 Ver los 3 textos · 3 títulos · 3 descripciones (Meta los rota)</summary>'
      +'<div style="padding:2px 10px 10px;font-size:11px;color:var(--ink-2)">'
      +'<div style="font-weight:700;color:var(--ink);margin:6px 0 2px">Textos</div>'+(ad.textos||[]).map(function(t,k){return '<div style="margin-bottom:4px;white-space:pre-wrap;border-left:2px solid var(--border);padding-left:7px">'+(k+1)+'. '+esc2(t)+'</div>';}).join('')
      +'<div style="font-weight:700;color:var(--ink);margin:8px 0 2px">Títulos</div>'+(ad.titulares||[]).map(function(t,k){return '<div style="margin-bottom:4px;border-left:2px solid var(--border);padding-left:7px">'+(k+1)+'. '+esc2(t)+'</div>';}).join('')
      +'<div style="font-weight:700;color:var(--ink);margin:8px 0 2px">Descripciones</div>'+(ad.descripciones||[]).map(function(t,k){return '<div style="margin-bottom:4px;border-left:2px solid var(--border);padding-left:7px">'+(k+1)+'. '+esc2(t)+'</div>';}).join('')
      +'</div></details>';
    return '<div style="border:1px solid var(--border);border-radius:12px;overflow:hidden;background:var(--surface)">'
      +'<div style="display:flex;align-items:center;gap:7px;padding:8px 10px">'
        +'<div style="position:relative;width:30px;height:30px;border-radius:50%;background:#16232e;color:#6cc24a;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:11px;overflow:hidden;flex-shrink:0">JG<img src="'+AD_PAGEPIC+'" onerror="this.remove()" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></div>'
        +'<div style="line-height:1.15;min-width:0"><div style="font-weight:700;font-size:12px;color:var(--ink)">Jaye Group</div><div style="font-size:10px;color:#8a93a0">Patrocinado</div></div>'
        +'<div style="margin-left:auto;display:flex;gap:4px;flex-shrink:0">'
          +'<button type="button" onclick="adAdRegen('+i+')" title="Generar copy nuevo" style="border:1px solid var(--border);background:var(--surface-2);border-radius:7px;width:27px;height:27px;cursor:pointer;font-size:12px">🔄</button>'
          +'<button type="button" onclick="adAdDel('+i+')" title="Quitar anuncio" style="border:1px solid var(--border);background:var(--surface-2);border-radius:7px;width:27px;height:27px;cursor:pointer;font-size:15px;line-height:1;color:#c0392b">×</button>'
        +'</div></div>'
      +'<div style="padding:0 10px 8px;font-size:12px;line-height:1.45;color:var(--ink);white-space:pre-wrap">'+esc2((ad.textos&&ad.textos[0])||'')+'</div>'
      +crea
      +'<div style="display:flex;align-items:center;gap:8px;padding:9px 10px;background:var(--surface-2)">'
        +'<div style="min-width:0;flex:1"><div style="font-size:9.5px;color:#8a93a0;text-transform:uppercase;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc2(dom)+'</div>'
        +'<div style="font-weight:700;font-size:12px;color:var(--ink);line-height:1.3">'+esc2((ad.titulares&&ad.titulares[0])||'')+'</div>'
        +'<div style="font-size:10.5px;color:#8a93a0;line-height:1.3">'+esc2((ad.descripciones&&ad.descripciones[0])||'')+'</div></div>'
        +'<button type="button" style="display:inline-flex;align-items:center;gap:4px;background:#e7f0ff;color:#1b74e4;border:0;border-radius:7px;padding:7px 10px;font-weight:700;font-size:11.5px;white-space:nowrap;cursor:default">'+ctaBtn+'</button>'
      +'</div>'+variantes+'</div>';
  }).join('');
}
function adAdDel(i){ _adAds.splice(i,1); _adFiles.splice(i,1); adFileRender(); renderGaleria(); }
function adAdRegen(i){
  var prod=document.getElementById('adProd').value, desc=document.getElementById('adDesc').value.trim(), pais=document.getElementById('adPais').value, link=(document.getElementById('adLinkProd')||{}).value||'', estudio=(document.getElementById('adEstudio')||{}).value||'';
  if(_adTarget){ prod=_adTarget.nombre; pais=_adTarget.pais||pais; estudio=(_adTarget.copy||'')+' '+estudio; link=''; }
  var f=_adFiles[i];
  if(typeof toast==='function')toast('Mirando el creativo y reescribiendo… 👀');
  _adVisualImg(f).then(function(img){
    return fetch(URL_GENCOPY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({producto:prod,descripcion:desc,copy_actual:'',pais:pais,link:link,estudio:estudio,img:img,variante:true})})
      .then(function(r){return r.json();}).then(function(j){ if(j&&j.textos&&j.textos.length){ _adAds[i]={textos:win(j.textos,0,3),titulares:win(j.titulares,0,3),descripciones:win(j.descripciones,0,3)}; renderGaleria(); if(typeof toast==='function')toast('Copy nuevo ✓'); } else { if(typeof toast==='function')toast('No se pudo, reintenta'); } });
  }).catch(function(){ if(typeof toast==='function')toast('Error'); });
}
function adLimpiar(){
  _adFiles=[]; _adGeos=[]; _adAds=[]; _adCopyPool=null;
  var prod=document.getElementById('adProd'); if(prod) prod.value='DRAINPRO';
  var nom=document.getElementById('adNombre'); if(nom){ nom.value=''; try{ delete nom.dataset.edit; }catch(e){} }
  ['adLink','adDesc','adUbic','adPresup'].forEach(function(id){ var e=document.getElementById(id); if(e) e.value=''; });
  var gp=document.getElementById('adGaleriaPanel'); if(gp) gp.style.display='none';
  var gg=document.getElementById('adGaleria'); if(gg) gg.innerHTML=''; var mm=document.getElementById('adMontaMsg'); if(mm) mm.innerHTML='';
  adFileRender(); adGeoRender(); adNombreSug();
  if(typeof toast==='function')toast('Formulario limpio');
}
function adLzUpd(){ var p=(document.querySelector('input[name="adLz"]:checked')||{}).value; var w=document.getElementById('adLzFechaWrap'); if(w) w.style.display=(p==='programada')?'block':'none'; }
function _adFileB64(f){ return new Promise(function(res){ if(!f){res('');return;} var r=new FileReader(); r.onload=function(){ var s=String(r.result||''); var c=s.indexOf(','); res(c>=0?s.slice(c+1):s); }; r.onerror=function(){res('');}; r.readAsDataURL(f); }); }
// Saca una imagen JPEG (máx ~1024px) del creativo para que la IA lo VEA con Vision: imagen directa, o un fotograma del video. Devuelve {mime,data} o null.
function _adVisualImg(f){
  return new Promise(function(res){
    if(!f){ res(null); return; }
    var url=URL.createObjectURL(f);
    function fromEl(el,w,h){ try{ var max=1024, sc=Math.min(1,max/Math.max(w||max,h||max)); var cw=Math.max(1,Math.round((w||max)*sc)), ch=Math.max(1,Math.round((h||max)*sc)); var cv=document.createElement('canvas'); cv.width=cw; cv.height=ch; cv.getContext('2d').drawImage(el,0,0,cw,ch); var d=cv.toDataURL('image/jpeg',0.82); var ci=d.indexOf(','); res({mime:'image/jpeg',data:ci>=0?d.slice(ci+1):d}); }catch(e){ res(null); } }
    if(/image/.test(f.type)){ var im=new Image(); im.onload=function(){ fromEl(im,im.naturalWidth,im.naturalHeight); URL.revokeObjectURL(url); }; im.onerror=function(){ res(null); URL.revokeObjectURL(url); }; im.src=url; }
    else if(/video/.test(f.type)){ var v=document.createElement('video'); v.muted=true; v.playsInline=true; v.onloadeddata=function(){ var cap=false; var go=function(){ if(cap)return; cap=true; fromEl(v,v.videoWidth,v.videoHeight); URL.revokeObjectURL(url); }; v.onseeked=go; setTimeout(go,2500); try{ v.currentTime=Math.min(1,(v.duration||2)/3)||0.1; }catch(e){ go(); } }; v.onerror=function(){ res(null); URL.revokeObjectURL(url); }; v.src=url; v.load(); }
    else { res(null); URL.revokeObjectURL(url); }
  });
}
// Sube un video en binario a /subir-video (streaming, no revienta memoria de n8n) y devuelve el video_id de Meta
function _adSubirVideo(f){ return new Promise(function(res){ if(!f){res('');return;} if(f._vid){res(f._vid);return;} var fd=new FormData(); fd.append('data', f, (f.name||'v.mp4')); fetch(URL_SUBVID,{method:'POST',body:fd}).then(function(r){return r.json();}).then(function(j){ var v=(j&&j.video_id)||''; if(v) f._vid=v; res(v); }).catch(function(){ res(''); }); }); }
function aprobarMontar(){
  if(!_adAds.length){ if(typeof toast==='function')toast('Genera los anuncios primero'); return; }
  var destino=_adDest;
  if(destino==='link' && !document.getElementById('adLink').value.trim() && !_adTarget){ if(typeof toast==='function')toast('Falta la URL de la página'); return; }
  var pais=document.getElementById('adPais').value;
  var numEl=document.getElementById('adNum'), pxEl=document.getElementById('adPixel'), ctaEl=document.getElementById('adCta');
  var numTxt=(destino==='whatsapp'&&numEl&&numEl.selectedIndex>=0)?numEl.options[numEl.selectedIndex].text:'';
  var lzModo=(document.querySelector('input[name="adLz"]:checked')||{}).value||'pausada';
  var startTime='';
  if(lzModo==='programada'){ var dt=(document.getElementById('adLzFecha')||{}).value; if(!dt){ if(typeof toast==='function')toast('Elige la fecha y hora'); return; } try{ startTime=new Date(dt).toISOString(); }catch(e){} }
  var ccMap={Chile:'CL',Colombia:'CO',Paraguay:'PY','México':'MX',Mexico:'MX','Perú':'PE',Peru:'PE',Ecuador:'EC',Argentina:'AR',Guatemala:'GT','España':'ES',Espana:'ES'};
  var cc=ccMap[pais]||'CL';
  var msg=document.getElementById('adMontaMsg'), btn=document.getElementById('adMontarBtn');
  if(btn){ btn.disabled=true; btn.textContent='Montando en Meta…'; }
  if(msg) msg.innerHTML='Subiendo a Meta… (puede tardar unos segundos)';
  if(msg) msg.innerHTML='Subiendo creativos a Meta… (los videos pueden tardar un poco más)';
  Promise.all(_adAds.map(function(a,i){
    var f=_adFiles[i];
    var isVid=f && /^video\//.test(f.type||'');
    if(isVid){
      return _adSubirVideo(f).then(function(vid){ return vid?{ video_id:vid, textos:a.textos, titulares:a.titulares, descripciones:a.descripciones }:null; });
    }
    return _adFileB64(f).then(function(d){ return d?{ mime:(f?f.type:''), data:d, textos:a.textos, titulares:a.titulares, descripciones:a.descripciones }:null; });
  })).then(function(arr){
    var anuncios=arr.filter(function(an){ return an && (an.data || an.video_id); });
    if(!anuncios.length){ throw new Error('sin creativos (¿el video no terminó de subir?)'); }
    var payload={ modo:(_adTarget?'refresco':'nueva'), pais:pais, cc:cc, producto:document.getElementById('adProd').value, nombre:(document.getElementById('adNombre').value||(_adTarget?_adTarget.nombre:'Campaña')),
      destino:destino, link:document.getElementById('adLink').value, numero:numTxt, pixelId:(pxEl?pxEl.value:''), cta:(ctaEl?ctaEl.value:''), pageId:AD_PAGE.id,
      presupuesto:parseInt(document.getElementById('adPresup').value||50000,10),
      geos:_adGeos.map(function(g){ return {key:g.key, type:g.type}; }),
      anuncios:anuncios,
      lanzamiento:{ modo:lzModo, start_time:startTime },
      refrescar:(_adTarget?{campaignId:_adTarget.id, adsetId:(_adTarget.adsetId||'')}:null) };
    return fetch(URL_MONTAR,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
  }).then(function(r){ return r.json(); }).then(function(res){
    if(btn){ btn.disabled=false; btn.textContent='✅ Aprobar y montar'; }
    if(res && res.ok){
      var est = res.estado==='ACTIVE' ? (res.programado?('PROGRAMADA para '+new Date(res.programado).toLocaleString('es-CO')):'ACTIVA'):'PAUSADA';
      msg.innerHTML='✅ <b>Montada en Meta — '+est+'.</b><br>'+(res.ads?res.ads.length:0)+' anuncio(s) · campaña '+esc2(res.campaignId||'')+'.'+((res.errores&&res.errores.length)?('<br><span style="color:#c0392b">Avisos: '+esc2(res.errores.join(' · '))+'</span>'):'');
      if(typeof toast==='function')toast('Montada en Meta ✓');
    } else {
      msg.innerHTML='<span style="color:#c0392b">No se pudo montar: '+esc2((res&&res.errores&&res.errores.join(' · '))||'enciende "Montar Campaña" en n8n')+'</span>';
      if(typeof toast==='function')toast('Error al montar');
    }
  }).catch(function(){ if(btn){ btn.disabled=false; btn.textContent='✅ Aprobar y montar'; } if(msg) msg.innerHTML='<span style="color:#c0392b">No se pudo conectar (enciende \"Montar Campaña\" en n8n).</span>'; });
}
function esc2(s){ return String(s||'').replace(/</g,'&lt;'); }
var _adCamps=[]; var _adCampFiltro='ACTIVE'; var _adTarget=null;
function cargarCampanas(){
  var box=document.getElementById('adCampList'); box.innerHTML='<div class="vacio">Cargando campañas de Meta… (puede tardar)</div>';
  fetch(BASE+'/leer-campanas').then(function(r){return r.json();}).then(function(arr){
    if(!arr||!arr.length||arr[0].vacio){ box.innerHTML='<div class="vacio">No hay campañas (o "Leer Campañas Meta" no está encendido en n8n).</div>'; return; }
    _adCamps=arr; renderCampList();
  }).catch(function(){ box.innerHTML='<div class="vacio">No se pudo cargar (enciende "Leer Campañas Meta" en n8n).</div>'; });
}
function renderCampList(){
  var box=document.getElementById('adCampList'); if(!box) return;
  if(!_adCamps.length){ box.innerHTML='<div class="vacio">Dale "Cargar campañas".</div>'; return; }
  var f=_adCampFiltro;
  var list=_adCamps.filter(function(c){ if(f==='ALL') return true; if(f==='ACTIVE') return c.estado==='ACTIVE'; return c.estado!=='ACTIVE'; });
  if(!list.length){ box.innerHTML='<div class="vacio">No hay campañas '+(f==='ACTIVE'?'activas':(f==='PAUSED'?'pausadas':''))+'.</div>'; return; }
  box.innerHTML=list.map(function(c){ var i=_adCamps.indexOf(c);
    return '<div style="border:1px solid var(--border);border-radius:10px;margin-bottom:9px;overflow:hidden">'
      +'<div onclick="adToggleDetalle('+i+')" style="padding:11px 13px;cursor:pointer">'
        +'<div style="display:flex;align-items:center;gap:8px"><div style="font-weight:700;color:var(--ink);flex:1;min-width:0">'+esc2(c.nombre)+' <span style="font-size:11px;color:'+(c.estado==='ACTIVE'?'#1f9d55':'#8a93a0')+'">· '+esc2(c.estado)+'</span></div>'
        +'<button type="button" onclick="event.stopPropagation();adAsesor('+i+')" style="font-size:11.5px;padding:6px 11px;border:1px solid var(--border);border-radius:8px;background:var(--surface-2);color:var(--ink);cursor:pointer;font-weight:700;white-space:nowrap">💡 ¿Qué hago?</button></div>'
        +'<div style="font-size:12px;color:var(--ink-2);margin-top:3px">Gasto 14d: <b>'+Number(c.gasto||0).toLocaleString('es-CO')+' COP</b> · '+(c.num_ads||0)+' anuncios · <span style="color:#8a93a0">Meta dice: '+(c.resultados||0)+' (inflado)</span></div>'
        +'<div style="font-size:12px;margin-top:5px;display:flex;gap:9px;flex-wrap:wrap;align-items:center">'
          +'<span style="background:#e8f6ec;color:#1f7a3d;border-radius:6px;padding:2px 7px;font-weight:700">✅ '+(c.ventas_reales||0)+' ventas reales <span style="font-weight:400;opacity:.8">'+(c.canal==='whatsapp'?'(bot Carlos)':'(Dropi)')+'</span></span>'
          +(c.ventas_reales? ('<span style="color:var(--ink)">Costo real/venta: <b>'+Number(c.costo_real||0).toLocaleString('es-CO')+' COP</b></span>'+'<span style="color:'+((c.roas_real||0)>=1.5?'#1f7a3d':((c.roas_real||0)>=1?'#b8860b':'#c0392b'))+';font-weight:800">ROAS real: '+(c.roas_real||0)+'x</span>') : '<span style="color:#c0392b;font-weight:700">sin ventas reales aún</span>')
          +(c.fuente==='exacto'?'<span style="background:#16232e;color:#6cc24a;border-radius:6px;padding:2px 7px;font-size:10.5px;font-weight:700" title="Cada venta atada a esta campaña por el teléfono">✓ exacto</span>':'<span style="color:#8a93a0;font-size:10.5px" title="Estimado por producto+fecha; será exacto cuando la campaña reciba clics con seguimiento">≈ estimado</span>')
          +(c.ventas_desde?'<span style="color:#8a93a0;font-size:11px">(desde '+esc2(c.ventas_desde)+')</span>':'')
        +'</div>'
        +(c.compartida?'<div style="font-size:11px;color:#b8860b;margin-top:3px">⚠️ Hay varias campañas activas de este producto: este número es del producto, no se puede separar por campaña sin seguimiento por enlace.</div>':'')
        +'<div style="font-size:11px;color:#8a93a0;margin-top:3px">clic para ver detalle ▾</div>'
        +'<div id="adRec'+i+'" style="display:none"></div>'
      +'</div>'
      +'<div id="adDet'+i+'" style="display:none;border-top:1px solid var(--border);padding:10px 13px;background:var(--surface-2)"></div>'
      +'</div>';
  }).join('');
}
function adToggleDetalle(i){
  var det=document.getElementById('adDet'+i); if(!det) return;
  if(det.style.display!=='none'){ det.style.display='none'; return; }
  det.style.display='block'; det.innerHTML='<div style="color:#8a93a0;font-size:12px">Cargando anuncios…</div>';
  var c=_adCamps[i];
  fetch(URL_DETALLE+'?id='+encodeURIComponent(c.id)).then(function(r){return r.json();}).then(function(d){
    if(!d||d.error||!d.anuncios){ det.innerHTML='<div style="color:#8a93a0;font-size:12px">No se pudo cargar el detalle (enciende "Detalle Campaña" en n8n).</div>'; return; }
    c._det=d;
    var dInfo=(d.destino?(' · Dirigido a: <b>'+esc2(d.destino)+'</b>'):'')+(d.cta?(' · Botón: <b>'+esc2(adCtaLabel(d.cta))+'</b>'):'');
    var head='<div style="font-size:12px;color:var(--ink-2);margin-bottom:8px">Objetivo: '+esc2(d.objetivo||'')+' · Presupuesto: '+(d.presupuesto?(Number(d.presupuesto).toLocaleString('es-CO')+' COP/día'):'(en el conjunto)')+' · '+(d.num_ads||0)+' anuncios ('+(d.num_activos||0)+' activos)'+dInfo+'</div>';
    var acciones='<div style="display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 10px">'
      +'<button type="button" onclick="adRefrescar('+i+')" style="font-size:12px;padding:8px 13px;border:0;border-radius:8px;background:var(--brand,#3056c9);color:#fff;cursor:pointer;font-weight:700">♻️ Refrescar / Agregar anuncios</button>'
      +'<button type="button" onclick="adPausar('+i+')" style="font-size:12px;padding:8px 13px;border:1px solid var(--border);border-radius:8px;background:var(--surface);color:var(--ink-2);cursor:pointer;font-weight:700">⏸️ Pausar</button></div>';
    var ads=(d.anuncios||[]).map(function(a){
      var th=a.thumb?('<img src="'+a.thumb+'" onerror="this.style.display=\'none\'" style="width:46px;height:46px;border-radius:7px;object-fit:cover;flex-shrink:0">'):'<div style="width:46px;height:46px;border-radius:7px;background:var(--surface);flex-shrink:0"></div>';
      return '<div style="display:flex;gap:9px;align-items:flex-start;background:var(--surface);border:1px solid var(--border);border-radius:9px;padding:8px;margin-bottom:6px">'+th
        +'<div style="min-width:0;flex:1"><div style="font-size:12px;font-weight:700;color:var(--ink)">'+esc2(a.nombre||'anuncio')+' <span style="font-size:10px;color:'+(a.estado==='ACTIVE'?'#1f9d55':'#8a93a0')+'">· '+esc2(a.estado)+'</span></div>'
        +'<div style="font-size:11px;color:var(--ink-2)">Gasto: '+Number(a.gasto||0).toLocaleString('es-CO')+' COP · Result: '+(a.resultados||0)+'</div>'
        +'<div style="font-size:11px;color:#8a93a0;margin-top:2px;max-height:30px;overflow:hidden">'+esc2(String(a.copy||'').slice(0,90))+'</div></div></div>';
    }).join('') || '<div style="color:#8a93a0;font-size:12px">Sin anuncios.</div>';
    det.innerHTML=head+acciones+'<div style="font-weight:700;font-size:12px;color:var(--ink);margin-bottom:5px">Anuncios:</div>'+ads;
  }).catch(function(){ det.innerHTML='<div style="color:#8a93a0;font-size:12px">No se pudo cargar (enciende "Detalle Campaña" en n8n).</div>'; });
}
function adGuessPais(nombre){ var P=['Colombia','Paraguay','Ecuador','Argentina','Guatemala','España','México','Mexico','Perú','Peru','Chile']; var n=(nombre||'').toLowerCase(); for(var k=0;k<P.length;k++){ if(n.indexOf(P[k].toLowerCase())>=0){ var v=P[k]; if(v==='Mexico')v='México'; if(v==='Peru')v='Perú'; return v; } } return 'Chile'; }
function adProdKeyword(nombre){ var n=(nombre||'').toLowerCase();
  if(n.indexOf('nad')>=0) return 'nad';
  if(n.indexOf('shilajit')>=0) return 'shilajit';
  if(n.indexOf('drain')>=0||n.indexOf('limpiador')>=0||n.indexOf('tornado')>=0||n.indexOf('polvo')>=0) return 'limpiador';
  if(n.indexOf('magnesio')>=0) return 'magnesio';
  if(n.indexOf('colag')>=0||n.indexOf('colág')>=0) return 'colag';
  if(n.indexOf('creatina')>=0) return 'creatina';
  if(n.indexOf('lampara')>=0||n.indexOf('lámpara')>=0||n.indexOf('solar')>=0) return 'lampara';
  if(n.indexOf('sellador')>=0) return 'sellador';
  if(n.indexOf('probiot')>=0) return 'probiot';
  if(n.indexOf('crema')>=0) return 'crema';
  var w=n.replace(/[^a-zñ ]/g,' ').split(/\s+/).filter(function(x){ return x.length>3 && ['campaña','campana','whatssap','whatsapp','chile','nueva','prueba','junio','mayo','abril','marzo','video','imagen','imágenes','imagenes','nuevo','nuevos','creativos','original','ventas','sitio'].indexOf(x)<0; });
  return w[0]||(n.split(' ')[0])||'';
}
function adRefrescar(i){
  var c=_adCamps[i]; var det=c._det||{};
  var _detLink=(det.link||'').replace('jamesoterof-ship-it.github.io/drainpro','jayegroupchile.github.io/drainpro');
  _adTarget={id:c.id,nombre:c.nombre,copy:c.copy||'',objetivo:c.objetivo||'',gasto:c.gasto||0,resultados:c.resultados||0,pais:adGuessPais(c.nombre),destino:(det.destino||''),cta:(det.cta||''),link:_detLink};
  _adDest=(det.destino==='Página/Link')?'link':'whatsapp';
  var _lkEl=document.getElementById('adLink'); if(_lkEl) _lkEl.value=_detLink;
  _adFiles=[]; _adAds=[]; _adCopyPool=null;
  document.querySelectorAll('#adModo .minitab').forEach(function(x){x.classList.remove('act');});
  var nb=document.querySelector('#adModo .minitab[data-m="nueva"]'); if(nb) nb.classList.add('act');
  var nu=document.getElementById('adNueva'), ex=document.getElementById('adExistente'); if(nu) nu.style.display=''; if(ex) ex.style.display='none';
  adRefreshMode(true);
  var gp=document.getElementById('adGaleriaPanel'); if(gp) gp.style.display='none';
  adFileRender();
  window.scrollTo({top:0,behavior:'smooth'});
  if(typeof toast==='function')toast('Refrescando: '+c.nombre);
}
function adRefreshMode(on){
  var grid=document.getElementById('adConfigGrid'), auto=document.getElementById('adAuto'), head=document.getElementById('adRefrescarHeader'), tit=document.getElementById('adFormTitulo');
  if(on && _adTarget){
    if(grid) grid.style.display='none'; if(auto) auto.style.display='none'; if(tit) tit.textContent='Refrescar campaña';
    if(head){ head.style.display='block'; head.innerHTML='<div style="background:#e7f0ff;border:1px solid var(--border);border-radius:9px;padding:11px 13px">'
      +'<div style="font-weight:800;color:#1b74e4;font-size:13px">♻️ Refrescando: '+esc2(_adTarget.nombre)+'</div>'
      +'<div style="font-size:12px;color:var(--ink-2);margin-top:3px">Objetivo: '+esc2(_adTarget.objetivo)+' · gasto 14d: '+Number(_adTarget.gasto).toLocaleString('es-CO')+' COP · '+_adTarget.resultados+' resultados · país: '+esc2(_adTarget.pais)+'</div>'
      +'<div style="font-size:12px;color:var(--ink-2);margin-top:3px">Dirigido a: <b>'+esc2(_adTarget.destino||'(según la campaña)')+'</b> · Botón de acción: <b>'+esc2(adCtaLabel(_adTarget.cta)||'(según la campaña)')+'</b></div>'
      +'<div style="font-size:12px;color:var(--ink-2);margin-top:4px">Esta campaña ya tiene su destino, presupuesto y público. Tú solo sube los <b>creativos nuevos</b> → la IA genera los copys (3 de cada) → vista previa → y se agregan a ESTA campaña (pausados).</div>'
      +'<button type="button" onclick="adVolverExistente()" style="margin-top:8px;border:0;background:none;color:#1b74e4;cursor:pointer;font-weight:700;text-decoration:underline;font-size:12.5px">← Volver a campañas</button></div>'; }
  } else {
    if(grid) grid.style.display=''; if(auto) auto.style.display=''; if(tit) tit.textContent='Nueva campaña';
    if(head){ head.style.display='none'; head.innerHTML=''; }
  }
}
function adTargetClear(){ _adTarget=null; adRefreshMode(false); }
function adVolverExistente(){ _adTarget=null; adRefreshMode(false); document.querySelectorAll('#adModo .minitab').forEach(function(x){x.classList.remove('act');}); var eb=document.querySelector('#adModo .minitab[data-m="existente"]'); if(eb) eb.classList.add('act'); var nu=document.getElementById('adNueva'),ex=document.getElementById('adExistente'); if(nu)nu.style.display='none'; if(ex)ex.style.display=''; window.scrollTo({top:0,behavior:'smooth'}); }
function adPausar(i){
  var c=_adCamps[i];
  if(typeof toast==='function')toast('Pausar necesita el permiso de editar de Meta (saldo pendiente)');
  alert('Para pausar "'+c.nombre+'" se necesita el permiso de editar de Meta (está bloqueado por el saldo pendiente). Apenas pagues el saldo, este botón la pausa solo. Por ahora pásala a pausada desde Meta.');
}
document.querySelectorAll('#adCampFiltro .minitab').forEach(function(b){ b.addEventListener('click',function(){ document.querySelectorAll('#adCampFiltro .minitab').forEach(function(x){x.classList.remove('act');}); b.classList.add('act'); _adCampFiltro=b.dataset.f; renderCampList(); }); });
function adAsesor(i){
  var c=_adCamps[i]; if(!c) return;
  var box=document.getElementById('adRec'+i); if(box){ box.style.display='block'; box.innerHTML='<div style="color:#8a93a0;font-size:12px;margin-top:6px">Analizando con IA… 🤔</div>'; }
  var pais=adGuessPais(c.nombre); var producto=adProdKeyword(c.nombre);
  var destino=(c._det&&c._det.destino)||c.destino||'';
  fetch(URL_ASESORCAMP,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({campana:c,pais:pais,producto:producto,destino:destino})})
    .then(function(r){return r.json();}).then(function(j){
      if(box) box.innerHTML='<div style="background:var(--surface-2);border:1px solid var(--border);border-radius:9px;padding:9px 11px;margin-top:7px"><div style="font-weight:800;color:var(--ink);font-size:12.5px">💡 '+esc2(j.titulo||'Recomendación')+'</div><div style="font-size:12px;color:var(--ink);margin-top:3px">'+esc2(j.recomendacion||'')+'</div>'+(j.porque?('<div style="font-size:11px;color:#8a93a0;margin-top:3px">'+esc2(j.porque)+'</div>'):'')+'</div>';
    }).catch(function(){ if(box) box.innerHTML='<div style="color:#8a93a0;font-size:12px;margin-top:6px">No se pudo analizar (enciende "Asesor Campaña" en n8n).</div>'; });
}
document.querySelectorAll('#adModo .minitab').forEach(function(b){ b.addEventListener('click',function(){
  document.querySelectorAll('#adModo .minitab').forEach(function(x){x.classList.remove('act');}); b.classList.add('act');
  document.getElementById('adNueva').style.display=(b.dataset.m==='nueva')?'':'none';
  document.getElementById('adExistente').style.display=(b.dataset.m==='existente')?'':'none';
  if(b.dataset.m==='nueva'){ adTargetClear(); }
  if(b.dataset.m==='existente'){ cargarMetricas(); }
}); });

/* ---------- Métricas de campañas (Meta + ventas del panel) ---------- */
function cargarMetricas(){
  var tb=document.getElementById('tbodyMetricas'); if(!tb) return;
  tb.innerHTML='<tr><td colspan="8" class="vacio">Bajando números frescos…</td></tr>';
  fetch(BASE+'/metricas-campanas').then(function(r){return r.json();}).then(function(d){
    var filas=(d&&d.filas)||[];
    if(!filas.length){ tb.innerHTML='<tr><td colspan="8" class="vacio">Sin campañas de producto.</td></tr>'; return; }
    var num=function(n){ return (n===null||n===undefined)?'—':Number(n).toLocaleString('es-CO'); };
    tb.innerHTML=filas.map(function(f){
      /* banderas: CPA sobre el techo de 18.000 en rojo; frecuencia >= 3 o CTR < 1% en naranja */
      var cpaTx = f.cpa===null ? (f.gasto_hoy>=20000?'<b style="color:#d33">sin ventas</b>':'—')
                : (f.cpa>18000?'<b style="color:#d33">'+num(f.cpa)+'</b>':num(f.cpa));
      var frTx = f.frecuencia>=3?'<b style="color:#d98200">'+f.frecuencia.toFixed(2)+'</b>':f.frecuencia.toFixed(2);
      var ctrTx = (f.ctr>0&&f.ctr<1)?'<b style="color:#d98200">'+f.ctr.toFixed(2)+'%</b>':f.ctr.toFixed(2)+'%';
      var estado = f.estado==='ACTIVE'?'':' <span style="font-size:10.5px;color:#8a93a0">(pausada)</span>';
      return '<tr><td style="font-weight:600">'+f.campana+estado+'</td>'+
        '<td>$'+num(f.gasto_hoy)+'</td><td style="color:#8a93a0">$'+num(f.gasto_ayer)+'</td>'+
        '<td>'+f.ventas_hoy+' <span style="color:#8a93a0">(ayer '+f.ventas_ayer+')</span></td>'+
        '<td>'+cpaTx+'</td><td>'+frTx+'</td><td>'+ctrTx+'</td><td>$'+num(f.cpm)+'</td></tr>';
    }).join('');
    var st=document.getElementById('metricasHora');
    if(st) st.textContent='actualizado '+new Date().toLocaleTimeString('es-CO',{hour:'2-digit',minute:'2-digit'});
  }).catch(function(){ tb.innerHTML='<tr><td colspan="8" class="vacio">No se pudieron bajar las métricas (¿flujo «Panel: métricas de campañas» activo en n8n?).</td></tr>'; });
}
document.querySelectorAll('#adDestSeg .adDestBtn').forEach(function(b){ b.addEventListener('click',function(){
  _adDest=b.dataset.d;
  document.querySelectorAll('#adDestSeg .adDestBtn').forEach(function(x){ x.style.background='var(--surface-2)'; x.style.color='var(--ink)'; x.style.borderColor='var(--border)'; });
  b.style.background='var(--brand,#3056c9)'; b.style.color='#fff'; b.style.borderColor='var(--brand,#3056c9)';
  adDestUpd();
}); });
(function(){ adFill(); var n=document.getElementById('adNombre'); if(n) n.addEventListener('input',function(){n.dataset.edit='1';}); if(document.getElementById('adPais')) adPaisUpd(); adDestUpd(); adFileRender(); adGeoRender(); var cta=document.getElementById('adCta'); if(cta) cta.addEventListener('change',function(){ if(_adAds.length) renderGaleria(); }); })();



/* ==================== CRM · tablero ====================
   Molde del CRM de Konecta: columnas, tarjetas que se arrastran y el estado
   guardado en el servidor. Aca las columnas son de TRABAJO (por hacer, en
   proceso, resuelto), no etapas de venta: lo que el dueno necesita es
   despachar problemas, no mover un embudo.
   El boton NO manda a wa.me: abre la conversacion del panel, para seguir
   el chat sin salirse. */
const URL_CRM   = BASE + '/crm-jaye';
const URL_CRMMV = BASE + '/crm-mover';
const CRM_TABS = [
  { k:'novedades',   t:'Novedades',   urg:true },
  { k:'garantias',   t:'Garantías',   urg:true },
  { k:'avisos',      t:'Avisos',      urg:true },
  { k:'seguimiento', t:'Seguimiento' },
  { k:'nuevos',      t:'Nuevos' },
  { k:'frios',       t:'En frío' },
  { k:'postventa',   t:'Post-venta' },
];
const CRM_COLS = [
  { k:'por_hacer',  t:'Por hacer',  c:'#e1283c' },
  { k:'en_proceso', t:'En proceso', c:'#d98324' },
  { k:'resuelto',   t:'Resuelto',   c:'#1f9d55' },
];
let _crm=null, _crmTab='novedades', _crmEst={}, _crmArr=null;

function crmId(k,x){ return k+'|'+String(x.tel||'').replace(/\D/g,''); }

async function cargarCrm(){
  const cont=document.getElementById('crmCuerpo');
  if(!_crm && cont) cont.innerHTML='<div class="crm-vacio">Cargando…</div>';
  try{ _crm=await (await fetch(URL_CRM,{cache:'no-store'})).json(); }
  catch(e){ if(cont) cont.innerHTML='<div class="crm-vacio">No pude cargar el CRM.</div>'; return; }
  try{ _crmEst=JSON.parse(localStorage.getItem('jaye_crm_est')||'{}'); }catch(e){ _crmEst={}; }
  renderCrm();
  const urg=(_crm.novedades||[]).length+(_crm.garantias||[]).length+(_crm.avisos||[]).length;
  const b=document.getElementById('badgeCrm');
  if(b){ b.textContent=urg; b.style.display=urg?'':'none'; }
}

function crmCol(k,x){ return _crmEst[crmId(k,x)] || 'por_hacer'; }

async function crmMover(id, columna){
  const [tar,tel]=id.split('|');
  _crmEst[id]=columna;
  try{ localStorage.setItem('jaye_crm_est',JSON.stringify(_crmEst)); }catch(e){}
  renderCrm();
  try{
    await fetch(URL_CRMMV,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({id:id,tarjeta:tar,telefono:tel,columna:columna})});
    if(typeof toast==='function') toast('Movida a "'+(CRM_COLS.find(c=>c.k===columna)||{}).t+'"');
  }catch(e){ if(typeof toast==='function') toast('No se pudo guardar el cambio','err'); }
}

function crmDragStart(ev,id){ _crmArr=id; try{ev.dataTransfer.setData('text/plain',id);}catch(e){} ev.currentTarget.classList.add('arrastrando'); }
function crmDragEnd(ev){ ev.currentTarget.classList.remove('arrastrando'); }
function crmOver(ev){ ev.preventDefault(); ev.currentTarget.classList.add('crm-drop'); }
function crmLeave(ev){ ev.currentTarget.classList.remove('crm-drop'); }
function crmDrop(ev,col){
  ev.preventDefault(); ev.currentTarget.classList.remove('crm-drop');
  let id=_crmArr; try{ const d=ev.dataTransfer.getData('text/plain'); if(d) id=d; }catch(e){}
  if(id) crmMover(id,col);
}

/* Abre la conversacion de ESA persona dentro del panel.
   Antes fallaba en silencio: abrirChat() busca en 'convos', y si la lista no
   estaba cargada o estaba filtrada por otro bot, no encontraba nada y no
   pasaba nada. */
async function crmAbrir(tel){
  const t=String(tel||'').replace(/\D/g,'');
  const ficha=document.getElementById('crm-modal'); if(ficha) ficha.remove();
  /* la misma funcion la usan ahora los botones de WhatsApp del detalle de
     venta y de las tablas, asi que hay que cerrar tambien ESE modal: si no,
     la conversacion se abre detras de la ficha y parece que no paso nada. */
  const ov=document.getElementById('ov'); if(ov) ov.classList.remove('open');
  if(!convos.length && typeof cargarConvos==='function'){
    if(typeof toast==='function') toast('Abriendo conversación…');
    try{ await cargarConvos(); }catch(e){}
  }
  const c=convos.find(function(x){ return String(x.tel).replace(/\D/g,'').slice(-8)===t.slice(-8); });
  if(typeof irConvBot==='function') irConvBot(c&&c.bot?c.bot:'Carlos');
  if(typeof setTabConv==='function') setTabConv('conv');
  /* Aunque no este en la lista se abre igual: abrirChat() arma la conversacion
     con el telefono y trae el historial. El aviso de "no la encontre" sobraba
     y ademas asustaba, porque el chat SI se puede abrir. */
  if(typeof abrirChat==='function') await abrirChat(c?c.tel:t);
}

function renderCrm(){
  if(!_crm) return;
  const tabs=document.getElementById('crmTabs');
  if(tabs){
    tabs.innerHTML=CRM_TABS.map(function(x){
      const arr=_crm[x.k]||[];
      const pend=arr.filter(function(y){ return crmCol(x.k,y)!=='resuelto'; }).length;
      return '<button data-k="'+x.k+'" class="'+(x.k===_crmTab?'act':'')+'">'+x.t+
             (pend?'<b'+(x.urg?'':' style="background:var(--ink-3)"')+'>'+pend+'</b>':'')+'</button>';
    }).join('');
    tabs.querySelectorAll('button').forEach(function(b){
      b.addEventListener('click',function(){ _crmTab=b.dataset.k; renderCrm(); });
    });
  }
  const arr=_crm[_crmTab]||[];
  const cont=document.getElementById('crmCuerpo');
  if(!cont) return;
  if(!arr.length){ cont.innerHTML='<div class="crm-vacio">Nada por aquí.</div>'; return; }
  cont.innerHTML='<div class="crm-board">'+CRM_COLS.map(function(col){
    const lista=arr.filter(function(x){ return crmCol(_crmTab,x)===col.k; });
    const cards=lista.map(function(x){ return fichaCrm(x,col.k); }).join('') || '<div class="crm-vacio">—</div>';
    return '<div class="crm-col">'+
      '<div class="crm-colhead" style="border-top:3px solid '+col.c+';background:'+col.c+'14">'+
        '<span>'+col.t+'</span><span class="crm-count">'+lista.length+'</span></div>'+
      '<div class="crm-cards" ondragover="crmOver(event)" ondragleave="crmLeave(event)" ondrop="crmDrop(event,\''+col.k+'\')">'+cards+'</div>'+
    '</div>';
  }).join('')+'</div>';
}

function _riesgo(r){
  if(!r) return '';
  return '<span class="crm-et '+(/RIESG|CR[IÍ]TIC|ALTO/i.test(r)?'rojo':'gris')+'">'+esc(r)+'</span>';
}

function fichaCrm(x,col){
  const id=crmId(_crmTab,x), tel=String(x.tel||'').replace(/\D/g,'');
  const li=function(a,b){ return (b===undefined||b===null||b==='')?'':'<div class="crm-li"><span>'+a+'</span><b>'+esc(String(b))+'</b></div>'; };
  let cuerpo='';
  if(_crmTab==='novedades'){
    cuerpo='<span class="crm-et rojo">'+esc(x.motivo||x.estado)+'</span>'+li('Producto',x.producto)+li('Guía',x.guia)+li('Abierta hace',x.horas+' h');
  }else if(_crmTab==='garantias'){
    cuerpo='<span class="crm-et ambar">'+x.mensajes+' mensajes · '+x.horas+' h</span>'+li('Producto',x.producto)+li('Guía',x.guia)+
      (x.modo==='agente'?'<span class="crm-et gris">bot pausado</span>':'')+
      '<div class="crm-dijo">'+esc(String(x.dijo||'').split('\n').slice(0,3).join('\n'))+'</div>';
  }else if(_crmTab==='avisos'){
    cuerpo='<span class="crm-et ambar">'+esc(x.tipo)+'</span>'+li('Guía',x.guia)+li('Estado',x.estado_dropi)+
      '<div class="crm-dijo">'+esc(x.dijo||'')+'</div>';
  }else if(_crmTab==='seguimiento'){
    const lento=Number(x.dias)>=3;
    cuerpo='<span class="crm-et '+(lento?'ambar':'verde')+'">'+esc(x.estado)+' · '+x.dias+' d</span>'+li('Producto',x.producto)+li('Guía',x.guia);
  }else if(_crmTab==='nuevos'){
    cuerpo='<span class="crm-et verde">Sin comprar</span><div class="crm-dijo">'+esc(x.dijo||'')+'</div>';
  }else if(_crmTab==='frios'){
    cuerpo='<span class="crm-et gris">'+x.dias+' días callado</span>';
  }else{
    cuerpo='<span class="crm-et verde">Entregado hace '+x.dias+' d</span>'+li('Producto',x.producto);
  }
  const mover=CRM_COLS.filter(function(c){return c.k!==col;})
    .map(function(c){ return '<button class="crm-mini" onclick="event.stopPropagation();crmMover(\''+id+'\',\''+c.k+'\')">'+c.t+'</button>'; }).join('');
  return '<div class="crm-card" draggable="true" onclick="crmFicha(\''+id+'\')" ondragstart="crmDragStart(event,\''+id+'\')" ondragend="crmDragEnd(event)">'+
    '<div class="crm-top"><div class="crm-nom">'+esc(x.nombre||('+'+tel))+'<div class="crm-tel">+'+esc(tel)+'</div></div>'+_riesgo(x.riesgo)+'</div>'+
    cuerpo+
    '<div class="crm-acc"><button class="crm-mini wa" onclick="event.stopPropagation();crmAbrir(\''+tel+'\')">Abrir chat</button>'+mover+'</div>'+
  '</div>';
}


/* ---------- ficha completa al hacer clic, molde del CRM de Konecta ---------- */
function _crmDato(x){
  const a=[];
  const p=function(k,v){ if(v!==undefined&&v!==null&&v!=='') a.push('<div class="crm-li"><span>'+k+'</span><b>'+esc(String(v))+'</b></div>'); };
  p('Producto',x.producto); p('Cantidad',x.cantidad); p('Guía',x.guia);
  p('Transportadora',x.transportadora); p('Estado',x.estado||x.estado_dropi);
  p('A cobrar', x.recaudo?('$'+Number(x.recaudo).toLocaleString('es-CL')):'');
  p('Motivo',x.motivo);
  p('Abierta hace', x.horas!==undefined?(x.horas+' h'):'');
  p('Días', x.dias!==undefined?x.dias:'');
  p('Mensajes tras recibir', x.mensajes);
  p('Riesgo',x.riesgo);
  p('Bot', x.modo==='agente'?'pausado':'');
  return a.join('');
}

/* El telefono completo lo manda el servidor en 'telf'. NO se reconstruye
   desde los 8 digitos: a los moviles chilenos (56 + 9 + 8) se les perdia el 9
   y quedaba 5675756099 en vez de 56975756099. */
function _telLargo(x){
  if(x && typeof x==='object') return String(x.telf||x.tel||'').replace(/\D/g,'');
  return String(x||'').replace(/\D/g,'');
}

async function crmFicha(id){
  const [tar,tel]=id.split('|');
  const x=(_crm[tar]||[]).find(function(y){ return String(y.tel||'').replace(/\D/g,'')===tel; });
  if(!x) return;
  let m=document.getElementById('crm-modal'); if(m) m.remove();
  m=document.createElement('div'); m.id='crm-modal'; m.className='crm-modal';
  m.onclick=function(ev){ if(ev.target.id==='crm-modal') m.remove(); };
  const mover=CRM_COLS.map(function(cc){
    return '<button class="crm-mini'+(crmCol(tar,x)===cc.k?' on':'')+'" onclick="event.stopPropagation();crmMover(\''+id+'\',\''+cc.k+'\');document.getElementById(\'crm-modal\').remove()">'+cc.t+'</button>';
  }).join('');
  m.innerHTML='<div class="crm-panel" onclick="event.stopPropagation()">'+
    '<div class="crm-ph">'+
      '<div><h3>'+esc(x.nombre||('+'+tel))+'</h3><div class="crm-tel">+'+esc(_telLargo(x))+'</div></div>'+
      '<button class="crm-x" onclick="document.getElementById(\'crm-modal\').remove()">×</button>'+
    '</div>'+
    '<div class="crm-acc"><button class="crm-mini wa" onclick="event.stopPropagation();crmAbrir(\''+_telLargo(x)+'\')">Abrir conversación</button>'+mover+'</div>'+
    '<div class="crm-sec">Datos del pedido</div>'+
    '<div class="crm-datos">'+(_crmDato(x)||'<div class="crm-vacio">—</div>')+'</div>'+
    (x.dijo?'<div class="crm-sec">Lo que dijo</div><div class="crm-dijo">'+esc(x.dijo)+'</div>':'')+
    '<div class="crm-sec">Conversación completa</div>'+
    '<div class="crm-chat" id="crmChat"><div class="crm-vacio">Cargando…</div></div>'+
  '</div>';
  document.body.appendChild(m);

  const box=document.getElementById('crmChat');
  try{
    /* OJO: /historial pide el numero COMPLETO. Con 8 digitos devuelve vacio. */
    const r=await fetch(URL_HIST+'?telefono='+_telLargo(x)+'&pais=CL&t='+Date.now());
    const d=await r.json();
    const arr=Array.isArray(d)?d:(d?[d]:[]);
    const row=arr.find(function(z){ return z&&z.historial; });
    if(!box) return;
    if(!row){ box.innerHTML='<div class="crm-vacio">Sin conversación guardada.</div>'; return; }
    const msgs=(typeof parseHist==='function')?parseHist(row.historial):[];
    if(!msgs.length){ box.innerHTML='<div class="crm-vacio">Sin mensajes.</div>'; return; }
    box.innerHTML=msgs.map(function(mm){
      const mio=(mm.from!=='cliente');
      const cuerpo=(typeof cuerpoMensaje==='function')?cuerpoMensaje(mm):esc(mm.text||'');
      const hora=mm.time?'<span class="crm-h">'+esc(mm.time)+'</span>':'';
      return '<div class="crm-row'+(mio?' r':'')+'"><span class="crm-b '+(mio?'neg':'cli')+'">'+cuerpo+hora+'</span></div>';
    }).join('');
    box.scrollTop=box.scrollHeight;
  }catch(e){
    if(box) box.innerHTML='<div class="crm-vacio">No pude cargar la conversación.</div>';
  }
}

/* ==================== AVISO DE VERSION NUEVA ====================
   El navegador se queda con el app.js viejo aunque se publique uno nuevo, y
   entonces un arreglo ya subido "sigue igual" en la pantalla. Paso el 07-09:
   el boton de WhatsApp estaba arreglado y publicado, pero el panel abierto
   tenia la version anterior en cache.
   Cada 3 minutos se mira que version esta publicada. Si cambio, se recarga
   sola una vez -con la bandera de sessionStorage no queda dando vueltas- y
   solo si no hay un chat abierto con algo escrito, para no borrarle nada. */
(function(){
  var MIA=(document.querySelector('script[src*="app.js"]')||{getAttribute:function(){return '';}})
            .getAttribute('src')||'';
  var v0=(MIA.match(/v=(\d+)/)||[])[1];
  if(!v0) return;
  async function mirar(){
    try{
      var r=await fetch('index.html?ping='+Date.now(),{cache:'no-store'});
      var t=await r.text();
      var v1=(t.match(/app\.js\?v=(\d+)/)||[])[1];
      if(!v1||v1===v0) return;
      var caja=document.getElementById('chinput');
      if(caja&&String(caja.value||'').trim()) return;      // esta escribiendo: no se le toca
      if(sessionStorage.getItem('jaye_recargado')===v1) return;
      sessionStorage.setItem('jaye_recargado',v1);
      if(typeof toast==='function') toast('Panel actualizado, recargando…');
      setTimeout(function(){ location.reload(); },1200);
    }catch(e){}
  }
  setTimeout(mirar,20000);
  setInterval(mirar,180000);
})();

/* ALERTAS DE CAMPAÑAS (14-09). El vigia de ritmo de presupuesto (n8n 9iWLRm423KbxFswH) guarda en
   fin_vigia las campañas que se van a quedar sin presupuesto antes de la noche y las que llevan
   2 horas sin ventas. Aqui se muestran en una franja roja arriba. El WhatsApp al dueño depende de
   la ventana de 24 h de Meta, asi que la franja es el aviso que siempre llega. "Ocultar" las
   esconde solo en esta pestaña; una alerta nueva vuelve a aparecer. */
(function(){
  var vistas={};
  try{ vistas=JSON.parse(sessionStorage.getItem('jaye_alertas_vistas')||'{}')||{}; }catch(e){ vistas={}; }
  function escA(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function pintar(lista){
    var box=document.getElementById('alertasCamp'); if(!box) return;
    lista=(lista||[]).filter(function(a){ return a && a.detalle && !vistas[a.detalle]; });
    if(!lista.length){ box.hidden=true; box.innerHTML=''; return; }
    box.innerHTML='<div class="acHead"><b>Alertas de campañas · hoy</b><button type="button" class="acX">Ocultar</button></div>'+
      lista.map(function(a){ return '<div class="acItem"><span class="acHora">'+escA(a.hora)+'</span>'+escA(a.detalle)+'</div>'; }).join('');
    box.hidden=false;
    box.querySelector('.acX').onclick=function(){
      lista.forEach(function(a){ vistas[a.detalle]=1; });
      try{ sessionStorage.setItem('jaye_alertas_vistas',JSON.stringify(vistas)); }catch(e){}
      box.hidden=true;
    };
  }
  function cargarAlertas(){
    fetch(BASE+'/alertas-campanas',{cache:'no-store'}).then(function(r){ return r.json(); })
      .then(function(d){ pintar(d && d.alertas); }).catch(function(){});
  }
  setTimeout(cargarAlertas,3000);
  setInterval(cargarAlertas,300000);
})();

/* ALARMA WHATSAPP SIN MENSAJES (10-11, James: "Banner en el panel"). El 10-11 de 8:21 a 8:50 MX Meta dejo de
   entregar los mensajes de los 3 numeros y se perdieron confirmaciones (Guillermo #9175). n8n iyYnaygOkxxMd3F9
   (/wa-silencio) mira el ultimo mensaje que entro: de 8 a 22 h MX, 12+ min sin ninguno => franja roja en todos los paises.
   No va al WhatsApp de James (regla 23-10: ningun aviso a su numero). */
(function(){
  var oculta='';
  try{ oculta=sessionStorage.getItem('jaye_wa_silencio_oculta')||''; }catch(e){}
  function caja(){
    var b=document.getElementById('alertaWa'); if(b) return b;
    b=document.createElement('div'); b.id='alertaWa'; b.className='alertasCamp'; b.setAttribute('role','alert'); b.hidden=true;
    var ref=document.getElementById('alertasCamp');
    if(ref&&ref.parentNode) ref.parentNode.insertBefore(b,ref); else document.body.insertBefore(b,document.body.firstChild);
    return b;
  }
  function pintar(d){
    var b=caja();
    if(!d||!d.alerta||oculta===d.desde){ b.hidden=true; b.innerHTML=''; return; }
    b.innerHTML='<div class="acHead"><b>⚠️ WhatsApp no está entregando mensajes</b><button type="button" class="acX">Ocultar</button></div>'+
      '<div class="acItem">No entra ningún mensaje de clientes desde las <b>'+String(d.desde||'?')+'</b> (hace '+Number(d.minutos||0)+' min). '+
      'Revisa WhatsApp Business: lo que escriban o confirmen ahora no está llegando al sistema ni al panel.</div>';
    b.hidden=false;
    b.querySelector('.acX').onclick=function(){ oculta=d.desde; try{ sessionStorage.setItem('jaye_wa_silencio_oculta',oculta); }catch(e){} b.hidden=true; };
  }
  function mirar(){
    if(document.hidden) return;
    fetch(BASE+'/wa-silencio',{cache:'no-store'}).then(function(r){ return r.json(); }).then(pintar).catch(function(){});
  }
  setTimeout(mirar,4000);
  setInterval(mirar,60000);
})();

/* =====================================================================
   PANEL POR PAÍS (28-09-2026, pedido por James)
   Pestañas: Resumen (todo sumado en PESOS COLOMBIANOS, "es donde me va a entrar
   a mí") · Chile (CLP) · España y Portugal (EUR, juntos) · Colombia (COP).
   Paraguay no se muestra. Cada país aprueba lo SUYO: las llaves de España son
   "es:<id de la venta>", que el montador de Chile no reconoce (él solo toma
   "wa:" de ventas con pais='CL'), así que nunca se montan en Dropi Chile.
   La tasa de cambio se CONSULTA (open.er-api.com) y se muestra con su fecha;
   si no hay tasa no se suma nada: nunca se inventa una.
   ===================================================================== */
var ventasES=[], fPais='todos', fPaisAprob='CL', TASAS=null;
/* 30-10 (James): "que abra en resumen enseguida, no en otra página". Antes se abría en el último país
   tocado (jaye_pais); ahora SIEMPRE arranca en el Resumen general. El país se sigue guardando por si se necesita. */
fPais='todos';
/* 20-10 (James): "Portugal aparte, no lo voy a mezclar". ventasEU guarda España y Portugal tal
   como llegan; ventasES es lo que ve la pestaña elegida: en España solo ES, en Portugal solo PT,
   y en Chile / Colombia / Resumen las dos (para los totales). Cada venta ya trae su país en o.sub. */
var ventasEU=[];
var NOM_EU={ES:'España',PT:'Portugal'};
function esEU(p){ p=(p===undefined)?fPais:p; return p==='ES'||p==='PT'; }
function listaEU(p){ return esEU(p)?ventasEU.filter(function(o){return o.sub===p;}):ventasEU; }
function filtrarEU(){ ventasES=listaEU(fPais); }
/* el país europeo de un teléfono: +351 es Portugal, lo demás España */
function subDeTel(t){ return soloNum(t).indexOf('351')===0?'PT':'ES'; }

function esFilaES(r){
  if(esFilaRO(r)) return false;   /* 20-10: "Carmen RO" empieza por "Carmen" pero es de Rumanía */
  if(esFilaMX(r)) return false;   /* 28-10: México como Rumanía: una venta de México nunca es de España */
  if(esFilaPL(r)) return false;   /* 03-11: una venta de Polonia nunca es de España */
  if(esFilaPE(r)||esFilaPeruVieja(r)) return false;   /* 11-11: una venta de Guatemala (o una vieja de Perú) nunca es de España */
  var p=String(r.PAIS||'').toUpperCase();
  /* 'Carmen' = el bot de WhatsApp de España y Portugal (+34), 28-09 · 25-10: 'Ines' = Portugal (+351). /ventas no trae PAIS: sin esto la venta de Inês caía en Chile */
  return p==='ES'||p==='PT'||/p[aá]gina\s+(es|pt)\b|^(carmen|in[eê]s)\b/i.test(String(r.BOT||''));
}
/* 20-10: RUMANÍA. Ventas con PAIS 'RO', bot "Carmen RO" o "Página RO", en lei (RON).
   Su llave de aprobación es "ro:<id>": ningún montador la reconoce todavía (no hay montador de Rumanía). */
var ventasRO=[];
function esFilaRO(r){
  var p=String(r.PAIS||'').toUpperCase(), b=String(r.BOT||'');
  /* 28-10: 'Ioana' = el bot de WhatsApp de Rumanía (+40). /ventas no trae PAIS: sin esto su venta caía en Chile */
  return p==='RO'||/p[aá]gina\s+ro\b|^carmen\s*ro\b|^ioana\b/i.test(b);
}
function fmtRON(n){ return (Math.round(n*100)/100).toLocaleString('ro-RO',{minimumFractionDigits:2,maximumFractionDigits:2})+' lei'; }
function filaRO(r){
  var o=filaES(r); o.sub='RO'; o.loc='RO'; return o;
}
/* 28-10: MÉXICO como Rumanía. Ventas con PAIS 'MX' o bot "Página MX" (jayegroupshop.com/brain/), en pesos
   mexicanos (MXN). Su llave de aprobación es "mx:<id>": ningún montador la reconoce todavía (no hay montador de México).
   PENDIENTE: el bot de WhatsApp de México todavía no tiene nombre; cuando lo tenga se agrega aquí ("^<bot>\s*mx\b").
   /ventas no trae PAIS: por eso se mira el bot (si no, la venta caería en Chile). */
var ventasMX=[];
function esFilaMX(r){
  var p=String(r.PAIS||'').toUpperCase(), b=String(r.BOT||'');
  /* 28-10: también las de Lupita (bot de WhatsApp de México): /ventas no trae el país y "Lupita MX" caía en Chile */
  return p==='MX'||/p[aá]gina\s+mx\b/i.test(b)||/^lupita\b/i.test(b);
}
function fmtMXN(n){ return '$'+Math.round(n).toLocaleString('es-MX')+' MXN'; }
function filaMX(r){
  var o=filaES(r); o.sub='MX'; o.loc='MX'; return o;
}
/* 03-11: POLONIA como México. Ventas con PAIS 'PL', bot "Página PL" o "Zofia" (WhatsApp +48), en eslotis (PLN).
   Su llave de aprobación es "pl:<id>": todavía no hay montador de Polonia (falta la cuenta de Dropi PRO Polonia).
   /ventas no trae PAIS: por eso se mira el bot (si no, la venta caería en Chile). */
var ventasPL=[];
function esFilaPL(r){
  var p=String(r.PAIS||'').toUpperCase(), b=String(r.BOT||'');
  return p==='PL'||/p[aá]gina\s+pl\b/i.test(b)||/^zofia\b/i.test(b);
}
function fmtPLN(n){ return (Math.round(n*100)/100).toLocaleString('pl-PL',{minimumFractionDigits:2,maximumFractionDigits:2})+' zł'; }
function filaPL(r){
  var o=filaES(r); o.sub='PL'; o.loc='PL'; return o;
}
/* 11-11 James: "no agregues más pestañas, reemplaza Perú por Guatemala". La pestaña que era PERÚ ahora es GUATEMALA
   (código 'GT', quetzales GTQ, hora America/Guatemala). Los nombres internos (ventasPE, fmtPEN, ZONA_PE…) se quedaron,
   pero todo lo que hacen es de Guatemala. Es de Guatemala la venta con PAIS 'GT', bot "Página GT" o "Ana Lucía GT",
   o con teléfono +502 y 8 dígitos (empieza en 3, 4 o 5). Llave de aprobación "gt:<id>" (la lee el Montador GT).
   Precios: PENDIENTES de aprobación de James; el panel no fija ninguno. */
var ventasPE=[];
function esFilaPE(r){
  var p=String(r.PAIS||'').toUpperCase(), b=String(r.BOT||'');
  if(p==='GT'||/p[aá]gina\s+gt\b/i.test(b)||/^ana\s*luc[ií]a\b/i.test(b)) return true;
  return /^502[345]\d{7}$/.test(soloNum(r.TELEFONO));   /* toda venta +502 es de Guatemala */
}
/* 11-11: las ventas VIEJAS de Perú (PAIS 'PE', "Página PE", "María PE" o James con +51) ya no se muestran en ningún
   lado (no se borran de la base): sin esto caerían en Chile o en Colombia */
function esFilaPeruVieja(r){
  var p=String(r.PAIS||'').toUpperCase(), b=String(r.BOT||'');
  if(p==='PE'||/p[aá]gina\s+pe\b/i.test(b)||/^mar[ií]a\b/i.test(b)) return true;
  var bn=b.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  return bn.indexOf('james')>=0&&/^51\d{9}$/.test(soloNum(r.TELEFONO));
}
function fmtPEN(n){ var r=Math.round(n*100)/100, d=r%1?2:0; return 'Q '+r.toLocaleString('es-GT',{minimumFractionDigits:d,maximumFractionDigits:d}); }   /* 11-11: quetzales "Q 145" · "Q 1,234.50" */
function filaPE(r){
  var o=filaES(r); o.sub='GT'; o.loc='GT'; return o;
}
/* "29,90" / "29.90" / "1.234,50" -> número con decimales (el numero() de Chile
   borra los puntos y "29.90" quedaba en 2990) */
function numEUR(v){
  var s=String(v==null?'':v).replace(/[^\d.,]/g,'');
  if(/[.,]\d{1,2}$/.test(s)){ var i=Math.max(s.lastIndexOf('.'),s.lastIndexOf(','));
    return parseFloat(s.slice(0,i).replace(/[.,]/g,'')+'.'+s.slice(i+1))||0; }
  return parseFloat(s.replace(/[.,]/g,''))||0;
}
function fmtEUR(n){ return (Math.round(n*100)/100).toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2})+' €'; }
function filaES(r){
  /* las de Carmen no dicen el país en el bot: el prefijo +351 del teléfono lo dice */
  var pt=String(r.PAIS||'').toUpperCase()==='PT'||/p[aá]gina\s+pt\b|^in[eê]s\b/i.test(String(r.BOT||''))||soloNum(r.TELEFONO).indexOf('351')===0;
  var est=String(r.ESTADO||''), cms=Number(r.CREADO_MS)||0;
  return {id:String(r.row_number||''),sub:pt?'PT':'ES',cli:r.NOMBRE||'—',tel:soloNum(r.TELEFONO),prod:r.PRODUCTO||'—',
    cant:numero(r.CANTIDAD)||1,totalNum:numEUR(r.PRECIO),dir:r.DIRECCION||'—',zona:r.COMUNA||'—',region:r.REGION||'—',
    estado:est||'—',nota:String(r.NOTA||''),creadoMs:cms,montado:/montad|dropi\s*pro\s*#/i.test(est),
    /* 13-10: veredicto del Inspector de pedidos España (mismo revisor que Chile, flujo propio) */
    revision:String(r.REVISION||'').trim(), nivel:String(r.REVISION_NIVEL||'').trim().toUpperCase(),
    fecha:r.FECHA||'',orden:cms||fechaOrden(r.FECHA,''),bot:String(r.BOT||'')};
}

/* 30-09: los pedidos de la PÁGINA de Colombia (jayegroupshop.com, bot "Página CO") van
   a su propia lista, en pesos colombianos. Antes caían como venta de Chile (Camila) y
   salían para aprobar en Chile, con riesgo de montarse en Dropi Chile. Su llave de
   aprobación es "co:<id>", que ningún montador reconoce: Colombia se monta a mano. */
var ventasCO=[];
/* 10-11: Valentina (WhatsApp +57 322) registra por pedido-tienda-co con pagina "co-valentina": es venta de Colombia,
   nunca de Chile. Si algún día el bot se guarda como "Valentina", también entra aquí. */
function esFilaCO(r){ return /p[aá]gina\s+co\b/i.test(String(r.BOT||''))||/^valentina\b/i.test(String(r.BOT||'')); }
function filaCO(r){
  var est=String(r.ESTADO||''), cms=Number(r.CREADO_MS)||0;
  return {id:String(r.row_number||''),cli:r.NOMBRE||'—',tel:soloNum(r.TELEFONO),prod:r.PRODUCTO||'—',
    cant:numero(r.CANTIDAD)||1,totalNum:numero(r.PRECIO),dir:r.DIRECCION||'—',zona:r.COMUNA||'—',region:r.REGION||'—',
    estado:est||'—',nota:String(r.NOTA||''),creadoMs:cms,montado:/montad|#\d/i.test(est),
    fecha:r.FECHA||'',orden:cms||fechaOrden(r.FECHA,''),
    /* 13-11: veredicto del inspector de Colombia (cuando exista), como Chile */
    revision:String(r.REVISION||'').trim(), nivel:String(r.REVISION_NIVEL||'').trim().toUpperCase(),
    bot:(/co-valentina/.test(String(r.NOTA||''))||/^valentina\b/i.test(String(r.BOT||'')))?'Valentina':String(r.BOT||''),loc:'CO'};
}
/* 10-11: cada venta cuenta en SU página (las visitas llegan como co-protector, co-chao, co-gafas);
   las de Valentina son de WhatsApp y no suman como conversión de ninguna página */
function pagCO(o){ var p=String(o.prod||''); if(o.bot==='Valentina') return 'co-valentina';
  /* 11-11: funda navideña de puerta (co-funda) y fundas de silla (co-sillas) cuentan en su página */
  return /protector|colch/i.test(p)?'co-protector':/puerta/i.test(p)?'co-funda':/silla/i.test(p)?'co-sillas':/chao|cana/i.test(p)?'co-chao':/gafa|lente|aumento/i.test(p)?'co-gafas':'co-otro'; }

/* 27-11 (James: "en el computador 33,46 M y en el celular 32,6 M"): cada aparato convertía TODO el mes con la tasa del día en que
   abrió el panel. Ahora: a) la tasa se vuelve a pedir al cambiar el día o al volver a la app, y si es de otro día sale en rojo;
   b) Europa convierte cada día con la tasa de SU día (fin_tasa_dia vía /tasas-dia: TRM BanRep × BCE para el histórico, open.er-api para hoy). */
window.TASAS_DIA=null; var _ultimoIntentoTasas=0;
function cargarTasasDia(){
  fetch(BASE+'/tasas-dia',{cache:'no-store'}).then(function(r){ return r.json(); }).then(function(j){
    if(j&&j.tasas&&j.dias>0){ window.TASAS_DIA=j.tasas; renderPaisTab(); } }).catch(function(){});
}
/* 27-11 (James, al ver que el mes bajaba de 33,4 a 31,1 M con la tasa de cada día): "si el euro subió, tiene que subir la ganancia".
   Los euros se pasan a pesos cuando se retiran, así que Europa se valora con el euro de HOY. La tabla fin_tasa_dia queda guardada
   (sirve para comparar meses sin el efecto del dólar) pero NO entra en el número: TASA_POR_DIA=false. */
var TASA_POR_DIA=false;
function tasaDia(k,m,f){ if(!TASA_POR_DIA) return f; var r=window.TASAS_DIA&&window.TASAS_DIA[String(k).slice(0,10)]; var v=r&&Number(r[m]); return v>0?v:f; }
function tasaVieja(){ return !!(TASAS&&TASAS.dia!==new Date().toDateString()); }
/* 27-11 (James: "la cartera también se valora con el cambio de hoy; si el euro y el dólar están más altos, tiene que ser así"):
   Chile, México y Guatemala llegan en COP convertidos con la tasa del día de la entrega (k.tasa, que ahora manda el webhook).
   Aquí se llevan a la tasa de HOY: factor = tasa de hoy / tasa de ese día. Meta y bots ya son COP y no se tocan. Es idempotente:
   guarda los valores originales en _o y recalcula desde ahí cada vez (sirve aunque la tasa llegue después que la caja). */
function aplicarTasaHoy(arr,mon){
  (arr||[]).forEach(function(x){ if(!x||!x.dia) return;
    if(!x._o) x._o={entra:Number(x.entra)||0,devol:Number(x.devol)||0,pagaron:Number(x.pagaron)||0,flete:Number(x.flete)||0,costo:Number(x.costo)||0,tasa:Number(x.tasa)||0};
    if(mon) x._mon=mon;
    var th=TASAS&&x._mon&&TASAS[x._mon], f=(th>0&&x._o.tasa>0)?th/x._o.tasa:1;
    x.entra=Math.round(x._o.entra*f); x.devol=Math.round(x._o.devol*f); x.pagaron=Math.round(x._o.pagaron*f); x.flete=Math.round(x._o.flete*f); x.costo=Math.round(x._o.costo*f);
    x.queda=x.entra-x.devol-(Number(x.meta)||0)-(Number(x.camila)||0); });
  return arr;
}
function refrescarTasas(){
  var ahora=Date.now(); if(ahora-_ultimoIntentoTasas<10*60*1000) return; _ultimoIntentoTasas=ahora;
  try{ localStorage.removeItem('jaye_tasas'); }catch(e){}
  cargarTasas(); cargarTasasDia();
}
document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='visible'&&tasaVieja()) refrescarTasas(); });
function cargarTasas(){
  try{ var c=JSON.parse(localStorage.getItem('jaye_tasas')||'null');
    /* 27-11: el caché vale 2 h (antes todo el día): la tasa oficial se renueva cada 2 h en n8n */
    /* 29-11: si lo guardado es la tasa de RESPALDO (open.er-api), no se reutiliza: se vuelve a pedir la oficial. El 29-11 el respaldo quedó
       cacheado 2 h a las 19:00 y el panel siguió valorando todo un 2 % arriba aunque la oficial ya estaba disponible. */
    /* 22-12 (James: "que sea el valor real en todos lados"): el celular marcaba 15,0 M y el computador 13,9 M con las mismas ventas porque
       cada aparato guardaba la tasa 2 h y uno ya tenía la nueva. Ahora /tasas-hoy devuelve el PROMEDIO de hoy (día de Bogotá) y los 2 días
       anteriores, y el caché del aparato vale 10 min: todos los aparatos ven la misma tasa y no salta a las 19:00. */
    if(c&&c.dia===new Date().toDateString()&&c.clp&&c.eur&&('ron' in c)&&('mxn' in c)&&('pln' in c)&&('gtq' in c)&&c._t&&Date.now()-c._t<10*60*1000&&/promedio/i.test(c.fuente||'')&&!/respaldo/i.test(c.fuente||'')){ TASAS=c; return; } }catch(e){}   /* 11-11: el caché sin quetzal se vuelve a pedir */   /* 28-10: el caché viejo sin peso mexicano se vuelve a pedir */
  /* 27-11 (James, "sí"): PRIMERO la tasa OFICIAL que guarda n8n cada 2 h en fin_tasa_dia (/tasas-hoy): TRM del Banco de la República ×
     dólar observado del Banco Central de Chile × BCE (euro, peso mexicano, esloti, leu). open.er-api se actualizaba una vez al día y el 27-11
     quedó 2 % arriba cuando el peso se fortaleció. Si /tasas-hoy no responde o trae otro día, se cae a open.er-api como antes. */
  var hoyUTC=new Date().toISOString().slice(0,10);
  /* 29-11 (James "ok"): la fila oficial se guarda con el día UTC y se renueva cada 2 h. Entre las 19:00 y las 20:00 de Colombia ya es
     "mañana" en UTC y la fila de ese día todavía no existe: antes se rechazaba y el panel se iba al respaldo (open.er-api, otra tasa)
     justo a la hora en que James mira. Ahora vale la fila de hoy O la de ayer (UTC); más vieja que eso sí se rechaza. */
  var ayerUTC=new Date(Date.now()-864e5).toISOString().slice(0,10);
  fetch(BASE+'/tasas-hoy',{cache:'no-store'}).then(function(r){ return r.json(); }).then(function(j){
    if(!j||!j.ok||(j.dia!==hoyUTC&&j.dia!==ayerUTC)||!(j.clp>0)||!(j.eur>0)) throw 0;
    TASAS={dia:new Date().toDateString(),clp:j.clp,eur:j.eur,ron:j.ron>0?j.ron:null,mxn:j.mxn>0?j.mxn:null,pln:j.pln>0?j.pln:null,gtq:j.gtq>0?j.gtq:null,fecha:j.actualizado||'',fuente:j.fuente||'oficial',_t:Date.now()};
    try{ localStorage.setItem('jaye_tasas',JSON.stringify(TASAS)); }catch(e){}
    renderPaisTab();
  }).catch(function(){ cargarTasasErApi(); });
}
function cargarTasasErApi(){
  fetch('https://open.er-api.com/v6/latest/COP').then(function(r){return r.json();}).then(function(j){
    if(!j||j.result!=='success'||!j.rates||!j.rates.CLP||!j.rates.EUR) return;
    /* 20-10: el leu (RON) de la MISMA fuente; si no viene, Rumanía no se suma (nunca una cifra inventada) */
    /* 28-10: el peso mexicano (MXN) de la MISMA fuente, como el leu; si no viene, México no se suma */
    TASAS={dia:new Date().toDateString(),clp:1/j.rates.CLP,eur:1/j.rates.EUR,ron:j.rates.RON?1/j.rates.RON:null,mxn:j.rates.MXN?1/j.rates.MXN:null,pln:j.rates.PLN?1/j.rates.PLN:null,gtq:j.rates.GTQ?1/j.rates.GTQ:null,fecha:j.time_last_update_utc||'',fuente:'open.er-api.com (respaldo, se actualiza una vez al día)',_t:Date.now()};
    try{ localStorage.setItem('jaye_tasas',JSON.stringify(TASAS)); }catch(e){}
    renderPaisTab();
  }).catch(function(){});
}
function tasaTxt(){
  if(!TASAS) return 'Todavía no hay tasa de cambio del día: el total no se suma para no inventar una cifra.';
  /* la fecha de la fuente viene en UTC ("Mon, 28 Sep 2026 00:02"): en hora de Bogotá
     caería el día anterior, así que se muestra en UTC, que es la fecha de la tasa */
  var f=TASAS.fecha?new Date(TASAS.fecha).toLocaleDateString('es-CO',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'UTC'}):'';
  /* 27-11: se dice de dónde salió la tasa (oficial: TRM × BCCh × BCE, o el respaldo open.er-api) */
  return (tasaVieja()?'⚠ TASA DE OTRO DÍA, actualizando… · ':'')+(TASA_POR_DIA&&window.TASAS_DIA?'Europa convertida con la tasa de cada día · ':'')+'Tasa del '+f+' ('+(TASAS.fuente||'open.er-api.com')+'): 1 CLP = '+TASAS.clp.toLocaleString('es-CO',{maximumFractionDigits:4})+
    ' COP · 1 € = '+TASAS.eur.toLocaleString('es-CO',{maximumFractionDigits:2})+' COP'+
    (TASAS.ron?' · 1 leu = '+TASAS.ron.toLocaleString('es-CO',{maximumFractionDigits:2})+' COP':'')+
    (TASAS.mxn?' · 1 peso mexicano = '+TASAS.mxn.toLocaleString('es-CO',{maximumFractionDigits:2})+' COP':'')+   /* 28-10: México */
    (TASAS.pln?' · 1 esloti = '+TASAS.pln.toLocaleString('es-CO',{maximumFractionDigits:2})+' COP':'')+   /* 03-11: Polonia */
    (TASAS.gtq?' · 1 quetzal = '+TASAS.gtq.toLocaleString('es-CO',{maximumFractionDigits:2})+' COP':'');   /* 11-11: Guatemala */
}

/* lo vendido en el rango elegido (Hoy / Ayer / 7 días...), por país */
function totalesPais(){
  var T={cl:{n:0,t:0},es:{n:0,t:0,ES:0,PT:0},pt:{n:0,t:0},co:{n:0,t:0},ro:{n:0,t:0},mx:{n:0,t:0},pl:{n:0,t:0},pe:{n:0,t:0}};
  ventasRO.filter(enRangoO).forEach(function(o){T.ro.n++;T.ro.t+=o.totalNum;});   /* 20-10: Rumanía, en lei */
  ventasMX.filter(function(o){return enRangoO(o)&&!esPagoPend(o);}).forEach(function(o){T.mx.n++;T.mx.t+=o.totalNum;});   /* 28-10: México como Rumanía, en pesos mexicanos */
  ventasPL.filter(enRangoO).forEach(function(o){T.pl.n++;T.pl.t+=o.totalNum;});   /* 03-11: Polonia, en eslotis */
  ventasPE.filter(enRangoO).forEach(function(o){T.pe.n++;T.pe.t+=o.totalNum;});   /* 09-11: Perú, en soles */
  ordenes.filter(enRangoO).forEach(function(o){
    if(o.loc==='CL'){T.cl.n++;T.cl.t+=o.precioNum;} else if(o.loc==='CO'){T.co.n++;T.co.t+=o.precioNum;} });
  pedidosWeb.filter(enRangoO).forEach(function(o){T.cl.n++;T.cl.t+=o.totalNum;});
  /* 01-10 James: "no me muestra el total de las ventas de Colombia". Las de la PAGINA de Colombia
     viven en ventasCO (no en ordenes) y aca no se sumaban: la tarjeta decia 0 con ventas del dia. */
  ventasCO.filter(enRangoO).forEach(function(o){T.co.n++;T.co.t+=o.totalNum;});
  /* 20-10: España y Portugal cada uno en lo suyo (T.es solo España, T.pt solo Portugal) */
  ventasES.filter(enRangoO).forEach(function(o){ var x=o.sub==='PT'?T.pt:T.es; x.n++; x.t+=o.totalNum; T.es[o.sub]++; });
  return T;
}
function kpiHtml(lbl,val,meta){
  return '<div class="kpi"><div class="top-r"><span class="lbl">'+lbl+'</span></div><div class="val">'+val+'</div>'+(meta?'<div class="meta">'+meta+'</div>':'')+'</div>';
}
/* ---- qué ventas mira el tablero según la pestaña ----
   Resumen: todos los países juntos (sin Paraguay). Chile / Colombia: su WhatsApp,
   redes y páginas. España y Portugal: sus pedidos de página, en euros. */
/* 06-11 James ("indicadores nooo"): en las pestañas de España y Portugal las ventas de WhatsApp (Carmen / Inês) y las de
   redes (Inês Redes FB/IG/Com) se contaban como Página. Ahora van por su canal, como en Chile. */
function _ordEU(){
  return ventasES.filter(function(o){return !/p[aá]gina/i.test(o.bot);}).map(function(o){ var red=redDeBot(o.bot);
    return {orden:o.orden,cli:o.cli,prod:o.prod,loc:o.sub,sub:o.sub,bot:red?'Redes':'Carmen',red:red==='na'?'':red,
      precio:fmtEUR(o.totalNum),precioNum:o.totalNum,fecha:o.fecha,hora:'',montado:!!o.montado}; });
}
/* 06-11 James ("hazlo igualito como Portugal, España y Chile… que marque de qué canal es, en los indicadores también"):
   en la pestaña de México las ventas de WhatsApp (Lupita MX) y las de redes (Lupita Redes FB/IG/Com) van por su canal; Página = solo la página. */
function _ordMX(){
  return ventasMX.filter(function(o){return !/p[aá]gina/i.test(o.bot)&&!esPagoPend(o);}).map(function(o){ var red=redDeBot(o.bot);   /* 20-11 James: sin pagar no es venta */
    return {orden:o.orden,cli:o.cli,prod:o.prod,loc:'MX',sub:'MX',bot:red?'Redes':'BotMX',red:red==='na'?'':red,
      precio:fmtMXN(o.totalNum),precioNum:o.totalNum,fecha:o.fecha,hora:'',montado:!!o.montado}; });
}
/* 09-11: en la pestaña de Perú, las ventas del chat de James (+51) van por WhatsApp; Página = solo la página de Perú */
function _ordPE(){
  return ventasPE.filter(function(o){return !/p[aá]gina/i.test(o.bot);}).map(function(o){
    return {orden:o.orden,cli:o.cli,prod:o.prod,loc:'GT',sub:'GT',bot:'JamesPE',red:'',
      precio:fmtPEN(o.totalNum),precioNum:o.totalNum,fecha:o.fecha,hora:'',montado:!!o.montado}; });
}
function _ordP(){
  if(esEU()) return _ordEU();
  if(fPais==='MX') return _ordMX();
  if(fPais==='GT') return _ordPE();
  if(fPais==='RO'||fPais==='PL') return [];   /* 28-10: Rumanía y Polonia no usan las ventas de Chile */
  if(fPais==='todos') return ordenes.filter(function(o){return o.loc==='CL'||o.loc==='CO';});
  var loc=fPais==='CO'?'CO':'CL';
  return ordenes.filter(function(o){return o.loc===loc;});
}
/* 03-11: `montado` viaja en todas (James: gráfico "Panel vs Dropi" = ventas del panel contra las montadas en Dropi) */
function _webES(soloPag){
  return ventasES.filter(function(o){return !soloPag||/p[aá]gina/i.test(o.bot);}).map(function(o){return {orden:o.orden,totalNum:o.totalNum,prod:o.prod,cli:o.cli,fecha:o.fecha,montado:!!o.montado,
    color:o.sub==='PT'?'#006600':'#aa151b',total:fmtEUR(o.totalNum),sub:o.sub};});
}
function _webCO(){
  return ventasCO.map(function(o){return {orden:o.orden,totalNum:o.totalNum,prod:o.prod,cli:o.cli,fecha:o.fecha,montado:!!o.montado,
    color:'#A16207',total:fmtCOP(o.totalNum)+' COP',loc:'CO'};});
}
/* 20-10: Rumanía, igual que España (todas sus ventas en una lista, en lei) */
function _webRO(){
  return ventasRO.map(function(o){return {orden:o.orden,totalNum:o.totalNum,prod:o.prod,cli:o.cli,fecha:o.fecha,montado:!!o.montado,
    color:'#002B7F',total:fmtRON(o.totalNum),sub:'RO'};});
}
/* 28-10: México como Rumanía (todas sus ventas en una lista, en pesos mexicanos) */
function _webMX(soloPag){
  return ventasMX.filter(function(o){return (!soloPag||/p[aá]gina/i.test(o.bot))&&!esPagoPend(o);}).map(   /* 20-11 James: «¿por qué se registra la venta si no ha pagado?» */function(o){return {orden:o.orden,totalNum:o.totalNum,prod:o.prod,cli:o.cli,fecha:o.fecha,montado:!!o.montado,
    color:'#006847',total:fmtMXN(o.totalNum),sub:'MX'};});
}
/* 03-11: Polonia como Rumanía (todas sus ventas en una lista, en eslotis) */
function _webPL(){
  return ventasPL.map(function(o){return {orden:o.orden,totalNum:o.totalNum,prod:o.prod,cli:o.cli,fecha:o.fecha,montado:!!o.montado,
    color:'#DC143C',total:fmtPLN(o.totalNum),sub:'PL'};});
}
/* 09-11: Perú (en la pestaña de Perú solo la página; en el Resumen general todas, en soles) */
function _webPE(soloPag){
  return ventasPE.filter(function(o){return !soloPag||/p[aá]gina/i.test(o.bot);}).map(function(o){return {orden:o.orden,totalNum:o.totalNum,prod:o.prod,cli:o.cli,fecha:o.fecha,montado:!!o.montado,
    color:'#4997D0',total:fmtPEN(o.totalNum),sub:'GT'};});
}
function _webP(){
  if(esEU()) return _webES(true);   /* 06-11: WhatsApp y redes van por _ordEU() */
  if(fPais==='RO') return _webRO();
  if(fPais==='MX') return _webMX(true);   /* 06-11: WhatsApp y redes de México van por _ordMX() */
  if(fPais==='PL') return _webPL();
  if(fPais==='GT') return _webPE(true);   /* 09-11: el chat de James (+51) va por _ordPE() */
  if(fPais==='CO') return _webCO();
  if(fPais==='todos') return pedidosWeb.concat(_webES(),_webCO(),_webRO(),_webMX(),_webPL(),_webPE());
  return pedidosWeb;
}
function _mon(o){ return o.sub==='RO'?'RON':o.sub==='MX'?'MXN':o.sub==='PL'?'PLN':o.sub==='GT'?'GTQ':o.sub?'EUR':(o.loc==='CO'?'COP':'CLP'); }
/* en el Resumen se suman monedas distintas: cada venta se pasa a pesos colombianos */
function _val(o,campo){
  var n=o[campo]||0; if(fPais!=='todos') return n;
  var m=_mon(o), t=m==='EUR'?(TASAS&&TASAS.eur):m==='RON'?(TASAS&&TASAS.ron):m==='MXN'?(TASAS&&TASAS.mxn):m==='PLN'?(TASAS&&TASAS.pln):m==='GTQ'?(TASAS&&TASAS.gtq):m==='CLP'?(TASAS&&TASAS.clp):1;
  return t? n*t : 0;
}
function fmtMonP(n){
  if(fPais==='todos') return TASAS? fmtCOP(n)+' COP' : 'sin tasa del día';
  return esEU()?fmtEUR(n):fPais==='RO'?fmtRON(n):fPais==='MX'?fmtMXN(n):fPais==='PL'?fmtPLN(n):fPais==='GT'?fmtPEN(n):fPais==='CO'?fmtCOP(n)+' COP':fmtCLP(n)+' CLP';
}

function irPais(p){ elegirPais(p); }
/* 28-10 James: tocar la bolita verde abre Aprobar del país (sin disparar el botón del país debajo) */
function irAprobarVerde(ev,p){ if(ev){ ev.stopPropagation(); ev.preventDefault(); } elegirPais(p); setTimeout(function(){ mostrarVista('aprobar'); },60); }

/* ---------- el país manda sobre TODO el panel (James 28-09: "cada quien por aparte") ----------
   Cada entrada del menú dice de qué países es. "todos" = solo el Resumen en COP y lo general. */
/* James 28-09 (2ª vuelta): "todo esto tiene que aparecer también en Colombia y en España y
   Portugal". Todas las secciones están en los tres países; cada una muestra SOLO lo de su
   país, y si un país todavía no tiene datos lo dice, nunca muestra los de Chile. */
var MENU_PAIS={ radar:'todos,CL,ES,PT,CO,RO,MX,PL,GT', fases:'todos,CL,ES,PT,CO,RO,MX,PL,GT', ia:'todos,CL,ES,PT,CO,RO,MX,PL,GT', efectividad:'todos,CL,ES,PT,CO,RO,MX,PL,GT', historico:'todos,CL,ES,PT,CO', config:'todos,CL,ES,PT,CO,RO,MX,PL,GT', resumen:'todos,CL,ES,PT,CO,RO,MX,PL,GT' };   /* 09-11: + Perú */   /* 28-10: México como Rumanía */
function paisesDe(n){
  if(n.dataset.bot==='James') return 'CO';
  if(n.dataset.bot==='Carmen') return n.dataset.pt?'PT':'ES';   /* 20-10: "Carmen · España" en España, "Carmen · Portugal" en Portugal */
  if(n.dataset.bot==='CarmenRO') return 'RO';
  if(n.dataset.bot==='BotMX') return 'MX';   /* 28-10: Lupita */
  if(n.dataset.bot==='BotPL') return 'PL';   /* 03-11: Zofia */
  if(n.dataset.bot==='JamesPE') return 'GT';   /* 09-11: los chats +51 del bot James */
  if(n.dataset.bot==='Carlos'||n.dataset.bot==='Logistica') return 'CL';
  if(n.dataset.bot==='Redes') return 'CL,ES,PT,CO';   /* 20-10: Rumanía no vende por redes */
  return MENU_PAIS[n.dataset.view]||'CL,ES,PT,CO,RO,MX,PL,GT';   /* 28-10: México ve las mismas secciones que Rumanía */
}
/* de qué país es un teléfono o una página de visitas (20-10: +351 y las páginas pt- son de Portugal; +40 y ro- de Rumanía) */
function paisDeTel(t){ t=soloNum(t); if(/^34\d{9}$/.test(t)) return 'ES'; if(/^351\d{9}$/.test(t)) return 'PT'; if(/^400?\d{9}$/.test(t)) return 'RO';   /* 27-10: el rumano escribe su móvil con el 0 (07xx…): +40 + 0712… también es Rumanía, no Chile */ if(/^57\d{10}$/.test(t)) return 'CO'; if(/^52\d{10}$/.test(t)) return 'MX'; if(/^48\d{9}$/.test(t)) return 'PL'; if(/^502[345]\d{7}$/.test(t)) return 'GT';   /* 11-11: +502 y 8 dígitos = Guatemala (antes +51 Perú) */ return 'CL'; }   /* 28-10: +52 y 10 dígitos = México (como Rumanía); no choca con Chile 56… ni Colombia 57… */
function paisDePagVis(s){ s=String(s||''); if(/^co-/.test(s)) return 'CO'; if(/^pt-/.test(s)) return 'PT'; if(/^ro-/.test(s)) return 'RO'; if(/^mx-/.test(s)) return 'MX'; if(/^pl-/.test(s)) return 'PL'; if(/^gt-/.test(s)) return 'GT'; if(/^pe-/.test(s)) return 'PEVIEJO';   /* 11-11: páginas gt- = Guatemala; las pe- viejas de Perú no son de ningún país */   /* 28-10: páginas mx- = México */ return (/^es-/.test(s)||s==='tienda-balsamo'||/^tienda-es-/.test(s))?'ES':'CL'; }

/* Secciones que en España/Portugal y Colombia se pintan aparte: se esconde el contenido de
   Chile de la vista y se muestra una caja propia del país. */
var VISTAS_OTRO={conv:1};   /* solo queda aparte Redes de España/Colombia */   /* pedidos, abandonados y visitas usan la MISMA pantalla de Chile con los datos del país */
var _visEsR=7;
function cajaOtro(v){
  var view=document.getElementById('view-'+v); if(!view) return null;
  var b=document.getElementById('otro-'+v);
  if(!b){ b=document.createElement('div'); b.id='otro-'+v; b.hidden=true; view.insertBefore(b,view.firstChild); }
  return b;
}
function pintarOtroPais(v){
  Object.keys(VISTAS_OTRO).forEach(function(k){
    var box=cajaOtro(k), view=document.getElementById('view-'+k); if(!box||!view) return;
    var otro=(esEU()||fPais==='CO')&&k===v&&fBot==='Redes';
    [].forEach.call(view.children,function(c){ if(c!==box) c.style.display=otro?'none':''; });
    box.hidden=!otro;
    if(otro) box.innerHTML=htmlOtroPais(k);
  });
}
function vacioPais(txt){ return '<div class="panel"><div class="vacio" style="padding:26px;line-height:1.6">'+txt+'</div></div>'; }
function htmlOtroPais(v){
  var ES=esEU(), nom=ES?NOM_EU[fPais]:'Colombia';
  if(v==='pedidos'){
    if(!ES) return vacioPais('Colombia todavía no tiene página ni pedidos.');
    var pag=ventasES.filter(function(o){return /p[aá]gina/i.test(o.bot);});
    return tablaVentasPais(pag,true,'Todavía no hay pedidos de la página de España ni de Portugal.');
  }
  if(v==='abandonados'){
    var ab=abandonadosWeb.filter(function(o){return (o.pais||paisDeTel(o.tel))===(ES?fPais:'CO');});
    if(!ab.length) return vacioPais('Sin carritos abandonados de '+nom+' todavía. Se guardan cuando alguien escribe su teléfono en el formulario y se va sin comprar. <b>A estos clientes no les escribe ningún flujo de Chile.</b>');
    return '<div class="panel"><table><thead><tr><th>Cliente</th><th>Producto</th><th>Ciudad</th><th>Cant.</th><th>Total</th></tr></thead><tbody>'+
      ab.slice(0,100).map(function(o){ return '<tr><td class="cli">'+esc(o.cli)+'<small>'+esc(o.fecha)+' · +'+o.tel+'</small></td><td>'+esc(o.prod)+'</td><td>'+esc(o.comuna)+'</td><td>'+o.cant+'</td><td>'+fmtEUR(numEUR(o.totRaw))+'</td></tr>'; }).join('')+
      '</tbody></table></div>';
  }
  if(v==='visitas'){
    if(!ES) return vacioPais('Colombia todavía no tiene página: no hay visitas que medir.');
    var desde=inicioDia(_visEsR===1?0:_visEsR-1), porPag={};
    visitasWeb.filter(function(x){return paisDePagVis(x.pagina)===fPais&&fechaOrden(x.fecha,'')>=desde;}).forEach(function(x){
      var k=/^pt-/.test(x.pagina)?'PT':'ES', id=x.pagina.replace(/^(es|pt|tienda)-/,'');
      var key=k+'|'+id; if(!porPag[key]) porPag[key]={pais:k,prod:String(x.producto||id).replace(/ · (España|Portugal)$/,''),vis:0,form:0,peds:0};
      porPag[key].vis+=numero(x.visitas); porPag[key].form+=numero(x.formulario); });
    ventasES.filter(function(o){return /p[aá]gina/i.test(o.bot)&&o.orden>=desde;}).forEach(function(o){
      var key=o.sub+'|'+(/vitalis|b[aá]lsamo/i.test(o.prod)?'balsamo':/cabezal|ducha/i.test(o.prod)?'ducha':o.prod);
      if(!porPag[key]) porPag[key]={pais:o.sub,prod:o.prod,vis:0,form:0,peds:0}; porPag[key].peds++; });
    var filas=Object.keys(porPag).map(function(k){return porPag[k];}).sort(function(a,b){return b.vis-a.vis;});
    var btn=function(n,t){ return '<button class="minitab'+(_visEsR===n?' act':'')+'" onclick="_visEsR='+n+';pintarOtroPais(\'visitas\')">'+t+'</button>'; };
    var pct=function(a,b){ return b?(Math.round(a/b*1000)/10).toLocaleString('es-CO')+' %':'—'; };
    return '<div class="minitabs" style="margin-bottom:10px">'+btn(1,'Hoy')+btn(7,'7 días')+btn(30,'30 días')+'</div>'+
      (filas.length?'<div class="panel"><table><thead><tr><th>País</th><th>Página</th><th>Visitas</th><th>Abrieron el formulario</th><th>Pedidos</th><th>Conversión</th></tr></thead><tbody>'+
        filas.map(function(f){ return '<tr><td><span class="flag flag-'+f.pais.toLowerCase()+'"></span> '+f.pais+'</td><td>'+esc(f.prod)+'</td><td>'+f.vis+'</td><td>'+f.form+' <small style="color:var(--ink-3)">('+pct(f.form,f.vis)+')</small></td><td>'+f.peds+'</td><td><b>'+pct(f.peds,f.vis)+'</b></td></tr>'; }).join('')+
        '</tbody></table></div>':vacioPais('Sin visitas de la página de España o Portugal en este rango.'))+
      '<div style="font-size:12px;color:var(--ink-3);padding:8px 4px">Conversión = pedidos ÷ visitas. Desde el 28-09 cada visita llega marcada con su país (es- / pt-); antes de esa fecha España y Portugal salen juntas como ES.</div>';
  }
  if(v==='bots'||v==='conv'){
    if(!ES) return vacioPais('Los chats de Colombia (WhatsApp +57 322 608 7847) están en "Valentina · Colombia".');
    var car=ventasES.filter(function(o){return /^(carmen|in[eê]s)/i.test(o.bot);});
    /* 24-10: Portugal tiene su número y su bot (Inês, +351 918 470 538) */
    return (v==='conv'&&fBot==='Redes'?vacioPais(nom+' todavía no vende por redes (Facebook e Instagram).'):
      '<div class="panel" style="padding:12px 16px;margin-bottom:10px">'+(fPais==='PT'?'<b>Inês</b> · WhatsApp de Portugal +351 918 470 538 (contesta en portugués, o en español si le escriben en español).':'<b>Carmen</b> · WhatsApp de España +34 672 42 37 35.')+'</div>'+
      tablaVentasPais(car,true,(fPais==='PT'?'Inês':'Carmen')+' todavía no ha cerrado ventas.'));
  }
  if(v==='entregas'&&fPais==='PT') return vacioPais('Las 13 plantillas de Portugal (+351, en portugués) están aprobadas por Meta. Todavía no ha salido ninguna a un cliente: aquí se verá si llegaron cuando empiecen las ventas de Portugal.');
  if(v==='entregas') return vacioPais(ES?'Carmen todavía no manda plantillas: las de España están en revisión en Meta. Cuando las apruebe y empiecen a salir, aquí se ve si llegaron.':'Colombia todavía no manda plantillas.');
  if(v==='cancelar') return vacioPais('Sin cancelaciones de '+nom+'.');
  if(v==='novedades') return vacioPais(ES?'Sin novedades de Dropi PRO todavía: aparecen cuando un pedido de España tenga un problema de entrega.':'Colombia todavía no tiene pedidos en Dropi.');
  if(v==='listanegra') return vacioPais('Sin clientes en la lista negra de '+nom+'.');
  return '';
}
var _mostrarVistaBase=mostrarVista;
mostrarVista=function(v){ _mostrarVistaBase(v); pintarOtroPais(v); };
/* 02-11 (James): pestañas Resumen Latinoamérica / Resumen Europa dentro del Resumen general */
window.elegirRegion=function(r){ try{ localStorage.setItem('jaye_reg_res',(r==='EUROPA'||r==='TOTAL')?r:'LATAM'); }catch(e){} try{ renderPaisTab(); }catch(e){} };
var NOM_PAIS={todos:'Resumen general',CL:'Resumen de Chile',ES:'Resumen de España',PT:'Resumen de Portugal',CO:'Resumen de Colombia',RO:'Resumen de Rumanía',MX:'Resumen de México',PL:'Resumen de Polonia',GT:'Resumen de Guatemala'};
function aplicarPaisMenu(){
  document.querySelectorAll('#paisNav button').forEach(function(b){ b.classList.toggle('act',b.dataset.p===fPais); });
  document.body.dataset.pais=fPais;   /* los contadores de Chile solo se ven en Chile (CSS) */
  document.querySelectorAll('.side .nav-i[data-view]').forEach(function(n){
    n.style.display=(','+paisesDe(n)+',').indexOf(','+fPais+',')>=0?'':'none';
  });
  /* el título de un grupo se esconde si no le queda ninguna entrada */
  document.querySelectorAll('.side .grouplabel').forEach(function(g){
    var nav=g.nextElementSibling; if(!nav||nav.tagName!=='NAV') return;
    var vis=[].some.call(nav.querySelectorAll('.nav-i'),function(n){return n.style.display!=='none';});
    g.style.display=vis?'':'none'; nav.style.display=vis?'':'none';
  });
  var t=document.getElementById('navResTxt'); if(t) t.textContent=NOM_PAIS[fPais]||NOM_PAIS.todos;
  if(TITULOS&&TITULOS.resumen) TITULOS.resumen[0]=NOM_PAIS[fPais]||NOM_PAIS.todos;
  /* contadores de aprobación: cada país el suyo */
  var bCL=document.getElementById('badgeAprobar'), bES=document.getElementById('badgeAprobarES');
  if(bCL) bCL.style.display=(fPais==='CL'&&bCL.textContent&&bCL.textContent!=='0')?'':'none';
  /* 20-10: el contador de España y Portugal lo pinta renderAprobarPais con el número del país elegido */
  if(bES) bES.style.display=(esEU()&&bES.textContent&&bES.textContent!=='0')?'':'none';
  var bRO=document.getElementById('badgeAprobarRO');
  if(bRO) bRO.style.display=(fPais==='RO'&&bRO.textContent&&bRO.textContent!=='0')?'':'none';
  var bMX=document.getElementById('badgeAprobarMX');   /* 28-10: México como Rumanía */
  if(bMX) bMX.style.display=(fPais==='MX'&&bMX.textContent&&bMX.textContent!=='0')?'':'none';
  var bPL=document.getElementById('badgeAprobarPL');   /* 03-11: Polonia */
  if(bPL) bPL.style.display=(fPais==='PL'&&bPL.textContent&&bPL.textContent!=='0')?'':'none';
  var bPE=document.getElementById('badgeAprobarPE');   /* 09-11: Perú */
  if(bPE) bPE.style.display=(fPais==='GT'&&bPE.textContent&&bPE.textContent!=='0')?'':'none';
  /* las alertas de campañas son de Chile: en España, Portugal, Rumanía, México y Colombia no se muestran */
  var al=document.getElementById('alertasCamp'); if(al) al.style.display=(esEU()||fPais==='CO'||fPais==='RO'||fPais==='MX'||fPais==='PL'||fPais==='GT')?'none':'';
  if(TITULOS&&TITULOS.ganancia){ if(!TITULOS._ganCL) TITULOS._ganCL=TITULOS.ganancia[1];
    TITULOS.ganancia[1]=fPais==='PT'?'Lo que liquida Dropi PRO menos devoluciones y la pauta de Portugal · en pesos colombianos'
      :fPais==='ES'?'Lo que liquida Dropi PRO menos devoluciones y la pauta de España · en pesos colombianos'
      :fPais==='RO'?'Lo que liquida Dropi PRO Rumanía menos devoluciones y la pauta de Rumanía · en pesos colombianos'
      :fPais==='MX'?'Lo que liquida Dropi México menos devoluciones y la pauta de México · en pesos colombianos'
      :fPais==='PL'?'Lo que liquida Dropi PRO Polonia menos devoluciones y la pauta de Polonia · en pesos colombianos'
      :fPais==='GT'?'Lo que liquida Dropi Guatemala menos devoluciones y la pauta de Guatemala · en pesos colombianos'
      :fPais==='CO'?'Colombia · en pesos colombianos':TITULOS._ganCL; }
}
function vistaActual(){ var v=document.querySelector('.view.act'); return v?v.id.replace('view-',''):'resumen'; }
function elegirPais(p){
  fPais=p; try{ localStorage.setItem('jaye_pais',p); }catch(e){}
  filtrarEU();
  fPaisAprob=(p==='todos')?'CL':p;
  /* 12-11 James: al elegir Colombia, las Conversaciones son las de Valentina (no las de Camila de Chile) */
  if(p==='CO') fBot='James'; else if(fBot==='James') fBot='Carlos';
  try{ document.getElementById('tabVentasLbl').textContent='Ventas de '+nomCorto(fBot); }catch(e){}
  aplicarPaisMenu();
  var v=vistaActual(), n=document.querySelector('.side .nav-i[data-view="'+v+'"]');
  if(v!=='conv'&&(!n||n.style.display==='none')) v='resumen';
  if(v==='conv') v='resumen';
  mostrarVista(v);
  renderResumen(); renderAprobarPais(); fPagV='todas'; fProdP='todos';
  renderVisitas(); renderPedidosWeb(); renderAbandonadosWeb();
  try{ renderBots(); renderVentasWA(); renderConvList(); }catch(e){}
  if(v==='ganancia') renderGananciaPais();
}
document.querySelectorAll('#paisNav button').forEach(function(b){ b.addEventListener('click',function(){ elegirPais(b.dataset.p); }); });

/* ---------- GANANCIA por país ----------
   Chile: la de siempre (caja de Dropi Chile). España y Portugal: entregas de Dropi PRO con
   su tarifa, menos lo gastado en Meta en las campañas de España/Portugal, en COP a la tasa
   del día. Colombia: todavía no vende. */
var CAJA_ES=null, _cajaEsPidiendo=false;
/* La Ganancia es la MISMA pantalla de Chile (ganancia.js) para los tres países
   (James 28-09: "igual a la de Chile, la misma cosa"). Aquí solo se arman los días de
   España con la misma forma que la caja de Chile. */
function renderGananciaPais(){
  var box=document.getElementById('ganOtro'), view=document.getElementById('view-ganancia'); if(!view) return;
  if(box) box.hidden=true;
  [].forEach.call(view.children,function(c){ if(c!==box) c.style.display=''; });
  if(typeof cargarGanancia==='function') cargarGanancia();
}
/* 20-10: Rumanía con SU caja (/caja-rumania, misma forma que /caja-espana: costos en lei con
   envio_ron, producto_ron_por, devolucion_ron; pauta en COP de las campañas con "RUMANIA" en el nombre).
   Ese webhook todavía NO existe: si falla, la pantalla lo dice y no se inventa nada. */
var CAJA_RO=null; window.CAJA_RO_ERROR=false;
function diasGananciaRO(cb){
  var armar=function(){
    var C=CAJA_RO.costos||{}, t=TASAS&&TASAS.ron, por={};
    if(!t){ cb([]); return; }
    var dia=function(k){ return por[k]||(por[k]={dia:k,entregas:0,entra:0,devol:0,devoluciones:0,meta:0,camila:0,sueldo:0,queda:0}); };
    (CAJA_RO.ventas||[]).forEach(function(v){
      if(!v.dropi_dia) return; var k=String(v.dropi_dia).slice(0,10);
      if(/entreg/i.test(v.dropi||'')){ var x=dia(k), cant=Number(v.cant)||1;
        x.entregas++; var cu=(C.producto_ron_por&&C.producto_ron_por[v.prod])||C.producto_ron||0;
        /* 27-11 (auditoría): si la billetera de Dropi PRO ya movió el pedido, se usa lo real (bill_neto); la fórmula fija solo si aún no pagó */
        var realRO=(Number(v.bill_reemb)>0)?Number(v.bill_neto):(v.pago==='pre'&&v.bill_neto!=null)?((v.pp_neto!=null?Number(v.pp_neto):(Number(v.precio)||0))+Number(v.bill_neto)):null;   /* 01-12 (James): prepagado = cobro REAL de PayPal (neto) + billetera */
        x.entra+=(realRO!=null?realRO:((Number(v.precio)||0)-cant*cu-(C.envio_ron||0)))*tasaDia(k,'ron',t); }   /* 27-11: tasa del día de la entrega */
      else if(/devol|rechaz|rehus/i.test(v.dropi||'')){ var y=dia(k); y.devoluciones++; y.devol+=(v.bill_neto!=null?Math.max(0,-Number(v.bill_neto)):(C.devolucion_ron||0))*tasaDia(k,'ron',t); }   /* 02-11: Dropi PRO dice "Rehusado" · 27-11: lo que cobró de verdad */
    });
    (CAJA_RO.pauta||[]).forEach(function(p){ dia(p.dia).meta+=Number(p.cop)||0; });
    /* 02-11 (James): bots como en Chile: 33 COP por mensaje recibido por Ioana (la caja los trae en msgs) */
    (CAJA_RO.msgs||[]).forEach(function(m){ dia(m.dia).camila+=Math.round((Number(m.n)||0)*(C.bot_cop_msg||33)); });
    cb(Object.keys(por).map(function(k){ var x=por[k]; x.entra=Math.round(x.entra); x.devol=Math.round(x.devol); x.queda=x.entra-x.devol-x.meta-x.camila; return x; })
      .sort(function(a,b){ return a.dia<b.dia?1:-1; }));
  };
  /* 01-12 (James, "arregla eso ya"): se pedía UNA vez al abrir y nunca más; el computador abierto desde la mañana mostraba el país congelado. Ahora se vuelve a pedir si la copia tiene más de 2 min, como España. */
  if(CAJA_RO && Date.now()-(CAJA_RO._pedido||0)<120000) armar();
  else fetch(BASE+'/caja-rumania',{cache:'no-store'}).then(function(r){ if(!r.ok) throw 0; return r.json(); })
    .then(function(j){ if(!j||typeof j!=='object') throw 0; CAJA_RO=j; CAJA_RO._pedido=Date.now(); window.CAJA_RO_ERROR=false; armar(); })
    .catch(function(){ window.CAJA_RO_ERROR=true; if(CAJA_RO) armar(); else cb([]); });
}
/* 03-11 (James: "igualito a Chile"): MÉXICO lee SU caja como Chile (/caja-mexico = copia de /caja-jaye).
   n8n: Sync Pedidos Dropi México AwL2a72pjp4rJaFe → Caja diaria México 4CVSKwg5SJQaZ5fY (fin_caja_diaria_mx) → webhook lhd6S7ZhFoCpneVv.
   Llegan los días ya hechos (entregas, entra, devoluciones, devol, meta, camila, queda en COP), igual que Chile. */
var CAJA_MX=null; window.CAJA_MX_ERROR=false;
function diasGananciaMX(cb){
  if(CAJA_MX&&Date.now()-CAJA_MX._pedido<120000){ cb(CAJA_MX.dias); return; }
  fetch(BASE+'/caja-mexico',{cache:'no-store'}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(j){
    var arr=(Array.isArray(j)?j:[j]).filter(function(x){ return x&&x.dia; });
    aplicarTasaHoy(arr,'mxn');   /* 27-11: pesos mexicanos a la tasa de hoy */
    CAJA_MX={dias:arr,_pedido:Date.now()}; window.CAJA_MX_ERROR=false; cb(arr);
  }).catch(function(){ window.CAJA_MX_ERROR=true; cb(CAJA_MX?CAJA_MX.dias:[]); });
}
/* 03-11: POLONIA como Rumanía, con SU caja (/caja-polonia, misma forma que /caja-rumania pero en eslotis:
   envio_pln, producto_pln_por, producto_pln, devolucion_pln; pauta en COP de las campañas con "POLONIA" en el nombre).
   PENDIENTE: ese webhook todavía NO existe en n8n. Si falla, Polonia va en 0 con "sin caja todavía" y no se inventa nada.
   Para no pedirle a n8n un webhook que no existe en cada repintada, después de un fallo se espera 5 min. */
var CAJA_PL=null, _cajaPLfallo=0; window.CAJA_PL_ERROR=false;
function diasGananciaPL(cb){
  var armar=function(){
    var C=CAJA_PL.costos||{}, t=TASAS&&TASAS.pln, por={};
    if(!t){ cb([]); return; }
    var dia=function(k){ return por[k]||(por[k]={dia:k,entregas:0,entra:0,devol:0,devoluciones:0,meta:0,camila:0,sueldo:0,queda:0}); };
    (CAJA_PL.ventas||[]).forEach(function(v){
      /* 11-12 (James): igual que España: la entrega y la cifra las pone Dropi PRO en la ficha (ben_st = 8, ben = "Beneficio"); la billetera la reemplaza al abonar */
      var entregadoPro=(Number(v.ben_st)===8), k=String(entregadoPro&&v.ben_ent?v.ben_ent:(v.dropi_dia||'')).slice(0,10);
      if(!k) return;
      if(entregadoPro||/entreg/i.test(v.dropi||'')){ var x=dia(k);
        x.entregas++;
        var realPL=(Number(v.bill_reemb)>0)?Number(v.bill_neto)
          :(v.pago==='pre')?(v.bill_neto!=null?((v.pp_neto!=null?Number(v.pp_neto):0)+Number(v.bill_neto)):(v.pp_neto!=null&&v.ben_coste!=null?Number(v.pp_neto)-Number(v.ben_coste):null))
          :(v.ben!=null?Number(v.ben):null);
        if(realPL==null){ x.pendientes=(x.pendientes||0)+1; }   /* sin dato real todavía: cuenta la entrega, no suma plata */
        else x.entra+=realPL*tasaDia(k,'pln',t); }   /* 27-11: tasa del día de la entrega */
      else if(Number(v.ben_st)===9||Number(v.ben_st)===10||/devol|rechaz|rehus/i.test(v.dropi||'')){ var y=dia(k); y.devoluciones++; y.devol+=(v.bill_neto!=null?Math.max(0,-Number(v.bill_neto)):(C.devolucion_pln||0))*tasaDia(k,'pln',t); }   /* 27-11: "Rehusado" también cuenta; lo que cobró de verdad · 11-12: 9 y 10 = Rehusado en la ficha de Dropi PRO */
    });
    (CAJA_PL.pauta||[]).forEach(function(p){ dia(p.dia).meta+=Number(p.cop)||0; });
    cb(Object.keys(por).map(function(k){ var x=por[k]; x.entra=Math.round(x.entra); x.devol=Math.round(x.devol); x.queda=x.entra-x.devol-x.meta; return x; })
      .sort(function(a,b){ return a.dia<b.dia?1:-1; }));
  };
  /* 01-12 (James, "arregla eso ya"): la caja se pedía UNA vez al abrir y nunca más: el computador abierto desde la mañana mostró Polonia con 0 entregas toda la tarde (celular 2.021.186 vs computador 1.759.000). Ahora se vuelve a pedir si la copia tiene más de 2 min, como España. */
  if(CAJA_PL && Date.now()-(CAJA_PL._pedido||0)<120000) armar();
  else if(window.CAJA_PL_ERROR&&Date.now()-_cajaPLfallo<300000){ if(CAJA_PL) armar(); else cb([]); }
  else fetch(BASE+'/caja-polonia',{cache:'no-store'}).then(function(r){ if(!r.ok) throw 0; return r.json(); })
    .then(function(j){ if(!j||typeof j!=='object') throw 0; CAJA_PL=j; CAJA_PL._pedido=Date.now(); window.CAJA_PL_ERROR=false; armar(); })
    .catch(function(){ window.CAJA_PL_ERROR=true; _cajaPLfallo=Date.now(); if(CAJA_PL) armar(); else cb([]); });
}
/* 11-11: GUATEMALA (antes Perú) lee SU caja en /caja-guatemala (n8n, solo lee). Forma de Perú (/caja-peru: los días ya hechos con entregas, entra, devoluciones,
   devol, meta, camila, queda en COP). PENDIENTE: ese webhook todavía NO existe en n8n. Si falla, Perú va en 0 con
   "sin caja todavía" y no se inventa nada; después de un fallo se espera 5 min antes de volver a pedirlo. */
var CAJA_PE=null, _cajaPEfallo=0; window.CAJA_PE_ERROR=false;
function diasGananciaPE(cb){
  if(CAJA_PE&&Date.now()-CAJA_PE._pedido<120000){ cb(CAJA_PE.dias); return; }
  if(window.CAJA_PE_ERROR&&Date.now()-_cajaPEfallo<300000){ cb(CAJA_PE?CAJA_PE.dias:[]); return; }
  fetch(BASE+'/caja-guatemala',{cache:'no-store'}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(j){
    var arr=(Array.isArray(j)?j:[j]).filter(function(x){ return x&&x.dia; });
    aplicarTasaHoy(arr,'gtq');   /* 27-11: quetzales a la tasa de hoy */
    CAJA_PE={dias:arr,_pedido:Date.now()}; window.CAJA_PE_ERROR=false; cb(arr);
  }).catch(function(){ window.CAJA_PE_ERROR=true; _cajaPEfallo=Date.now(); cb(CAJA_PE?CAJA_PE.dias:[]); });
}
/* 16-11 (James: "las entregas de Guatemala y Colombia no se están registrando"): COLOMBIA lee SU caja en /caja-colombia
   (n8n, solo lee fin_caja_diaria_co, misma forma que /caja-guatemala: días con entregas, entra, devoluciones, devol, meta,
   camila, queda en COP). Si falla, Colombia va en 0 con "sin caja todavía" y no se inventa nada; tras un fallo se espera 5 min. */
var CAJA_CO=null, _cajaCOfallo=0; window.CAJA_CO_ERROR=false;
function diasGananciaCO(cb){
  if(CAJA_CO&&Date.now()-CAJA_CO._pedido<120000){ cb(CAJA_CO.dias); return; }
  if(window.CAJA_CO_ERROR&&Date.now()-_cajaCOfallo<300000){ cb(CAJA_CO?CAJA_CO.dias:[]); return; }
  fetch(BASE+'/caja-colombia',{cache:'no-store'}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(j){
    var arr=(Array.isArray(j)?j:[j]).filter(function(x){ return x&&x.dia; });
    CAJA_CO={dias:arr,_pedido:Date.now()}; window.CAJA_CO_ERROR=false; cb(arr);
  }).catch(function(){ window.CAJA_CO_ERROR=true; _cajaCOfallo=Date.now(); cb(CAJA_CO?CAJA_CO.dias:[]); });
}
window.diasGananciaPais=function(P,cb){
  if(P==='CO'){ diasGananciaCO(cb); return; }   /* 16-11: Colombia con su caja */
  if(P==='RO'){ diasGananciaRO(cb); return; }
  if(P==='MX'){ diasGananciaMX(cb); return; }   /* 03-11: México como Chile */
  if(P==='PL'){ diasGananciaPL(cb); return; }   /* 03-11: Polonia */
  if(P==='GT'){ diasGananciaPE(cb); return; }   /* 09-11: Perú */
  if(!esEU(P)){ cb([]); return; }
  var armar=function(){
    var C=CAJA_ES.costos||{}, t=TASAS&&TASAS.eur, por={};
    if(!t){ cb([]); return; }
    var dia=function(k){ return por[k]||(por[k]={dia:k,entregas:0,entra:0,devol:0,devoluciones:0,meta:0,camila:0,sueldo:0,queda:0}); };
    /* 20-10: cada pestaña con SUS ventas (la caja trae el país de cada una) */
    (CAJA_ES.ventas||[]).filter(function(v){ return (String(v.pais||'ES').toUpperCase()==='PT'?'PT':'ES')===P; }).forEach(function(v){
      /* 11-12 (James: "el pedido entregado tiene que entrar enseguida con los valores reales"): la entrega la marca Dropi PRO en la
         ficha del pedido (ben_st = 8, fecha ben_ent); si la ficha aún no se leyó, vale el estado "Entregado" de las novedades. */
      var entregadoPro=(Number(v.ben_st)===8), k=String(entregadoPro&&v.ben_ent?v.ben_ent:(v.dropi_dia||'')).slice(0,10);
      if(!k) return;
      var env=P==='PT'?(C.envio_pt_eur||7.39):String(v.cp||'').indexOf('07')===0?(C.envio_baleares_eur||0):(C.envio_eur||0);
      if(entregadoPro||/entreg/i.test(v.dropi||'')){ var x=dia(k);
        x.entregas++;
        /* 11-12 (James: "nada de cuentas mías"): el pedido entra CON LA CIFRA DE DROPI PRO en el momento en que Dropi PRO lo marca entregado:
           'ben' = el "Beneficio" que Dropi PRO pone en la ficha (total − productos con IVA − envío − extra). Cuando la billetera lo abona
           (bill_reemb > 0) se reemplaza por el abono real (en 33 de 40 pedidos de diciembre fue el mismo céntimo; en 7 la billetera abonó
           0,85–2,51 € menos porque el proveedor subió el costo entre el montaje y la entrega). Prepagado: cobro REAL de PayPal (neto) +
           billetera si ya movió, o − coste total de Dropi PRO si todavía no. Si no hay NINGÚN dato real, el pedido cuenta como entrega
           pero NO suma plata (pendiente de abono): se acabó la fórmula precio − costo − envío. */
        var real=(Number(v.bill_reemb)>0)?Number(v.bill_neto)
          :(v.pago==='pre')?(v.bill_neto!=null?((v.pp_neto!=null?Number(v.pp_neto):0)+Number(v.bill_neto)):(v.pp_neto!=null&&v.ben_coste!=null?Number(v.pp_neto)-Number(v.ben_coste):null))
          :(v.ben!=null?Number(v.ben):null);
        if(real==null){ x.pendientes=(x.pendientes||0)+1; }
        else x.entra+=real*tasaDia(k,'eur',t); }   /* 27-11: tasa del día de la entrega, no la de hoy */
      /* 02-11 (James: "claro que hay devoluciones, no las estás calculando"): Dropi PRO las marca "Rehusado" (antes solo se miraba
         devol|rechaz y salían 0) y, visto en la billetera (pedido #3557559), cuestan la logística que cobró al confirmar: se resta el envío */
      else if(Number(v.ben_st)===9||Number(v.ben_st)===10||/devol|rechaz|rehus/i.test(v.dropi||'')){ var y=dia(k); y.devoluciones++;   /* 11-12: 9 y 10 = "Rehusado" en la ficha de Dropi PRO (vale aunque las novedades no tengan estado, como Portugal 2) */
        /* 27-11: la devolución cuesta lo que la billetera cobró de verdad (logística real 5,75–9,04 €, menos lo que Dropi devolvió); el envío fijo solo si no hay movimiento */
        y.devol+=(v.bill_neto!=null?Math.max(0,-Number(v.bill_neto)):(C.devolucion_eur||env))*tasaDia(k,'eur',t); }
    });
    /* 20-10: la caja separa la pauta: las campañas con PORTUGAL en el nombre van en pauta_pt (día de Lisboa) */
    ((P==='PT'?CAJA_ES.pauta_pt:CAJA_ES.pauta)||[]).forEach(function(p){ dia(p.dia).meta+=Number(p.cop)||0; });
    /* 29-11 (James "ok"): si Meta no respondió al armar la caja (la caja lo trae en error / aviso_cuenta_*), el gasto de ese país queda
       incompleto. Antes el panel no decía nada y el total salía con menos Meta. Ahora esos días se marcan "sin leer" (rojo), como en Chile. */
    var _falloMeta=P==='PT'?(CAJA_ES.aviso_cuenta_pt||CAJA_ES.error):(CAJA_ES.aviso_cuenta_es||CAJA_ES.aviso_cuenta_ro||CAJA_ES.error);
    if(_falloMeta){ dia(_ymdZona(Date.now(),P==='PT'?ZONA_PT:ZONA_ES)); Object.keys(por).forEach(function(k){ por[k].meta_sin_dato=true; }); }
    /* 02-11 (James): bots como en Chile: 33 COP por mensaje recibido (Carmen = +34, Inês = +351; la caja los trae en msgs) */
    (CAJA_ES.msgs||[]).filter(function(m){ return m.pais===P; }).forEach(function(m){ dia(m.dia).camila+=Math.round((Number(m.n)||0)*(C.bot_cop_msg||33)); });
    cb(Object.keys(por).map(function(k){ var x=por[k]; x.entra=Math.round(x.entra); x.devol=Math.round(x.devol); x.queda=x.entra-x.devol-x.meta-x.camila; return x; })
      .sort(function(a,b){ return a.dia<b.dia?1:-1; }));
  };
  /* 22-10: se pedía UNA vez al abrir el panel y nunca más: con el panel abierto desde la mañana, las entregas de
     la tarde no aparecían (James: "no estoy viendo nada"). Ahora se vuelve a pedir si la copia tiene más de 2 min. */
  if(CAJA_ES && Date.now()-(CAJA_ES._pedido||0)<120000) armar();
  else {
    /* 23-12: con las cajas en paralelo, España y Portugal piden /caja-espana en el mismo instante: la segunda se cuelga de la
       petición que ya va en vuelo en vez de disparar otra igual. */
    if(!window._cajaESenVuelo){
      window._cajaESenVuelo=fetch(BASE+'/caja-espana',{cache:'no-store'}).then(function(r){return r.json();})
        .then(function(j){ if(j&&typeof j==='object'){ CAJA_ES=j; CAJA_ES._pedido=Date.now(); } }).catch(function(){})
        .then(function(){ window._cajaESenVuelo=null; });
    }
    window._cajaESenVuelo.then(function(){ if(CAJA_ES) armar(); else cb([]); });
  }
};
document.querySelectorAll('.nav-i[data-view="ganancia"]').forEach(function(n){ n.addEventListener('click',function(){ setTimeout(renderGananciaPais,80); }); });

/* reloj de la pestaña de España: se mueve solo cada 20 s y, al pasar la medianoche de
   Madrid, vuelve a pintar el resumen para que "hoy" cambie de día sin recargar */
/* la fecha de la cabecera: en la pestaña de España, la de Madrid */
function fechaCabecera(){ var f=document.getElementById('fechaHead'); if(!f) return;
  /* cada pestaña con la fecha de su país; el Resumen general, la del computador */
  var p=(typeof fPais!=='undefined')?fPais:'todos', nom={ES:' (España)',PT:' (Portugal)',CL:' (Chile)',CO:' (Colombia)',RO:' (Rumanía)',MX:' (México)',PL:' (Polonia)',GT:' (Guatemala)'}[p]||'';
  f.textContent=new Date().toLocaleDateString('es-CL',nom?{weekday:'long',day:'numeric',month:'long',timeZone:zonaPanel()}:{weekday:'long',day:'numeric',month:'long'})+nom; }
function horaES(){ return new Date().toLocaleTimeString('es-ES',{timeZone:ZONA_ES,hour:'2-digit',minute:'2-digit'})+' · '+new Date().toLocaleDateString('es-ES',{timeZone:ZONA_ES,weekday:'long',day:'numeric',month:'short'}); }
function horaPT(){ return new Date().toLocaleTimeString('es-ES',{timeZone:ZONA_PT,hour:'2-digit',minute:'2-digit'})+' · '+new Date().toLocaleDateString('es-ES',{timeZone:ZONA_PT,weekday:'long',day:'numeric',month:'short'}); }
function horaCL(){ return new Date().toLocaleTimeString('es-CL',{timeZone:ZONA_CL,hour:'2-digit',minute:'2-digit'})+' · '+new Date().toLocaleDateString('es-CL',{timeZone:ZONA_CL,weekday:'long',day:'numeric',month:'short'}); }
function horaRO(){ return new Date().toLocaleTimeString('es-ES',{timeZone:ZONA_RO,hour:'2-digit',minute:'2-digit'})+' · '+new Date().toLocaleDateString('es-ES',{timeZone:ZONA_RO,weekday:'long',day:'numeric',month:'short'}); }
/* 28-10: México como Rumanía, con la hora de Ciudad de México */
function horaPE(){ return new Date().toLocaleTimeString('es-GT',{timeZone:ZONA_PE,hour:'2-digit',minute:'2-digit'})+' · '+new Date().toLocaleDateString('es-GT',{timeZone:ZONA_PE,weekday:'long',day:'numeric',month:'short'}); }   /* 09-11: Perú */
function horaPL(){ return new Date().toLocaleTimeString('es-ES',{timeZone:ZONA_PL,hour:'2-digit',minute:'2-digit'})+' · '+new Date().toLocaleDateString('es-ES',{timeZone:ZONA_PL,weekday:'long',day:'numeric',month:'short'}); }   /* 03-11: Polonia */
function horaMX(){ return new Date().toLocaleTimeString('es-MX',{timeZone:ZONA_MX,hour:'2-digit',minute:'2-digit'})+' · '+new Date().toLocaleDateString('es-MX',{timeZone:ZONA_MX,weekday:'long',day:'numeric',month:'short'}); }
/* al pasar la medianoche de CUALQUIER país se vuelve a pintar: el "hoy" de ese país cambia */
var _diasPais=[ZONA_ES,ZONA_PT,ZONA_CL,ZONA_CO,ZONA_RO,ZONA_MX,ZONA_PL,ZONA_PE].map(function(z){return _ymdZona(Date.now(),z);}).join('|');
setInterval(function(){
  var r=document.getElementById('relojES'); if(r) r.textContent=horaES();
  var rp=document.getElementById('relojPT'); if(rp) rp.textContent=horaPT();
  var rc=document.getElementById('relojCL'); if(rc) rc.textContent=horaCL();
  var rr=document.getElementById('relojRO'); if(rr) rr.textContent=horaRO();
  var rm=document.getElementById('relojMX'); if(rm) rm.textContent=horaMX();   /* 28-10: México */
  var rpl=document.getElementById('relojPL'); if(rpl) rpl.textContent=horaPL();   /* 03-11: Polonia */
  var rpe=document.getElementById('relojPE'); if(rpe) rpe.textContent=horaPE();   /* 09-11: Perú */
  fechaCabecera();
  var hoy=[ZONA_ES,ZONA_PT,ZONA_CL,ZONA_CO,ZONA_RO,ZONA_MX,ZONA_PL,ZONA_PE].map(function(z){return _ymdZona(Date.now(),z);}).join('|');
  if(hoy!==_diasPais){ _diasPais=hoy; refrescarTasas(); try{ renderResumen(); }catch(e){} }
  if(tasaVieja()) refrescarTasas();   /* 27-11: nunca convertir con la tasa de otro día */
},20000);
function renderPaisTab(){
  fechaCabecera();
  var box=document.getElementById('resPais'), chi=document.getElementById('resChile'); if(!box||!chi) return;
  document.querySelectorAll('#segPais .minitab').forEach(function(b){ b.classList.toggle('act',b.dataset.p===fPais); });
  chi.hidden=false;
  /* 26-10 (James: "esto para qué ya"): en el Resumen general los cuadros viejos (ventas por canal, por moneda,
     barras por día y lista por país) sobran: el cierre por país ya lo trae. Siguen en las pestañas de cada país. */
  ['resKpis','resRow1'].forEach(function(i){ var e=document.getElementById(i); if(e) e.hidden=(fPais==='todos'); });
  /* 02-10 (James): "ponme la hora de Chile, así como hiciste con España" */
  if(fPais==='CL'){ box.hidden=false;
    /* 21-10 (James): "pon esto igual en el panel de Chile": las dos líneas de España (hora + montos, por aprobar e ir a aprobar) */
    box.innerHTML='<div class="rp-aviso" style="margin-bottom:8px"><b>🕐 Hora de Chile: <span id="relojCL">'+horaCL()+'</span></b> · aquí el día va de 00:00 a 24:00 de Chile (ventas, gráficas, ganancia y el gasto de Meta).</div>'+
      '<div class="rp-aviso"><span class="flag flag-cl"></span> <b>Chile</b> · montos en pesos chilenos ('+esc(TASAS&&TASAS.clp?'1 peso chileno = '+TASAS.clp.toLocaleString('es-CO',{maximumFractionDigits:2})+' COP · 1.000 CLP = '+Math.round(TASAS.clp*1000).toLocaleString('es-CO')+' COP':'sin tasa del día')+'). '+
      'Por aprobar: <b id="pendCL">'+(window._nPendCL!=null?window._nPendCL:'…')+'</b> · <a href="#" onclick="mostrarVista(\'aprobar\');return false">ir a aprobar →</a> · '+
      'Lo que apruebes contra entrega se crea solo en Dropi; el que debe anticipo no se monta hasta que pague.</div>';
    return; }
  box.hidden=false;
  var T=totalesPais(), lbl=rangoTxt();
  var cop=function(v,t){ return TASAS? '≈ '+fmtCOP(v*t)+' COP' : 'sin tasa del día'; };

  if(fPais==='todos'){
    /* 02-11 (James): pestaña de región del Resumen general (Latinoamérica o Europa); se recuerda la última */
    var REG='LATAM'; try{ var _r=localStorage.getItem('jaye_reg_res'); if(_r==='EUROPA'||_r==='TOTAL') REG=_r; }catch(e){}
    /* 20-10: Rumanía en lei; si hay ventas rumanas y no hay tasa del leu, no se suma nada */
    /* 28-10: México como Rumanía, en pesos mexicanos; si hay ventas mexicanas y no hay tasa del peso mexicano, no se suma nada */
    /* 09-11: Perú en soles; si hay ventas peruanas y no hay tasa del sol, no se suma nada */
    var tot=TASAS&&(!T.ro.t||TASAS.ron)&&(!T.mx.t||TASAS.mxn)&&(!T.pl.t||TASAS.pln)&&(!T.pe.t||TASAS.gtq)? T.cl.t*TASAS.clp+(T.es.t+T.pt.t)*TASAS.eur+T.co.t+(T.ro.t?T.ro.t*TASAS.ron:0)+(T.mx.t?T.mx.t*TASAS.mxn:0)+(T.pl.t?T.pl.t*TASAS.pln:0)+(T.pe.t?T.pe.t*TASAS.gtq:0) : null;
    /* 26-10 (James): cada país con SU fecha y hora, separados en LATAM (Chile, Colombia) y EUROPA
       (España, Portugal, Rumanía), cada región con su subtotal; debajo, el cierre del día por país. */
    /* 03-11 James ("mira todo el espacio que se pierde; tarjetas compactas, cuatro por fila"): fecha y hora en una línea chica,
       y las ventas con la plata al lado en la misma línea (estilos .rp-pais.cp-c en _cierre.css) */
    var card=function(p,flag,nom,zona,n,local,enCop){
      return '<div class="rp-pais cp-c" onclick="irPais(\''+p+'\')"><div class="t"><span class="flag '+flag+'"></span>'+nom+'</div>'+
        '<div class="cp-fecha">'+fechaPaisCorta(zona)+'</div>'+
        '<div class="v"><span class="n">'+n+' venta'+(n===1?'':'s')+'</span><span class="loc">'+local+'</span><span class="cop">'+enCop+'</span></div></div>';
    };
    /* 28-10: México va en LATAM (no en Europa) */
    /* 09-11: Perú también en LATAM */
    var laN=T.cl.n+T.co.n+T.mx.n+T.pe.n, laCop=TASAS&&(!T.mx.t||TASAS.mxn)&&(!T.pe.t||TASAS.gtq)?T.cl.t*TASAS.clp+T.co.t+(T.mx.t?T.mx.t*TASAS.mxn:0)+(T.pe.t?T.pe.t*TASAS.gtq:0):null;
    var euN=T.es.n+T.pt.n+T.ro.n+T.pl.n, euCop=TASAS&&(!T.ro.t||TASAS.ron)&&(!T.pl.t||TASAS.pln)?(T.es.t+T.pt.t)*TASAS.eur+(T.ro.t?T.ro.t*TASAS.ron:0)+(T.pl.t?T.pl.t*TASAS.pln:0):null;   /* 03-11: Polonia en Europa */
    var sub=function(n,c){ return '<b>'+n+' venta'+(n===1?'':'s')+'</b> · '+(c===null?'sin tasa del día':'≈ '+fmtCOP(c)+' COP'); };
    /* 02-11 (James: "arriba quítame el vendido en plata, es irrelevante… una tarjeta de total de ventas Latam, otra de Europa
       y después las totalizas… tienes todo el espacio"): cinco tarjetas a lo ancho: ventas LATAM (borde azul), ventas EUROPA
       (borde verde), ventas TOTAL, ganancia del rango y ganancia del mes (doradas, las llena pintarCierre). El vendido en
       pesos queda chiquito debajo de cada número de ventas. */
    var topCard=function(cls,l,v,m,m2){ return '<div class="cp-top-card '+cls+'"><div class="lbl">'+l+'</div><div class="fila"><span class="val">'+v+'</span><span class="meta">'+m+(m2?'<br>'+m2:'')+'</span></div></div>'; };
    var enCop=function(c){ return c===null?'sin tasa del día':'≈ '+fmtCOP(c)+' COP'; };
    /* 02-11 (James: "los resúmenes individualizados… quítalo de arriba y ponlo en cada uno, ya no me totalices los dos"):
       ya no hay fila de totales; cada pestaña lleva SU resumen (ventas, ganancia de hoy y del mes) y pintarCierre lo llena */
    var resumenReg=function(cls,nom,n,c){ return '<div class="cp-top">'+topCard(cls,'Ventas '+lbl+' · '+nom,n,enCop(c))+
        '<div class="cp-top-card oro"><div class="lbl">Ganancia '+lbl+' · '+nom+'</div><div class="fila"><span class="val" id="cpGanRango">…</span><span class="meta">COP</span></div></div>'+
        '<div class="cp-top-card oro"><div class="lbl">Ganancia de <span id="cpGanMesNom">este mes</span> · '+nom+'</div><div class="fila"><span class="val" id="cpGanMes">…</span><span class="meta">COP</span></div></div></div>'; };
    box.innerHTML='<div class="rp-total">'+
      '<div class="tasa"'+(tasaVieja()?' style="color:#e5484d;font-weight:600"':'')+'>'+esc(tasaTxt())+'</div>'+
      /* 02-11 (James: "vamos a dividir los resúmenes: ponme arriba Resumen Latinoamérica y Resumen Europa, cada uno en una pestaña"):
         dos pestañas y se muestra SOLO la región elegida, a todo el ancho (se recuerda la última en jaye_reg_res) */
      /* 02-11 (James): tres pestañas: Totalizado (todos los países), Latinoamérica y Europa */
      '<div class="seg cp-regtabs">'+
        '<button class="'+(REG==='TOTAL'?'act':'')+'" onclick="elegirRegion(\'TOTAL\')">Σ Totalizado</button>'+
        '<button class="'+(REG==='LATAM'?'act':'')+'" onclick="elegirRegion(\'LATAM\')">🌎 Resumen Latinoamérica</button>'+
        '<button class="'+(REG==='EUROPA'?'act':'')+'" onclick="elegirRegion(\'EUROPA\')">🌍 Resumen Europa</button></div>'+
      '<div class="cp-regiones una">'+
        (REG==='TOTAL'?
        '<div class="cp-region">'+resumenReg('tt','todos los países',T.cl.n+T.es.n+T.pt.n+T.co.n+T.ro.n+T.mx.n+T.pl.n+T.pe.n,tot)+'<div class="cp-rh"><span class="cp-rn">Σ TODOS LOS PAÍSES</span><span>Latinoamérica + Europa</span></div><div class="rp-paises cp-4">'+
          card('CL','flag-cl','Chile',ZONA_CL,T.cl.n,fmtCLP(T.cl.t)+' CLP',cop(T.cl.t,TASAS&&TASAS.clp))+
          card('CO','flag-co','Colombia',ZONA_CO,T.co.n,fmtCOP(T.co.t)+' COP',T.co.n?'':'todavía sin ventas')+
          card('MX','flag-mx','México',ZONA_MX,T.mx.n,fmtMXN(T.mx.t),T.mx.n?(TASAS&&TASAS.mxn?cop(T.mx.t,TASAS.mxn):'sin tasa del peso mexicano'):'todavía sin ventas')+
          card('GT','flag-gt','Guatemala',ZONA_PE,T.pe.n,fmtPEN(T.pe.t),T.pe.n?(TASAS&&TASAS.gtq?cop(T.pe.t,TASAS.gtq):'sin tasa del quetzal'):'todavía sin ventas')+   /* 09-11: Perú */
          card('ES','flag-es','España',ZONA_ES,T.es.n,fmtEUR(T.es.t),cop(T.es.t,TASAS&&TASAS.eur))+
          card('PT','flag-pt','Portugal',ZONA_PT,T.pt.n,fmtEUR(T.pt.t),T.pt.n?cop(T.pt.t,TASAS&&TASAS.eur):'todavía sin ventas')+
          card('RO','flag-ro','Rumanía',ZONA_RO,T.ro.n,fmtRON(T.ro.t),T.ro.n?(TASAS&&TASAS.ron?cop(T.ro.t,TASAS.ron):'sin tasa del leu'):'todavía sin ventas')+
          card('PL','flag-pl','Polonia',ZONA_PL,T.pl.n,fmtPLN(T.pl.t),T.pl.n?(TASAS&&TASAS.pln?cop(T.pl.t,TASAS.pln):'sin tasa del esloti'):'todavía sin ventas')+   /* 03-11: Polonia */
        '</div><div class="cp-minis tt" id="cpMiniTT"></div></div>'
        : REG==='LATAM'?
        '<div class="cp-region">'+resumenReg('la','Latinoamérica',laN,laCop)+'<div class="cp-rh"><span class="cp-rn" style="color:var(--brand)">🌎 LATAM</span><span>'+sub(laN,laCop)+'</span></div><div class="rp-paises cp-4">'+
          card('CL','flag-cl','Chile',ZONA_CL,T.cl.n,fmtCLP(T.cl.t)+' CLP',cop(T.cl.t,TASAS&&TASAS.clp))+
          card('CO','flag-co','Colombia',ZONA_CO,T.co.n,fmtCOP(T.co.t)+' COP',T.co.n?'':'todavía sin ventas')+
          /* 28-10: México como Rumanía, en el grupo LATAM */
          card('MX','flag-mx','México',ZONA_MX,T.mx.n,fmtMXN(T.mx.t),T.mx.n?(TASAS&&TASAS.mxn?cop(T.mx.t,TASAS.mxn):'sin tasa del peso mexicano'):'todavía sin ventas')+
          /* 09-11: Perú en LATAM (sus ventas llegan por el bot James de Colombia con teléfono +51) */
          card('GT','flag-gt','Guatemala',ZONA_PE,T.pe.n,fmtPEN(T.pe.t),T.pe.n?(TASAS&&TASAS.gtq?cop(T.pe.t,TASAS.gtq):'sin tasa del quetzal'):'todavía sin ventas')+
        '</div><div class="cp-minis la" id="cpMiniLA"></div></div>'   /* 02-11: resumen de Latam ahí mismo, debajo de sus países */
        :
        '<div class="cp-region">'+resumenReg('eu','Europa',euN,euCop)+'<div class="cp-rh"><span class="cp-rn" style="color:var(--green)">🌍 EUROPA</span><span>'+sub(euN,euCop)+'</span></div><div class="rp-paises cp-3">'+
          card('ES','flag-es','España',ZONA_ES,T.es.n,fmtEUR(T.es.t),cop(T.es.t,TASAS&&TASAS.eur))+
          card('PT','flag-pt','Portugal',ZONA_PT,T.pt.n,fmtEUR(T.pt.t),T.pt.n?cop(T.pt.t,TASAS&&TASAS.eur):'todavía sin ventas')+
          card('RO','flag-ro','Rumanía',ZONA_RO,T.ro.n,fmtRON(T.ro.t),T.ro.n?(TASAS&&TASAS.ron?cop(T.ro.t,TASAS.ron):'sin tasa del leu'):'todavía sin ventas')+
          card('PL','flag-pl','Polonia',ZONA_PL,T.pl.n,fmtPLN(T.pl.t),T.pl.n?(TASAS&&TASAS.pln?cop(T.pl.t,TASAS.pln):'sin tasa del esloti'):'todavía sin ventas')+   /* 03-11: Polonia */
        '</div><div class="cp-minis eu" id="cpMiniEU"></div></div>')+   /* 02-11: resumen de Europa debajo de sus países */
      '</div></div>'+
      '<div id="cierrePais"></div>';
    renderCierre();
    return;
  }

  /* 20-10: RUMANÍA, igual que España: su hora, sus montos en lei y lo que hay por aprobar */
  if(fPais==='RO'){
    var _dudRO=dudSet();
    var pendRO=ventasRO.filter(function(o){return !o.montado&&!esPagoPend(o)&&!esAprobado('ro:'+o.id)&&!esRechazado('ro:'+o.id)&&confirmadoRO(o)&&!_dudRO.has('ro:'+o.id);}).length;
    box.innerHTML='<div class="rp-aviso" style="margin-bottom:8px"><b>🕐 Hora de Rumanía: <span id="relojRO">'+horaRO()+'</span></b> · aquí el día va de 00:00 a 24:00 de Rumanía (ventas, gráficas, ganancia y el gasto de Meta).</div>'+
      '<div class="rp-aviso"><span class="flag flag-ro"></span> <b>Rumanía</b> · montos en lei ('+esc(TASAS&&TASAS.ron?'1 leu = '+TASAS.ron.toLocaleString('es-CO',{maximumFractionDigits:2})+' COP':'sin tasa del día')+'). '+
      'Por aprobar: <b>'+pendRO+'</b> · <a href="#" onclick="verAprobarPais(\'RO\');return false">ir a aprobar →</a> · '+
      'Todavía no hay montador de Rumanía: aprobar NO crea nada en Dropi PRO Rumanía.</div>';
    return;
  }

  /* 28-10: MÉXICO como Rumanía: su hora (Ciudad de México), sus montos en pesos mexicanos y lo que hay por aprobar */
  if(fPais==='MX'){
    var _dudMX=dudSet();
    var pendMX=ventasMX.filter(function(o){return !o.montado&&!esPagoPend(o)&&!abonoPendMX(o)&&!cobMX(o)&&!esAprobado('mx:'+o.id)&&!esRechazado('mx:'+o.id)&&confirmadoMX(o)&&!_dudMX.has('mx:'+o.id);}).length;
    box.innerHTML='<div class="rp-aviso" style="margin-bottom:8px"><b>🕐 Hora de México: <span id="relojMX">'+horaMX()+'</span></b> · aquí el día va de 00:00 a 24:00 de Ciudad de México (ventas, gráficas, ganancia y el gasto de Meta).</div>'+
      '<div class="rp-aviso"><span class="flag flag-mx"></span> <b>México</b> · montos en pesos mexicanos ('+esc(TASAS&&TASAS.mxn?'1 peso mexicano = '+TASAS.mxn.toLocaleString('es-CO',{maximumFractionDigits:2})+' COP':'sin tasa del día')+'). '+
      'Por aprobar: <b>'+pendMX+'</b> · <a href="#" onclick="verAprobarPais(\'MX\');return false">ir a aprobar →</a> · '+
      'El montador de México está APAGADO (solo lo prende James): aprobar NO crea nada en Dropi México todavía.</div>';
    return;
  }

  /* 03-11: POLONIA como Rumanía: su hora (Varsovia), sus montos en eslotis y lo que hay por aprobar */
  if(fPais==='PL'){
    var _dudPL=dudSet();
    var pendPL=ventasPL.filter(function(o){return !o.montado&&!esPagoPend(o)&&!esAprobado('pl:'+o.id)&&!esRechazado('pl:'+o.id)&&confirmadoPL(o)&&!_dudPL.has('pl:'+o.id);}).length;
    box.innerHTML='<div class="rp-aviso" style="margin-bottom:8px"><b>🕐 Hora de Polonia: <span id="relojPL">'+horaPL()+'</span></b> · aquí el día va de 00:00 a 24:00 de Varsovia (ventas, gráficas, ganancia y el gasto de Meta).</div>'+
      '<div class="rp-aviso"><span class="flag flag-pl"></span> <b>Polonia</b> · montos en eslotis ('+esc(TASAS&&TASAS.pln?'1 esloti = '+TASAS.pln.toLocaleString('es-CO',{maximumFractionDigits:2})+' COP':'sin tasa del día')+'). '+
      'Por aprobar: <b>'+pendPL+'</b> · <a href="#" onclick="verAprobarPais(\'PL\');return false">ir a aprobar →</a> · '+
      'Todavía no hay cuenta ni montador de Dropi PRO Polonia: aprobar NO crea nada en Dropi todavía.</div>';
    return;
  }

  /* 11-11: GUATEMALA (antes Perú): su hora, sus montos en quetzales y lo que hay por aprobar */
  if(fPais==='GT'){
    var _dudPE=dudSet();
    var pendPE=ventasPE.filter(function(o){return !o.montado&&!esPagoPend(o)&&!abonoPendPE(o)&&!esAprobado('gt:'+o.id)&&!esRechazado('gt:'+o.id)&&confirmadoPE(o)&&!_dudPE.has('gt:'+o.id);}).length;
    box.innerHTML='<div class="rp-aviso" style="margin-bottom:8px"><b>🕐 Hora de Guatemala: <span id="relojPE">'+horaPE()+'</span></b> · aquí el día va de 00:00 a 24:00 de Guatemala (ventas, gráficas, ganancia y el gasto de Meta). Guatemala va una hora menos que Bogotá.</div>'+
      '<div class="rp-aviso"><span class="flag flag-gt"></span> <b>Guatemala</b> · montos en quetzales ('+esc(TASAS&&TASAS.gtq?'1 quetzal = '+TASAS.gtq.toLocaleString('es-CO',{maximumFractionDigits:2})+' COP':'sin tasa del día')+'). '+
      'Por aprobar: <b>'+pendPE+'</b> · <a href="#" onclick="verAprobarPais(\'GT\');return false">ir a aprobar →</a> · '+
      'El WhatsApp +502 3814 9621 lo atiende Ana Lucía (su chat se ve, se responde y se pausa en Conversaciones → Ana Lucía · Guatemala). '+
      'El montador de Dropi Guatemala está apagado: aprobar NO crea nada en Dropi todavía.</div>';
    return;
  }

  if(fPais==='ES'){
    /* 15-10: el "Por aprobar" del resumen cuenta lo mismo que la pestaña Pendientes (sin dudosas, sin esperando pago ni confirmación) */
    var _dudR=dudSet();
    var pend=ventasES.filter(function(o){return !o.montado&&!esPagoPend(o)&&!esAprobado('es:'+o.id)&&!esRechazado('es:'+o.id)&&confirmadoES(o)&&!_dudR.has('es:'+o.id);}).length;
    box.innerHTML='<div class="rp-aviso" style="margin-bottom:8px"><b>🕐 Hora de España: <span id="relojES">'+horaES()+'</span></b> · aquí el día va de 00:00 a 24:00 de España (ventas, gráficas, ganancia y el gasto de Meta).</div>'+
      '<div class="rp-aviso"><span class="flag flag-es"></span> <b>España</b> · montos en euros ('+esc(TASAS?'1 € = '+TASAS.eur.toLocaleString('es-CO',{maximumFractionDigits:2})+' COP':'sin tasa del día')+'). '+
      'Por aprobar: <b>'+pend+'</b> · <a href="#" onclick="verAprobarPais(\'ES\');return false">ir a aprobar →</a> · '+
      'Lo que apruebes contra reembolso se crea solo en Dropi PRO; el pago anticipado, por ahora, a mano.</div>';
    return;
  }
  /* 20-10 (James): Portugal con su pestaña, igual que España, con la hora de Lisboa */
  if(fPais==='PT'){
    var _dudP=dudSet();
    var pendP=ventasES.filter(function(o){return !o.montado&&!esPagoPend(o)&&!esAprobado('es:'+o.id)&&!esRechazado('es:'+o.id)&&confirmadoES(o)&&!_dudP.has('es:'+o.id);}).length;
    box.innerHTML='<div class="rp-aviso" style="margin-bottom:8px"><b>🕐 Hora de Portugal: <span id="relojPT">'+horaPT()+'</span></b> · aquí el día va de 00:00 a 24:00 de Portugal (ventas, gráficas, ganancia y el gasto de Meta). Portugal va una hora menos que España.</div>'+
      '<div class="rp-aviso"><span class="flag flag-pt"></span> <b>Portugal</b> · montos en euros ('+esc(TASAS?'1 € = '+TASAS.eur.toLocaleString('es-CO',{maximumFractionDigits:2})+' COP':'sin tasa del día')+'). '+
      'Por aprobar: <b>'+pendP+'</b> · <a href="#" onclick="verAprobarPais(\'PT\');return false">ir a aprobar →</a> · '+
      'Portugal va con su propia cuenta de Dropi PRO (86260), que todavía no está conectada: lo aprobado aquí aún no se crea solo en Dropi.</div>';
    return;
  }
  box.innerHTML='<div class="rp-aviso"><span class="flag flag-co"></span> <b>Colombia</b> · montos en pesos colombianos. '+
    (T.co.n?'':'Todavía no tiene ventas registradas; cuando arranque, se aprueban aquí y van a Dropi Colombia. ')+
    'El radar de Colombia está en la pestaña Radar.</div>';
}

function tablaVentasPais(lista,esEU,vacio){
  if(!lista.length) return '<div class="panel"><div class="vacio" style="padding:22px">'+esc(vacio)+'</div></div>';
  return '<div class="panel"><table><thead><tr><th>Fecha</th>'+(esEU?'<th>País</th>':'')+'<th>Cliente</th><th>Producto</th><th>Cant.</th><th>Total</th><th>Estado</th></tr></thead><tbody>'+
    lista.slice(0,200).map(function(o){
      return '<tr><td>'+esc(o.fecha)+'</td>'+(esEU?'<td><span class="flag flag-'+o.sub.toLowerCase()+'"></span> '+o.sub+'</td>':'')+
        '<td>'+esc(o.cli)+'</td><td>'+esc(o.prod)+'</td><td>'+esc(o.cant)+'</td><td>'+(esEU?fmtEUR(o.totalNum):esc(o.total))+'</td><td>'+esc(o.estado)+'</td></tr>';
    }).join('')+'</tbody></table></div>';
}

/* ---------- aprobación por país ---------- */
function verAprobarPais(p){ fPaisAprob=p; if(typeof mostrarVista==='function') mostrarVista('aprobar'); renderAprobarPais(); }
function esPagoPend(o){ return /pago\s*pendiente/i.test(o.estado||''); }
function pildoraPago(o){
  var st='margin-top:4px;display:inline-block;border-radius:6px;padding:2px 7px;font-size:11.5px;font-weight:700;';
  /* 04-10: botón de PayPal integrado: el servidor ya comprobó cobro, pedido e importe con PayPal */
  if(/PAGADO paypal /.test(o.nota)) return '<div style="'+st+'background:#e3f6ea;color:#15803d">💳 PAGADO con PayPal · verificado por el sistema · al aprobar se crea solo en Dropi PRO SIN cobro</div>';
  if(/PAGADO/.test(o.nota)) return '<div style="'+st+'background:#e3f6ea;color:#15803d">💳 Pagado · comprobante recibido, verificar en PayPal</div>';
  if(esPagoPend(o)) return '<div style="'+st+'background:#fff3e2;color:#b45309">💳 Pago anticipado · botón enviado, falta comprobante</div>';
  return '<div style="'+st+'background:#fff3e2;color:#b45309">💳 Pago anticipado · enviar enlace de pago</div>';
}
/* en qué quedó el montaje a Dropi PRO (montador España, n8n) */
function pildoraMontaje(o,k){
  var st='margin-top:4px;display:inline-block;border-radius:6px;padding:2px 7px;font-size:11.5px;font-weight:700;';
  var e=o.estado||'', det=(String(o.nota).split('DROPI PRO: ')[1]||'').slice(0,160);
  if(/^MONTANDO/i.test(e)) return '<div style="'+st+'background:#e8eefc;color:#3056c9">⏳ Creando en Dropi PRO…</div>';
  if(/^ERROR DROPI PRO/i.test(e)) return '<div style="'+st+'background:#fde8e8;color:#b91c1c">⚠️ No se creó en Dropi PRO: '+esc(det)+'</div>';
  if(/^REVISAR DROPI PRO/i.test(e)) return '<div style="'+st+'background:#fde8e8;color:#b91c1c">⚠️ Revisar en Dropi PRO si quedó creado (no se reintenta solo)'+(det?': '+esc(det):'')+'</div>';
  /* 13-11 James (huella propia): el montador no monta contra entrega a quien ya nos devolvió; la venta queda en REVISAR y aquí se dice */
  if(/^REVISAR: devolvi/i.test(e)) return '<div style="'+st+'background:#fde8e8;color:#b91c1c">⛔ Ya nos devolvió un pedido: solo con PAGO ANTICIPADO o anticipo. Contra entrega no se monta.</div>';
  if(/pago:\s*pre/i.test(o.nota)&&esAprobado(k)&&!o.montado) return '<div style="'+st+'background:#fff3e2;color:#b45309">✋ Aprobado · crear A MANO en Dropi PRO (pago anticipado)</div>';
  return '';
}
/* 30-09: llamadas del equipo de Colombia (página drainpro/colombia). En cuanto el cliente
   confirma por WhatsApp sale aquí "falta la llamada"; cuando el equipo llama, se pone verde
   (o rojo si canceló). James decide si aprueba con o sin la llamada. */
var LLAM_CO=[], _llamCOts=0;
function cargarLlamCO(){
  if(Date.now()-_llamCOts<10000) return; _llamCOts=Date.now();
  fetch(BASE+'/co-llamadas?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json();}).then(function(j){
    LLAM_CO=(j&&j.filas)||[]; renderAprobarPais(); if(visPaisSel()==='CO'&&typeof renderPedidosWeb==='function') renderPedidosWeb();
  }).catch(function(){});
}
/* 30-09 James: cliente riesgoso en Colombia -> se le escribe/llama personalmente antes de montar */
function alertaHuellaCO(tel){
  var d=String(tel||'').replace(/\D/g,''); var h=(window.huellaMap||{})['co'+d.slice(-10)];
  if(!h||!/Riesgosa|Crítica/.test(h.risk_label||'')) return '';
  return '<div style="font-size:11.5px;color:#b71c1c;font-weight:800;margin-top:3px">🔴 Huella '+esc(h.risk_label)+' en Dropi: '+(+h.dropi_dev||0)+' devoluciones de '+(+h.dropi_total||0)+' pedidos · hablar con el cliente antes de montar</div>';
}
function chipLlamadaCO(id){
  var conf=LLAM_CO.filter(function(l){return l.tipo==='conf'&&String(l.ref)===String(id);});
  var fin=conf.filter(function(l){return /CONFIRMO|CAMBIO_DATOS|CANCELA/.test(l.resultado);}).slice(-1)[0];
  var nc=conf.filter(function(l){return l.resultado==='NO_CONTESTA';}).length;
  var t=function(l){ try{ return new Date(Number(l.ms)).toLocaleTimeString('es-CO',{timeZone:'America/Bogota',hour:'2-digit',minute:'2-digit'}); }catch(e){ return ''; } };
  if(fin&&fin.resultado==='CANCELA') return '<span class="st st-ab" title="'+esc(fin.nota||'')+'"><i></i>Canceló</span><small style="display:block;color:var(--ink-3)">'+esc(fin.quien)+' '+t(fin)+'</small>';
  if(fin) return '<span class="st st-ok" title="'+esc(fin.nota||'')+'"><i></i>Llamó · confirmó</span><small style="display:block;color:var(--ink-3)">'+esc(fin.quien)+' '+t(fin)+'</small>';
  if(nc) return '<span class="st st-rec"><i></i>No contesta ('+nc+')</span>';
  return '<span class="st" style="background:#eef1f6;color:#5b6573"><i style="background:#98a1b0"></i>Sin llamar</span>';
}
/* en qué quedó el montaje a Dropi Colombia (Montador Colombia, n8n) */
function pildoraMontajeCO(o){
  var st='margin-top:4px;display:inline-block;border-radius:6px;padding:2px 7px;font-size:11.5px;font-weight:700;', e=String((o&&o.estado)||'');
  if(/^MONTANDO DROPI/i.test(e)) return '<div style="'+st+'background:#e8eefc;color:#3056c9">⏳ Creando en Dropi Colombia…</div>';
  if(/^ERROR DROPI/i.test(e)) return '<div style="'+st+'background:#fde8e8;color:#b91c1c">⚠️ No se creó en Dropi: '+esc(e.replace(/^ERROR DROPI:s*/i,'').slice(0,160))+'</div>';
  /* 13-11 James (huella propia Colombia): el montador no monta contra entrega a quien ya nos devolvió */
  if(/^REVISAR: devolvi/i.test(e)) return '<div style="'+st+'background:#fde8e8;color:#b91c1c">⛔ Ya nos devolvió un pedido: solo con PAGO ANTICIPADO o anticipo de $20.000. Contra entrega no se monta.</div>';
  return '';
}
function verAprobCO(i){ window._ventasF=window._aprobCO||[]; verVenta(i); }
/* 13-11 James ("la pestaña de aprobaciones la quiero como Chile, donde pueda moverla a dudosa"): Colombia con las mismas
   pestañas que Chile y México: Pendientes · Esperando confirmación · Esperando pago · Dudosas · Todas, el botón ⚠ Dudosa /
   ↩ Pendiente (misma lista jaye_dud, llave co:<id>), el chip y el motivo del inspector, y la píldora de pago con Wompi.
   Antes Colombia era una sola tabla con solo lo confirmado: lo demás no se veía y no había dónde mover una venta. */
function confirmadoFilaCO(o){
  if(o.chat||o.bot==='Valentina') return true;                                   /* WhatsApp: el cliente confirmó en el chat */
  if(/pago:\s*pre/i.test(o.nota||'')&&/PAGADO wompi/.test(o.nota||'')) return true; /* pago anticipado: lo confirma el pago */
  return confirmadoCO(o.id,o);                                                     /* página: botón Confirmar o llamada */
}
function espPagoCO(o){ return esPagoPend(o)||/abono\s*pendiente/i.test(o.estado||''); }
function renderAprobarCO(ot){
  cargarLlamCO();
  var todas=ventasCO.filter(function(o){return !o.montado;})
    .concat((ordenes||[]).filter(function(o){return o.loc==='CO'&&!o.montado&&o.rid;}).map(function(o){
      return {id:String(o.rid),cli:o.cli,tel:o.tel,prod:o.prod,cant:o.cant,totalNum:o.precioNum,dir:o.dir,zona:o.zona,region:o.region,
        estado:o.estado||'',nota:o.nota||'',creadoMs:o.creadoMs,fecha:o.fecha,orden:o.creadoMs||o.orden||0,bot:'James',loc:'CO',montado:false,chat:true,
        revision:o.revision||'',nivel:o.nivel||''}; }))
    .sort(function(a,b){return (b.creadoMs||b.orden||0)-(a.creadoMs||a.orden||0);});
  var _d=dudSet(), dud=function(o){ return _d.has('co:'+o.id); };
  var gr={
    pend:todas.filter(function(o){return !espPagoCO(o)&&confirmadoFilaCO(o)&&!dud(o);}),
    conf:todas.filter(function(o){return !espPagoCO(o)&&!confirmadoFilaCO(o)&&!dud(o);}),
    pago:todas.filter(function(o){return espPagoCO(o);}),
    dud:todas.filter(function(o){return !espPagoCO(o)&&dud(o);}),
    todas:todas };
  var f=window._fAprobCO||'pend'; if(!gr[f]) f='pend';
  var lista=gr[f];
  var tab=function(id,txt,col){ var n=gr[id].length;
    return '<button class="minitab'+(f===id?' act':'')+'" onclick="window._fAprobCO=\''+id+'\';renderAprobarPais()">'+txt+
      (col&&n?' <span style="background:'+col+';color:#fff;border-radius:999px;font-size:10.5px;font-weight:800;padding:0 6px;margin-left:4px">'+n+'</span>':'')+'</button>'; };
  var tabs='<div class="minitabs" style="margin-top:8px">'+tab('pend','Pendientes','#15803d')+tab('conf','Esperando confirmación','#d97706')+
    tab('pago','Esperando pago','#b45309')+tab('dud','Dudosas','#c62828')+tab('todas','Todas','')+'</div>';
  var vacio={pend:'Nada por aprobar. 🎉',conf:'Nadie esperando confirmar.',pago:'Nadie esperando pagar.',dud:'Ninguna venta dudosa.',todas:'Sin ventas pendientes.'}[f];
  window._aprobCO=lista.map(function(o){ var web=!o.chat&&o.bot!=='Valentina';
    return {esWeb:web, rid:o.id, cli:o.cli, tel:o.tel, prod:o.prod, cant:o.cant, precioNum:o.totalNum, precio:fmtCOP(o.totalNum)+' COP',
      dir:o.dir, zona:o.zona, region:o.region, nota:o.nota||'', desde:'', revision:o.revision||'', nivel:o.nivel||'', fecha:o.fecha, hora:'', orden:o.creadoMs||o.orden||0,
      conf:true, abono:/abono pendiente/i.test(o.estado||''), montado:/montad|#\d/i.test(o.estado||''), ordenDropi:(String(o.estado||'').match(/#(\d+)/)||[])[1]||'',
      estado:o.estado||'', bot:o.chat?'James':(o.bot==='Valentina'?'Valentina':'Página'), loc:'CO', red:'', llave:'co:'+o.id, creadoMs:o.creadoMs }; });
  ot.innerHTML='<div class="panel"><div class="tbl-head"><h2>Colombia · por aprobar</h2>'+
    '<span style="font-size:12px;color:#8a93a0">Igual que Chile: lo que apruebes se crea solo en Dropi Colombia en máximo 5 minutos (contra entrega con cobro; pagado por Wompi sin cobro; anticipo de $20.000 descontado).</span>'+tabs+'</div>'+
    (lista.length?'<table><thead><tr><th>Cliente</th><th>Canal</th><th>Producto</th><th>Dirección</th><th>Cant.</th><th>Total</th><th>Aprobación</th></tr></thead><tbody>'+
      lista.map(function(o,ix){
        var k='co:'+o.id, falta=!nombreSirve(o.cli)?'nom':(!dirSirve(o.dir)?true:false), x={id:o.id};
        var pre=/pago:\s*pre/i.test(o.nota||''), web=!o.chat&&o.bot!=='Valentina';
        var _rv=REV[o.nivel]&&REV[o.nivel].fila?';background:'+REV[o.nivel].fila:'';
        return '<tr style="cursor:pointer'+_rv+'" onclick="verAprobCO('+ix+')"><td><b>'+esc(o.cli)+'</b>'+huellaBadge(o.tel)+chipRev(o)+'<div style="font-size:11.5px;color:var(--ink-3)">'+esc(o.fecha)+' · +'+esc(o.tel)+'</div>'+motivoRev(o)+alertaHuellaCO(o.tel)+
          (web&&!pre?(confirmadoCO(o.id,o)?'<div style="font-size:11.5px;color:#15803d;font-weight:700;margin-top:2px">✅ Confirmó</div>':'<div style="font-size:11.5px;color:#c62828;font-weight:700;margin-top:2px">⏳ Sin confirmar</div>')
            :(!web&&!pre?'<div style="font-size:11.5px;color:#15803d;font-weight:700;margin-top:2px">✅ Confirmó en el chat</div>':''))+estadoLlamadaCO(x,o,pre)+'</td>'+
          '<td>'+(o.chat?'WhatsApp (James)':o.bot==='Valentina'?'WhatsApp · Valentina':'Página')+'</td><td>'+esc(o.prod)+
          '<div style="margin-top:4px;display:inline-block;border-radius:6px;padding:2px 7px;font-size:11.5px;font-weight:700;background:'+(pre&&/PAGADO wompi/.test(o.nota||'')?'#e3f6ea;color:#15803d">💳 PAGADO con Wompi · verificado · va SIN RECAUDO':pre?'#fff3e2;color:#b45309">💳 Pago anticipado · esperando el pago':'#eef2f7;color:#475569">💵 Al recibir')+'</div>'+
          (/ANTICIPO PAGADO/.test(o.nota||'')?'<div style="font-size:11.5px;color:#15803d;font-weight:800;margin-top:3px">💳 Anticipo $20.000 PAGADO · en Dropi cobrar al recibir '+fmtCOP(Math.max(0,(o.totalNum||0)-20000))+'</div>'
            :/abono pendiente/i.test(o.estado||'')?'<div style="font-size:11.5px;color:#c62828;font-weight:800;margin-top:3px">🔴 Cliente riesgoso · '+(/anticipo_link/.test(o.nota||'')?'💳 anticipo $20.000 enviado, esperando pago':'llamar antes de aprobar')+'</div>':'')+pildoraMontajeCO(o)+
          (/grad:[^·]*POR DEFINIR/i.test(o.nota||'')?'<div style="font-size:11.5px;color:#c62828;font-weight:800;margin-top:3px">⚠️ Graduación por definir · escribirle por WhatsApp</div>'
            :/grad:/i.test(o.nota||'')?'<div style="font-size:11px;color:var(--ink-3)">'+esc((String(o.nota).match(/grad:[^·]*/i)||[''])[0])+'</div>':'')+'</td>'+
          '<td>'+esc(o.dir)+'<div style="font-size:11.5px;color:var(--ink-3)">'+esc(o.zona)+(o.region&&o.region!=='—'?', '+esc(o.region):'')+'</div></td>'+
          '<td>'+esc(o.cant)+'</td><td>'+fmtCOP(o.totalNum)+' COP</td><td onclick="event.stopPropagation()">'+(esPagoPend(o)
            ?'<span style="font-size:12px;color:#b45309;font-weight:700">Esperando el pago</span><div style="font-size:11px;color:var(--ink-3)">se aprueba cuando Wompi lo marque pagado</div>'+btnDud(k,dud(o))
            :(/abono pendiente/i.test(o.estado||'')&&/anticipo_link/.test(o.nota||''))
            ?'<span style="font-size:12px;color:#b45309;font-weight:700">Esperando el anticipo</span><div style="font-size:11px;color:var(--ink-3)">se aprueba cuando Wompi confirme los $20.000</div>'+btnDud(k,dud(o))
            /* 05-11 James: NINGUNA venta sale sin confirmación del cliente. Sin confirmar no hay botón Aprobar: se mueve a
               Dudosas o se elimina; cuando el cliente toca Confirmar (o el equipo anota la llamada) pasa sola a Pendientes. */
            :(!confirmadoFilaCO(o)&&!esAprobado(k)&&!esRechazado(k))
            ?'<span class="st st-ab" style="background:#fff3e2;color:#b45309"><i style="background:#d97706"></i>⏳ Esperando que confirme</span>'+btnDud(k,dud(o))+'<button class="b-rech" title="Eliminar — sale de la lista y no se monta en Dropi" onclick="eliminar(&quot;'+k+'&quot;,&quot;'+o.id+'&quot;)">🗑</button>'
            :celdaAprob(k,'',o.id,falta,'',false,dud(o),(o.chat||llamadaOkCO(o.id))?0:o.creadoMs,o.chat?'':soltarIdCO(x,o)))+'</td></tr>';
      }).join('')+'</tbody></table>'
      :'<div class="vacio" style="padding:22px">'+vacio+'</div>')+'</div>';
}
function verAprobES(i){ window._ventasF=window._aprobES||[]; verVenta(i); }
/* 04-10 James: "acá solo me debe aparecer el pedido que el cliente ya confirmó". Igual que Colombia:
   las ventas de la PÁGINA de España salen en Aprobación solo cuando el cliente confirmó (botón Confirmar /
   Sí, envíalo, o un "sí / correcto / ok" escrito). Las de Carmen y Sofía ya se confirmaron en el chat.
   El estado lo da el webhook /es-confirmaciones (flujo 0SAMfDhncgAbZxG2). */
var CONF_ES=null, _confESts=0;
function cargarConfES(){
  if(Date.now()-_confESts<10000) return; _confESts=Date.now();
  fetch(BASE+'/es-confirmaciones?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json();}).then(function(j){
    var m={}; ((j&&j.filas)||[]).forEach(function(f){ m[String(f.id)]=f; }); CONF_ES=m; renderAprobarPais(); if(esEU(visPaisSel())) renderPedidosWeb();
  }).catch(function(){});
}
function esWebES(o){ return /p[aá]gina/i.test(o.bot||''); }
function confirmadoES(o){
  if(!esWebES(o)) return true;                       /* Carmen / Sofía: confirmado en el chat */
  if(/pago:\s*pre/i.test(o.nota||'')) return true;   /* pago anticipado: lo confirma el pago */
  var f=CONF_ES&&CONF_ES[String(o.id)]; return !!(f&&f.estado==='CONFIRMO');
}
function estadoConfES(o){
  var f=CONF_ES&&CONF_ES[String(o.id)];
  var h=function(ms){ return ms?new Date(ms).toLocaleTimeString('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit'}):''; };
  /* 04-10 (James: "¿dónde está el de Julia?"): decirlo claro. Desde el 04-10 la plantilla sale a cualquier hora */
  if(!f||f.estado==='SIN_PLANTILLA') return 'la plantilla de confirmación le sale en unos minutos';
  /* 08-10 (venta 4749): el del número dijo "no encargué nada / número equivocado" → no se aprueba */
  if(f.estado==='NO_ES_SUYO') return '⚠️ DICE QUE NO ENCARGÓ NADA o que el número está equivocado'+(f.ultimo?' («'+String(f.ultimo).slice(0,40)+'»)':'')+' · revisar antes de aprobar';
  var t={SIN_RESPUESTA:'no ha contestado',MODIFICAR:'pidió modificar datos',RESPONDIO:'respondió otra cosa'}[f.estado]||f.estado;
  return 'plantilla enviada '+h(f.conf_ms)+(f.rec_ms?' · recordatorio '+h(f.rec_ms):' · si no contesta, recordatorio a la hora')+' · '+t+(f.ultimo?' («'+String(f.ultimo).slice(0,40)+'»)':'');
}
/* 20-10: RUMANÍA. Las de Carmen RO se confirman en el chat; las de una futura "Página RO" esperan
   /ro-confirmaciones (todavía NO existe: mientras tanto quedan en "Esperando confirmación"). */
var CONF_RO=null, _confROts=0;
function cargarConfRO(){
  if(Date.now()-_confROts<10000) return; _confROts=Date.now();
  fetch(BASE+'/ro-confirmaciones?t='+Date.now(),{cache:'no-store'}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(j){
    var m={}; ((j&&j.filas)||[]).forEach(function(f){ m[String(f.id)]=f; }); CONF_RO=m; renderAprobarPais(); if(visPaisSel()==='RO') renderPedidosWeb();
  }).catch(function(){ if(!CONF_RO){ CONF_RO={}; renderAprobarPais(); } });
}
function confirmadoRO(o){
  if(!esWebES(o)) return true;                       /* Carmen RO: confirmado en el chat */
  if(/pago:\s*pre/i.test(o.nota||'')) return true;   /* pago anticipado: lo confirma el pago */
  var f=CONF_RO&&CONF_RO[String(o.id)]; return !!(f&&f.estado==='CONFIRMO');
}
function verAprobRO(i){ window._ventasF=window._aprobRO||[]; verVenta(i); }
function renderAprobarRO(ot){
  cargarConfRO();
  var todas=ventasRO.filter(function(o){return !o.montado;});
  var _d=dudSet(), dud=function(o){ return _d.has('ro:'+o.id); };
  var gr={
    pend:todas.filter(function(o){return !esPagoPend(o)&&confirmadoRO(o)&&!dud(o);}),
    conf:todas.filter(function(o){return !esPagoPend(o)&&!confirmadoRO(o)&&!dud(o);}),
    pago:todas.filter(function(o){return esPagoPend(o);}),
    dud:todas.filter(function(o){return !esPagoPend(o)&&dud(o);}),
    todas:todas };
  var f=window._fAprobRO||'pend'; if(!gr[f]) f='pend';
  var lista=gr[f];
  var tab=function(id,txt,col){ var n=gr[id].length;
    return '<button class="minitab'+(f===id?' act':'')+'" onclick="window._fAprobRO=\''+id+'\';renderAprobarPais()">'+txt+
      (col&&n?' <span style="background:'+col+';color:#fff;border-radius:999px;font-size:10.5px;font-weight:800;padding:0 6px;margin-left:4px">'+n+'</span>':'')+'</button>'; };
  var tabs='<div class="minitabs" style="margin-top:8px">'+tab('pend','Pendientes','#15803d')+tab('conf','Esperando confirmación','#d97706')+
    tab('pago','Esperando pago','#b45309')+tab('dud','Dudosas','#c62828')+tab('todas','Todas','')+'</div>';
  var vacio={pend:'Nada por aprobar. 🎉',conf:'Nadie esperando confirmar.',pago:'Nadie esperando pagar.',dud:'Ninguna venta dudosa.',todas:'Sin ventas pendientes.'}[f];
  window._aprobRO=lista.map(function(o){ var web=esWebES(o);
    return {esWeb:web, rid:o.id, cli:o.cli, tel:o.tel, prod:o.prod, cant:o.cant, precioNum:o.totalNum, precio:fmtRON(o.totalNum),
      dir:o.dir, zona:o.zona, region:o.region, nota:o.nota||'', desde:'', revision:o.revision||'', nivel:o.nivel||'', fecha:o.fecha, hora:'', orden:o.creadoMs||o.orden||0,
      conf:true, abono:/abono pendiente/i.test(o.estado||''), montado:o.montado, ordenDropi:(String(o.estado||'').match(/#(\d+)/)||[])[1]||'',
      estado:o.estado||'', bot:web?'Página':'CarmenRO', loc:'RO', red:'', llave:'ro:'+o.id, creadoMs:o.creadoMs, eur:true }; });
  ot.innerHTML='<div class="panel"><div class="tbl-head"><h2>Rumanía · por aprobar</h2>'+
    '<span style="font-size:12px;color:#8a93a0">Van a Dropi PRO Rumanía, nunca a Dropi Chile ni a Dropi PRO España. Todavía no hay montador de Rumanía: aprobar deja la venta marcada, pero NO la crea en Dropi.</span>'+tabs+'</div>'+
    (lista.length?'<table><thead><tr><th>Cliente</th><th>País</th><th>Producto</th><th>Dirección</th><th>Cant.</th><th>Total</th><th>Aprobación</th></tr></thead><tbody>'+
      lista.map(function(o,ix){
        var k='ro:'+o.id, falta=!nombreSirve(o.cli)?'nom':(!dirSirve(o.dir)?true:false);
        var _rv=REV[o.nivel]&&REV[o.nivel].fila?';background:'+REV[o.nivel].fila:'';
        return '<tr style="cursor:pointer'+_rv+'" onclick="verAprobRO('+ix+')"><td><b>'+esc(o.cli)+'</b>'+chipRev(o)+'<div style="font-size:11.5px;color:var(--ink-3)">'+esc(o.fecha)+' · +'+esc(o.tel)+'</div>'+motivoRev(o)+
          (esWebES(o)&&!/pago:\s*pre/i.test(o.nota||'')?(confirmadoRO(o)?'<div style="font-size:11.5px;color:#15803d;font-weight:700;margin-top:2px">✅ Confirmó</div>':'<div style="font-size:11.5px;color:#c62828;font-weight:700;margin-top:2px">⏳ Sin confirmar</div>')
            :(!esWebES(o)&&!/pago:\s*pre/i.test(o.nota||'')?'<div style="font-size:11.5px;color:#15803d;font-weight:700;margin-top:2px">✅ Confirmó en el chat</div>':''))+'</td>'+
          '<td><span class="flag flag-ro"></span> RO</td><td>'+esc(o.prod)+
          (/pago:\s*pre/i.test(o.nota)?pildoraPago(o):'')+
          (/canal:\s*whatsapp/i.test(o.nota)?'<div style="font-size:11px;color:var(--ink-3)">por WhatsApp (Ioana Rumanía)</div>':'')+'</td>'+
          '<td>'+esc(o.dir)+'<div style="font-size:11.5px;color:var(--ink-3)">'+esc(o.zona)+(o.region&&o.region!=='—'?', '+esc(o.region):'')+'</div></td>'+
          '<td>'+esc(o.cant)+'</td><td>'+fmtRON(o.totalNum)+'</td><td onclick="event.stopPropagation()">'+(esPagoPend(o)
            ?'<span style="font-size:12px;color:#b45309;font-weight:700">Esperando el pago</span><div style="font-size:11px;color:var(--ink-3)">se aprueba cuando llegue el comprobante</div>'
            :celdaAprob(k,'',o.id,falta,'',false,dud(o),esperaES(o)))+'</td></tr>';
      }).join('')+'</tbody></table>'
      :'<div class="vacio" style="padding:22px">'+(CONF_RO?vacio:'Cargando…')+'</div>')+'</div>';
}
/* 28-10: MÉXICO como Rumanía. Las de la página (Página MX) esperan /mx-confirmaciones.
   PENDIENTE: ese webhook todavía NO existe en n8n: si falla, quedan en "Esperando confirmación" y el panel sigue. */
var CONF_MX=null, _confMXts=0;
function cargarConfMX(){
  if(Date.now()-_confMXts<10000) return; _confMXts=Date.now();
  fetch(BASE+'/mx-confirmaciones?t='+Date.now(),{cache:'no-store'}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(j){
    var m={}; ((j&&j.filas)||[]).forEach(function(f){ m[String(f.id)]=f; }); CONF_MX=m; renderAprobarPais(); if(visPaisSel()==='MX') renderPedidosWeb();
  }).catch(function(){ if(!CONF_MX){ CONF_MX={}; renderAprobarPais(); } });
}
function confirmadoMX(o){
  if(!esWebES(o)) return true;                       /* futuro bot de WhatsApp de México: confirmado en el chat */
  if(/pago:\s*pre/i.test(o.nota||'')) return true;   /* pago anticipado: lo confirma el pago */
  var f=CONF_MX&&CONF_MX[String(o.id)]; return !!(f&&f.estado==='CONFIRMO');
}
/* 03-11 (James: 'el inspector tiene un botón de soltar ya, igual que Chile y los demás países'): id para '⚡ Soltar ya' en México:
   inspector México (uN6nJknrvitkd45F) en VERDE + cliente confirmó + sin pago ni anticipo pendiente + nombre y dirección que sirven */
function soltarIdMX(o){ return (String(o.nivel||'').toUpperCase()==='VERDE'&&confirmadoMX(o)&&!esPagoPend(o)&&!abonoPendMX(o)&&nombreSirve(o.cli)&&dirSirve(o.dir))?String(o.id):''; }
function abonoPendMX(o){ return /abono\s*pendiente/i.test(o.estado||''); }   /* 31-10: cliente riesgoso que no ha pagado el anticipo */
function verAprobMX(i){ window._ventasF=window._aprobMX||[]; verVenta(i); }
/* 13-11 James: la huella de México se ve en la fila, y si es Riesgosa/Crítica o ya nos devolvió, se avisa en rojo */
function alertaHuellaMX(tel){
  var d=String(tel||'').replace(/\D/g,''); var h=(window.huellaMap||{})['mx'+d.slice(-10)];
  if(!h) return '';
  var nd=+h.n_dev||0, dd=+h.dropi_dev||0, dt=+h.dropi_total||0;
  if(nd>0) return '<div style="font-size:11.5px;color:#b71c1c;font-weight:800;margin-top:3px">🔴 Ya nos devolvió '+nd+' pedido'+(nd>1?'s':'')+' · solo con anticipo o pago</div>';
  if(!/Riesgosa|Crítica/.test(h.risk_label||'')) return '';
  return '<div style="font-size:11.5px;color:#b71c1c;font-weight:800;margin-top:3px">🔴 Huella '+esc(h.risk_label)+' en Dropi: '+dd+' devoluciones de '+dt+' pedidos · solo con anticipo</div>';
}
/* 04-11 James ("Sí, corrígelo"): los contadores del menú no suman las de Revisar cobertura (misma regla que la pestaña) */
function cobMX(o){ return /revisar cobertura/i.test(o.estado||'')||(/error dropi/i.test(o.estado||'')&&/tarifa configurada|no tiene habilitado|no existe en el sistema|ciudad de operaci/i.test(o.nota||'')); }
function renderAprobarMX(ot){
  cargarConfMX();
  var todas=ventasMX.filter(function(o){return !o.montado;});
  var _d=dudSet(), dud=function(o){ return _d.has('mx:'+o.id); };
  /* PAGO PENDIENTE (pago anticipado sin pagar) NO va a Pendientes: va a "Esperando pago", como en los otros países.
     31-10 James: el ANTICIPO PENDIENTE del cliente riesgoso tampoco (salía en Pendientes como "Confirmó en el chat"):
     va a "Esperando pago" sin botón de aprobar; cuando paga pasa a ABONO PAGADO y vuelve a Pendientes. */
  var espPago=function(o){ return esPagoPend(o)||abonoPendMX(o); };
  /* 04-11 James: "pon una pestaña revisar cobertura". Lupita ya no rechaza al cliente donde Dropi dice que no llega:
     la registra como REVISAR COBERTURA (y aquí también caen las que Dropi rechazó por no tener paquetería al municipio).
     No se aprueban desde aquí: primero se cotiza en Dropi por el municipio vecino. */
  var cob=function(o){ return /revisar cobertura/i.test(o.estado||'')||(/error dropi/i.test(o.estado||'')&&/tarifa configurada|no tiene habilitado|no existe en el sistema|ciudad de operaci/i.test(o.nota||'')); };
  var gr={
    pend:todas.filter(function(o){return !cob(o)&&!espPago(o)&&confirmadoMX(o)&&!dud(o);}),
    conf:todas.filter(function(o){return !cob(o)&&!espPago(o)&&!confirmadoMX(o)&&!dud(o);}),
    /* 06-11 James: "esas ventas así deberías dejármelas pasar a dudoso, así como hago con Chile, que yo las pueda pasar manualmente":
       la que él pasa a Dudosas va a Dudosas aunque espere anticipo, pago o cobertura */
    pago:todas.filter(function(o){return !cob(o)&&espPago(o)&&!dud(o);}),
    cob:todas.filter(function(o){return cob(o)&&!dud(o);}),
    dud:todas.filter(dud),
    todas:todas };
  var f=window._fAprobMX||'pend'; if(!gr[f]) f='pend';
  var lista=gr[f];
  var tab=function(id,txt,col){ var n=gr[id].length;
    return '<button class="minitab'+(f===id?' act':'')+'" onclick="window._fAprobMX=\''+id+'\';renderAprobarPais()">'+txt+
      (col&&n?' <span style="background:'+col+';color:#fff;border-radius:999px;font-size:10.5px;font-weight:800;padding:0 6px;margin-left:4px">'+n+'</span>':'')+'</button>'; };
  var tabs='<div class="minitabs" style="margin-top:8px">'+tab('pend','Pendientes','#15803d')+tab('conf','Esperando confirmación','#d97706')+
    tab('pago','Esperando pago','#b45309')+tab('cob','Revisar cobertura','#7c3aed')+tab('dud','Dudosas','#c62828')+tab('todas','Todas','')+'</div>';
  var vacio={pend:'Nada por aprobar. 🎉',conf:'Nadie esperando confirmar.',pago:'Nadie esperando pagar.',cob:'Ninguna venta para revisar cobertura.',dud:'Ninguna venta dudosa.',todas:'Sin ventas pendientes.'}[f];
  window._aprobMX=lista.map(function(o){ var web=esWebES(o);
    return {esWeb:web, rid:o.id, cli:o.cli, tel:o.tel, prod:o.prod, cant:o.cant, precioNum:o.totalNum, precio:fmtMXN(o.totalNum),
      dir:o.dir, zona:o.zona, region:o.region, nota:o.nota||'', desde:'', revision:o.revision||'', nivel:o.nivel||'', fecha:o.fecha, hora:'', orden:o.creadoMs||o.orden||0,
      conf:true, abono:/abono pendiente/i.test(o.estado||''), montado:o.montado, ordenDropi:(String(o.estado||'').match(/#(\d+)/)||[])[1]||'',
      estado:o.estado||'', bot:web?'Página':'BotMX', loc:'MX', red:'', llave:'mx:'+o.id, creadoMs:o.creadoMs, eur:true }; });
  ot.innerHTML='<div class="panel"><div class="tbl-head"><h2>México · por aprobar</h2>'+
    '<span style="font-size:12px;color:#8a93a0">Van a Dropi México, nunca a Dropi Chile ni a Dropi PRO España. Al aprobar, el montador de México la crea en Dropi México en los siguientes minutos (el cliente riesgoso, solo cuando pagó el anticipo).</span>'+tabs+'</div>'+
    (lista.length?'<table><thead><tr><th>Cliente</th><th>País</th><th>Producto</th><th>Dirección</th><th>Cant.</th><th>Total</th><th>Aprobación</th></tr></thead><tbody>'+
      lista.map(function(o,ix){
        var k='mx:'+o.id, falta=!nombreSirve(o.cli)?'nom':(!dirSirve(o.dir)?true:false);
        var _rv=REV[o.nivel]&&REV[o.nivel].fila?';background:'+REV[o.nivel].fila:'';
        return '<tr style="cursor:pointer'+_rv+'" onclick="verAprobMX('+ix+')"><td><b>'+esc(o.cli)+'</b>'+huellaBadge(o.tel)+chipRev(o)+'<div style="font-size:11.5px;color:var(--ink-3)">'+esc(o.fecha)+' · +'+esc(o.tel)+'</div>'+motivoRev(o)+alertaHuellaMX(o.tel)+
          (abonoPendMX(o)?'<div style="font-size:11.5px;color:#c62828;font-weight:800;margin-top:2px">🔴 Cliente riesgoso · esperando anticipo de $180</div>'
            :esWebES(o)&&!/pago:\s*pre/i.test(o.nota||'')?(confirmadoMX(o)?'<div style="font-size:11.5px;color:#15803d;font-weight:700;margin-top:2px">✅ Confirmó</div>':'<div style="font-size:11.5px;color:#c62828;font-weight:700;margin-top:2px">⏳ Sin confirmar</div>')
            :(!esWebES(o)&&!/pago:\s*pre/i.test(o.nota||'')?'<div style="font-size:11.5px;color:#15803d;font-weight:700;margin-top:2px">✅ Confirmó en el chat</div>':''))+'</td>'+
          '<td><span class="flag flag-mx"></span> MX</td><td>'+esc(o.prod)+
          (/pago:\s*pre/i.test(o.nota)?pildoraPago(o):'')+
          (/canal:\s*whatsapp/i.test(o.nota)?'<div style="font-size:11px;color:var(--ink-3)">por WhatsApp (México)</div>':'')+'</td>'+
          '<td>'+esc(o.dir)+'<div style="font-size:11.5px;color:var(--ink-3)">'+esc(o.zona)+(o.region&&o.region!=='—'?', '+esc(o.region):'')+'</div></td>'+
          '<td>'+esc(o.cant)+'</td><td>'+fmtMXN(o.totalNum)+'</td><td onclick="event.stopPropagation()">'+(cob(o)
            ?'<span style="font-size:12px;color:#7c3aed;font-weight:700">Revisar cobertura</span><div style="font-size:11px;color:var(--ink-3)">'+(/error dropi/i.test(o.estado||'')?'Dropi la rechazó: ninguna paquetería llegó':'Dropi dice que no llega: se cotiza por el municipio vecino')+'</div>'+btnDud(k,dud(o))
            :abonoPendMX(o)
            ?'<span style="font-size:12px;color:#c62828;font-weight:700">Esperando el anticipo</span><div style="font-size:11px;color:var(--ink-3)">$180 por su enlace · al pagar pasa a Pendientes</div>'+btnDud(k,dud(o))
            :esPagoPend(o)
            ?'<span style="font-size:12px;color:#b45309;font-weight:700">Esperando el pago</span><div style="font-size:11px;color:var(--ink-3)">se aprueba cuando llegue el comprobante</div>'+btnDud(k,dud(o))
            :celdaAprob(k,'',o.id,falta,'',false,dud(o),esperaES(o),soltarIdMX(o)))+'</td></tr>';
      }).join('')+'</tbody></table>'
      :'<div class="vacio" style="padding:22px">'+(CONF_MX?vacio:'Cargando…')+'</div>')+'</div>';
}
/* 03-11: POLONIA como Rumanía. Las de la página (Página PL) esperan /pl-confirmaciones.
   PENDIENTE: ese webhook todavía NO existe en n8n: si falla, quedan en "Esperando confirmación" y el panel sigue. */
var CONF_PL=null, _confPLts=0;
function cargarConfPL(){
  if(Date.now()-_confPLts<10000) return; _confPLts=Date.now();
  fetch(BASE+'/pl-confirmaciones?t='+Date.now(),{cache:'no-store'}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(j){
    var m={}; ((j&&j.filas)||[]).forEach(function(f){ m[String(f.id)]=f; }); CONF_PL=m; renderAprobarPais(); if(visPaisSel()==='PL') renderPedidosWeb();
  }).catch(function(){ if(!CONF_PL){ CONF_PL={}; renderAprobarPais(); } });
}
function confirmadoPL(o){
  if(!esWebES(o)) return true;                       /* futuro bot de WhatsApp de Polonia: confirmado en el chat */
  if(/pago:\s*pre/i.test(o.nota||'')) return true;   /* pago anticipado: lo confirma el pago */
  var f=CONF_PL&&CONF_PL[String(o.id)]; return !!(f&&f.estado==='CONFIRMO');
}
function abonoPendPL(o){ return /abono\s*pendiente/i.test(o.estado||''); }   /* 31-10: cliente riesgoso que no ha pagado el anticipo */
function verAprobPL(i){ window._ventasF=window._aprobPL||[]; verVenta(i); }
function renderAprobarPL(ot){
  cargarConfPL();
  var todas=ventasPL.filter(function(o){return !o.montado;});
  var _d=dudSet(), dud=function(o){ return _d.has('pl:'+o.id); };
  /* PAGO PENDIENTE (pago anticipado sin pagar) NO va a Pendientes: va a "Esperando pago", como en los otros países.
     31-10 James: el ANTICIPO PENDIENTE del cliente riesgoso tampoco (salía en Pendientes como "Confirmó en el chat"):
     va a "Esperando pago" sin botón de aprobar; cuando paga pasa a ABONO PAGADO y vuelve a Pendientes. */
  var espPago=function(o){ return esPagoPend(o)||abonoPendPL(o); };
  var gr={
    pend:todas.filter(function(o){return !espPago(o)&&confirmadoPL(o)&&!dud(o);}),
    conf:todas.filter(function(o){return !espPago(o)&&!confirmadoPL(o)&&!dud(o);}),
    pago:todas.filter(function(o){return espPago(o);}),
    dud:todas.filter(function(o){return !espPago(o)&&dud(o);}),
    todas:todas };
  var f=window._fAprobPL||'pend'; if(!gr[f]) f='pend';
  var lista=gr[f];
  var tab=function(id,txt,col){ var n=gr[id].length;
    return '<button class="minitab'+(f===id?' act':'')+'" onclick="window._fAprobPL=\''+id+'\';renderAprobarPais()">'+txt+
      (col&&n?' <span style="background:'+col+';color:#fff;border-radius:999px;font-size:10.5px;font-weight:800;padding:0 6px;margin-left:4px">'+n+'</span>':'')+'</button>'; };
  var tabs='<div class="minitabs" style="margin-top:8px">'+tab('pend','Pendientes','#15803d')+tab('conf','Esperando confirmación','#d97706')+
    tab('pago','Esperando pago','#b45309')+tab('dud','Dudosas','#c62828')+tab('todas','Todas','')+'</div>';
  var vacio={pend:'Nada por aprobar. 🎉',conf:'Nadie esperando confirmar.',pago:'Nadie esperando pagar.',dud:'Ninguna venta dudosa.',todas:'Sin ventas pendientes.'}[f];
  window._aprobPL=lista.map(function(o){ var web=esWebES(o);
    return {esWeb:web, rid:o.id, cli:o.cli, tel:o.tel, prod:o.prod, cant:o.cant, precioNum:o.totalNum, precio:fmtPLN(o.totalNum),
      dir:o.dir, zona:o.zona, region:o.region, nota:o.nota||'', desde:'', revision:o.revision||'', nivel:o.nivel||'', fecha:o.fecha, hora:'', orden:o.creadoMs||o.orden||0,
      conf:true, abono:/abono pendiente/i.test(o.estado||''), montado:o.montado, ordenDropi:(String(o.estado||'').match(/#(\d+)/)||[])[1]||'',
      estado:o.estado||'', bot:web?'Página':'BotPL', loc:'PL', red:'', llave:'pl:'+o.id, creadoMs:o.creadoMs, eur:true }; });
  ot.innerHTML='<div class="panel"><div class="tbl-head"><h2>Polonia · por aprobar</h2>'+
    '<span style="font-size:12px;color:#8a93a0">Van a Dropi PRO Polonia, nunca a Dropi Chile ni a Dropi PRO España. Todavía no hay montador de Polonia: aprobar NO crea nada en Dropi.</span>'+tabs+'</div>'+
    (lista.length?'<table><thead><tr><th>Cliente</th><th>País</th><th>Producto</th><th>Dirección</th><th>Cant.</th><th>Total</th><th>Aprobación</th></tr></thead><tbody>'+
      lista.map(function(o,ix){
        var k='pl:'+o.id, falta=!nombreSirve(o.cli)?'nom':(!dirSirve(o.dir)?true:false);
        var _rv=REV[o.nivel]&&REV[o.nivel].fila?';background:'+REV[o.nivel].fila:'';
        return '<tr style="cursor:pointer'+_rv+'" onclick="verAprobPL('+ix+')"><td><b>'+esc(o.cli)+'</b>'+chipRev(o)+'<div style="font-size:11.5px;color:var(--ink-3)">'+esc(o.fecha)+' · +'+esc(o.tel)+'</div>'+motivoRev(o)+
          (abonoPendPL(o)?'<div style="font-size:11.5px;color:#c62828;font-weight:800;margin-top:2px">🔴 Cliente riesgoso · esperando anticipo</div>'
            :esWebES(o)&&!/pago:\s*pre/i.test(o.nota||'')?(confirmadoPL(o)?'<div style="font-size:11.5px;color:#15803d;font-weight:700;margin-top:2px">✅ Confirmó</div>':'<div style="font-size:11.5px;color:#c62828;font-weight:700;margin-top:2px">⏳ Sin confirmar</div>')
            :(!esWebES(o)&&!/pago:\s*pre/i.test(o.nota||'')?'<div style="font-size:11.5px;color:#15803d;font-weight:700;margin-top:2px">✅ Confirmó en el chat</div>':''))+'</td>'+
          '<td><span class="flag flag-pl"></span> PL</td><td>'+esc(o.prod)+
          (/pago:\s*pre/i.test(o.nota)?pildoraPago(o):'')+
          (/canal:\s*whatsapp/i.test(o.nota)?'<div style="font-size:11px;color:var(--ink-3)">por WhatsApp (Polonia)</div>':'')+'</td>'+
          '<td>'+esc(o.dir)+'<div style="font-size:11.5px;color:var(--ink-3)">'+esc(o.zona)+(o.region&&o.region!=='—'?', '+esc(o.region):'')+'</div></td>'+
          '<td>'+esc(o.cant)+'</td><td>'+fmtPLN(o.totalNum)+'</td><td onclick="event.stopPropagation()">'+(abonoPendPL(o)
            ?'<span style="font-size:12px;color:#c62828;font-weight:700">Esperando el anticipo</span><div style="font-size:11px;color:var(--ink-3)">$180 por su enlace · al pagar pasa a Pendientes</div>'
            :esPagoPend(o)
            ?'<span style="font-size:12px;color:#b45309;font-weight:700">Esperando el pago</span><div style="font-size:11px;color:var(--ink-3)">se aprueba cuando llegue el comprobante</div>'
            :celdaAprob(k,'',o.id,falta,'',false,dud(o),esperaES(o)))+'</td></tr>';
      }).join('')+'</tbody></table>'
      :'<div class="vacio" style="padding:22px">'+(CONF_PL?vacio:'Cargando…')+'</div>')+'</div>';
}
/* 11-11: GUATEMALA (antes Perú). Las de la página (Página GT) esperan /gt-confirmaciones (n8n, solo lee
   fin_ventas_wa pais='GT' + carmen_confirmaciones + contactos_guatemala); las del chat de Ana Lucía ya las confirmó
   el cliente en el chat. Si falla, las de la página quedan en "Esperando confirmación" y el panel sigue.
   Llave "gt:": la lee el Montador GT (hoy APAGADO y en DRY): aprobar todavía no crea nada en Dropi. */
var CONF_PE=null, _confPEts=0;
function cargarConfPE(){
  if(Date.now()-_confPEts<10000) return; _confPEts=Date.now();
  fetch(BASE+'/gt-confirmaciones?t='+Date.now(),{cache:'no-store'}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(j){
    var m={}; ((j&&j.filas)||[]).forEach(function(f){ m[String(f.id)]=f; }); CONF_PE=m; renderAprobarPais(); if(visPaisSel()==='GT') renderPedidosWeb();
  }).catch(function(){ if(!CONF_PE){ CONF_PE={}; renderAprobarPais(); } });
}
function confirmadoPE(o){
  if(!esWebES(o)) return true;                       /* chat de Ana Lucía: confirmado en el chat */
  if(/pago:\s*pre/i.test(o.nota||'')) return true;   /* pago anticipado: lo confirma el pago */
  var f=CONF_PE&&CONF_PE[String(o.id)]; return !!(f&&f.estado==='CONFIRMO');
}
function abonoPendPE(o){ return /abono\s*pendiente/i.test(o.estado||''); }   /* cliente riesgoso que no ha pagado el anticipo */
/* 10-11 James: "pon un botón de soltar ya como las demás". Perú: confirmó + sin pago/anticipo pendiente + nombre y dirección sirven.
   El montador de Perú no espera la hora (la espera es solo del panel): soltar = aprobar ya, y apretarlo es la aprobación de James. */
function soltarIdPE(o){ return (confirmadoPE(o)&&!esPagoPend(o)&&!abonoPendPE(o)&&nombreSirve(o.cli)&&dirSirve(o.dir))?String(o.id):''; }
function verAprobPE(i){ window._ventasF=window._aprobPE||[]; verVenta(i); }
function renderAprobarPE(ot){
  cargarConfPE();
  var todas=ventasPE.filter(function(o){return !o.montado;});
  var _d=dudSet(), dud=function(o){ return _d.has('gt:'+o.id); };
  var espPago=function(o){ return esPagoPend(o)||abonoPendPE(o); };
  var gr={
    pend:todas.filter(function(o){return !espPago(o)&&confirmadoPE(o)&&!dud(o);}),
    conf:todas.filter(function(o){return !espPago(o)&&!confirmadoPE(o)&&!dud(o);}),
    pago:todas.filter(function(o){return espPago(o);}),
    dud:todas.filter(function(o){return !espPago(o)&&dud(o);}),
    todas:todas };
  var f=window._fAprobPE||'pend'; if(!gr[f]) f='pend';
  var lista=gr[f];
  var tab=function(id,txt,col){ var n=gr[id].length;
    return '<button class="minitab'+(f===id?' act':'')+'" onclick="window._fAprobPE=\''+id+'\';renderAprobarPais()">'+txt+
      (col&&n?' <span style="background:'+col+';color:#fff;border-radius:999px;font-size:10.5px;font-weight:800;padding:0 6px;margin-left:4px">'+n+'</span>':'')+'</button>'; };
  var tabs='<div class="minitabs" style="margin-top:8px">'+tab('pend','Pendientes','#15803d')+tab('conf','Esperando confirmación','#d97706')+
    tab('pago','Esperando pago','#b45309')+tab('dud','Dudosas','#c62828')+tab('todas','Todas','')+'</div>';
  var vacio={pend:'Nada por aprobar. 🎉',conf:'Nadie esperando confirmar.',pago:'Nadie esperando pagar.',dud:'Ninguna venta dudosa.',todas:'Sin ventas pendientes.'}[f];
  window._aprobPE=lista.map(function(o){ var web=esWebES(o);
    return {esWeb:web, rid:o.id, cli:o.cli, tel:o.tel, prod:o.prod, cant:o.cant, precioNum:o.totalNum, precio:fmtPEN(o.totalNum),
      dir:o.dir, zona:o.zona, region:o.region, nota:o.nota||'', desde:'', revision:o.revision||'', nivel:o.nivel||'', fecha:o.fecha, hora:'', orden:o.creadoMs||o.orden||0,
      conf:true, abono:/abono pendiente/i.test(o.estado||''), montado:o.montado, ordenDropi:(String(o.estado||'').match(/#(\d+)/)||[])[1]||'',
      estado:o.estado||'', bot:web?'Página':'JamesPE', loc:'GT', red:'', llave:'gt:'+o.id, creadoMs:o.creadoMs, eur:true }; });
  ot.innerHTML='<div class="panel"><div class="tbl-head"><h2>Guatemala · por aprobar</h2>'+
    '<span style="font-size:12px;color:#8a93a0">Van a Dropi Guatemala, nunca a Dropi Colombia ni a Dropi Chile (llave gt:). Al aprobar o soltar, el montador de Guatemala la crea en Dropi Guatemala en el próximo ciclo (hoy está apagado).</span>'+tabs+'</div>'+
    (lista.length?'<table><thead><tr><th>Cliente</th><th>País</th><th>Producto</th><th>Dirección</th><th>Cant.</th><th>Total</th><th>Aprobación</th></tr></thead><tbody>'+
      lista.map(function(o,ix){
        var k='gt:'+o.id, falta=!nombreSirve(o.cli)?'nom':(!dirSirve(o.dir)?true:false);
        var _rv=REV[o.nivel]&&REV[o.nivel].fila?';background:'+REV[o.nivel].fila:'';
        return '<tr style="cursor:pointer'+_rv+'" onclick="verAprobPE('+ix+')"><td><b>'+esc(o.cli)+'</b>'+chipRev(o)+'<div style="font-size:11.5px;color:var(--ink-3)">'+esc(o.fecha)+' · +'+esc(o.tel)+'</div>'+motivoRev(o)+
          (abonoPendPE(o)?'<div style="font-size:11.5px;color:#c62828;font-weight:800;margin-top:2px">🔴 Cliente riesgoso · esperando anticipo</div>'
            :esWebES(o)&&!/pago:\s*pre/i.test(o.nota||'')?(confirmadoPE(o)?'<div style="font-size:11.5px;color:#15803d;font-weight:700;margin-top:2px">✅ Confirmó</div>':'<div style="font-size:11.5px;color:#c62828;font-weight:700;margin-top:2px">⏳ Sin confirmar</div>')
            :(!esWebES(o)&&!/pago:\s*pre/i.test(o.nota||'')?'<div style="font-size:11.5px;color:#15803d;font-weight:700;margin-top:2px">✅ Confirmó en el chat de James</div>':''))+'</td>'+
          '<td><span class="flag flag-gt"></span> GT</td><td>'+esc(o.prod)+
          (/pago:\s*pre/i.test(o.nota)?pildoraPago(o):'')+
          (!esWebES(o)?'<div style="font-size:11px;color:var(--ink-3)">por WhatsApp (bot James, +57)</div>':'')+'</td>'+
          '<td>'+esc(o.dir)+'<div style="font-size:11.5px;color:var(--ink-3)">'+esc(o.zona)+(o.region&&o.region!=='—'?', '+esc(o.region):'')+'</div></td>'+
          '<td>'+esc(o.cant)+'</td><td>'+fmtPEN(o.totalNum)+'</td><td onclick="event.stopPropagation()">'+(abonoPendPE(o)
            ?'<span style="font-size:12px;color:#c62828;font-weight:700">Esperando el anticipo</span><div style="font-size:11px;color:var(--ink-3)">por su enlace · al pagar pasa a Pendientes</div>'
            :esPagoPend(o)
            ?'<span style="font-size:12px;color:#b45309;font-weight:700">Esperando el pago</span><div style="font-size:11px;color:var(--ink-3)">se aprueba cuando llegue el comprobante</div>'
            :celdaAprob(k,'',o.id,falta,'',false,dud(o),esperaES(o),soltarIdPE(o)))+'</td></tr>';
      }).join('')+'</tbody></table>'
      :'<div class="vacio" style="padding:22px">'+(CONF_PE?vacio:'Cargando…')+'</div>')+'</div>';
}
/* 11-11 James: "el botón de soltarlo ya, como aparecen las demás": Colombia también lo tiene, como Perú. Sale solo si el
   cliente ya confirmó, no espera pago ni anticipo y tiene nombre y dirección. Soltar = aprobar ya (lo aprueba James al apretarlo). */
/* 13-11 James: "igual que Chile: cuando el inspector ya la revisó y la tiene en VERDE, ahí sí el botón" (antes salía apenas confirmaba) */
function soltarIdCO(x,o){ return (x&&x.id&&o&&o.nivel==='VERDE'&&confirmadoCO(x.id,o)&&!esPagoPend(o)&&!/abono pendiente/i.test((o&&o.estado)||'')&&nombreSirve(o.cli)&&dirSirve(o.dir))?String(x.id):''; }
function confirmadoCO(id,o){
  var wa=LLAM_CO.some(function(l){return l.tipo==='wa'&&String(l.ref)===String(id)&&l.resultado==='CONFIRMO_WA';})||/CONFIRMADO/.test((o&&o.nota)||'');
  return wa||llamadaOkCO(id);
}
function llamadaOkCO(id){
  var fin=LLAM_CO.filter(function(l){return l.tipo==='conf'&&String(l.ref)===String(id)&&/CONFIRMO|CAMBIO_DATOS|CANCELA/.test(l.resultado);}).slice(-1)[0];
  return !!fin&&fin.resultado!=='CANCELA';
}
function estadoLlamadaCO(x,o,pre){
  var st='font-size:11.5px;font-weight:700;margin-top:3px';
  var ll=LLAM_CO.filter(function(l){return String(l.ref)===String(x.id);});
  var conf=ll.filter(function(l){return l.tipo==='conf';});
  var hora=function(l){ try{ return new Date(Number(l.ms)).toLocaleString('es-CO',{timeZone:'America/Bogota',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}); }catch(e){ return ''; } };
  var nota=function(l){ return l&&l.nota?'<div style="font-size:11px;color:var(--ink-2);font-weight:500">“'+esc(l.nota)+'”</div>':''; };
  /* MENSAJE */
  var wa=ll.filter(function(l){return l.tipo==='wa';}).slice(-1)[0];
  var msj;
  if((wa&&wa.resultado==='CONFIRMO_WA')||/CONFIRMADO/.test(o.nota||'')) msj='<span style="color:#15803d">✅ confirmó'+(wa?' '+hora(wa):'')+'</span>';
  else if((wa&&wa.resultado==='PIDE_MODIFICAR')||/PIDE MODIFICAR/.test(o.nota||'')) msj='<span style="color:#b45309">✏️ pidió modificar'+(wa?' '+hora(wa):'')+'</span>';
  else if(x.canal!=='Página') msj='<span style="color:#15803d">✅ compró en el chat de James</span>';
  else if(pre&&!/pago\s*pendiente/i.test(o.estado||'')) msj='<span style="color:#15803d">✅ pagó con Wompi</span>';
  else msj='<span style="color:var(--ink-3)">⏳ sin respuesta</span>';
  /* LLAMADA */
  var fin=conf.filter(function(l){return /CONFIRMO|CAMBIO_DATOS|CANCELA/.test(l.resultado);}).slice(-1)[0];
  var nc=conf.filter(function(l){return l.resultado==='NO_CONTESTA';});
  var lla, extra='';
  if(fin&&fin.resultado==='CANCELA'){ lla='<span style="color:#c62828">❌ canceló · '+esc(fin.quien)+' '+hora(fin)+'</span>'; extra=nota(fin); }
  else if(fin){ lla='<span style="color:#15803d">✅ llamó y '+(fin.resultado==='CAMBIO_DATOS'?'confirmó con cambios':'confirmó')+' · '+esc(fin.quien)+' '+hora(fin)+'</span>'; extra=nota(fin); }
  else if(nc.length){ var u=nc[nc.length-1]; lla='<span style="color:#b45309">📵 llamó, no contesta ('+nc.length+(nc.length>1?' intentos':' intento')+') · '+esc(u.quien)+' '+hora(u)+'</span>'; extra=nota(u); }
  else lla='<span style="color:#c62828">⏳ no ha llamado</span>';
  return '<div style="'+st+'">💬 Mensaje: '+msj+'</div><div style="'+st+'">📞 Llamada: '+lla+'</div>'+extra;
}
/* 28-10: las mismas tres reglas que usan las filas de España/Portugal/Rumanía, compartidas con la bolita verde del menú */
function faltaEU(o){ return !nombreSirve(o.cli)?'nom':(!dirSirve(o.dir)?true:false); }
/* 18-10 James: la venta ya PAGADA y verificada por PayPal no espera la hora */
function esperaES(o){ return /PAGADO paypal /.test(o.nota||'')?0:o.creadoMs; }
/* id para "⚡ Soltar ya" en España/Portugal: inspector VERDE + cliente confirmó + sin falta de nombre/dirección */
function soltarIdES(o){ return (String(o.nivel||'').toUpperCase()==='VERDE'&&confirmadoES(o)&&!faltaEU(o))?String(o.id):''; }
/* 23-12 (James: "ese panel sigue demasiado lento"): medido en el PC, al abrir el panel esta función corría 9 VECES seguidas (cada
   carga que terminaba la volvía a llamar: ventas, huellas, las 6 confirmaciones…) = 3,4 s de pantalla trabada de los 4,8 s totales,
   y eso con la vista "Aprobación" sin estar en pantalla (en el celular, 3 a 5 veces más lento). Dos arreglos:
     1. Varias llamadas seguidas se JUNTAN en una sola, 80 ms después de la primera (renderAprobarPais programa; _renderAprobarPaisYa dibuja).
     2. Las BOLITAS del menú de países se calculan siempre (se ven desde cualquier vista), pero la TABLA solo se dibuja si la vista
        "Aprobación" está en pantalla; al entrar a la vista se dibuja ahí mismo (mostrarVista). */
var _rapTimer=null;
function renderAprobarPais(){ if(_rapTimer) return; _rapTimer=setTimeout(function(){ _rapTimer=null; _renderAprobarPaisYa(); },80); }
function vistaAprobarVisible(){ var v=document.getElementById('view-aprobar'); return !!(v&&v.classList.contains('act')); }
function _renderAprobarPaisYa(){
  var ch=document.getElementById('aprobChile'), ot=document.getElementById('aprobOtro'); if(!ch||!ot) return;
  document.querySelectorAll('#paisAprob .minitab').forEach(function(b){ b.classList.toggle('act',b.dataset.p===fPaisAprob); });
  /* PAGO PENDIENTE (anticipado sin comprobante todavía) no cuenta ni se puede aprobar */
  /* 12-11 James: las bolitas de México, Rumanía, Polonia, Guatemala y Colombia se quedaban en blanco desde el Resumen porque sus
     confirmaciones solo se consultaban al abrir la pestaña del país. Ahora se consultan desde cualquier vista, como España (cada 10 s). */
  /* 23-12: arranque escalonado: las 6 confirmaciones esperan a que _arranqueListo sea true (2 s después de abrir), para que las
     ventas, las páginas y las cajas lleguen primero. Después se piden como siempre. */
  if(window._arranqueListo!==false){ cargarConfES(); cargarConfRO(); cargarConfMX(); cargarConfPL(); cargarConfPE(); cargarLlamCO(); }
  /* 15-10 James: "si ya la pasé a Dudosa no debe contar como por aprobar, como en Chile": el número cuenta lo mismo que la pestaña Pendientes */
  var _dudC=dudSet();
  /* 20-10: cada país europeo con su contador (España y Portugal ya no se suman) */
  var pendDe=function(p){ return listaEU(p).filter(function(o){return !o.montado&&!esPagoPend(o)&&!esAprobado('es:'+o.id)&&!esRechazado('es:'+o.id)&&confirmadoES(o)&&!_dudC.has('es:'+o.id);}); };
  var pend=pendDe('ES'), pendPT=pendDe('PT');
  var nb=document.getElementById('numAprobES'); if(nb){ nb.textContent=pend.length; nb.style.display=pend.length?'':'none'; }
  var nbP=document.getElementById('numAprobPT'); if(nbP){ nbP.textContent=pendPT.length; nbP.style.display=pendPT.length?'':'none'; }
  /* 28-10 James: en el menú de países VERDE = inspector VERDE y ya cumplida la espera de una hora (las que aún dicen
     "faltan X min" no se pueden aprobar: no van en ninguna bolita); ROJA = las que faltan (pendientes que NO están en verde). */
  /* 28-10 (4ª vuelta): VERDE = las que puedes atender YA. España y Portugal ya tienen "⚡ Soltar ya" dentro de la hora
     (v=276), así que toda VERDE cuenta; Rumanía no tiene ese botón todavía, ahí solo cuentan las que ya pasaron la hora. */
  /* 28-10 (5ª vuelta, James: "Rumanía se puso para aprobar y no estaba en verde"): VERDE = la fila muestra "✓ Aprobar" o
     "⚡ Soltar ya" (sePuedeActuar, misma lógica que la celda). El inspector solo corre en Chile y España: en Portugal y Rumanía
     la venta queda verde cuando cumple la hora y se puede aprobar. ROJA = las pendientes que todavía no tienen botón. */
  var verdes=function(arr,pre){ return arr.filter(function(o){ return sePuedeActuar(pre+o.id,faltaEU(o),'',esperaES(o),pre==='es:'?soltarIdES(o):(pre==='mx:'?soltarIdMX(o):(pre==='gt:'?soltarIdPE(o):''))); }).length; };
  var rojas=function(arr,pre){ return arr.length-verdes(arr,pre); };
  var pnES=document.getElementById('pnNumES'); if(pnES) pnES.textContent=rojas(pend,'es:')||'';
  var pnPT=document.getElementById('pnNumPT'); if(pnPT) pnPT.textContent=rojas(pendPT,'es:')||'';
  var pvES=document.getElementById('pnVerdeES'); if(pvES) pvES.textContent=verdes(pend,'es:')||'';
  var pvPT=document.getElementById('pnVerdePT'); if(pvPT) pvPT.textContent=verdes(pendPT,'es:')||'';
  var nAct=fPais==='PT'?pendPT.length:pend.length;
  var bES=document.getElementById('badgeAprobarES'); if(bES){ bES.textContent=nAct; bES.style.display=(nAct&&esEU())?'':'none'; }
  /* 20-10: el contador de Rumanía, aparte (llave ro:) */
  var pendRO=ventasRO.filter(function(o){return !o.montado&&!esPagoPend(o)&&!esAprobado('ro:'+o.id)&&!esRechazado('ro:'+o.id)&&confirmadoRO(o)&&!_dudC.has('ro:'+o.id);});
  var nbRO=document.getElementById('numAprobRO'); if(nbRO){ nbRO.textContent=pendRO.length; nbRO.style.display=pendRO.length?'':'none'; }
  var pnRO=document.getElementById('pnNumRO'); if(pnRO) pnRO.textContent=rojas(pendRO,'ro:')||'';
  var pvRO=document.getElementById('pnVerdeRO'); if(pvRO) pvRO.textContent=verdes(pendRO,'ro:')||'';
  var bRO=document.getElementById('badgeAprobarRO'); if(bRO){ bRO.textContent=pendRO.length; bRO.style.display=(pendRO.length&&fPais==='RO')?'':'none'; }
  /* 28-10: el contador de México, aparte (llave mx:), como Rumanía. PAGO PENDIENTE no cuenta: va a "Esperando pago" */
  var pendMX=ventasMX.filter(function(o){return !o.montado&&!esPagoPend(o)&&!abonoPendMX(o)&&!cobMX(o)&&!esAprobado('mx:'+o.id)&&!esRechazado('mx:'+o.id)&&confirmadoMX(o)&&!_dudC.has('mx:'+o.id);});
  var nbMX=document.getElementById('numAprobMX'); if(nbMX){ nbMX.textContent=pendMX.length; nbMX.style.display=pendMX.length?'':'none'; }
  var pnMX=document.getElementById('pnNumMX'); if(pnMX) pnMX.textContent=rojas(pendMX,'mx:')||'';
  var pvMX=document.getElementById('pnVerdeMX'); if(pvMX) pvMX.textContent=verdes(pendMX,'mx:')||'';
  var bMX=document.getElementById('badgeAprobarMX'); if(bMX){ bMX.textContent=pendMX.length; bMX.style.display=(pendMX.length&&fPais==='MX')?'':'none'; }
  /* 03-11: el contador de Polonia, aparte (llave mx:), como Rumanía. PAGO PENDIENTE no cuenta: va a "Esperando pago" */
  var pendPL=ventasPL.filter(function(o){return !o.montado&&!esPagoPend(o)&&!esAprobado('pl:'+o.id)&&!esRechazado('pl:'+o.id)&&confirmadoPL(o)&&!_dudC.has('pl:'+o.id);});
  var nbPL=document.getElementById('numAprobPL'); if(nbPL){ nbPL.textContent=pendPL.length; nbPL.style.display=pendPL.length?'':'none'; }
  var pnPL=document.getElementById('pnNumPL'); if(pnPL) pnPL.textContent=rojas(pendPL,'pl:')||'';
  var pvPL=document.getElementById('pnVerdePL'); if(pvPL) pvPL.textContent=verdes(pendPL,'pl:')||'';
  var bPL=document.getElementById('badgeAprobarPL'); if(bPL){ bPL.textContent=pendPL.length; bPL.style.display=(pendPL.length&&fPais==='PL')?'':'none'; }
  /* 09-11: el contador de Perú, aparte (llave pe:), como Polonia. PAGO / ANTICIPO PENDIENTE no cuenta: va a "Esperando pago" */
  var pendPE=ventasPE.filter(function(o){return !o.montado&&!esPagoPend(o)&&!abonoPendPE(o)&&!esAprobado('gt:'+o.id)&&!esRechazado('gt:'+o.id)&&confirmadoPE(o)&&!_dudC.has('gt:'+o.id);});
  var nbPE=document.getElementById('numAprobPE'); if(nbPE){ nbPE.textContent=pendPE.length; nbPE.style.display=pendPE.length?'':'none'; }
  var pnPE=document.getElementById('pnNumPE'); if(pnPE) pnPE.textContent=rojas(pendPE,'gt:')||'';
  var pvPE=document.getElementById('pnVerdePE'); if(pvPE) pvPE.textContent=verdes(pendPE,'gt:')||'';
  var bPE=document.getElementById('badgeAprobarPE'); if(bPE){ bPE.textContent=pendPE.length; bPE.style.display=(pendPE.length&&fPais==='GT')?'':'none'; }
  /* 12-11 James: bolitas de COLOMBIA (llave co:). Misma lista que la pestaña Aprobación: página confirmada por el cliente
     (mensaje o llamada) o ventas del chat (Valentina / James), sin montar, sin pago ni abono pendiente, ni aprobadas, ni dudosas.
     VERDE = ya tiene botón Aprobar (sePuedeActuar, igual que la celda); ROJA = las que todavía no. */
  var pendCO=ventasCO.filter(function(o){ return !o.montado&&!esPagoPend(o)&&!/abono\s*pendiente/i.test(o.estado||'')&&!esAprobado('co:'+o.id)&&!esRechazado('co:'+o.id)&&!_dudC.has('co:'+o.id)&&(o.bot==='Valentina'||confirmadoCO(o.id,o)); })
    .concat((ordenes||[]).filter(function(o){ return o.loc==='CO'&&!o.montado&&o.rid&&!esAprobado('co:'+o.rid)&&!esRechazado('co:'+o.rid)&&!_dudC.has('co:'+o.rid); }).map(function(o){ return {id:String(o.rid),cli:o.cli,dir:o.dir,creadoMs:o.creadoMs,chat:true}; }));
  /* 13-11 James: "Colombia no marca el círculo verde cuando una venta ya se puede aprobar". La bolita mandaba soltarId vacío,
     así que dentro de la hora de espera salía roja aunque la celda ya mostraba "Aprobar" (el cliente confirmó por WhatsApp).
     Ahora usa soltarIdCO, igual que la celda y que España/México. */
  var verdesCO=pendCO.filter(function(o){ var falta=!nombreSirve(o.cli)?'nom':(!dirSirve(o.dir)?true:false); return sePuedeActuar('co:'+o.id,falta,'',(o.chat||llamadaOkCO(o.id))?0:o.creadoMs,o.chat?'':soltarIdCO({id:o.id},o)); }).length;
  var pnCO=document.getElementById('pnNumCO'); if(pnCO) pnCO.textContent=(pendCO.length-verdesCO)||'';
  var pvCO=document.getElementById('pnVerdeCO'); if(pvCO) pvCO.textContent=verdesCO||'';
  /* 23-12: hasta aquí las bolitas (siempre). La tabla de abajo solo si la vista "Aprobación" está en pantalla. */
  if(!vistaAprobarVisible()) return;
  if(fPaisAprob==='CL'){ ch.hidden=false; ot.hidden=true; return; }
  ch.hidden=true; ot.hidden=false;
  /* 20-10: Rumanía tiene SU rama; nunca cae en la de España */
  if(fPaisAprob==='RO'){ renderAprobarRO(ot); return; }
  /* 28-10: México también tiene SU rama (como Rumanía); nunca cae en la de España */
  if(fPaisAprob==='MX'){ renderAprobarMX(ot); return; }
  if(fPaisAprob==='PL'){ renderAprobarPL(ot); return; }   /* 03-11: Polonia, su propia rama */
  if(fPaisAprob==='GT'){ renderAprobarPE(ot); return; }   /* 09-11: Perú, su propia rama (nunca cae en la de Colombia) */
  if(fPaisAprob==='CO'){ renderAprobarCO(ot); return; }   /* 13-11: Colombia con las pestañas de Chile (renderAprobarCO) */
  /* 07-10 James: "que sea igual que Chile": pestañas Pendientes · Esperando confirmación · Esperando pago · Dudosas · Todas,
     y el botón ⚠ Dudosa / ↩ Pendiente para moverlas a mano (misma lista jaye_dud que Chile, con llave es:<id>). */
  var todasES=listaEU(fPaisAprob).filter(function(o){return !o.montado;});   /* 20-10: solo el país europeo elegido */
  var _dES=dudSet(), dudES=function(o){ return _dES.has('es:'+o.id); };
  var grES={
    pend:todasES.filter(function(o){return !esPagoPend(o)&&confirmadoES(o)&&!dudES(o);}),
    conf:todasES.filter(function(o){return !esPagoPend(o)&&!confirmadoES(o)&&!dudES(o);}),
    pago:todasES.filter(function(o){return esPagoPend(o);}),
    dud:todasES.filter(function(o){return !esPagoPend(o)&&dudES(o);}),
    todas:todasES };
  var fES=window._fAprobES||'pend'; if(!grES[fES]) fES='pend';
  var lista=grES[fES];
  var tabES=function(id,txt,col){ var n=grES[id].length;
    return '<button class="minitab'+(fES===id?' act':'')+'" onclick="window._fAprobES=\''+id+'\';renderAprobarPais()">'+txt+
      (col&&n?' <span style="background:'+col+';color:#fff;border-radius:999px;font-size:10.5px;font-weight:800;padding:0 6px;margin-left:4px">'+n+'</span>':'')+'</button>'; };
  var tabsES='<div class="minitabs" style="margin-top:8px">'+tabES('pend','Pendientes','#15803d')+tabES('conf','Esperando confirmación','#d97706')+
    tabES('pago','Esperando pago','#b45309')+tabES('dud','Dudosas','#c62828')+tabES('todas','Todas','')+'</div>';
  var vacioES={pend:'Nada por aprobar. 🎉',conf:'Nadie esperando confirmar.',pago:'Nadie esperando pagar.',dud:'Ninguna venta dudosa.',todas:'Sin ventas pendientes.'}[fES];
  /* 03-10 (James: "le doy clic y no me aparece la información de la venta, tiene que ser igual en
     todo el panel"): tocar la fila abre la MISMA ficha de venta que Chile y Colombia */
  window._aprobES=lista.map(function(o){ var web=/p[aá]gina/i.test(o.bot||'');
    return {esWeb:web, rid:o.id, cli:o.cli, tel:o.tel, prod:o.prod, cant:o.cant, precioNum:o.totalNum, precio:fmtEUR(o.totalNum),
      dir:o.dir, zona:o.zona, region:o.region, nota:o.nota||'', desde:'', revision:o.revision||'', nivel:o.nivel||'', fecha:o.fecha, hora:'', orden:o.creadoMs||o.orden||0,
      conf:true, abono:/abono pendiente/i.test(o.estado||''), montado:o.montado, ordenDropi:(String(o.estado||'').match(/#(\d+)/)||[])[1]||'',
      estado:o.estado||'', bot:web?'Página':'Carmen', loc:o.sub==='PT'?'PT':'ES', red:'', llave:'es:'+o.id, creadoMs:o.creadoMs, eur:true }; });
  /* 24-10 James ("si no nos damos cuenta, esos pedidos se quedan ahí y nunca salen… que me avise si no está montado"):
     aprobadas que quedaron CREADAS en Dropi PRO pero SIN CONFIRMAR (en "Nuevo"). El flujo de reintentos (Gqgi4smbrESNtmoh)
     las vuelve a confirmar cada 30 min y quita la marca cuando entran; mientras la marca siga, se avisan aquí arriba en rojo. */
  var trabES=listaEU(fPaisAprob).filter(function(o){ return o.montado && /SIN CONFIRMAR en Dropi PRO/.test(o.nota||''); });
  var avisoTrabES=trabES.length?'<div style="margin:10px 16px;padding:12px 14px;border-radius:10px;background:#fdecec;border:1px solid #e69a9a;border-left:6px solid #c62828">'
    +'<div style="font-weight:800;color:#a01818;font-size:13.5px;margin-bottom:6px">⛔ '+trabES.length+(trabES.length>1?' pedidos creados':' pedido creado')+' en Dropi PRO pero SIN CONFIRMAR: no salen hasta que se confirmen</div>'
    +trabES.map(function(o){ var n=String(o.nota||''), r=(n.match(/reintentos confirmar: (\d+)/)||[])[1];
        var mot=/timed out|tiempo/i.test(n)?'Dropi PRO no respondió a tiempo':'Dropi PRO no lo confirmó (revisar stock)';
        return '<div style="font-size:12.5px;color:#5b1111;margin:3px 0">• <b>'+esc(o.cli)+'</b> · '+esc(o.prod)+' · Dropi #'+esc((String(o.estado||'').match(/#(\d+)/)||[])[1]||'?')+' · '+esc(o.fecha)+' · '+mot+(r?' · '+r+' reintento'+(r==='1'?'':'s'):' · se reintenta solo cada 30 min')+'</div>'; }).join('')
    +'<div style="font-size:11.5px;color:#8c1d1d;margin-top:6px">Si sigue aquí después de 6 reintentos casi siempre es falta de stock o un teléfono que Dropi no acepta: se confirma a mano en Dropi PRO → Pedidos → Nuevos.</div></div>':'';
  ot.innerHTML='<div class="panel"><div class="tbl-head"><h2>'+(NOM_EU[fPaisAprob]||'España')+' · por aprobar</h2>'+
    (fPaisAprob==='PT'
      ?'<span style="font-size:12px;color:#8a93a0">Portugal va con su propia cuenta de Dropi PRO (86260), que todavía no está conectada: lo que apruebes aquí queda aprobado pero aún NO se crea solo en Dropi.</span>'
      :'<span style="font-size:12px;color:#8a93a0">Van a Dropi PRO, nunca a Dropi Chile. Lo que apruebes se crea solo en Dropi PRO (cada 5 min): contra reembolso con cobro, y el pago anticipado ya pagado SIN cobro.</span>')+tabsES+'</div>'+avisoTrabES+
    (lista.length?'<table><thead><tr><th>Cliente</th><th>País</th><th>Producto</th><th>Dirección</th><th>Cant.</th><th>Total</th><th>Aprobación</th></tr></thead><tbody>'+
      lista.map(function(o,ix){
        var k='es:'+o.id, falta=faltaEU(o);
        /* 13-10 (James: "el inspector igual que Chile"): la fila se pinta con el color del revisor y lleva el chip y el motivo */
        var _rv=REV[o.nivel]&&REV[o.nivel].fila?';background:'+REV[o.nivel].fila:'';
        /* 18-10 James ("apenas aparezca el pago me debe aparecer enseguida para aprobar, no esperar"): la venta ya PAGADA y
           verificada por PayPal no espera la hora: el cliente ya pagó, no hay cambio de idea que esperar */
        var _pagado=/PAGADO paypal /.test(o.nota||''), _ms=esperaES(o);
        return '<tr style="cursor:pointer'+_rv+'" onclick="verAprobES('+ix+')"><td><b>'+esc(o.cli)+'</b>'+huellaBadge(o.tel)+chipRev(_pagado?Object.assign({},o,{creadoMs:0}):o)+'<div style="font-size:11.5px;color:var(--ink-3)">'+esc(o.fecha)+' · +'+esc(o.tel)+'</div>'+motivoRev(o)+
          /* 04-10: el anticipado no "confirma": espera el pago (lo dice la píldora de pago) */
          (esWebES(o)&&!/pago:\s*pre/i.test(o.nota||'')?(confirmadoES(o)?'<div style="font-size:11.5px;color:#15803d;font-weight:700;margin-top:2px">✅ Confirmó</div>':'<div style="font-size:11.5px;color:#c62828;font-weight:700;margin-top:2px">⏳ Sin confirmar · '+esc(estadoConfES(o))+'</div>')
            /* 08-10 James ("y pones así que confirmó también"): la venta de Carmen el cliente la confirmó dentro del chat antes de registrarse */
            :(!esWebES(o)&&!/pago:\s*pre/i.test(o.nota||'')?'<div style="font-size:11.5px;color:#15803d;font-weight:700;margin-top:2px">✅ Confirmó en el chat</div>':''))+'</td>'+
          '<td><span class="flag flag-'+o.sub.toLowerCase()+'"></span> '+o.sub+'</td><td>'+esc(o.prod)+
          /* pago anticipado: Carmen manda el botón de PayPal y lee el comprobante; la página todavía no cobra */
          (/pago:\s*pre/i.test(o.nota)?pildoraPago(o):'')+pildoraMontaje(o,k)+
          (/canal:\s*whatsapp/i.test(o.nota)?'<div style="font-size:11px;color:var(--ink-3)">por WhatsApp (Carmen)</div>':'')+
          /* 06-11 James: la venta de redes dice de qué red vino, como en Chile */
          (redDeBot(o.bot)?' <span class="redchip red-'+redDeBot(o.bot)+'">'+redNombre(redDeBot(o.bot))+'</span>':'')+'</td>'+
          '<td>'+esc(o.dir)+'<div style="font-size:11.5px;color:var(--ink-3)">'+esc(o.zona)+(o.region&&o.region!=='—'?', '+esc(o.region):'')+'</div></td>'+
          '<td>'+esc(o.cant)+'</td><td>'+fmtEUR(o.totalNum)+'</td><td onclick="event.stopPropagation()">'+(esPagoPend(o)
            ?'<span style="font-size:12px;color:#b45309;font-weight:700">Esperando el pago</span><div style="font-size:11px;color:var(--ink-3)">se aprueba cuando llegue el comprobante</div>'
            /* 28-10 James: botón "⚡ Soltar ya" igual que Chile: inspector en VERDE + cliente confirmó + sin pago pendiente */
            :celdaAprob(k,'',o.id,falta,'',false,dudES(o),_ms,soltarIdES(o)))+'</td></tr>';
      }).join('')+'</tbody></table>'
      :'<div class="vacio" style="padding:22px">'+(CONF_ES?vacioES:'Cargando las confirmaciones de los clientes…')+'</div>')+'</div>';
}

/* ===== 26-10 (James): CIERRE DEL DÍA POR PAÍS · TOTALIZADOR LATAM/EUROPA · INDICADORES DE LÍNEA =====
   Ventas: las del rango elegido, con el día de cada país. Entregas, devoluciones y gasto de Meta: lo que trae
   la CAJA de cada país por el día que Dropi marcó (caja-jaye = Chile; caja-espana = España y Portugal;
   caja-rumania = Rumanía). Colombia no tiene caja todavía: va en 0 y se dice. Todo en pesos colombianos con
   la tasa del día; sin tasa no se suma nada. Las entregas son de pedidos de días anteriores: no cuadran con
   las ventas del mismo día, y así se explica abajo de la tabla. */
var CIUDAD_ZONA={'America/Santiago':'Chile','America/Bogota':'Bogotá','Europe/Madrid':'Madrid','Europe/Lisbon':'Lisboa','Europe/Bucharest':'Bucarest','America/Mexico_City':'Ciudad de México','Europe/Warsaw':'Varsovia','America/Guatemala':'Guatemala'};   /* 28-10: México */
/* 03-11: versión corta para las tarjetas compactas ("mié 4 nov · 00:02 Chile"): la larga se cortaba con puntos suspensivos */
function fechaPaisCorta(z){
  var d=new Date();
  return esc(d.toLocaleDateString('es-CL',{timeZone:z,weekday:'short',day:'numeric',month:'short'}).replace(/\./g,''))+' · <b>'+
    esc(d.toLocaleTimeString('es-CL',{timeZone:z,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}))+'</b> '+(CIUDAD_ZONA[z]||'');
}
function fechaPaisHtml(z){
  var d=new Date();
  return esc(d.toLocaleDateString('es-CL',{timeZone:z,weekday:'long',day:'numeric',month:'long'}))+' · <b>'+
    esc(d.toLocaleTimeString('es-CL',{timeZone:z,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}))+'</b> hora de '+(CIUDAD_ZONA[z]||'');
}
var CAJA_CL=null;
function cajaChile(cb){
  if(CAJA_CL&&Date.now()-CAJA_CL._pedido<120000){ cb(CAJA_CL.dias); return; }
  fetch(BASE+'/caja-jaye',{cache:'no-store'}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(j){
    var arr=(Array.isArray(j)?j:[j]).filter(function(x){ return x&&x.dia; });
    aplicarTasaHoy(arr,'clp');   /* 27-11: pesos chilenos a la tasa de hoy */
    CAJA_CL={dias:arr,_pedido:Date.now()}; cb(arr);
  }).catch(function(){ cb(CAJA_CL?CAJA_CL.dias:null); });
}
/* los días (AAAA-MM-DD) del rango elegido, con el calendario del país */
function diasDelRango(z){
  var hoy=_ymdZona(Date.now(),z);
  var lista=function(n,off){ var a=[]; for(var i=off+n-1;i>=off;i--) a.push(_ymdZona(inicioDia(i,z)+432e5,z)); return a; };
  if(R.tipo==='ayer') return lista(1,1);
  if(R.tipo==='7d')   return lista(7,0);
  if(R.tipo==='30d')  return lista(30,0);
  if(R.tipo==='mes')  return lista(+hoy.slice(8),0);
  if(R.tipo==='fechas'&&R.desde&&R.hasta){ var a=[],d=new Date(R.desde),h=new Date(R.hasta),g=0;
    while(d<=h&&g++<92){ a.push(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')); d.setDate(d.getDate()+1); } return a; }
  return [hoy];
}
function sumaCaja(arr,keys){
  aplicarTasaHoy(arr);   /* 27-11: Chile/México/Guatemala a la tasa de hoy */
  var s={entregas:0,entra:0,devoluciones:0,devol:0,meta:0,camila:0,sueldo:0,queda:0,hay:!!(arr&&arr.length),sinMeta:false};
  (arr||[]).forEach(function(x){ if(keys.indexOf(String(x.dia).slice(0,10))<0) return;
    /* 17-11 (James: "nunca me puedo confiar de sus números"): si la caja no pudo leer Meta ese día, llega meta=null
       (meta_sin_dato=true). Eso NO es un 0: se marca sinMeta y el resumen lo pinta en rojo "sin leer". */
    if(x.meta===null||x.meta_sin_dato===true) s.sinMeta=true;
    ['entregas','entra','devoluciones','devol','meta','camila','pendientes'].forEach(function(k){ s[k]+=Number(x[k])||0; }); });   /* 11-12: pendientes = entregados que Dropi PRO aún no tiene con cifra (no suman plata) */
  /* 02-11 (James): "mi sueldo quítalo, no lo calcules en ningún lado": ya no se resta */
  s.queda=s.entra-s.devol-s.meta-s.camila; return s;
}
function porDiaCaja(arr){ aplicarTasaHoy(arr); var m={}; (arr||[]).forEach(function(x){ m[String(x.dia).slice(0,10)]=x; }); return m; }
var _cierreSeq=0, _cajasCierre=null;
function renderCierre(){
  var box=document.getElementById('cierrePais'); if(!box||fPais!=='todos') return;
  if(!TASAS){ box.innerHTML='<div class="rp-aviso">Todavía no hay tasa de cambio del día: el cierre por país no se suma para no inventar cifras.</div>'; return; }
  if(_cajasCierre) pintarCierre(_cajasCierre);            /* con lo que ya hay, sin parpadeo; abajo se refresca */
  else box.innerHTML='<div class="rp-aviso">Armando el cierre por país (entregas, devoluciones y Meta de cada caja)…</div>';
  var seq=++_cierreSeq, C={};
  /* 23-12 (James: "ese panel sigue demasiado lento"): las 7 cajas se pedían EN FILA (Chile → España → Portugal → Rumanía → México →
     Polonia → Guatemala → Colombia) y la ganancia aparecía a los 9,4 s. Ahora se piden TODAS AL MISMO TIEMPO y se pinta cuando llega
     la última (~2,5 s). Mismos datos, misma suma, mismo pintarCierre. España y Portugal comparten /caja-espana (diasGananciaPais
     cuelga la segunda de la primera para no pedirla dos veces). */
  var pide=function(k,fn){ return new Promise(function(res){ try{ fn(function(v){ C[k]=v; res(); }); }catch(e){ C[k]=null; res(); } }); };
  Promise.all([
    pide('CL',cajaChile),
    pide('ES',function(cb){ diasGananciaPais('ES',cb); }),
    pide('PT',function(cb){ diasGananciaPais('PT',cb); }),
    pide('RO',function(cb){ diasGananciaPais('RO',cb); }),
    pide('MX',function(cb){ diasGananciaPais('MX',cb); }),   /* 28-10: México como Rumanía (si /caja-mexico no existe, llega vacía) */
    pide('PL',function(cb){ diasGananciaPais('PL',cb); }),   /* 03-11: Polonia */
    pide('GT',function(cb){ diasGananciaPais('GT',cb); }),   /* 09-11: Guatemala (antes Perú) */
    pide('CO',function(cb){ diasGananciaPais('CO',cb); })    /* 16-11: Colombia con su caja */
  ]).then(function(){ _cajasCierre=C; if(seq===_cierreSeq) pintarCierre(C); });
}
function pintarCierre(C){
  var box=document.getElementById('cierrePais'); if(!box||fPais!=='todos'||!TASAS) return;
  var T=totalesPais(), lbl=rangoTxt();
  var P=[
    {k:'CL',nom:'Chile',flag:'flag-cl',zona:ZONA_CL,reg:'LATAM',n:T.cl.n,vLoc:fmtCLP(T.cl.t)+' CLP',vCop:T.cl.t*TASAS.clp,caja:sumaCaja(C.CL,diasDelRango(ZONA_CO)),sin:C.CL?'':'la caja de Chile no respondió'},
    /* 16-11: Colombia con SU caja (/caja-colombia); sin respuesta va en 0 con "sin caja todavía" */
    {k:'CO',nom:'Colombia',flag:'flag-co',zona:ZONA_CO,reg:'LATAM',n:T.co.n,vLoc:fmtCOP(T.co.t)+' COP',vCop:T.co.t,caja:sumaCaja(C.CO,diasDelRango(ZONA_CO)),sin:(window.CAJA_CO_ERROR?'Colombia sin caja todavía':'')},
    /* 28-10: México como Rumanía, en LATAM; sin /caja-mexico va en 0 con "sin caja todavía" */
    {k:'MX',nom:'México',flag:'flag-mx',zona:ZONA_MX,reg:'LATAM',n:T.mx.n,vLoc:fmtMXN(T.mx.t),vCop:TASAS.mxn?T.mx.t*TASAS.mxn:0,caja:sumaCaja(C.MX,diasDelRango(ZONA_MX)),/* 30-10: México con su propia fecha (va 1 h detrás de Colombia) */sin:!TASAS.mxn?'sin tasa del peso mexicano':(window.CAJA_MX_ERROR?'México sin caja todavía':'')},
    /* 09-11: Perú en LATAM, con su fecha de Lima; sin /caja-peru va en 0 con "sin caja todavía" */
    {k:'GT',nom:'Guatemala',flag:'flag-gt',zona:ZONA_PE,reg:'LATAM',n:T.pe.n,vLoc:fmtPEN(T.pe.t),vCop:TASAS.gtq?T.pe.t*TASAS.gtq:0,caja:sumaCaja(C.GT,diasDelRango(ZONA_PE)),sin:!TASAS.gtq?'sin tasa del quetzal':(window.CAJA_PE_ERROR?'Guatemala sin caja todavía':'')},
    {k:'ES',nom:'España',flag:'flag-es',zona:ZONA_ES,reg:'EUROPA',n:T.es.n,vLoc:fmtEUR(T.es.t),vCop:T.es.t*TASAS.eur,caja:sumaCaja(C.ES,diasDelRango(ZONA_CO)),sin:''},
    {k:'PT',nom:'Portugal',flag:'flag-pt',zona:ZONA_PT,reg:'EUROPA',n:T.pt.n,vLoc:fmtEUR(T.pt.t),vCop:T.pt.t*TASAS.eur,caja:sumaCaja(C.PT,diasDelRango(ZONA_CO)),sin:''},
    {k:'RO',nom:'Rumanía',flag:'flag-ro',zona:ZONA_RO,reg:'EUROPA',n:T.ro.n,vLoc:fmtRON(T.ro.t),vCop:TASAS.ron?T.ro.t*TASAS.ron:0,caja:sumaCaja(C.RO,diasDelRango(ZONA_CO)),sin:!TASAS.ron?'sin tasa del leu':(window.CAJA_RO_ERROR?'la caja de Rumanía no está conectada':'')},
    /* 03-11: Polonia en EUROPA; sin /caja-polonia va en 0 con "sin caja todavía" */
    {k:'PL',nom:'Polonia',flag:'flag-pl',zona:ZONA_PL,reg:'EUROPA',n:T.pl.n,vLoc:fmtPLN(T.pl.t),vCop:TASAS.pln?T.pl.t*TASAS.pln:0,caja:sumaCaja(C.PL,diasDelRango(ZONA_CO)),sin:!TASAS.pln?'sin tasa del esloti':(window.CAJA_PL_ERROR?'Polonia sin caja todavía':'')}
  ];
  /* los negativos con el signo adelante del $ (fmtCOP daría "$-1.393.658") */
  var pesos=function(v){ return (v<0?'−':'')+fmtCOP(Math.abs(v)); };
  var cop=function(v){ return pesos(v)+' COP'; };
  var suma=function(arr){ var s={n:0,vCop:0,entregas:0,entra:0,devoluciones:0,devol:0,meta:0,bots:0,sueldo:0,queda:0};
    arr.forEach(function(p){ s.n+=p.n; s.vCop+=p.vCop; s.entregas+=p.caja.entregas; s.entra+=p.caja.entra; s.devoluciones+=p.caja.devoluciones; s.devol+=p.caja.devol; s.meta+=p.caja.meta; s.bots+=p.caja.camila; s.sueldo+=p.caja.sueldo; s.queda+=p.caja.queda; }); return s; };
  var LA=suma(P.filter(function(p){return p.reg==='LATAM';})), EU=suma(P.filter(function(p){return p.reg==='EUROPA';})), TT=suma(P);
  var cel=function(n,txt,cls){ return '<td'+(cls?' class="'+cls+'"':'')+'><span class="n">'+n+'</span>'+(txt?'<span class="cop">'+txt+'</span>':'')+'</td>'; };
  var vac=function(t){ return '<td class="vacio">'+t+'</td>'; };
  var fila=function(p){
    var c=p.caja, vacio=!c.entregas&&!c.devoluciones&&!c.meta&&!c.sinMeta;
    var fecha='<span class="fecha">'+fechaPaisHtml(p.zona).replace(' hora de ','<small>hora de ')+'</small></span>';
    return '<tr><td><span class="pais"><span class="flag '+p.flag+'"></span>'+p.nom+'</span></td><td>'+fecha+'</td>'+
      (p.n?cel(p.n,p.vLoc+' · ≈ '+cop(p.vCop)):vac('0 · todavía sin ventas'))+
      (vacio?vac(p.sin||'0 · Dropi no marcó nada ('+lbl+')'):
        cel(c.entregas,'entra '+cop(c.entra)+(c.pendientes?' <span style="color:var(--red)">· '+c.pendientes+' sin cifra todavía</span>':''))+
        (c.devoluciones?cel(c.devoluciones,'−'+cop(c.devol),'neg'):vac('0'))+
        /* 17-11: Meta sin leer va en ROJO, nunca como $0 */
        (c.sinMeta?cel('<span style="color:var(--red)">⚠ sin leer</span>','Meta no respondió','neg'):c.meta?cel(cop(c.meta),''):vac('$0'))+
        (c.camila?cel('−'+cop(c.camila),''):vac('—'))+
        cel(cop(c.queda),'',c.queda>=0?'pos':'neg'))+
      (vacio?'<td class="vacio">0</td><td class="vacio">$0</td><td class="vacio">—</td><td class="vacio">$0</td>':'')+'</tr>';
  };
  var filaSub=function(nom,paises,s,cls){
    return '<tr class="sub '+cls+'"><td>'+nom+'</td><td style="font-size:12px;color:var(--ink-2)">'+paises+'</td>'+
      cel(s.n,cop(s.vCop))+cel(s.entregas,'entra '+cop(s.entra))+cel(s.devoluciones,'−'+cop(s.devol),s.devoluciones?'neg':'')+
      cel(cop(s.meta),'')+cel(s.bots?'−'+cop(s.bots):'—','')+cel(cop(s.queda),'',s.queda>=0?'pos':'neg')+'</tr>';
  };
  var cab='<thead><tr><th>País</th><th>Fecha del país</th><th>Ventas</th><th>Entregas</th><th>Devoluciones</th><th>Gasto Meta</th><th>Bots</th><th>Te queda</th></tr></thead>';
  var pie=function(txt){ return '<tfoot><tr><td>TOTAL</td><td style="font-weight:500;color:var(--ink-3)">'+txt+'</td>'+
      '<td>'+TT.n+'<span class="cop">'+cop(TT.vCop)+'</span></td><td>'+TT.entregas+'<span class="cop">'+cop(TT.entra)+'</span></td>'+
      '<td style="color:var(--red)">'+TT.devoluciones+'<span class="cop">−'+cop(TT.devol)+'</span></td><td>'+cop(TT.meta)+'</td>'+
      '<td>'+(TT.bots?'−'+cop(TT.bots):'—')+'</td><td class="oro">'+cop(TT.queda)+'<span class="cop">te queda '+lbl+'</span></td></tr></tfoot>'; };
  /* 27-10 (James): una casilla con lo del MES (del 1 a hoy, fechas de Colombia), sin importar el rango elegido:
     cuánto llevas de sueldo y cuánto de ganancia (ya descontado todo: devoluciones, Meta, bots y sueldo) */
  var _hoyCO=_ymdZona(Date.now(),ZONA_CO), _diasMes=[];
  for(var _d=1;_d<=+_hoyCO.slice(8);_d++) _diasMes.push(_hoyCO.slice(0,8)+String(_d).padStart(2,'0'));
  /* 02-11 (James: "divídeme los números de Europa y los de Latinoamérica, y al final un total de todo"):
     el mes también se calcula por región (Latam = Chile + México con caja; Europa = España + Portugal + Rumanía + Polonia) */
  var mesDe=function(keys){ var m={queda:0}; keys.forEach(function(k){ var s=sumaCaja(C[k],_diasMes); m.queda+=s.queda; }); return m; };
  /* 27-11 (James): Colombia contaba en "ganancia hoy" pero NO en "ganancia del mes": faltaba 'CO' en esta lista */
  var MES_LA=mesDe(['CL','CO','MX','GT']), MES_EU=mesDe(['ES','PT','RO','PL']), MES={queda:MES_LA.queda+MES_EU.queda};
  /* 29-11 (James: "¿por qué marcaba 29 millones y subió a 31?" y no había con qué comparar): cada vez que el panel calcula la cifra
     del mes se guarda, por país, tal como se vio (fin_resumen_historial, vía /resumen-historial). Una vez cada 10 min por aparato. */
  try{
    var _hT=Number(localStorage.getItem('jaye_hist_t')||0);
    if(Date.now()-_hT>10*60*1000){
      var _filas=['CL','CO','MX','GT','ES','PT','RO','PL'].map(function(k){ var sm=sumaCaja(C[k],_diasMes); return sm.hay?{pais:k,dias:(C[k]||[]).filter(function(x){return _diasMes.indexOf(String(x.dia).slice(0,10))>=0;}).length,entregas:sm.entregas,entra:Math.round(sm.entra),devoluciones:sm.devoluciones,devol:Math.round(sm.devol),meta:Math.round(sm.meta),bots:Math.round(sm.camila),queda:Math.round(sm.queda),sin_meta:!!sm.sinMeta}:null; }).filter(Boolean);
      if(_filas.length){ localStorage.setItem('jaye_hist_t',String(Date.now()));
        fetch(BASE+'/resumen-historial',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({aparato:(navigator.userAgent||'').slice(0,60),mes:_hoyCO.slice(0,7),tasa_eur:TASAS&&TASAS.eur||null,tasa_clp:TASAS&&TASAS.clp||null,tasa_fuente:TASAS&&TASAS.fuente||null,total:MES.queda,paises:_filas})}).catch(function(){});
      }
    }
  }catch(e){}
  var _nomMes=new Date().toLocaleDateString('es-CO',{timeZone:ZONA_CO,month:'long'});
  /* 17-11: en "Gasto Meta" un país cuya caja no pudo leer Meta sale en rojo "⚠ sin leer" en vez de desaparecer de la lista */
  var det=function(campo,fmt,reg){ return P.filter(function(p){return (!reg||p.reg===reg)&&(p.caja[campo]||(campo==='meta'&&p.caja.sinMeta));}).map(function(p){ if(campo==='meta'&&p.caja.sinMeta) return '<span style="color:var(--red)">'+p.nom+' ⚠ sin leer</span>'; return p.nom+' '+(fmt?fmt(p.caja[campo]):p.caja[campo]); }).join(' · ')||'—'; };
  /* 02-11 (James: "tarjetas más pequeñas; el resumen de Latam ahí mismo en su cuadro, el de Europa abajo del suyo,
     y arriba el totalizado"): tarjetas chicas (cp-mini) que se meten en los huecos que deja renderPaisTab:
     cpMiniTT arriba (total Latam + Europa), cpMiniLA dentro del cuadro LATAM y cpMiniEU dentro del cuadro EUROPA.
     Bots y sueldo solo existen en Chile (Latam y total). Las ventas de cada región ya van en su cabecera. */
  /* 02-11 James: "las tarjetas no tienen el mismo tamaño": todas llevan la línea de detalle (vacía si no hay) con alto fijo de 2 renglones */
  /* 03-11 (James): 'las entregas de Chile aparte y las de México aparte, con su valor': cada país con caja, aunque vaya en 0 */
  /* 03-11 James: "nunca una abajo de otra, horizontal, para que la tarjeta no se vea tan grande" (v=309): los países en una sola línea */
  var detPais=function(n,v,reg){ return P.filter(function(p){ return (!reg||p.reg===reg)&&p.caja.hay; }).map(function(p){ return '<b>'+p.nom+'</b> '+(Number(p.caja[n])||0)+' · '+cop(p.caja[v]||0); }).join(' &nbsp;·&nbsp; ')||'—'; };
  /* 03-11 James (v=310): "lo que entra de plata ponlo arriba, al lado del número, horizontal; y el detalle en letra clara que no lo alcanzo a ver":
     lado = texto que va junto al número grande (el total en COP); m = la línea de países, ahora en letra clara (.cp-mini .meta) */
  var mini=function(l,v,m,cls,rojo,lado){ return '<div class="cp-mini'+(cls?' '+cls:'')+'"><div class="lbl">'+l+'</div><div class="fila"><span class="val"'+(rojo?' style="color:var(--red)"':'')+'>'+v+'</span>'+(lado?'<span class="lado">'+lado+'</span>':'')+'</div><div class="meta">'+(m||'')+'</div></div>'; };
  /* 02-11 (James): los bots se cobran en TODOS los países (33 COP por mensaje recibido, como Camila: Carmen, Inês e Ioana vienen
     en msgs de sus cajas); el sueldo ya no existe en ningún lado. */
  /* 02-11 (James: "ya no me totalices los dos"): la ganancia de hoy y la del mes van ARRIBA de cada pestaña (cpGanRango/cpGanMes
     de la región elegida) y las tarjetas chicas quedan con lo operativo: entregas, devoluciones, Meta y bots */
  var minis=function(S,M,reg){
    /* 03-11 (James: 'no estás contando la entrega de México'): entregas y devoluciones dicen cuántas pone cada país, como Meta y bots */
    /* 03-11 James (v=312): "las salidas de plata en rojo": la línea de países va dorada en Entregas (entra) y roja en devoluciones, Meta y bots (sale) */
    return mini('Entregas '+lbl,S.entregas,detPais('entregas','entra',reg),'',false,'entra '+cop(S.entra))+
      mini('Devoluciones '+lbl,S.devoluciones,detPais('devoluciones','devol',reg),'sale',true,'−'+cop(S.devol))+
      mini('Gasto Meta '+lbl,pesos(S.meta),det('meta',pesos,reg),'sale')+
      mini('Bots',S.bots?'−'+pesos(S.bots):'—',det('camila',pesos,reg),'sale');
  };
  var pon=function(id,h){ var e=document.getElementById(id); if(e) e.innerHTML=h; };
  pon('cpMiniLA',minis(LA,MES_LA,'LATAM')); pon('cpMiniEU',minis(EU,MES_EU,'EUROPA')); pon('cpMiniTT',minis(TT,MES,''));
  var gan=function(id,v){ var e=document.getElementById(id); if(e){ e.textContent=pesos(v); e.classList.toggle('neg',v<0); } };
  var regSel='LATAM'; try{ var _r=localStorage.getItem('jaye_reg_res'); if(_r==='EUROPA'||_r==='TOTAL') regSel=_r; }catch(e){}
  var S_=regSel==='TOTAL'?TT:regSel==='EUROPA'?EU:LA, M_=regSel==='TOTAL'?MES:regSel==='EUROPA'?MES_EU:MES_LA;
  gan('cpGanRango',S_.queda); gan('cpGanMes',M_.queda); pon('cpGanMesNom',esc(_nomMes));
  var html=
    '<div class="cp-card" style="padding-bottom:6px"><div class="tbl-head"><h2>Indicadores</h2><span class="s" id="cpGrafSub"></span></div>'+
      '<div class="cp-graf"><div><div class="tt">Te queda por día · Latam vs Europa</div><div class="g" id="cpG1"></div></div>'+
      '<div><div class="tt">Entregado · gasto Meta · devoluciones</div><div class="g" id="cpG2"></div></div></div></div>'+
    '<div class="cp-card"><div class="tbl-head"><h2>Totalizador · Latam y Europa</h2><span class="s">Latam = Chile + Colombia + México + Guatemala · Europa = España + Portugal + Rumanía + Polonia · todo en pesos colombianos</span></div>'+
      '<table class="cp-tabla"><thead><tr><th>Región</th><th>Países</th><th>Ventas</th><th>Entregas</th><th>Devoluciones</th><th>Gasto Meta</th><th>Bots</th><th>Te queda</th></tr></thead><tbody>'+
      filaSub('🌎 LATAM','Chile · Colombia · México · Guatemala',LA,'latam')+filaSub('🌍 EUROPA','España · Portugal · Rumanía · Polonia',EU,'eu')+'</tbody>'+pie('Latam + Europa')+'</table></div>'+
    '<div class="cp-card"><div class="tbl-head"><h2>Cierre '+lbl+' por país</h2><span class="s">la fecha la pone Colombia y cada país muestra ese día con su hora · subtotal por región · total en pesos colombianos</span></div>'+
      '<table class="cp-tabla">'+cab+'<tbody>'+
      P.filter(function(p){return p.reg==='LATAM';}).map(fila).join('')+filaSub('🌎 LATAM','Chile + Colombia + México + Guatemala',LA,'latam')+
      P.filter(function(p){return p.reg==='EUROPA';}).map(fila).join('')+filaSub('🌍 EUROPA','España + Portugal + Rumanía + Polonia',EU,'eu')+
      '</tbody>'+pie('en pesos colombianos')+'</table>'+
      '<div class="cp-nota"><b>Cómo se cuenta cada columna:</b> <b>Ventas</b> = pedidos de esas fechas (las pone Colombia), cada país de 00:00 a 24:00 de su hora. '+
      '<b>Entregas</b> y <b>Devoluciones</b> = lo que Dropi marcó en esos días (son pedidos de días anteriores; por eso no cuadran con las ventas del mismo día). '+
      '"Entra" es lo que liquida Dropi ya descontados costo del producto y flete. <b>Gasto Meta</b> = gasto de las campañas por día, repartido por país según el nombre de la campaña. '+
      '<b>Bots</b> = 33 pesos por cada mensaje que recibe el bot de cada país (Camila, Carmen, Inês, Ioana, Zofia). <b>Devoluciones</b> en Europa = la logística que Dropi PRO cobró al confirmar cada pedido rehusado. '+
      '<b>Te queda</b> = entra − devoluciones − Meta − bots. Al cambiar el rango de arriba, todo esto cambia con él.</div></div>';
  box.innerHTML=html;
  pintarCierreGraf(C);
}
function pintarCierreGraf(C){
  var g1=document.getElementById('cpG1'), g2=document.getElementById('cpG2'); if(!g1||!g2||typeof echarts==='undefined') return;
  /* con Hoy o Ayer una línea de un punto no dice nada: se muestran los últimos 14 días */
  var corto=(R.tipo==='hoy'||R.tipo==='ayer'), Rsave=R;
  if(corto) R={tipo:'fechas',desde:inicioDia(13,ZONA_CO),hasta:inicioDia(0,ZONA_CO)};
  var dias=diasDelRango(ZONA_CO); R=Rsave;   /* 27-10: las fechas las pone Colombia; cada caja trae el día de su país */
  var sub=document.getElementById('cpGrafSub'); if(sub) sub.textContent=(corto?'últimos 14 días':rangoTxt())+' · por día · en millones de pesos colombianos';
  var m={CL:porDiaCaja(C.CL),ES:porDiaCaja(C.ES),PT:porDiaCaja(C.PT),RO:porDiaCaja(C.RO),MX:porDiaCaja(C.MX),PL:porDiaCaja(C.PL),GT:porDiaCaja(C.GT)};   /* 09-11: + Perú (LATAM) */   /* 28-10: México (LATAM) */
  var v=function(k,d,campo){ var x=m[k][d]; return x?(Number(x[campo])||0):0; };
  var q=function(k,d){ var x=m[k][d]; return x?(Number(x.entra)||0)-(Number(x.devol)||0)-(Number(x.meta)||0)-(Number(x.camila)||0):0; };
  var M=function(n){ return Math.round(n/1e4)/100; };
  var latam=dias.map(function(d){ return M(q('CL',d)+q('MX',d)+q('GT',d)); }), europa=dias.map(function(d){ return M(q('ES',d)+q('PT',d)+q('RO',d)+q('PL',d)); });
  var total=latam.map(function(x,i){ return Math.round((x+europa[i])*100)/100; });
  var sumD=function(campo){ return dias.map(function(d){ return M(['CL','ES','PT','RO','MX','PL','GT'].reduce(function(a,k){ return a+v(k,d,campo); },0)); }); };
  var ejeX=dias.map(function(d){ return d.slice(8)+'/'+d.slice(5,7); });
  var oscuro=document.documentElement.getAttribute('data-theme')==='dark';
  var base={grid:{left:48,right:14,top:30,bottom:26},textStyle:{fontFamily:'Inter'},tooltip:{trigger:'axis',valueFormatter:function(x){ return x+' M'; }},
    legend:{top:0,left:10,itemWidth:14,textStyle:{fontSize:11.5,color:oscuro?'#ffffff':'#5b6573'}},   /* 01-11: en oscuro, letras blancas */
    xAxis:{type:'category',data:ejeX,axisLine:{lineStyle:{color:oscuro?'#2a3344':'#e9ebf0'}},axisTick:{show:false},axisLabel:{color:oscuro?'#d5dce8':'#98a1b0',fontSize:11}},
    yAxis:{type:'value',splitLine:{lineStyle:{color:oscuro?'#222a3b':'#eef0f4'}},axisLabel:{color:oscuro?'#d5dce8':'#98a1b0',fontSize:11,formatter:function(x){ return x+' M'; }}}};
  var linea=function(nombre,datos,color,ancho){ return {name:nombre,type:'line',data:datos,smooth:true,symbol:'circle',symbolSize:5,lineStyle:{width:ancho||2,color:color},itemStyle:{color:color}}; };
  var i1=echarts.getInstanceByDom(g1)||echarts.init(g1), i2=echarts.getInstanceByDom(g2)||echarts.init(g2);
  i1.setOption(Object.assign({},base,{series:[linea('Total',total,'#c9a227',3),linea('Latam',latam,'#3056c9'),linea('Europa',europa,'#179f6b')]}),true);
  i2.setOption(Object.assign({},base,{series:[linea('Entregado',sumD('entra'),'#179f6b'),linea('Gasto Meta',sumD('meta'),'#7c4dd8'),linea('Devoluciones',sumD('devol'),'#e0444b')]}),true);
  _vigilarTamano(g1); _vigilarTamano(g2);   /* 06-11: redibujar solos cuando el cuadro cambie de ancho */
}

(function(){
  document.querySelectorAll('#segPais .minitab').forEach(function(b){ b.addEventListener('click',function(){ irPais(b.dataset.p); }); });
  document.querySelectorAll('#paisAprob .minitab').forEach(function(b){ b.addEventListener('click',function(){ fPaisAprob=b.dataset.p; renderAprobarPais(); }); });
  fPaisAprob=(fPais==='todos')?'CL':fPais;
  aplicarPaisMenu(); cargarTasas(); cargarTasasDia(); renderPaisTab(); renderAprobarPais();
  if(vistaActual()==='resumen'){ var vt=document.getElementById('vtitle'); if(vt) vt.textContent=NOM_PAIS[fPais]||NOM_PAIS.todos; }
})();

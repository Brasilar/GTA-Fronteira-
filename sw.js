/* Guarda o jogo no aparelho: depois da primeira visita, o link abre mesmo sem internet. */
const CACHE='fronteira-v1';
const PAGINA=new URL('index.html',self.registration.scope).href;
async function atualiza(){
  const r=await fetch(PAGINA,{cache:'no-cache'});
  if(r.ok){
    const c=await caches.open(CACHE);
    /* copia sem a marca de redirecionamento, que o navegador recusa ao abrir a pagina */
    await c.put(PAGINA,new Response(await r.clone().blob(),{status:200,headers:r.headers}));
  }
  return r;
}
self.addEventListener('install',e=>{e.waitUntil(atualiza().then(r=>{if(!r.ok)throw new Error(r.status)}));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),limpa=u.origin+u.pathname;
  if(e.request.method!=='GET'||(limpa!==PAGINA&&limpa!==self.registration.scope))return;
  const nova=atualiza();
  e.waitUntil(nova.catch(()=>{}));
  e.respondWith(caches.match(PAGINA).then(guardada=>guardada||nova));
});

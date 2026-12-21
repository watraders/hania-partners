// Shared by all three pages: posts a form to the Netlify function. Never blocks the visitor.
window.haniaSend=function(data){
  var p=new URLSearchParams(location.search);
  data.source=[p.get('ref')&&('ref='+p.get('ref')),p.get('utm_source')&&('utm_source='+p.get('utm_source')),p.get('utm_campaign')&&('utm_campaign='+p.get('utm_campaign')),document.referrer&&('from '+document.referrer)].filter(Boolean).join(' | ')||'direct';
  try{return fetch('/api/apply',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),keepalive:true}).catch(function(){});}catch(e){}
};

// One builder for every Sign up button. Tags the signup as coming from the partner site,
// and passes through a partner's ?ref code when the visitor arrived with a valid one.
window.haniaSignup=function(door){
  var u='https://hania.ai/console/?plan=free&utm_source=partners&utm_medium=partner-site&utm_campaign='+encodeURIComponent(door);
  var ref=new URLSearchParams(location.search).get('ref');
  return ref&&/^[a-z0-9-]{3,32}$/.test(ref)?u+'&ref='+ref:u;
};

// Keep a partner's valid ?ref on links between the site's own pages, so the code survives a click.
window.haniaKeepRef=function(links){
  var ref=new URLSearchParams(location.search).get('ref');
  if(!ref||!/^[a-z0-9-]{3,32}$/.test(ref))return;
  for(var i=0;i<links.length;i++){var h=links[i].getAttribute('href');if(h&&!/[?&]ref=/.test(h))links[i].setAttribute('href',h+(h.indexOf('?')<0?'?':'&')+'ref='+ref);}
};
if(typeof document!=='undefined'&&document.querySelectorAll)window.haniaKeepRef(document.querySelectorAll('a[href$=".html"],a[href*=".html?"]'));

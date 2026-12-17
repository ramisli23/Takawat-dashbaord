
(function(){
'use strict';
var F=window.TW_FACTS, FIGS=window.TW_FIGS||{};
var fr=function(x,d){return Number(x).toLocaleString('fr-FR',{minimumFractionDigits:d||0,maximumFractionDigits:d||0});};
var sig=function(x){ if(x>=100) return fr(x,0); if(x>=10) return fr(x,1); if(x>=1) return fr(x,2); if(x>=0.01) return fr(x,3); return fr(x,4); };
var $=function(s,r){return (r||document).querySelector(s);}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
var FAM={classic:['#00b894','Modèles classiques'],text:['#257de0','Texte (chatbots)'],image:['#f47230','Images'],video:['#6a4ce2','Vidéo'],agentic:['#ee7fac','Agents IA']};

/* progress bar + nav highlight + reveal */
var bar=$('#progress');
window.addEventListener('scroll',function(){var h=document.documentElement;bar.style.width=(100*h.scrollTop/(h.scrollHeight-h.clientHeight))+'%';},{passive:true});
var links=$$('.top nav a'), secs=links.map(function(a){return $(a.getAttribute('href'));});
var navIO=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id);});}});},{rootMargin:'-40% 0px -55% 0px'});
secs.forEach(function(s){if(s)navIO.observe(s);});
$$('.card,.chart,.story-list>div,.callout').forEach(function(el){el.classList.add('reveal');});
var revIO=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');revIO.unobserve(e.target);}});},{threshold:.08});
$$('.reveal').forEach(function(el){revIO.observe(el);});

/* count-up */
function countUp(el){var to=parseFloat(el.getAttribute('data-count').replace(',','.')),d=+el.getAttribute('data-dec')||0,t0=null;
  function step(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/1100),e=1-Math.pow(1-p,3);el.textContent=fr(to*e,d);if(p<1)requestAnimationFrame(step);}requestAnimationFrame(step);}
var cuIO=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){countUp(e.target);cuIO.unobserve(e.target);}});});
$$('[data-count]').forEach(function(el){cuIO.observe(el);});

/* hero dots = 1 phone charge */
(function(){var n=Math.round(F.phone_wh/F.tasks.filter(function(t){return t.id==='chat_short';})[0].central),box=$('#dots'),cols=13;
  for(var i=0;i<n;i++){var d=document.createElement('i');if(i===0)d.className='first';box.appendChild(d);}
  var k=0;function fill(){var all=box.children;if(k<all.length){all[k].classList.add('on');k++;setTimeout(fill,35);}}setTimeout(fill,500);})();

/* ladder */
(function(){
  var T=F.tasks,min=T[0].central,max=T[T.length-1].central,lm=Math.log10(min),lx=Math.log10(max),box=$('#ladder'),E=F.eq;
  var fams={};T.forEach(function(t){fams[t.family]=1;});
  $('#ladderLegend').innerHTML=Object.keys(fams).map(function(f){var c=FAM[f]||['#888',f];return '<span><i style="background:'+c[0]+'"></i>'+c[1]+'</span>';}).join('');
  var eqBox=$('#equiv');
  function showEq(t){var w=t.central;eqBox.innerHTML=[
    [sig(w/F.phone_wh),'charge(s) de smartphone'],
    [sig(w/E.led_wh_h*60),'minutes d\'une ampoule LED de 10 W'],
    [sig(w/E.ebike_wh_km*1000),'mètres en vélo électrique'],
    [sig(w/E.google_wh),'recherches Google (chiffre 2009)']].map(function(r){return '<div class="eqc"><b>'+r[0]+'</b><span>'+r[1]+'</span></div>';}).join('');
    $$('.lrow',box).forEach(function(r){r.classList.toggle('sel',r.getAttribute('data-id')===t.id);});}
  T.forEach(function(t){var c=(FAM[t.family]||['#888'])[0],w=Math.max(1.5,(Math.log10(t.central)-lm)/(lx-lm)*100),r=document.createElement('div');
    r.className='lrow';r.tabIndex=0;r.setAttribute('role','listitem');r.setAttribute('data-id',t.id);
    r.innerHTML='<div class="lname">'+t.fr+'</div><div class="ltrack"><div class="lbar" style="background:'+c+'" data-w="'+(w*0.82)+'"></div><div class="lval">'+sig(t.central)+' Wh</div></div>';
    r.addEventListener('mouseenter',function(){showEq(t);});r.addEventListener('focus',function(){showEq(t);});r.addEventListener('click',function(){showEq(t);});box.appendChild(r);});
  showEq(T.filter(function(t){return t.id==='chat_short';})[0]);
  new IntersectionObserver(function(es,o){if(es[0].isIntersecting){$$('.lbar',box).forEach(function(b,i){setTimeout(function(){b.style.width=b.getAttribute('data-w')+'%';},i*45);});o.disconnect();}},{threshold:.15}).observe(box);
})();

/* GIF */
(function(){var fig=$('.chart.gif');if(F.gif){$('#gifimg').src='assets/echelle.gif';}else{fig.hidden=true;}})();

/* Plotly rendering (lazy) */
var FONT='Inter, system-ui, sans-serif';
function render(el){
  if(el.getAttribute('data-done'))return;var id=el.getAttribute('data-fig'),f=FIGS[id];
  if(!f){el.textContent='Graphique indisponible.';return;}
  if(!window.Plotly){el.innerHTML='<p style="padding:24px;color:#55657d">Graphique interactif indisponible : la bibliothèque Plotly n\'a pas pu être chargée (connexion Internet requise).</p>';return;}
  el.setAttribute('data-done','1');
  var lay=JSON.parse(JSON.stringify(f.layout||{}));
  lay.paper_bgcolor='rgba(0,0,0,0)';lay.plot_bgcolor='rgba(0,0,0,0)';lay.autosize=true;lay.height=+el.getAttribute('data-h')||480;
  lay.font=Object.assign({},lay.font,{family:FONT,size:13,color:'#12213a'});
  var m=lay.margin||{};m.t=(lay.updatemenus&&lay.updatemenus.length)?Math.max(m.t||0,40):30;m.r=Math.min(m.r||20,40);lay.margin=m;
  if(window.innerWidth<700){lay.margin.l=Math.min(lay.margin.l||50,110);}
  var cfg={responsive:true,displaylogo:false,displayModeBar:'hover',modeBarButtonsToRemove:['sendDataToCloud','lasso2d','select2d']};
  window.Plotly.newPlot(el,{data:JSON.parse(JSON.stringify(f.data)),layout:lay,frames:f.frames||[],config:cfg});
}
var plIO=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){render(e.target);}});},{rootMargin:'250px'});
function observePlots(){$$('.plot').forEach(function(el){if(el.closest('.panel')||el.closest('details'))return;plIO.observe(el);});}
$$('details.more').forEach(function(d){d.addEventListener('toggle',function(){if(d.open)$$('.plot',d).forEach(render);});});

/* 3D tabs */
var TABS=[
 ['s3d_tokens','Nuage : tokens × énergie','Chaque point est une estimation. Plus il est haut, plus l\'énergie est grande ; les couleurs sont les types d\'usage.','Plus on lit et on écrit de tokens (morceaux de mots), plus l\'énergie monte — mais pas de façon régulière : le modèle et la méthode comptent aussi.'],
 ['s3d_rotate','Rotation automatique','Le même nuage de points, qui tourne tout seul (appuyez sur ▶ / ⏸).','Pratique pour voir la forme d\'ensemble sans manipuler la souris.'],
 ['s3d_surf','Surface : usage × taille du prompt','Une « montagne » : la hauteur est l\'énergie médiane (échelle log) pour chaque usage et taille de demande.','Plus la demande est longue, plus la surface monte ; le raisonnement est le plus haut.'],
 ['s3d_co2','Surface : CO₂ par usage et pays','La hauteur est le CO₂e émis par unité d\'usage, pour chaque pays.','On voit deux effets à la fois : l\'usage (un sens) et le pays (l\'autre sens). Les deux se multiplient.'],
 ['s3d_params','Taille du modèle','Chaque point est un modèle dont la taille est connue (en milliards de paramètres).','Les gros modèles consomment plus : la tendance monte de gauche à droite.'],
 ['s3d_usage','Votre usage → kWh par an','Une surface qui montre l\'énergie annuelle selon le nombre de chats courts et de réponses « qui réfléchissent » par jour.','Les questions qui réfléchissent comptent bien plus : la surface monte plus vite dans leur direction.'],
 ['s3d_clust','Familles de textes','Les estimations regroupées automatiquement par leurs descriptions (analyse de texte).','Les groupes correspondent aux types de demandes : courte, moyenne, longue, raisonnement…'],
 ['s3d_macro','Data centers : années × séries','La trajectoire de l\'électricité des data centers selon plusieurs sources.','Les courbes montent ensemble : la croissance est l\'enjeu majeur.']
];
(function(){
  var tabs=$('#tabs3d'),panels=$('#panels3d');
  TABS.forEach(function(t,i){if(!FIGS[t[0]])return;
    var b=document.createElement('button');b.className='tab';b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-selected',i===0);b.textContent=t[1];b.setAttribute('data-i',i);tabs.appendChild(b);
    var p=document.createElement('div');p.className='panel';p.setAttribute('role','tabpanel');p.hidden=i!==0;p.setAttribute('data-i',i);
    p.innerHTML='<div class="why"><div><b>Ce que l\'on voit.</b> '+t[2]+'</div><div><b>Ce qu\'il faut en retenir.</b> '+t[3]+'</div></div><figure class="chart"><div class="plot" data-fig="'+t[0]+'" data-h="620"></div></figure>';panels.appendChild(p);});
  tabs.addEventListener('click',function(e){var b=e.target.closest('.tab');if(!b)return;var i=b.getAttribute('data-i');
    $$('.tab',tabs).forEach(function(x){x.setAttribute('aria-selected',x===b);});
    $$('.panel',panels).forEach(function(p){var on=p.getAttribute('data-i')===i;p.hidden=!on;if(on){var pl=$('.plot',p);render(pl);if(window.Plotly&&pl.getAttribute('data-done'))setTimeout(function(){window.Plotly.Plots.resize(pl);},50);}});});
  var first=$('.panel:not([hidden]) .plot',panels);if(first){new IntersectionObserver(function(es,o){if(es[0].isIntersecting){render(first);o.disconnect();}},{rootMargin:'250px'}).observe(first);}
})();

/* simulator */
(function(){
  var T={};F.tasks.forEach(function(t){T[t.id]=t;});
  var ACT=[['chat_short','Questions courtes','un message simple à un chatbot',200,20],['chat_reasoning','Réponses « qui réfléchissent »','maths, code, analyse',50,3],
           ['long_document','Longs documents analysés','résumer un PDF, un rapport',20,1],['image_generation','Images générées','une illustration',50,2],
           ['video_generation','Courtes vidéos générées','quelques secondes',10,0],['agentic_coding_session','Sessions de code avec un agent IA','un agent qui travaille seul',5,0]].filter(function(a){return T[a[0]];});
  var PRE={'Curieux':{chat_short:10,chat_reasoning:1},'Étudiant':{chat_short:20,chat_reasoning:3,long_document:1,image_generation:2},
           'Créateur':{chat_short:10,image_generation:10,video_generation:3},'Développeur + agents':{chat_short:20,chat_reasoning:3,long_document:1,image_generation:2,agentic_coding_session:1}};
  var COL=['#257de0','#f47230','#00b894','#6a4ce2','#ee7fac','#f2a600'];
  var sl=$('#sliders'),vals={},sel=$('#country');
  ACT.forEach(function(a,i){vals[a[0]]=a[4];var d=document.createElement('div');d.className='srow';
    d.innerHTML='<label for="s_'+a[0]+'">'+a[1]+' <span id="v_'+a[0]+'">'+a[4]+'</span></label><small>'+a[2]+' · '+sig(T[a[0]].central)+' Wh chacun</small><input id="s_'+a[0]+'" type="range" min="0" max="'+a[3]+'" value="'+a[4]+'">';
    sl.appendChild(d);d.querySelector('input').addEventListener('input',function(e){vals[a[0]]=+e.target.value;$('#v_'+a[0]).textContent=e.target.value;$$('.chip').forEach(function(c){c.classList.remove('on');});calc();});});
  F.countries.forEach(function(c){var o=document.createElement('option');o.value=c.I;o.textContent=c.name+' ('+fr(c.I)+' g/kWh)';if(c.iso==='DZA')o.selected=true;sel.appendChild(o);});
  var w=document.createElement('option');w.value=F.world_I;w.textContent='Moyenne mondiale ('+fr(F.world_I)+' g/kWh)';sel.insertBefore(w,sel.firstChild);
  sel.addEventListener('change',calc);
  var pr=$('#presets');Object.keys(PRE).forEach(function(k){var b=document.createElement('button');b.type='button';b.className='chip';b.textContent=k;
    b.addEventListener('click',function(){ACT.forEach(function(a){var v=PRE[k][a[0]]||0;vals[a[0]]=v;$('#s_'+a[0]).value=v;$('#v_'+a[0]).textContent=v;});$$('.chip').forEach(function(c){c.classList.remove('on');});b.classList.add('on');calc();});pr.appendChild(b);});
  var NO=F.countries.filter(function(c){return c.iso==='NOR';})[0];
  function calc(){
    var wh=0,lo=0,hi=0,parts=[];ACT.forEach(function(a,i){var t=T[a[0]],n=vals[a[0]];wh+=n*t.central;lo+=n*t.low;hi+=n*t.high;parts.push([a[1],n*t.central,COL[i%COL.length]]);});
    var I=+sel.value,kwh=wh*365/1000,co2=kwh*I/1000;
    $('#o-wh').textContent=sig(wh);$('#o-range').textContent=wh?('Fourchette extrême : de '+sig(lo)+' à '+sig(hi)+' Wh par jour'):'Ajoutez des activités avec les curseurs';
    $('#o-kwh').textContent=sig(kwh);$('#o-cost').textContent=fr(kwh*F.price,kwh*F.price<10?2:0);$('#o-co2').textContent=sig(co2);$('#o-phone').textContent=sig(wh/F.phone_wh);
    var st=$('#o-stack'),lg=$('#o-legend');st.innerHTML='';lg.innerHTML='';
    parts.filter(function(p){return p[1]>0;}).forEach(function(p){var i=document.createElement('i');i.style.width=(100*p[1]/wh)+'%';i.style.background=p[2];i.title=p[0]+' : '+fr(100*p[1]/wh,0)+' %';st.appendChild(i);
      lg.insertAdjacentHTML('beforeend','<span><i style="background:'+p[2]+'"></i>'+p[0]+' · '+fr(100*p[1]/wh,0)+' %</span>');});
    var top=parts.slice().sort(function(a,b){return b[1]-a[1];})[0],ins='';
    if(wh>0){ins='<b>'+top[0]+'</b> représentent '+fr(100*top[1]/wh,0)+' % de votre consommation.';
      if(NO){var alt=kwh*NO.I/1000;if(Math.abs(alt-co2)>0.0005)ins+=' Avec le réseau norvégien, le même usage émettrait '+sig(alt)+' kg de CO₂e par an au lieu de '+sig(co2)+'.';}}
    $('#o-insight').innerHTML=ins;}
  calc();
})();

/* plots outside tabs/details */
function boot(){observePlots();}
if(window.Plotly){boot();}else{window.addEventListener('load',function(){boot();});}
})();

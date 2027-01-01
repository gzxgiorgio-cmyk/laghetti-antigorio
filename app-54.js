'use strict';
const $=i=>document.getElementById(i),P=DATI.percorsi;
// simbolo del lago, uguale in lista, scheda e cartina: colore = difficoltà, oro con spunta = già visto
const COL={T:'#0b7f8c',E:'#1f2f8f',EE:'#d0241b'},simbolo=(l,et='')=>{const a=et?` role="img" aria-label="${et}"`:' aria-hidden="true"';return (diario[l.id]||{}).visto?`<i class="lg vi" style="border-color:${COL[l.d]}"${a}>✓</i>`:`<i class="lg" style="background:${COL[l.d]}"${a}></i>`};
// nome su una riga sola: senza la valle fra parentesi, che è già scritta sotto, e con il carattere adattato alla lunghezza
const nome=l=>l.n.replace(/ \((Val Vogna|Formazza|Macugnaga)\)$/,''),nomeRiga=l=>`<span class="nome" style="--n:${nome(l).length}">${nome(l)}</span>`;
// "7 h 30", "15 km" e "2332 m" non si spezzano a fine riga
const unito=t=>t.replace(/(\d) (h|min|m|km)\b(?: (\d+)(?!\d* ?(?:h|m|km|min)\b))?/g,(_,a,u,b)=>a+'\u00a0'+u+(b?'\u00a0'+b:''));
let diario={};try{diario=JSON.parse(localStorage.getItem('laghetti-diario'))||{}}catch{}
const salva=()=>{try{localStorage.setItem('laghetti-diario',JSON.stringify(diario));return true}catch{return false}};
const dist=(a,b)=>{const k=Math.cos(46.32*Math.PI/180);return 111195*Math.hypot(a[0]-b[0],(a[1]-b[1])*k)};
const m2t=m=>m<950?Math.max(10,Math.round(m/10)*10)+' m':(m/1000).toFixed(1).replace('.',',')+' km';
const gi=n=>/^(AV\d|GSW|\d{1,2}[A-Z]?|10[35])$/.test((n||'').split('·')[0])?' gi':'';
const segno=n=>n?`<span class="segno${gi(n)}">${n}</span>`:'<span class="segno no">senza numero</span>';
// lunghezze cumulate
// salita, discesa e tempo stimato, anch'essi cumulati. Passo: 4 km/h, 300 m/h in salita, 500 m/h in discesa
for(const k in P){const p=P[k];p.c=[0];p.su=[0];p.giu=[0];for(let i=1;i<p.p.length;i++){const dz=p.z[i]-p.z[i-1];p.c[i]=p.c[i-1]+dist(p.p[i-1],p.p[i]);p.su[i]=p.su[i-1]+Math.max(0,dz);p.giu[i]=p.giu[i-1]+Math.max(0,-dz)}
// il tempo si calcola a blocchi di circa 200 m, per non sommare arrotondamenti
p.t=[0];let a=0;for(let i=1;i<p.p.length;i++)if(p.c[i]-p.c[a]>=200||i==p.p.length-1){const o=(p.c[i]-p.c[a])/4000,v=(p.su[i]-p.su[a])/300+(p.giu[i]-p.giu[a])/500,h=(Math.max(o,v)+Math.min(o,v)/2)*60;for(let j=a+1;j<=i;j++)p.t[j]=p.t[a]+h*(p.c[j]-p.c[a])/((p.c[i]-p.c[a])||1);a=i}}
const al=(p,v,s)=>{let i=1;while(i<p.c.length-1&&p.c[i]<s)i++;return v[i-1]+(v[i]-v[i-1])*Math.max(0,Math.min(1,(s-p.c[i-1])/((p.c[i]-p.c[i-1])||1)))};
const ore=m=>{m=Math.max(0,Math.round(m/5)*5);return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60:'')};
const oreV=m=>m<60?Math.floor(m)+' min':Math.floor(m/60)+' h '+Math.floor(m%60);
const z10=x=>Math.round(x/10)*10+' m';

// laghi con piu' vie: quella scelta prende il posto della prima in tutta la scheda, GPS compreso
const TR={...P},CV='laghetti-via';let scelte={};try{scelte=JSON.parse(localStorage.getItem(CV))||{}}catch{}
for(const l of L)if(l.vie){const{t,s,ck,seg,c,w,a,f,d,acc}=l;l.vie=l.vie.filter(v=>TR[v.k]).map((v,i)=>i?{w:'',d,acc,...v}:{t,s,ck,seg,c,w,a,f,d,acc,...v})}
const via=(l,k)=>{if(!l.vie?.length)return;const v=l.vie.find(x=>x.k==k)||l.vie[0],{k:kk,b,...d}=v;Object.assign(l,d,{via:kk});P[l.id]=TR[kk]},tr=l=>l.via||l.id;

/* foto: personali (sul telefono) oppure da Wikimedia Commons, con autore e licenza riportati dalla pagina del file (28/12/2026) */
const commons={
gries:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/Griessee_Sommer.jpg/500px-Griessee_Sommer.jpg",a:"Evelyscher",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Griessee_Sommer.jpg"},
muffe:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/84/Lago_Muff%C3%A9_1.JPG/500px-Lago_Muff%C3%A9_1.JPG",a:"Patafisik",l:"CC BY-SA 3.0",p:"https://commons.wikimedia.org/wiki/File:Lago_Muff%C3%A9_1.JPG"},
miserin:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Lago_Mis%C3%A9rin.jpg/500px-Lago_Mis%C3%A9rin.jpg",a:"Gemma Burgazzi",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_Mis%C3%A9rin.jpg"},
biancoa:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Lago_Bianco_al_Barbustel.jpg/500px-Lago_Bianco_al_Barbustel.jpg",a:"Alessandro Vellere",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_Bianco_al_Barbustel.jpg"},
couvert:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/59/Lago_La_Croix.jpg/500px-Lago_La_Croix.jpg",a:"SergioEnricoVDA",l:"CC0",p:"https://commons.wikimedia.org/wiki/File:Lago_La_Croix.jpg"},
vercoche:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/LagoVercocheAug012024_08.jpg/500px-LagoVercocheAug012024_08.jpg",a:"Hagai Agmon-Snir",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:LagoVercocheAug012024_08.jpg"},
serva:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Lago_Servaz_Champdepraz.jpg/500px-Lago_Servaz_Champdepraz.jpg",a:"SergioEnricoVDA",l:"CC0",p:"https://commons.wikimedia.org/wiki/File:Lago_Servaz_Champdepraz.jpg"},
hopschu:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/Hopschusee_und_Fletschhorn.jpg/500px-Hopschusee_und_Fletschhorn.jpg",a:"Hp.Baumeler",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Hopschusee_und_Fletschhorn.jpg"},
tschawiner:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Tschawinersee.jpg/500px-Tschawinersee.jpg",a:"Hp.Baumeler",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Tschawinersee.jpg"},
bortel:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Bortelsee%2C_2026.jpg/500px-Bortelsee%2C_2026.jpg",a:"Reustli",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Bortelsee%2C_2026.jpg"},
chaltwasser:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/06/Chaltwassersee.jpg/500px-Chaltwassersee.jpg",a:"Zacharie Grossen",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Chaltwassersee.jpg"},
mucrone:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/af/Lago_mucrone_da_monte_rosso.jpg/500px-Lago_mucrone_da_monte_rosso.jpg",a:"F Ceragioli",l:"CC BY-SA 3.0",p:"https://commons.wikimedia.org/wiki/File:Lago_mucrone_da_monte_rosso.jpg"},
bose:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Lago_delle_Bose.jpg/500px-Lago_delle_Bose.jpg",a:"Ivanbranco",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_delle_Bose.jpg"},
verra:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/Lago_Blu_in_val_d%27Ayas.jpg/500px-Lago_Blu_in_val_d%27Ayas.jpg",a:"Franco56",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_Blu_in_val_d%27Ayas.jpg"},
granlago:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/IL_GRAN_LAGO_DELLE_CIME_BIANCHE.jpg/500px-IL_GRAN_LAGO_DELLE_CIME_BIANCHE.jpg",a:"Agremmo81",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:IL_GRAN_LAGO_DELLE_CIME_BIANCHE.jpg"},
tzere:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/IL_GRAN_LAGO_DI_TZERE._IL_GIOIELLO_DEL_VALLONE.jpg/500px-IL_GRAN_LAGO_DI_TZERE._IL_GIOIELLO_DEL_VALLONE.jpg",a:"Agremmo81",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:IL_GRAN_LAGO_DI_TZERE._IL_GIOIELLO_DEL_VALLONE.jpg"},
palasinaz:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/Lago_della_Battaglia.jpg/500px-Lago_della_Battaglia.jpg",a:"Alessandro Vellere",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_della_Battaglia.jpg"},
bringuez:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/df/Lago_di_Bringuez_%282519_m%29.jpg/500px-Lago_di_Bringuez_%282519_m%29.jpg",a:"LiucGaiaTeam7",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_di_Bringuez_%282519_m%29.jpg"},
villa:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/LagoDiVilla-20161022.jpg/500px-LagoDiVilla-20161022.jpg",a:"Mimmaluccheli",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:LagoDiVilla-20161022.jpg"},
brusson:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Valle_D%27Aosta_-_panoramio_%281%29.jpg/500px-Valle_D%27Aosta_-_panoramio_%281%29.jpg",a:"cisko66",l:"CC BY 3.0",p:"https://commons.wikimedia.org/wiki/File:Valle_D%27Aosta_-_panoramio_%281%29.jpg"},
perrin:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/Lago_Perrin_30_agosto_2017.jpg/500px-Lago_Perrin_30_agosto_2017.jpg",a:"Paolo Andrea Natta",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_Perrin_30_agosto_2017.jpg"},
gabiet:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/LagoGabietJuly282024_02.jpg/500px-LagoGabietJuly282024_02.jpg",a:"Hagai Agmon-Snir",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:LagoGabietJuly282024_02.jpg"},
pinter:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/71/Laghi_del_Pinter.JPG/500px-Laghi_del_Pinter.JPG",a:"Francofranco56",l:"CC BY-SA 3.0",p:"https://commons.wikimedia.org/wiki/File:Laghi_del_Pinter.JPG"},
barma:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Rifugio_Barma_tra_i_due_laghi_della_Barma.jpg/500px-Rifugio_Barma_tra_i_due_laghi_della_Barma.jpg",a:"Franco56",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Rifugio_Barma_tra_i_due_laghi_della_Barma.jpg"},
vargno:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4f/Vargno_Wiki_WAlps.jpg/500px-Vargno_Wiki_WAlps.jpg",a:"Western alps",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Vargno_Wiki_WAlps.jpg"},
vecchia:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/82/LagodellaVecchia.jpg/500px-LagodellaVecchia.jpg",a:"Alessandro Vecchi",l:"CC BY-SA 3.0",p:"https://commons.wikimedia.org/wiki/File:LagodellaVecchia.jpg"},
maccagno:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/Alpe_Maccagno.jpg/500px-Alpe_Maccagno.jpg",a:"Matteo Delfitto",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Alpe_Maccagno.jpg"},
streghe:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/Devero_Lago_delle_Streghe.jpg/500px-Devero_Lago_delle_Streghe.jpg",a:"Lichinga",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Devero_Lago_delle_Streghe.jpg"},
nero:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c3/Lago_Nero_%28Devero%29.jpg/500px-Lago_Nero_%28Devero%29.jpg",a:"BelPatty86",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_Nero_%28Devero%29.jpg"},
devero:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/Alpe_Devero%2C_Codelago.jpg/500px-Alpe_Devero%2C_Codelago.jpg",a:"Simone A. Bertinotti",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Alpe_Devero%2C_Codelago.jpg"},
pianboglio:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a0/Codelago_e_Pianboglio.jpg/500px-Codelago_e_Pianboglio.jpg",a:"Andrea.Crevola",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Codelago_e_Pianboglio.jpg"},
agaro:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Lago_Agaro1.jpg/500px-Lago_Agaro1.jpg",a:"rmarinello",l:"CC BY-SA 2.0",p:"https://commons.wikimedia.org/wiki/File:Lago_Agaro1.jpg"},
avino:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/Lago_d%27Avino_vista_d%27insieme.png/500px-Lago_d%27Avino_vista_d%27insieme.png",a:"Pampuco",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_d%27Avino_vista_d%27insieme.png"},
strveglia:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/Lago_delle_Streghe_%28Alpe_Veglia%29.jpg/500px-Lago_delle_Streghe_%28Alpe_Veglia%29.jpg",a:"Sergio Spolti",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_delle_Streghe_%28Alpe_Veglia%29.jpg"},
castel:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Alta_Val_Formazza_-_Lago_Castel.jpg/500px-Alta_Val_Formazza_-_Lago_Castel.jpg",a:"Serena Martinetti",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Alta_Val_Formazza_-_Lago_Castel.jpg"},
vannino:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/14/Lago_Vannino.jpg/500px-Lago_Vannino.jpg",a:"Mazzaloris95",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_Vannino.jpg"},
morasco:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cd/Il_lago_di_Morasco.jpg/500px-Il_lago_di_Morasco.jpg",a:"Paola (Fulni)",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Il_lago_di_Morasco.jpg"},
sabbione:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/Lago_dei_Sabbioni_10.jpg/500px-Lago_dei_Sabbioni_10.jpg",a:"BelPatty86",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_dei_Sabbioni_10.jpg"},
boden:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a1/Lago_Boden.tif/lossy-page1-500px-Lago_Boden.tif.jpg",a:"Italian walrus-63",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_Boden.tif"},
sangiatto:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/5_alpe_Devero%2C_il_Grande_Est.jpg/500px-5_alpe_Devero%2C_il_Grande_Est.jpg",a:"Cristinadavid66",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:5_alpe_Devero%2C_il_Grande_Est.jpg"},
bianco:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/Lago_Bianco_%282160m%29-_alpe_Veglia.jpg/500px-Lago_Bianco_%282160m%29-_alpe_Veglia.jpg",a:"Tkclevi",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_Bianco_%282160m%29-_alpe_Veglia.jpg"},
larecchio:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/LagodiLarecchio.jpg/500px-LagodiLarecchio.jpg",a:"Alessandro Vecchi",l:"CC BY-SA 3.0",p:"https://commons.wikimedia.org/wiki/File:LagodiLarecchio.jpg"},
toggia:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5f/Laghi_Formazza.jpg/500px-Laghi_Formazza.jpg",a:"Andrea.Crevola",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Laghi_Formazza.jpg"},
antillone:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Antillone_%28Formazza%29_Lago_01.jpg/500px-Antillone_%28Formazza%29_Lago_01.jpg",a:"Francoerbi",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Antillone_%28Formazza%29_Lago_01.jpg"},
businf:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/Lago_Busin_Inferiore_%282398m%29.jpg/500px-Lago_Busin_Inferiore_%282398m%29.jpg",a:"Tkclevi",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_Busin_Inferiore_%282398m%29.jpg"},
bussup:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/71/Lago_Busin_Superiore_%282443m%29.jpg/500px-Lago_Busin_Superiore_%282443m%29.jpg",a:"Tkclevi",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_Busin_Superiore_%282443m%29.jpg"},
paione:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/69/Estate_2017%2C_Laghi_del_Paone%2C_alta_val_Bognanco._02.jpg/500px-Estate_2017%2C_Laghi_del_Paone%2C_alta_val_Bognanco._02.jpg",a:"Silvana passerini",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Estate_2017%2C_Laghi_del_Paone%2C_alta_val_Bognanco._02.jpg"},
agro:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/Lago_di_Agro.jpg/500px-Lago_di_Agro.jpg",a:"Andrea.Crevola",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_di_Agro.jpg"},
campo:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/Laghi_di_Campo_Bognanco.jpg/500px-Laghi_di_Campo_Bognanco.jpg",a:"Andrea.Crevola",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Laghi_di_Campo_Bognanco.jpg"},
antrona:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Lago_Antrona.jpg/500px-Lago_Antrona.jpg",a:"Enrico Robetto",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_Antrona.jpg"},
campliccioli:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Lago_di_Campiccioli.jpg/500px-Lago_di_Campiccioli.jpg",a:"Claudio Bedin",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_di_Campiccioli.jpg"},
cavalli:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Il_Lago_dei_Cavalli.jpg/500px-Il_Lago_dei_Cavalli.jpg",a:"Enrico Robetto",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Il_Lago_dei_Cavalli.jpg"},
cingino:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Cingino_Staumauer_mit_Steinb%C3%B6cken.jpg/500px-Cingino_Staumauer_mit_Steinb%C3%B6cken.jpg",a:"Zaufensgraben",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Cingino_Staumauer_mit_Steinb%C3%B6cken.jpg"},
muino:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Mirror_%2820225684576%29.jpg/500px-Mirror_%2820225684576%29.jpg",a:"Andrea Schiavon",l:"CC BY-SA 2.0",p:"https://commons.wikimedia.org/wiki/File:Mirror_%2820225684576%29.jpg"},
capezzone:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/Lago_del_Capezzone.png/500px-Lago_del_Capezzone.png",a:"Pampuco",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_del_Capezzone.png"},
ravinella:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/Lago_di_Ravinella_im_Mai.JPG/500px-Lago_di_Ravinella_im_Mai.JPG",a:"Brühl",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_di_Ravinella_im_Mai.JPG"},
fate:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Lago_delle_Fate_2024.jpg/500px-Lago_delle_Fate_2024.jpg",a:"Tiia Monto",l:"CC BY 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_delle_Fate_2024.jpg"},
locce:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/69/Lago_delle_Locce_2024.jpg/500px-Lago_delle_Locce_2024.jpg",a:"Tiia Monto",l:"CC BY 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_delle_Locce_2024.jpg"},
smeraldo:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/Lago_Smeraldo.jpg/500px-Lago_Smeraldo.jpg",a:"Tiia Monto",l:"CC BY 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_Smeraldo.jpg"},
biancov:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fa/Lago_Bianco_Val_Vogna.JPG/500px-Lago_Bianco_Val_Vogna.JPG",a:"Delpo",l:"pubblico dominio",p:"https://commons.wikimedia.org/wiki/File:Lago_Bianco_Val_Vogna.JPG"},
nerov:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/Lago_Nero_1.jpg/500px-Lago_Nero_1.jpg",a:"Matteo Delfitto",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_Nero_1.jpg"},
tillio:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Lago_del_Tillio.jpg/500px-Lago_del_Tillio.jpg",a:"Matteo Delfitto",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Lago_del_Tillio.jpg"},
mezzo:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Valleartogna9.jpg/500px-Valleartogna9.jpg",a:"Frà 'd la Meja",l:"pubblico dominio",p:"https://commons.wikimedia.org/wiki/File:Valleartogna9.jpg"},
tailly:{u:"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/84/Laghi_Tailly.jpg/500px-Laghi_Tailly.jpg",a:"SimoneF89",l:"CC BY-SA 4.0",p:"https://commons.wikimedia.org/wiki/File:Laghi_Tailly.jpg"}};
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const mia=i=>{try{return localStorage.getItem('laghetti-foto-'+i)}catch{return null}};
const fotoDi=i=>mia(i)||commons[i]?.u;
const quadro=l=>{const u=fotoDi(l.id);return u?`<img class="mini vuota" src="${esc(u)}" alt="" loading="lazy" ${riserva(l.id)}>`:disegno(l)};
// senza foto si disegna il giro: sentiero in rosso e lago
const disegno=l=>{const p=P[l.id],c=DATI.pos[l.id];if(!p||!c)return '<span class="mini vuota" aria-hidden="true"></span>';const k=Math.cos(c[0]*Math.PI/180),Q=(p.ar?p.p.slice(0,(p.p.length+1)/2):p.p).concat([c]).map(x=>[x[1]*k,-x[0]]),X=Q.map(x=>x[0]),Y=Q.map(x=>x[1]),a=Math.min(...X),b=Math.min(...Y),m=Math.max(Math.max(...X)-a,Math.max(...Y)-b)||1,u=68/m,dx=(100-(Math.max(...X)-a)*u)/2,dy=(100-(Math.max(...Y)-b)*u)/2,F=x=>[((x[0]-a)*u+dx).toFixed(1),((x[1]-b)*u+dy).toFixed(1)],g=F(Q.pop()),pt=Q.filter((x,i)=>i%Math.ceil(Q.length/70)==0||i==Q.length-1).map(F),s=pt[0];
return `<svg class="mini giro" viewBox="0 0 100 100" aria-hidden="true"><circle cx="${g[0]}" cy="${g[1]}" r="8.500" class="lago"/><polyline points="${pt.join(' ')}"/><circle cx="${s[0]}" cy="${s[1]}" r="4" class="via"/></svg>`};
function mostraFoto(){const i=cur.id,m=mia(i),c=commons[i],b=$('foto');b.innerHTML=(m||c?`<img src="${esc(m||c.u)}" alt="${esc(cur.n)}" ${riserva(i)}>`:'<p class="st">Nessuna foto libera per questo lago: se ne può aggiungere una propria.</p>')+(!m&&c?`<p class="st">Foto: ${esc(c.a)}, ${esc(c.l)}, <a href="${c.p}" target="_blank" rel="noopener">Wikimedia Commons</a></p>`:'')+`<div class="b"><label class="btn" for="f-foto">${m?'Cambia foto':'Aggiungi una foto'}</label><input id="f-foto" type="file" accept="image/*">${m?'<button id="via">Togli la foto</button>':''}</div><p class="st" id="f-esito" role="status"></p>`;
$('f-foto').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const im=await createImageBitmap(f),k=Math.min(1,800/Math.max(im.width,im.height)),t=document.createElement('canvas');t.width=Math.round(im.width*k);t.height=Math.round(im.height*k);t.getContext('2d').drawImage(im,0,0,t.width,t.height);localStorage.setItem('laghetti-foto-'+i,t.toDataURL('image/jpeg',.75));mostraFoto();$('f-esito').textContent='Salvata su questo telefono.'}catch(x){$('f-esito').textContent=x.name=='QuotaExceededError'?'Non c\'è più spazio: togliete un\'altra foto e riprovate.':'Questa foto non si apre: provate con un JPG o uno screenshot.'}};
if($('via'))$('via').onclick=()=>{try{localStorage.removeItem('laghetti-foto-'+i)}catch{}mostraFoto()}}

// se una foto non si carica si prova l'indirizzo di riserva, poi resta il riquadro neutro
addEventListener('error',e=>{const t=e.target;if(t.tagName!='IMG'||!t.dataset.r)return;const r=t.dataset.r;if(r!='fine'){t.dataset.r='fine';t.src=r}else{const s=t.closest('#lista a');if(s){t.outerHTML=disegno(L.find(l=>'#'+l.id==s.getAttribute('href')));return}t.removeAttribute('src');if(t.closest('#foto'))t.outerHTML='<p class="st">La foto non si è caricata: riprovate con la rete attiva.</p>'}},true);
const riserva=i=>mia(i)||!commons[i]?'':`data-r="https://commons.wikimedia.org/wiki/Special:Redirect/file/${esc(commons[i].p.split('File:')[1])}?width=500"`;

/* elenco */
const piano=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,' ');
// ordine alfabetico sul nome proprio: "Lago di Agaro" sta alla A
const chiave=t=>piano(t).replace(/^(laghetto|laghetti|laghi|lago)\s+/,'').replace(/^(sopra la|alpe dei|di|del|della|delle|dei|d)\s+/,'');
const ANCHE={gries:'riale morasco bettelmatt corno san giacomo tre passi griessee svizzera',camino:'casera nuova caudrola',streghe:'azzurro',devero:'codelago',brusiccia:'toro',laghetto:'seia superiore',boden:'superiore'};
Object.assign(ANCHE,{chiaro:'kierse',vargno:'mont mars',barma:'lei long lungo balma',netscho:'netschò gastaldi',bluverde:'gressoney'});Object.assign(ANCHE,{verra:'saint jacques lac bleu pian di verra',granlago:'saint jacques',tzere:'tzere tsere mariano',nana:'nannaz tournalin',resy:'ferraro bettaforca',forca:'bettaforca rane forchin',ciarcerio:'ciarcierio saint jacques',saler:'rane crest',perrin:'crest cuneaz',palasinaz:'palasina battaglia verde pocia rocia couloir lungo',valfredda:'arp estoul',estoul:'arp',litteran:'literan bieteron',bringuez:'bringue',frudiere:'frudiera'});Object.assign(ANCHE,{muffe:'muffè muffy',vernouille:'vernoille',raty:'rate giaset',miserin:'dondena misérin',biancod:'dondena',biancoa:'barbustel cornuto cornu avic',gavic:'gran lac barbustel',couvert:'cima piana',vercoche:'molera',serva:'servaz champdepraz avic',leser:'lese champdepraz avic',hopschu:'sempione simplon hopschelsee',sirwolte:'sempione simplon sirwoltu',chaltwasser:'sempione simplon kaltwasser monte leone',bortel:'sempione simplon',tschawiner:'sempione simplon giavina zwischbergen tzavinersee zavinersee tzawinersee ciavinersee gattascosa',waira:'sempione simplon gondo zwischbergen',pontimia:'sempione simplon gondo zwischbergen lago pontimia straciugo',bose:'biella',mucrone:'biella',lamaccia:'biella piedicavallo'});let tipo='',diar='';const cerca=()=>piano($('f-q').value).trim().split(/\s+/).filter(Boolean),ha=(t,q)=>{const w=' '+piano(t).replace(/[^a-z0-9]+/g,' ');return q.every(x=>w.includes(' '+x))};
function filtrati(){const o=+$('f-ore').value,va=$('f-val').value,q=cerca(),v=L.filter(l=>{const x=diario[l.id]||{};return (!va||l.v==va)&&l.h<=o&&(!tipo||l.d==tipo)&&(!diar||(diar=='no'?!x.visto:x.visto))}).sort((a,b)=>chiave(a.n).localeCompare(chiave(b.n),'it'));if(!q.length)return v;
const n=v.filter(l=>ha(l.n+' '+(ANCHE[l.id]||''),q));return n.length?n:v.filter(l=>ha(l.z+' '+l.ck[0][0],q))}
const altriF=()=>{const q=cerca();return tipo||diar||$('f-val').value||+$('f-ore').value<99?[]:q.length?DATI.altri.filter(x=>ha(x[0],q)):DATI.altri};
function elenco(){const v=filtrati();
$('conta').textContent=v.length==L.length?'':v.length?`${v.length} ${v.length==1?'lago':'laghi'} su ${L.length}`:(cerca().length&&altriF().length?altriF().map(x=>x[0]).join(', ')+': senza scheda, il punto è sulla cartina.':'Nessun lago con questa ricerca.');
const VALLI=[...$('f-val').options].slice(1).map(o=>[o.value,o.textContent]),riga=l=>{const x=diario[l.id]||{},p=P[l.id];return `<a class="c" href="#${l.id}"><h2 class="cs">${simbolo(l,x.visto?'Già visto':'')}${nomeRiga(l)}</h2>${quadro(l)}<div class="info"><span class="z">${unito(l.z+", "+l.q)}</span><span>${unito(l.t)}</span><span>${unito(l.s)}</span><span class="da">Da ${l.ck[0][0].split(',')[0]}</span></div><span class="d">${l.d}</span><span class="r">${p?[...new Set(p.s.map(s=>s[0]).filter(Boolean))].map(segno).join(''):'<span class="z">Scheda senza traccia, per ora</span>'}${l.asc?'<b class="asc">Può essere asciutto</b>':''}${l.vie?.length>1?`<b>${l.vie.length} percorsi</b>`:''}${salvate[l.id]?'<b>Mappa salvata</b>':''}${x.pref?'<b>Preferito</b>':''}</span></a>`};
$('lista').innerHTML=VALLI.map(([k,n])=>{const g=v.filter(l=>l.v==k);return g.length?`<section><h2 class="valle"><span>${n}</span><small>${g.length} ${g.length==1?'lago':'laghi'}</small></h2>${g.map(riga).join('')}</section>`:''}).join('');
const n=($('f-val').value?1:0)+($('f-ore').value!='99'?1:0)+(diar?1:0);$('f-apri').lastElementChild.textContent=n?`Filtri (${n})`:'Filtri'}
$('f-apri').onclick=()=>{const a=$('f-altri').hidden;$('f-altri').hidden=!a;$('f-apri').setAttribute('aria-expanded',a)};
// foto in testa: un lago diverso a ogni apertura; senza rete solo fra le foto gia' salvate, altrimenti resta l'oro
(async()=>{const im=$('t-foto'),no=$('t-nome');let c=L.filter(l=>commons[l.id]);const grande=u=>u.replace('/500px-','/960px-');
const offerte=async()=>{const k=new Set((await(await caches.open('foto-v2')).keys()).map(x=>x.url)),f=[];for(const l of c)for(const u of[grande(commons[l.id].u),commons[l.id].u])if(k.has(new URL(u).href)){f.push([l,u]);break}return f};
let f=[];try{f=navigator.onLine?c.map(l=>[l,grande(commons[l.id].u)]):await offerte()}catch{}
f=f.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).slice(0,4);
const prova=()=>{const x=f.shift();if(!x){$('testa').className='senza';return}const[l,u]=x,m=commons[l.id];im.onload=()=>{$('testa').className='si';no.hidden=false;no.href='#'+l.id;no.textContent=nome(l)+', foto '+m.a+', '+m.l};im.onerror=()=>{if(u!=m.u&&im.src!=m.u)im.src=m.u;else prova()};im.src=u};prova()})();
for(const i of ['f-val','f-ore'])$(i).onchange=elenco;$('f-q').oninput=elenco;$('f-q').onkeydown=e=>{if(e.key=='Enter')e.target.blur()};
for(const b of $('f-dif').children)b.onclick=()=>{tipo=b.dataset.d;for(const x of $('f-dif').children)x.setAttribute('aria-pressed',x==b);elenco()};
for(const b of $('f-dia').children)b.onclick=()=>{diar=diar==b.dataset.g?'':b.dataset.g;for(const x of $('f-dia').children)x.setAttribute('aria-pressed',x.dataset.g==diar);elenco()};

/* mappa */
let map,base,strati,eti,io,cer,cur=null,watch=null,segui=true,carta=true,ultimo=0,wl=null,fuoriDa=0;
const ic=(h,c)=>L_.divIcon({className:'et',html:`<span class="${c||''}">${h}</span>`,iconSize:[0,0]});
const L_=window.L_leaflet;
function creaMappa(){if(map)return;const cv=L_.canvas({padding:.3});map=L_.map('mappa',{maxZoom:18,minZoom:11,zoomSnap:.5,preferCanvas:true,zoomControl:true});
base=L_.tileLayer('https://tile.opentopomap.org/{z}/{x}/{y}.png',{updateWhenIdle:false,updateWhenZooming:false,keepBuffer:3,maxNativeZoom:17,maxZoom:18,crossOrigin:true,attribution:'Dati © OpenStreetMap contributors, SRTM | Mappa © OpenTopoMap (CC-BY-SA)'}).addTo(map);map.attributionControl.setPrefix('Leaflet');
for(const[n,g]of DATI.laghi)L_.polygon(g,{renderer:cv,color:'#0b7f8c',weight:1,fillColor:'#7fd0dc',fillOpacity:.55,interactive:false}).addTo(map);
rete=DATI.vie.map(([n,t,g])=>{let a=90,b=-90,c=180,d=-180;for(const[x,y]of g){if(x<a)a=x;if(x>b)b=x;if(y<c)c=y;if(y>d)d=y}return{n,t,g,b:[a,b,c,d],l:null,su:false}});reteCv=cv;riprova(base);
map.createPane('io').style.zIndex=650;strati=L_.layerGroup().addTo(map);eti=L_.layerGroup().addTo(map);map.on('load',()=>{reteOk=true;sentieri()});map.on('moveend',()=>{sentieri();etichette()});map.on('dragstart',()=>{segui=false;$('centra').hidden=watch===null;$('intera').textContent=watch!==null?'Torna a me':'Tutto il giro'})}
// si disegnano solo i sentieri vicini alla zona inquadrata: ridisegnarli tutti a ogni zoom rallenta il telefono
let rete=[],reteCv,reteOk=false;
function sentieri(){if(!reteOk)return;const v=map.getBounds(),q=k=>{const b=v.pad(k);return[b.getSouth(),b.getNorth(),b.getWest(),b.getEast()]},V=q(.35),F=q(1),in_=(b,w)=>b[1]>=w[0]&&b[0]<=w[1]&&b[3]>=w[2]&&b[2]<=w[3];
for(const r of rete){if(!r.su){if(in_(r.b,V)){r.l??=L_.polyline(r.g,{renderer:reteCv,color:r.n?'#7a3b2e':'#777',weight:r.t?2.2:1.4,dashArray:r.t?null:'5 4',opacity:.75,interactive:false});r.l.addTo(map);r.su=true}}else if(!in_(r.b,F)){r.l.remove();r.su=false}}}
// un riquadro non arrivato si richiede altre due volte
function riprova(b){b.on('tileerror',e=>{const t=e.tile,n=+(t.dataset.n||0);if(n>1||!navigator.onLine)return;t.dataset.n=n+1;setTimeout(()=>{if(t.isConnected)t.src=b.getTileUrl(e.coords)},1500*(n+1))})}
const RIPARI=DATI.punti.filter(x=>x[0]=='rifugio'||x[0]=='bivacco'||x[0]=='chiave'),CASA='<svg width="14" height="13" viewBox="0 0 14 13"><path d="M7 0 14 6H12V13H8.500V8.500H5.500V13H2V6H0z" fill="#fff"/></svg>';
// i ripari piu' vicini a chi chiede "Dove sono?": il primo rifugio e il primo bivacco aperto, in linea d'aria
function ripari(q){const D=RIPARI.map(r=>[dist(q,[r[3],r[4]]),r]).filter(x=>x[0]<8000).sort((a,b)=>a[0]-b[0]),o=[D.find(x=>x[1][0]=='rifugio'),D.find(x=>x[1][0]=='bivacco')].filter(Boolean).sort((a,b)=>a[0]-b[0]),e=$('ripari');e.hidden=!o.length;
const v=r=>['nord','nord-est','est','sud-est','sud','sud-ovest','ovest','nord-ovest'][Math.round(((Math.atan2((r[4]-q[1])*.69,r[3]-q[0])*180/Math.PI+360)%360)/45)%8];
e.innerHTML='<b>Ripari più vicini, in linea d’aria</b>'+o.map(([d,r])=>`<div><span class="et2${r[0]=='rifugio'?'':' biv'}">${esc(r[1])}</span> ${m2t(d)} a ${v(r)}${r[2]?', quota '+r[2]+' m':''}</div>`).join('')}
function etichette(){if(!cur)return;eti.clearLayers();const z=map.getZoom(),b=map.getBounds().pad(.05),occ=[];
const libero=(ll,w,h)=>{const q=map.latLngToContainerPoint(ll);if(occ.some(o=>Math.abs(o[0]-q.x)<(o[2]+w)/2&&Math.abs(o[1]-q.y)<(o[3]+h)/2))return false;occ.push([q.x,q.y,w,h]);return true};
const met=(ll,h,c,w,hh,s)=>{if(!b.contains(ll)||!libero(ll,w,hh))return false;L_.marker(ll,{icon:ic(h,c),interactive:false,zIndexOffset:s}).addTo(eti);return true};
const T=map.getSize(),dentro=(x,y,w)=>x-w/2>2&&x+w/2<T.x-2&&y>12&&y<T.y-26&&!(y<112&&x+w/2>50);
const nomiTetti=()=>{for(const[r,c]of tetti){if(c.x<0||c.y<0||c.x>T.x||c.y>T.y||c.y<100&&c.x>50)continue;const corto=r[1].replace(/^(Rifugio|Bivacco|Punto Appoggio|Capanna)\s+(?:C[Aa][Ii]\s+)?/,''),pieno=r[1]+(z>13&&r[2]?' '+r[2]:'');
fatto:for(const n of[pieno,r[1],corto]){const w=n.length*6.9+14;const sp=Math.max(w/2+4,Math.min(T.x-w/2-4,c.x))-c.x,lato=[w/2-9,9-w/2];for(const[x,y]of[[0,23],[0,-23],[w/2+13,0],[-w/2-13,0],...[sp,...lato].flatMap(x=>[[x,23],[x,-23],[x,42],[x,-42]])])if(dentro(c.x+x,c.y+y,w)&&met(map.containerPointToLatLng([c.x+x,c.y+y]),n,r[0]=='rifugio'?'q':'q biv',w,22,500))break fatto}}};
if(io)libero(io.getLatLng(),30,30);const p=P[cur.id];
// rifugi e bivacchi: la casetta c'e' sempre, il nome si scrive dove trova posto
const tetti=RIPARI.filter(r=>b.contains([r[3],r[4]])).map(r=>{const ll=[r[3],r[4]];libero(ll,22,22);L_.marker(ll,{icon:ic(CASA,r[0]=='rifugio'?'q casa':'q casa biv'),alt:r[1],zIndexOffset:850}).bindPopup(`<b>${esc(r[1])}</b><br>${r[0]=='rifugio'?'Rifugio':r[0]=='chiave'?'Bivacco, serve la chiave':'Bivacco non custodito'}${r[2]?', '+r[2]+' m':''}`,{autoPan:false}).addTo(eti);return[r,map.latLngToContainerPoint(ll)]});
if(p){met(p.p[0],'Partenza','q',70,24,900);
const punto=d=>{let i=1;while(i<p.c.length-1&&p.c[i]<d)i++;const f=(d-p.c[i-1])/((p.c[i]-p.c[i-1])||1),a=p.p[i-1],e=p.p[i];return[[a[0]+(e[0]-a[0])*f,a[1]+(e[1]-a[1])*f],Math.atan2((e[1]-a[1])*.69,e[0]-a[0])*180/Math.PI]};
for(const[n,a,e]of p.s){const l=p.c[e]-p.c[a];if(l<100)continue;const mpp=156543*.69/2**z,k=Math.max(1,Math.floor(l/(mpp*170)));for(let i=0;i<k;i++)for(const u of[.5,.35,.65,.2,.8])if(met(punto(p.c[a]+l*(i+u)/k)[0],n||'senza numero','segno'+(n?gi(n):' no'),n?n.length*11+22:96,38,800))break}
nomiTetti()
const passo=156543*.69/2**z*120;for(let d=passo*.55;d<p.c.at(-1)/(p.ar?2:1);d+=passo){const[q,g]=punto(d);met(q,`<span style="display:block;transform:rotate(${g}deg)"><svg width="20" height="26" viewBox="0 0 20 26"><path d="M10 1 19 25 10 19 1 25z" fill="#111" stroke="#fff" stroke-width="1.5"/></svg></span>`,'f',22,22,300)}}
for(const[k,n,q,la,lo]of DATI.punti){const ll=[la,lo];if(k=='acqua')met(ll,'<svg width="12" height="16" viewBox="0 0 12 16"><path d="M6 0C9 5 12 7 12 10.500A6 5.500 0 0 1 0 10.500C0 7 3 5 6 0z" fill="#fff"/></svg>','p',26,26,500);else if(k=='sorgente'&&z>13)met(ll,'S','p',26,26,400);}
if(z>13||!carta)for(const[k,n,q,la,lo]of DATI.punti)if((k=='luogo'||z>13)&&n&&!'acqua sorgente rifugio bivacco chiave'.includes(k))met([la,lo],(k=='luogo'?'':'▲ ')+n+(q?' '+q:''),'n',n.length*6+30,18,100)}
function disegna(l){creaMappa();strati.clearLayers();const p=P[l.id];if(!p)return;L_.polyline(p.p,{color:'#fff',weight:9,opacity:.9,interactive:false}).addTo(strati);L_.polyline(p.p,{color:'#d0241b',weight:4.5,interactive:false}).addTo(strati)}
function inquadra(){if(cur&&P[cur.id])map.fitBounds(L_.latLngBounds(P[cur.id].p),{paddingTopLeft:[28,96],paddingBottomRight:[28,40],animate:false});etichette()}

/* cartina generale */
let gen,segniG,ioG;
function creaGenerale(){if(gen)return;gen=L_.map('generale',{maxZoom:17,minZoom:9,zoomSnap:.5});riprova(L_.tileLayer('https://tile.opentopomap.org/{z}/{x}/{y}.png',{updateWhenIdle:false,updateWhenZooming:false,keepBuffer:3,maxNativeZoom:17,crossOrigin:true,attribution:'Dati © OpenStreetMap contributors, SRTM | Mappa © OpenTopoMap (CC-BY-SA)'}).addTo(gen));gen.attributionControl.setPrefix('Leaflet');
for(const k in TR)L_.polyline(TR[k].p,{color:'#d0241b',weight:2,opacity:.7,interactive:false}).addTo(gen);segniG=L_.layerGroup().addTo(gen);gen.on('zoomend',nomiG)}
function nomiG(){segniG.clearLayers();const v=filtrati(),occ=[],q=v.map(l=>[l,gen.latLngToContainerPoint(DATI.pos[l.id])]);for(const[,p]of q)occ.push([p.x,p.y,24,24]);
const sta=(x,y,w,h)=>{if(occ.some(o=>Math.abs(o[0]-x)<(o[2]+w)/2&&Math.abs(o[1]-y)<(o[3]+h)/2))return false;occ.push([x,y,w,h]);return true};
for(const[l,p]of q){const n=l.n.replace(/^Lag(o|hi) (di |del |delle |d')?/,'').replace(' (Codelago)',''),w=n.length*7.4+12,s=[[0,24],[0,-24],[w/2+16,0],[-w/2-16,0]].find(d=>sta(p.x+d[0],p.y+d[1],w,18));
L_.marker(DATI.pos[l.id],{zIndexOffset:(diario[l.id]||{}).visto?1000:0,keyboard:true,title:l.n,icon:L_.divIcon({className:'et',iconSize:[34,34],html:`${simbolo(l)}${s?`<em class="ln" style="left:${17+s[0]}px;top:${17+s[1]}px">${n}</em>`:''}`})}).bindPopup(`<b>${l.n}</b><br>${l.q}, difficoltà ${l.d}<br>${l.t}<br>${l.s}<br><a class="btn" href="#${l.id}">Apri la scheda</a>`).addTo(segniG)}
for(const[n,la,lo,qu]of altriF())L_.marker([la,lo],{title:n,icon:L_.divIcon({className:'et',iconSize:[26,26],html:'<i class="lg al"></i>'})}).bindPopup(`<b>${n}</b>${qu?', '+qu+' m':''}<br>Non ha ancora una scheda.`).addTo(segniG)}
function generale(){cur=null;for(const x of L)via(x);$('elenco').hidden=true;$('scheda').hidden=true;$('tutti').hidden=false;creaGenerale();gen.invalidateSize();const v=filtrati();gen.fitBounds(L_.latLngBounds((v.length?v.map(l=>DATI.pos[l.id]):altriF().length?altriF().map(x=>[x[1],x[2]]):L.map(l=>DATI.pos[l.id]))),{padding:[36,36],maxZoom:14,animate:false});nomiG()}
$('g-ind').onclick=()=>{location.hash=''};
$('g-io').onclick=()=>{const m=$('g-msg');if(!navigator.geolocation){m.textContent='GPS non disponibile.';return}m.textContent='Cerco la posizione…';navigator.geolocation.getCurrentPosition(g=>{const q=[g.coords.latitude,g.coords.longitude];ioG?.remove();ioG=L_.circleMarker(q,{radius:9,color:'#fff',weight:3,fillColor:'#1464c0',fillOpacity:1}).addTo(gen);gen.setView(q,13,{animate:false});m.textContent=''},e=>{m.textContent=e.code==1?'Consentite la posizione a questo sito nelle impostazioni del browser.':'Posizione non trovata: riprovate all\'aperto.'},{enableHighAccuracy:true,timeout:20000})};

/* scheda */
function titola(l){$('titolo').innerHTML=simbolo(l,`Difficoltà ${l.d}${(diario[l.id]||{}).visto?', già visto':''}`)+nomeRiga(l)}
// descrizione del percorso ricavata dalle carte: pendenza, fondo, segni, tratti difficili
const DIF={T:'Turistico: strade e sentieri evidenti, senza passaggi difficili.',E:'Escursionistico: sentiero di montagna di solito segnato, anche ripido o sassoso. Servono scarponi e un po’ di allenamento.',EE:'Per escursionisti esperti: ci possono essere terreno ripido o sconnesso, traccia incerta o passaggi esposti. Serve passo sicuro.'};
function tappe(l){const p=P[l.id],G=[],ini=l.ck[0][0].split(',')[0];for(const g of p.g){const t={n:g[0].split(' / ')[0].replace(/^Sant A/,"Sant'A"),q:g[1],da:g[2],i:g[3],v:g.slice(4)};const u=G.at(-1);
if(u&&(t.v[0]<300||u.v[0]<300||G.length==1&&u.n.startsWith(ini))){u.v=u.v.map((x,k)=>x+t.v[k]);u.n=t.n;u.q=t.q;u.i=t.i}else G.push(t)}
return G.map((t,k)=>({...t,n:t.n=='Meta'?l.fin||nome(l):t.n=='Partenza'?'Ritorno alla partenza':t.n,min:p.t[t.i]-(k?p.t[G[k-1].i]:0)}))}
function pendio(t){const d=t.q-t.da,s=Math.abs(d)/t.v[0];if(s<.04)return 'quasi in piano';const v=d>0?'salita':'discesa';return s<.12?v+' dolce':s<.18?v+' regolare':s<.3?v+' ripida':v+' molto ripida'}
function fondo(t){const [m,st,med,sc,ee,al,ro,gr,fu,gu]=t.v,r=[];if(st>.85*m)r.push('su strada o pista');else if(st>200)r.push(m2t(st)+' su strada o pista');
if(al>30)r.push(m2t(al)+' segnati come terreno alpinistico');if(ee>100)r.push(ee>.85*m?'tratto EE':m2t(ee)+' di tratto EE');
if(sc>100)r.push('traccia poco visibile'+(sc>.85*m?'':' per '+m2t(sc)));if(med>200)r.push('segni discontinui'+(med>.85*m?'':' per '+m2t(med)));
if(ro>100)r.push('fondo sassoso'+(ro>.85*m?'':' per '+m2t(ro)));if(gr>40)r.push('gradini per '+m2t(gr));if(fu)r.push('fune di sicurezza');if(gu)r.push('un guado');return r}
function percorso(l){const p=P[l.id];if(!p)return `<h3>Difficoltà: ${l.d}</h3><p>${DIF[l.d]}</p>${l.w?`<p class="warn">${l.w}</p>`:''}`;
const G=tappe(l),S=G.reduce((a,t)=>a.map((x,k)=>x+t.v[k]),Array(11).fill(0)),dove=p.ar?'All’andata':'In tutto il giro',L1=[];
L1.push(S[1]>.85*S[0]?'Quasi tutto su strada o pista.':S[1]>200?`${dove}: ${m2t(S[1])} su strada o pista, ${m2t(S[0]-S[1])} su sentiero.`:'Quasi tutto su sentiero.');
const rip=G.filter(t=>t.q>t.da).sort((a,b)=>(b.q-b.da)/b.v[0]-(a.q-a.da)/a.v[0])[0];
if(rip&&(rip.q-rip.da)/rip.v[0]>=.18){const k=G.indexOf(rip);L1.push(`Salita più ripida: da ${k?G[k-1].n:l.ck[0][0].split(',')[0]} ${/^A/.test(rip.n)?'ad':'a'} ${rip.n}, ${rip.q-rip.da} m di dislivello in ${m2t(rip.v[0])}.`)}
if(S[4]>100)L1.push(`Tratti EE, per esperti: ${m2t(S[4])}.`);if(S[5]>30)L1.push(`Terreno segnato come alpinistico: ${m2t(S[5])}.`);
if(S[3]>100)L1.push(`Traccia poco visibile per ${m2t(S[3])}: qui il GPS aiuta.`);if(S[2]>200)L1.push(`Segni discontinui per ${m2t(S[2])}.`);
if(S[6]>100)L1.push(`Fondo sassoso per ${m2t(S[6])}.`);if(S[7]>40)L1.push(`Gradini per ${m2t(S[7])}.`);if(S[8])L1.push('C’è un tratto con fune di sicurezza.');if(S[9])L1.push('C’è almeno un guado.');
const ig=S[10]>.4*(S[0]-S[1]);
return `<h3>Difficoltà: ${l.d}</h3><p>${DIF[l.d]}</p>${l.w?`<p class="warn">${l.w}</p>`:''}<ul class="dif">${L1.map(x=>`<li>${unito(x)}</li>`).join('')}</ul>${ig?'<p class="st">Per buona parte del sentiero le carte non dicono quanto si veda la traccia.</p>':''}
<h3>Il percorso a tappe</h3><p>${l.seg}</p><ol class="tp"><li><b>${l.ck[0][0]}</b><span class="z">partenza, ${G[0].da} m</span></li>${G.map(t=>{const d=t.q-t.da,f=[pendio(t),...fondo(t)].join(', ');return `<li><b>${t.n}</b><span class="z">${t.q} m</span><span>${unito(`${m2t(t.v[0])}, ${ore(t.min)}, ${d<0?'−':'+'}${Math.abs(d)} m`)}</span><span>${unito(f[0].toUpperCase()+f.slice(1))}.</span></li>`}).join('')}</ol><p class="st">${p.ar?'Il ritorno è per la stessa via. ':''}Tempi stimati; pendenza e dislivello sono la media fra una tappa e l’altra. Fondo e segni vengono da OpenStreetMap: frane, neve e lavori possono averli cambiati.</p>`}
function altriPunti(l){if(!P[l.id])return true;const n=tappe(l).map(t=>t.n.toLowerCase()).join('|');return l.ck.slice(1,-1).some(c=>!n.includes(c[0].split(',')[0].toLowerCase()))}
function scheda(l){cur=l;via(l,scelte[l.id]);mostraVie(l);const p=P[l.id],x=diario[l.id]||{};$('elenco').hidden=true;$('tutti').hidden=true;$('scheda').hidden=false;titola(l);scrollTo(0,0);
document.querySelector('.az').hidden=!p;
$('zona').hidden=!p;if(p){disegna(l);map.invalidateSize();inquadra();conti()}
const km=p&&p.km;let seq='';if(p)seq='<h3>Numeri da seguire, in ordine</h3><div class="seq">'+p.s.filter(s=>p.c[s[2]]-p.c[s[1]]>=100).reduce((a,s)=>{const m=p.c[s[2]]-p.c[s[1]];const u=a.at(-1);if(u&&u[0]==s[0])u[1]+=m;else a.push([s[0],m]);return a},[]).map(s=>segno(s[0])+`<small>${m2t(s[1])}</small>`).join('')+`</div><p class="st">Traccia di ${m2t(p.c.at(-1))}${p.ar?' fra andata e ritorno, per la stessa via':''}. Le frecce nere indicano il verso.</p><h3>Stima del giro intero</h3><p><b>${ore(p.t.at(-1))}</b> di cammino, soste escluse. Circa <b>${z10(p.su.at(-1))}</b> di salita e altrettanti di discesa, senza contare i piccoli saliscendi.</p>`;
$('testo').innerHTML=`${seq}${p?'':'<p class="warn">Per questo lago manca ancora la traccia: usate una cartina o Organic Maps.</p>'}<div id="foto"></div><p><b>${l.d}</b>, quota ${l.q}. ${l.t}. ${l.s}.</p>${l.asc?.length?`<p class="warn">${l.asc}</p>`:''}<p>${l.c}</p><h3>Da dove si parte</h3><p><b>${l.ck[0][0]}</b>, ${l.ck[0][1]}. ${l.acc}</p>${percorso(l)}<h3>Acqua e ristoro</h3><p>${l.a}</p>${altriPunti(l)?`<h3>Punti di controllo</h3><ul class="ck">${l.ck.map(c=>`<li><span>${c[0]}</span><b>${c[1]}</b></li>`).join('')}</ul>`:''}${p?`<div class="b"><a class="btn" href="gpx/${tr(l)}.gpx" download="${tr(l)}.gpx">Scarica GPX per Organic Maps</a></div>`:''}
<h3>Diario</h3><div class="b"><button data-k="visto" aria-pressed="${!!x.visto}">Già visto</button><button data-k="pref" aria-pressed="${!!x.pref}">Preferito</button></div><label for="nota">Note</label><textarea id="nota" maxlength="2000"></textarea><p class="st" id="esito" role="status"></p><p class="st">Fonti: ${l.f.map(f=>`<a href="${S[f][1]}" target="_blank" rel="noopener">${S[f][0]}</a>`).join(', ')}${l.f.length?'; ':''}tracce OpenStreetMap.</p>`;
statoMappa(l);mostraFoto();$('nota').value=x.nota||'';$('nota').oninput=e=>scrivi({nota:e.target.value});
for(const b of $('testo').querySelectorAll('[data-k]'))b.onclick=()=>{const v=!(diario[l.id]||{})[b.dataset.k];scrivi({[b.dataset.k]:v});b.setAttribute('aria-pressed',v);titola(l)}}
function mostraVie(l){const b=$('vie');b.className='';b.hidden=!(l.vie?.length>1);if(b.hidden)return;b.innerHTML=l.vie.map(v=>`<button data-v="${v.k}" aria-pressed="${v.k==l.via}">${v.b}</button>`).join('');
for(const x of b.children)x.onclick=()=>{if(x.dataset.v==l.via)return;const r=rapido,y=scrollY;scelte[l.id]=x.dataset.v;try{localStorage.setItem(CV,JSON.stringify(scelte))}catch{}if(watch!==null)ferma();scheda(l);scrollTo(0,y);if(r)dove()}}
// fuori dalla via scelta ma su un'altra dello stesso lago: si propone di cambiare
function altraVia(q,lim){const k=111195*.6906,ky=111195,su=p=>p.p.some((b,i)=>{if(!i)return false;const a=p.p[i-1],ax=(a[1]-q[1])*k,ay=(a[0]-q[0])*ky,dx=(b[1]-a[1])*k,dy=(b[0]-a[0])*ky,n=dx*dx+dy*dy,t=n?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/n)):0;return Math.hypot(ax+dx*t,ay+dy*t)<=lim});return(cur.vie||[]).filter(v=>v.k!=cur.via&&su(TR[v.k]))}
function scrivi(c){diario[cur.id]={...diario[cur.id],...c};$('esito').textContent=salva()?'Salvato su questo telefono.':'Non salvato: il browser blocca la memoria.'}

/* mappa del giro salvata sul telefono: solo le tessere attorno al percorso, chieste due alla volta.
OpenTopoMap consente l'uso nelle app senza scaricamenti di massa: per questo niente zone intere e niente zoom 17 */
const CM='giri-v1',KM='laghetti-mappe';let salvate={};try{salvate=JSON.parse(localStorage.getItem(KM))||{}}catch{}
const ricordaMappe=()=>{try{localStorage.setItem(KM,JSON.stringify(salvate))}catch{}};
// metri coperti a destra e a sinistra della traccia per ogni livello di zoom
const FASCIA=[[11,4000],[12,3000],[13,2200],[14,1400],[15,750],[16,420]];
function tessere(l){const S=new Set,giri=l.vie?.length?l.vie.map(v=>TR[v.k]):[P[l.id]];for(const[z,r]of FASCIA){const n=2**z,X=lo=>Math.floor((lo+180)/360*n),Y=la=>Math.floor((1-Math.asinh(Math.tan(la*Math.PI/180))/Math.PI)/2*n);
for(const p of giri)p.p.forEach((b,i)=>{const a=p.p[i-1]||b,k=Math.max(1,Math.ceil(dist(a,b)/100));for(let j=1;j<=k;j++){const la=a[0]+(b[0]-a[0])*j/k,lo=a[1]+(b[1]-a[1])*j/k,dl=r/111195,dn=dl/Math.cos(la*Math.PI/180);for(let x=X(lo-dn);x<=X(lo+dn);x++)for(let y=Y(la+dl);y<=Y(la-dl);y++)S.add(`/${z}/${x}/${y}.png`)}})}return[...S]}
let scarico=null;const mb=n=>(n/1048576).toFixed(n<10485760?1:0).replace('.',',')+' MB';
async function statoMappa(l){const b=$('mg');b.hidden=!P[l.id]||!('caches'in window)||!navigator.serviceWorker;if(b.hidden)return;if(scarico?.id==l.id)return avanza();
const t=tessere(l),c=await caches.open(CM),k=new Set((await c.keys()).map(x=>new URL(x.url).pathname)),m=t.filter(x=>k.has(x)).length;if(cur!==l||scarico?.id==l.id)return;const ok=m==t.length;
if(ok!=!!salvate[l.id]){ok?salvate[l.id]=1:delete salvate[l.id];ricordaMappe()}
$('mg-b').hidden=ok;$('mg-b').textContent=m&&!ok?'Completa la mappa del giro':'Scarica mappa del giro';$('mg-b').disabled=!!scarico;$('mg-x').hidden=!ok;$('mg-x').textContent='Togli la mappa';
$('mg-s').className=ok?'st si':'st';$('mg-s').textContent=ok?'✓ Mappa del giro salvata: si vede anche senza internet.':scarico?'Un’altra mappa si sta scaricando: aspettate che finisca.':m/t.length>=.95?`Mappa utilizzabile: mancano ${t.length-m} riquadri di dettaglio su ${t.length}.`:m?`Salvata al ${Math.max(1,Math.floor(100*m/t.length))}%.`:`Da fare a casa con il Wi-Fi, circa ${Math.max(1,Math.round(t.length*.03))} MB.${l.vie?.length>1?' Comprende tutti i percorsi di questo lago.':''}`}
function avanza(){const s=scarico;if(!s||cur?.id!=s.id)return;$('mg-b').hidden=true;$('mg-x').hidden=false;$('mg-x').textContent='Interrompi';$('mg-s').className='st';$('mg-s').textContent=`Scarico la mappa: ${Math.floor(100*s.fatte/s.tot)}%, ${mb(s.byte)}. Tenete aperta l'app.`}
async function scaricaMappa(l){if(scarico)return;const s=scarico={id:l.id,fatte:0,tot:1,byte:0,ko:0,stop:false};let blocco=null,spazio=false,perse=0;avanza();try{blocco=await navigator.wakeLock?.request('screen')}catch{}
try{const t=tessere(l),c=await caches.open(CM),v=await caches.open('mappa-v1'),k=new Set((await c.keys()).map(x=>new URL(x.url).pathname));s.tot=t.length;const coda=t.filter(x=>!k.has(x));s.fatte=t.length-coda.length;avanza();s.no=[];let rif=[];
const uno=async()=>{while(coda.length&&!s.stop){const x=coda.shift();let r=await v.match(x),ok=false;let es='';for(let n=0;n<2&&!ok&&!s.stop;n++){try{if(!r){const a=new AbortController(),q=setTimeout(()=>a.abort(),25000);try{r=await fetch('https://tile.opentopomap.org'+x+'?giro'+(s.giro||''),{mode:'cors',credentials:'omit',signal:a.signal,cache:n||s.giro?'reload':'default'});es=r.status;if(r.ok){const b=await r.blob();r=new Response(b,{headers:{'Content-Type':'image/png'}})}}finally{clearTimeout(q)}}
if(r.ok){s.byte+=(await r.clone().blob()).size;await c.put(x,r);ok=true}else r=null}catch(e){r=null;es=e.name;if(e.name=='QuotaExceededError'){spazio=true;s.stop=true}}if(!ok&&!s.stop)await new Promise(f=>setTimeout(f,1500*(n+1)))}
if(ok){s.fatte++;perse=0}else if(!s.stop){rif.push(x);s.no.push(x+' '+es);if(++perse>=8)s.stop=true}avanza()}};await Promise.all([uno(),uno()]);
// i riquadri che il server non aveva pronti si richiedono dopo una pausa, altre due volte
for(s.giro=1;s.giro<3&&rif.length&&!s.stop;s.giro++){await new Promise(f=>setTimeout(f,6000));coda.push(...rif);rif=[];s.no=[];perse=0;await Promise.all([uno(),uno()])}s.ko=rif.length}catch{s.ko++}
blocco?.release?.().catch?.(()=>{});const finita=s.fatte==s.tot;scarico=null;if(finita){salvate[l.id]=1;ricordaMappe()}navigator.storage?.persist?.().catch(()=>{});
if(cur){await statoMappa(cur);if(cur.id==l.id&&!finita)$('mg-s').textContent=(spazio?'Spazio del telefono esaurito. ':s.ko?(navigator.onLine?'Il server della mappa non risponde bene. ':'Manca internet. '):'Interrotto. ')+(s.fatte/s.tot>=.95?`Mappa utilizzabile: mancano ${s.tot-s.fatte} riquadri su ${s.tot}, al loro posto si vede la cartina meno dettagliata. Toccate «Completa» più tardi.`:`Salvata al ${Math.floor(100*s.fatte/s.tot)}%: toccate «Completa» per riprendere da qui.`)+(location.search.includes('prova')?' '+s.no.join(', '):'')}}
async function togliMappa(l){const altre=new Set(Object.keys(salvate).filter(i=>i!=l.id).flatMap(i=>{const x=L.find(y=>y.id==i);return x&&P[i]?tessere(x):[]})),c=await caches.open(CM);for(const x of tessere(l))if(!altre.has(x))await c.delete(x);delete salvate[l.id];ricordaMappe();if(cur===l){await statoMappa(l);
// le tessere in comune con altri giri salvati restano
if($('mg-b').textContent.startsWith('Completa'))$('mg-s').textContent='Mappa tolta. Restano le parti in comune con altri giri salvati.'}}
$('mg-b').onclick=()=>cur&&scaricaMappa(cur);$('mg-x').onclick=()=>{if(scarico?.id==cur.id)scarico.stop=true;else togliMappa(cur)};

/* GPS */
function vicino(q){const p=P[cur.id];let c=[];const kx=111195*.6906,ky=111195;for(let i=1;i<p.p.length;i++){const a=p.p[i-1],b=p.p[i],ax=(a[1]-q[1])*kx,ay=(a[0]-q[0])*ky,dx=(b[1]-a[1])*kx,dy=(b[0]-a[0])*ky,n=dx*dx+dy*dy,t=n?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/n)):0;c.push([Math.hypot(ax+dx*t,ay+dy*t),p.c[i-1]+(p.c[i]-p.c[i-1])*t,i])}
const m=Math.min(...c.map(x=>x[0]));c=c.filter(x=>x[0]<=m+15);
// Dove il giro ripassa sullo stesso punto: vale il tratto più vicino a quello già percorso, preferendo l'andare avanti
const rif=giro?giro.s:0,costo=x=>x[1]>=rif?x[1]-rif:(rif-x[1])*3;c.sort((a,b)=>costo(a)-costo(b));let o=c[0];
const altro=c.filter(x=>Math.abs(x[1]-o[1])>300).sort((a,b)=>costo(a)-costo(b))[0];
// indietro di oltre 60 m su un tratto da fare nei due versi: avete invertito la marcia
if(giro&&altro&&o[1]<giro.max-60)return[altro,o];
if(rapido&&giro?.tl&&altro&&altro[1]>o[1]&&(Date.now()-giro.tl)/6e4>=.7*(al(p,p.t,altro[1])-al(p,p.t,giro.s)))return[altro,o];return[o,altro]}
/* quota: Android la misura dall'ellissoide, in questa zona circa 52 m sopra il livello del mare; altri telefoni già dal mare.
Nei primi 300 m, dove la quota della traccia è nota, si controlla quale dei due casi vale */
const GEO=52,CQ='laghetti-quota';let alti=[],prove=[],base0=/Android/i.test(navigator.userAgent)?GEO:0;try{const v=localStorage.getItem(CQ);if(v!==null)base0=+v}catch{}
const mediana=a=>[...a].sort((x,y)=>x-y)[a.length>>1],quote=l=>l.q.match(/\d{3,4}/g).map(Number);
// punto della traccia dove si raggiunge il lago, e sua quota: a meta' strada se si torna per la stessa via, altrimenti il punto piu' vicino al lago
function meta(l){const p=P[l.id];if(p.L)return p.L;const Q=quote(l),v=i=>Q.reduce((a,b)=>Math.abs(b-p.z[i])<Math.abs(a-p.z[i])?b:a);let i=(p.p.length-1)/2;
if(!p.ar){const d=p.p.map(x=>dist(x,DATI.pos[l.id])),m=Math.min(...d)+60;i=0;let b=1e9;d.forEach((x,j)=>{const e=Math.abs(p.z[j]-v(j));if(x<=m&&e<b-1){b=e;i=j}})}
return p.L={i,s:p.c[i],q:v(i),su:p.su[i]}}
function mostraQuota(v,stima,err,s){const l=cur,p=P[l.id],m=meta(l),fermo=watch===null,k=fermo?0:s,vicinoLago=m.q-p.z[0]<=15;
$('q-l').textContent=(vicinoLago?'lago ':'al lago ')+m.q+' m';$('q-m').textContent=vicinoLago?'':k==null?'–':k>m.s+30?'passato':'↑'+z10(Math.max(0,m.su-al(p,p.su,k)));
if(fermo){$('q-o').textContent='da '+p.z[0]+' m';$('c-q').textContent='Quota: alla partenza. Con «Dove sono?» diventa quella attuale. La freccia blu è la salita fino al lago, quella rossa la salita di tutto il giro.';return}
$('q-o').textContent=v==null?'– m':(stima?'≈':'')+Math.round(v)+' m';
$('c-q').textContent=(v==null?'Quota attuale non disponibile.':stima?'Quota stimata dalla posizione sulla traccia: il telefono non la fornisce.':`Quota misurata dal GPS${err?`, precisione circa ${Math.round(err)} m`:''}.`)+' La freccia blu è la salita che manca al lago, quella rossa la salita che manca in tutto il giro.'}
const noto=(p,s)=>{let m=0;return s<300||p.g.some(t=>Math.abs((m+=t[4])-s)<100)};
function quota(c,s){const p=P[cur.id];let a=c.altitude;if(a!=null&&!(c.altitudeAccuracy>60)&&c.accuracy<=100){
if(s!=null&&noto(p,s)){for(const x of rapido?[...alti,a]:[a])prove.push(x-al(p,p.z,s));if(prove.length>=(rapido?3:5)){base0=mediana(prove.slice(-15))>GEO/2?GEO:0;try{localStorage.setItem(CQ,base0)}catch{}}}
alti.push(a);alti=alti.slice(-5);return mostraQuota(mediana(alti)-base0,false,c.altitudeAccuracy,s)}
alti=[];s!=null?mostraQuota(al(p,p.z,s),true,0,s):mostraQuota(null)}
let subito=false,rapido=false,ricerca=null,giro=null,gemello=null;const CH='laghetti-giro';
const salvaGiro=()=>{try{localStorage.setItem(CH,JSON.stringify(giro))}catch{}};
function riprendi(){giro=null;try{const g=JSON.parse(localStorage.getItem(CH));if(g&&g.id==cur.id&&(g.v||g.id)==tr(cur)&&Date.now()-g.t0<14*36e5)giro=g}catch{}}
function conti(){const p=P[cur.id],s=giro?giro.s:0,f=giro?(Date.now()-giro.t0)/6e4:0,v=giro||{m:0,su:0,gi:0,t:0},st=v.t,su=al(p,p.su,s),re=p.t.at(-1)-al(p,p.t,s);
// dopo mezz'ora di cammino stimato il tempo restante si adatta al passo attuale
const passoOk=st>=30&&!v.q,k=passoOk?Math.max(.6,Math.min(2,f/st)):1,da=re*k;
$('c-d1').textContent=m2t0(v.m);$('c-d2').textContent=m2t0(p.c.at(-1)-s);$('c-t1').textContent=giro?(giro.da?'–':unito(oreV(f))):'0 min';$('c-t2').textContent=unito(ore(da));$('c-s1').textContent=z10(v.su);$('c-s2').textContent=z10(p.su.at(-1)-su);$('c-g1').textContent=z10(v.gi);$('c-g2').textContent=z10(p.giu.at(-1)-al(p,p.giu,s));
$('m-d').textContent=m2t0(p.c.at(-1)-s);$('m-t').textContent=ore(da);$('m-s').textContent='↑'+z10(p.su.at(-1)-su);$('m-g').textContent='↓'+z10(p.giu.at(-1)-al(p,p.giu,s));
$('n-d').textContent=m2t0(v.m);$('n-t').textContent=giro?(giro.da?'–':oreV(f)):'0 min';$('n-s').textContent='↑'+z10(v.su);$('n-g').textContent='↓'+z10(v.gi);
if(watch===null)mostraQuota();$('barra').style.width=100*s/p.c.at(-1)+'%';const e=new Date(Date.now()+da*6e4);$('c-n').textContent=giro?`Arrivo previsto verso le ${e.getHours()}:${String(e.getMinutes()).padStart(2,'0')}, senza altre soste${passoOk?', al passo attuale':''}.`:'Il tempo parte quando siete sulla traccia.';mostraVerso(p,s);mostraArrivo(p,s,da,k,e);$('azzera').hidden=!giro}
// quanto manca al lago e alla fine, per chi guarda il telefono solo ogni tanto
function mostraArrivo(p,s,da,k,e){const m=meta(cur),b=$('arrivo');b.hidden=!giro;if(!giro)return;const h=`${e.getHours()}:${String(e.getMinutes()).padStart(2,'0')}`,al_=s<m.s-30;
b.innerHTML=(al_?`<div><span>Al lago</span><b>${ore((al(p,p.t,m.s)-al(p,p.t,s))*k)}</b><span>${m2t0(m.s-s)}</span></div>`:'')+`<div><span>Fine giro</span><b>${ore(da)}</b><span>${m2t0(p.c.at(-1)-s)}, alle ${h}</span></div>`}
function mostraVerso(p,s){$('dir').hidden=!gemello;if(gemello){const a=s<gemello[1];$('d-a').setAttribute('aria-pressed',a);$('d-r').setAttribute('aria-pressed',!a)}}
const m2t0=m=>m<10?'0 m':m2t(m);
function posizione(g){const q=[g.coords.latitude,g.coords.longitude],ac=g.coords.accuracy,p=P[cur.id];ultimo=Date.now();
if(!io){io=L_.circleMarker(q,{pane:'io',renderer:L_.svg({pane:'io'}),radius:10,color:'#fff',weight:3,fillColor:'#1464c0',fillOpacity:1}).addTo(map);cer=L_.circle(q,{radius:ac,color:'#1464c0',weight:1,fillOpacity:.12,interactive:false}).addTo(map)}io.setLatLng(q);cer.setLatLng(q).setRadius(ac);
if(segui)map.setView(q,Math.max(map.getZoom(),16),{animate:false});etichette();
if(ac<=300)ripari(q);else $('ripari').hidden=true;
const[[d,s,i],alt]=vicino(q),lim=Math.max(40,Math.min(ac,100)),box=$('guida'),pre=`Precisione ${Math.round(ac)} m.`;
quota(g.coords,ac<=100&&d<=lim?s:null);
if(ac>100){box.className='';$('num').className='segno no';$('num').textContent='GPS debole';$('g1').textContent='Segnale impreciso';$('g2').textContent=`${pre} Aspettate a cielo aperto.`;return}
const av=d>lim?altraVia(q,lim):[];$('vie').className=av.length?'chiama':'';if(av.length){box.className='';$('num').className='segno no';$('num').textContent='altra via';$('g1').textContent='Siete su un altro percorso per questo lago';$('g2').textContent=`Qui passa: ${av.map(v=>v.b).join(', ')}. Toccatelo sotto la mappa per seguirlo.`;return}
if(d>lim){fuoriDa++;box.className='fuori';$('num').className='segno no';$('num').textContent='fuori';$('g1').textContent=`Siete a ${m2t(d)} dalla traccia`;$('g2').textContent=d>1500?'Il giro parte dal punto segnato Partenza.':'Fermatevi, guardate la mappa e i segnavia.';if(fuoriDa==2&&d<1500&&navigator.vibrate)navigator.vibrate([300,150,300]);return}
fuoriDa=0;const nuovo=!giro;if(nuovo)giro={id:cur.id,v:tr(cur),t0:Date.now(),s,max:s,m:0,su:0,gi:0,t:0};
// GPS acceso a giro iniziato: il fatto si conta dalla partenza, il tempo trascorso non si conosce
if(nuovo&&s>300){giro.da=1;giro.q=1}if(rapido)giro.q=1;giro.tl=Date.now();
// il "fatto" somma solo la strada percorsa davvero, non i salti fra andata e ritorno
if(giro.q){giro.m=s;giro.su=al(p,p.su,s);giro.gi=al(p,p.giu,s);giro.t=al(p,p.t,s);giro.max=s}else if(Math.abs(s-giro.s)>300&&alt&&Math.abs(alt[1]-giro.s)<300)giro.max=s;else if(s>giro.max){giro.m+=s-giro.max;giro.su+=al(p,p.su,s)-al(p,p.su,giro.max);giro.gi+=al(p,p.giu,s)-al(p,p.giu,giro.max);giro.t+=al(p,p.t,s)-al(p,p.t,giro.max);giro.max=s}giro.s=s;gemello=alt||null;salvaGiro();conti();box.className='';segnale(p,s,i);$('g2').textContent=pre}
function segnale(p,s,i){const k=p.s.findIndex(x=>i>x[1]&&i<=x[2]),t=p.s[k]||p.s.at(-1);$('num').className='segno'+(t[0]?gi(t[0]):' no');$('num').textContent=t[0]||'senza numero';
let j=k+1;while(p.s[j]&&(p.s[j][0]==t[0]||p.c[p.s[j][2]]-p.c[p.s[j][1]]<100))j++;const pr=p.s[j];
$('g1').textContent=pr?`Tra ${m2t(p.c[pr[1]]-s)}: ${pr[0]?'prendete '+pr[0]:'tratto senza numero'}`:'Ultimo tratto'}
for(const[id,rit]of[['d-a',0],['d-r',1]])$(id).onclick=()=>{if(!gemello||!giro||(gemello[1]>giro.s)!=!!rit)return;const v=giro.s,p=P[cur.id];giro.s=giro.max=gemello[1];gemello=[0,v];
if(giro.q){const s=giro.s;giro.m=s;giro.su=al(p,p.su,s);giro.gi=al(p,p.giu,s);giro.t=al(p,p.t,s)}salvaGiro();conti();segnale(p,giro.s,p.c.findIndex(c=>c>=giro.s))};
$('azzera').onclick=()=>{if($('azzera').dataset.ok){giro=null;gemello=null;try{localStorage.removeItem(CH)}catch{}delete $('azzera').dataset.ok;$('azzera').textContent='Azzera conteggi';conti()}else{$('azzera').dataset.ok=1;$('azzera').textContent='Toccate ancora per azzerare';setTimeout(()=>{delete $('azzera').dataset.ok;$('azzera').textContent='Azzera conteggi'},4000)}};
setInterval(()=>{if(watch!==null&&cur&&!rapido)conti()},20000);
async function sveglia(){try{wl=await navigator.wakeLock?.request('screen')}catch{}}
function ferma(){if(watch!==null)navigator.geolocation?.clearWatch(watch);clearInterval(ricerca);ricerca=null;rapido=false;watch=null;giro=null;gemello=null;ultimo=0;alti=[];prove=[];wl?.release?.();wl=null;if(io){io.remove();cer.remove();io=cer=null}document.body.classList.remove('nav');$('centra').hidden=true;$('gps').textContent='GPS continuo';$('qui').disabled=false;$('ripari').hidden=true;$('intera').textContent='Tutto il giro'}
// controllo rapido: qualche secondo di GPS, si tiene la misura migliore e il GPS si spegne
function dove(){if(!navigator.geolocation||ricerca||!cur)return;const primo=watch===null;if(watch!==null)navigator.geolocation.clearWatch(watch);
document.body.classList.add('nav');rapido=true;segui=true;watch=-1;alti=[];$('gps').textContent='Chiudi';$('intera').textContent='Tutto il giro';$('centra').hidden=true;$('qui').disabled=true;$('guida').className='';$('num').className='segno no';$('num').textContent='GPS';$('g1').textContent='Cerco la posizione…';$('g2').textContent='Pochi secondi, poi il GPS si spegne.';
$('vie').className='';if(primo){map.invalidateSize();riprendi();conti()}$('arrivo').hidden=true;$('dir').hidden=true;$('ripari').hidden=true;mostraQuota(null);sveglia();const mis=[],t0=Date.now();
const fine=no=>{clearInterval(ricerca);ricerca=null;navigator.geolocation.clearWatch(watch);watch=-1;wl?.release?.();wl=null;$('qui').disabled=false;
if(!mis.length){$('g1').textContent=no?'Posizione non consentita':'Posizione non trovata';$('g2').textContent=no?'Consentite la posizione a questo sito nelle impostazioni del browser, poi riprovate.':'Spostatevi a cielo aperto e toccate di nuovo Dove sono?';return}
const m=mis.reduce((a,b)=>b.coords.accuracy<=a.coords.accuracy?b:a);alti=mis.filter(x=>x!==m&&x.coords.altitude!=null).map(x=>x.coords.altitude).slice(-4);posizione(m);eta()};
watch=navigator.geolocation.watchPosition(g=>{if(!ricerca)return;mis.push(g);$('g1').textContent=`Precisione ${Math.round(g.coords.accuracy)} m, un momento…`},e=>{if(e.code==1&&ricerca)fine(true)},{enableHighAccuracy:true,maximumAge:0,timeout:60000});
ricerca=setInterval(()=>{const s=(Date.now()-t0)/1e3,b=Math.min(...mis.map(x=>x.coords.accuracy));if(mis.length>=4&&b<=15||s>12&&b<=35||s>25&&b<=100||s>60)fine()},500)}
let testoEta='';function eta(){const o=new Date(ultimo),m=Math.floor((Date.now()-ultimo)/6e4),h=`${o.getHours()}:${String(o.getMinutes()).padStart(2,'0')}`;if(m<1)testoEta=$('g2').textContent;$('g2').textContent=m<2?`${testoEta.replace(/ GPS spento.*/,'')} GPS spento, posizione delle ${h}.`:`Posizione di ${m} min fa, delle ${h}. Se vi siete spostati toccate Dove sono?`}
setInterval(()=>{if(rapido&&!ricerca&&ultimo&&Date.now()-ultimo>12e4)eta()},15000);
$('qui').onclick=dove;
$('gps').onclick=()=>{if(watch!==null){ferma();conti();map.invalidateSize();inquadra();return}
document.body.classList.add('nav');map.invalidateSize();segui=true;$('gps').textContent='Ferma GPS';$('qui').disabled=true;$('intera').textContent='Tutto il giro';$('guida').className='';$('num').className='segno no';$('num').textContent='GPS';$('g1').textContent='Cerco la posizione…';$('g2').textContent='Tenete lo schermo acceso e il telefono all\'aperto.';
if(!navigator.geolocation){$('g1').textContent='GPS non disponibile in questo browser';return}
riprendi();conti();sveglia();watch=navigator.geolocation.watchPosition(posizione,e=>{if(ultimo&&Date.now()-ultimo<20000)return;$('guida').className='';$('num').className='segno no';$('num').textContent='GPS';$('g1').textContent=e.code==1?'Posizione non consentita':'Posizione non trovata';$('g2').textContent=e.code==1?'Consentite la posizione a questo sito nelle impostazioni del browser, poi riprovate.':'Spostatevi a cielo aperto: continuo a cercare.'},{enableHighAccuracy:true,maximumAge:3000,timeout:30000});mostraQuota(null)};
// posizione vecchia: non lasciare indicazioni che sembrano attuali
setInterval(()=>{if(watch!==null&&!rapido&&ultimo&&Date.now()-ultimo>45000){$('guida').className='';$('num').className='segno no';$('num').textContent='GPS';$('g1').textContent='Posizione non aggiornata';alti=[];mostraQuota(null);$('g2').textContent=`Ultimo segnale ${Math.round((Date.now()-ultimo)/60000)||1} min fa. Non fidatevi del pallino.`}},10000);
document.addEventListener('visibilitychange',()=>{if(document.hidden||watch===null)return;if(!rapido)sveglia();else if(!ricerca&&(!ultimo||Date.now()-ultimo>6e4))dove()});
$('intera').onclick=()=>{$('centra').hidden=watch===null||!segui;if(watch!==null&&!segui){segui=true;$('intera').textContent='Tutto il giro';if(io)map.setView(io.getLatLng(),16,{animate:false})}else{segui=false;inquadra();if(watch!==null)$('intera').textContent='Torna a me'}};
// schermo intero: la pagina riempie la finestra anche dove il browser non concede il vero schermo intero
function piena(v){document.body.classList.toggle('piena',v);$('piena').textContent=v?'Riduci':'Schermo intero';try{const f=v?document.documentElement.requestFullscreen?.():document.fullscreenElement&&document.exitFullscreen();f?.catch?.(()=>{})}catch{}
setTimeout(()=>{map.invalidateSize();if(watch!==null&&segui&&io)map.setView(io.getLatLng(),map.getZoom(),{animate:false});else if(watch===null)inquadra();etichette()},250)}
$('piena').onclick=()=>piena(!document.body.classList.contains('piena'));
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&document.body.classList.contains('piena'))piena(false)});
addEventListener('resize',()=>map&&map.invalidateSize());
$('centra').onclick=()=>{segui=true;$('centra').hidden=true;$('intera').textContent='Tutto il giro';if(io)map.setView(io.getLatLng(),16,{animate:false})};
$('sfondo').onclick=()=>{carta=!carta;carta?base.addTo(map):base.remove();$('sfondo').textContent='Sfondo: '+(carta?'carta':'semplice');etichette()};
$('indietro').onclick=()=>{if(history.length>1&&dalla)history.back();else location.hash=''};let dalla=false;
function vai(e){dalla=!!e?.oldURL&&/(#cartina|#)?$/.test(e.oldURL)&&!L.some(x=>e.oldURL.endsWith('#'+x.id));ferma();if(document.body.classList.contains('piena'))piena(false);const l=L.find(x=>'#'+x.id==location.hash);if(l){scheda(l);if(subito&&P[l.id])dove();subito=false}else if(location.hash=='#cartina')generale();else{cur=null;for(const x of L)via(x);$('scheda').hidden=true;$('tutti').hidden=true;$('elenco').hidden=false;elenco();inCorso()}}
function inCorso(){let l=null;try{const g=JSON.parse(localStorage.getItem(CH));if(g&&Date.now()-g.t0<14*36e5)l=L.find(x=>x.id==g.id)}catch{}const b=$('incorso');b.hidden=!l;if(l){b.textContent='Giro in corso: '+l.n+'. Dove sono?';b.onclick=()=>{subito=true;location.hash=l.id}}}

addEventListener('hashchange',vai);vai();
if('serviceWorker'in navigator){navigator.serviceWorker.register('sw.js').catch(()=>{});
// se dopo un aggiornamento le schede sono nuove ma le tracce vecchie, si ricarica una volta sola
navigator.serviceWorker.addEventListener('controllerchange',()=>{try{if(L.some(l=>!P[l.id])&&!sessionStorage.ricarica){sessionStorage.ricarica=1;location.reload()}}catch{}})}
// dice se l'app e' davvero salvata sul telefono, controllando i file uno per uno
async function pronta(){let ok=false;try{const k=(await caches.keys()).filter(x=>x.startsWith('laghetti-'));for(const n of k){const c=await caches.open(n);const r=await Promise.all(['index.html',...[...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(x=>x.getAttribute('src')||x.getAttribute('href'))].map(f=>c.match(f,{ignoreSearch:true})));if(r.every(Boolean))ok=true}ok=ok&&!!navigator.serviceWorker.controller}catch{}
document.querySelectorAll('.pronto').forEach(e=>{e.classList.toggle('si',ok);e.textContent=ok?'✓ Salvata sul telefono: tracce, numeri e GPS funzionano senza internet.':navigator.onLine?'Sto salvando l\'app sul telefono: tenetela aperta ancora un momento.':'Non ancora salvata su questo telefono: apritela una volta con internet prima di partire.'});return ok}
(async()=>{for(let i=0;i<60&&!await pronta();i++)await new Promise(r=>setTimeout(r,2000));navigator.storage?.persist?.().catch(()=>{})})();

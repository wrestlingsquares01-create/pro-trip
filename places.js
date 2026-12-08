// Shared browser state. Scripts run in the order in index.html.
const $=id=>document.getElementById(id), all=s=>Array.from(document.querySelectorAll(s)), val=id=>$(id)?.value||'', put=(id,x)=>{if($(id))$(id).textContent=x},html=(id,x)=>{if($(id))$(id).innerHTML=x}, show=(id,on=true)=>{if($(id))$(id).hidden=!on},esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),money=n=>'₹'+Number(n).toLocaleString('en-IN',{maximumFractionDigits:2}),modal=id=>$(id)?.showModal(),close=()=>all('dialog[open]').forEach(d=>d.close()),key='hunter-bikaner-v1';
let S={fields:{},checks:{},extras:[],expenses:[],saved:[],visited:[],stage:1,events:[],contacts:[],chat:[],opts:{}};
try{Object.assign(S,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
const F=S.fields,save=()=>{try{localStorage.setItem(key,JSON.stringify(S))}catch{alert('Browser storage unavailable. Export your trip.')}},info=(t,m)=>{put('informationModalTitle',t);put('informationModalContent',m);modal('informationModal')},url=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q),openMap=q=>window.open(url(q),'_blank','noopener'),link=q=>'<a class="secondary-button" target="_blank" rel="noopener" href="'+url(q)+'">'+esc(q)+' ↗</a>',btn=(a,t,i='')=>'<button type="button" data-action="'+a+'" data-i="'+i+'">'+esc(t)+'</button>';
const places=[
['Junagarh Fort','heritage photography',100,28.0229,73.3187,'Courtyards aur museum ke liye time rakho.'],
['Rampuria Haveli','heritage photography free',35,28.0125,73.311,'Public street se sandstone façades dekho. Private property mein entry mat lena.'],
['Bhandasar Jain Temple','religious heritage',35,28.008,73.306,'Painted interiors dekho. Photography permission pooch lena.'],
['Lalgarh Palace Museum','heritage photography',75,28.042,73.32,'Museum access aur entry fee pehle confirm karo.'],
['National Research Centre on Camel','desert nature',90,28.003,73.371,'City se bahar hai. Return ride pehle plan karo.'],
['Karni Mata Temple Deshnoke','religious',60,27.79,73.34,'Outstation visit. Dono taraf ka travel alag jodo.'],
['Gajner Lake','nature photography',75,27.95,73.055,'Access aur return transport confirm karke hi niklo.'],
['Bada Bazaar','shopping food',45,28.014,73.31,'Namkeen aur local shops ke liye short walk.'],
['Sursagar Lake','nature photography',30,28.025,73.315,'Fort ke saath short photo stop plan kar sakte ho.']
];
let selected=0,category='all';const posName=i=>places[i][0]+', Bikaner, Rajasthan';
function card(i){let [name,t,m,,,tip]=places[i];return '<article><small>'+esc(t.split(' ')[0].toUpperCase())+' · ~'+m+' min</small><h3>'+name+'</h3><p>'+tip+'</p><div class="place-actions">'+btn('details','Details',i)+btn('navigate','Maps ↗',i)+btn('star',S.saved.includes(i)?'♥ Saved':'♡ Save',i)+btn('visit',S.visited.includes(i)?'✓ Visited':'Mark visited',i)+'</div></article>'}
function catalogue(){
let ids=places.map((_,i)=>i).filter(i=>places[i][0].toLowerCase().includes(val('exploreSearch').toLowerCase())&&(category==='all'||(category==='saved'?S.saved.includes(i):places[i][1].includes(category))));
let sort=val('exploreSort');if(sort==='nearest'&&gps)ids.sort((a,b)=>dist(a)-dist(b));if(sort==='duration')ids.sort((a,b)=>places[a][2]-places[b][2]);if(sort==='alphabetical')ids.sort((a,b)=>places[a][0].localeCompare(places[b][0]));
put('exploreResultCount',ids.length+' places · Visit durations estimated. Check fees and hours before leaving.'+(sort==='cheapest'?' Only street views marked free. Other fees unknown.':sort==='nearest'&&!gps?' Enable GPS for distance sorting.':''));
html('explorePlacesGrid',ids.map(card).join('')||'No matching places');html('homeRecommendations',places.map((_,i)=>i).filter(i=>!S.visited.includes(i)).slice(0,3).map(card).join(''));put('dashboardVisited',S.visited.length);put('favouriteCount',S.saved.length);put('dashboardSavedPlaces',S.saved.length+' saved')}
function toggle(list,i){if(list.includes(i))list.splice(list.indexOf(i),1);else list.push(i);save();catalogue()}
function details(i){selected=i;let p=places[i];put('placeModalTitle',p[0]);put('placeModalContent',p[5]+' Approx. '+p[2]+' min on site. Travel extra. Confirm current fees and opening hours on Maps.');modal('placeDetailsModal')}
function food(){let meal=val('mealType'),pref=val('foodPreference'),q=(pref==='all'?'':pref+' ')+(meal==='all'?'restaurants':meal);html('restaurantGrid',['Bikaner','near Junagarh Fort Bikaner','near Bikaner Junction'].map(z=>link(q+' '+z)).join(''));put('foodSuggestionResult','Maps mein menu check karo. Target for both: '+val('foodBudget')+' INR · Distance preference: '+val('foodDistance')+' km. Prices and radius are not verified.');show('foodSuggestionResult')}
function hotels(){if(val('hotelCheckOut')&&val('hotelCheckOut')<=val('hotelCheckIn'))return info('Dates','Choose a later check-out.');let area={office:F.officeAddress,bus:'bus stand',station:'railway station',city:'city centre'}[val('hotelArea')]||'Bikaner';html('hotelGrid',link('hotels '+all('[name=amenity]:checked').map(e=>e.value).join(' ')+' near '+area+' Rajasthan'));put('hotelResultCount','Budget target ₹'+val('hotelBudget')+' per night. Confirm rates, dates and minor guest policy with hotel.')}

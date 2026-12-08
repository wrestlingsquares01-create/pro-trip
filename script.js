let timer,installEvent;
function toast(t){put('toastContainer',t);clearTimeout(timer);timer=setTimeout(()=>put('toastContainer',''),4200)}
function side(on){$('sidebar')?.classList.toggle('open',on);show('sidebarBackdrop',on);$('openSidebar')?.setAttribute('aria-expanded',on)}
function go(id){if(!$(id)?.matches('[data-section]'))id='home';all('[data-section]').forEach(e=>e.hidden=e.id!==id);all('[data-page]').forEach(e=>{e.classList.toggle('active',e.dataset.page===id);e.removeAttribute('aria-current');if(e.dataset.page===id)e.setAttribute('aria-current','page')});side(false);put('currentPageTitle',id[0].toUpperCase()+id.slice(1));history.replaceState(null,'','#'+id);scrollTo(0,0);if(id==='wallet')wallet();if(['map','home'].includes(id))requestAnimationFrame(maps)}
function theme(){let t=S.opts.themeSetting||'dark';document.body.dataset.theme=t==='system'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):t;document.body.classList.toggle('still',!!S.opts.batterySaverSetting||S.opts.animationsSetting===false);if($('themeSetting'))$('themeSetting').value=t}
function contacts(){html('trustedContacts',S.contacts.map((x,i)=>'<p><a href="tel:'+String(x.phone).replace(/[^0-9+]/g,'')+'">'+esc(x.name)+' · '+esc(x.phone)+'</a> '+btn('remove-contact','Remove',i)+'</p>').join('')||'Add a family contact on your own device.')}
function render(){theme();checks();wallet();catalogue();progressTrip();timeline();contacts();clock()}
function download(name,text){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
function activity(i){close();$('activityForm').reset();if(i!==undefined){$('activityTitle').value=places[i][0];$('activityLocation').value=posName(i);$('activityDuration').value=places[i][2]}modal('activityModal')}
function csv(){download('expenses.csv','Name,Amount,Category,Paid by\n'+expenses().map(e=>[e.title,e.amount,e.category,e.who].map(s=>'"'+String(s).replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\n'))}
function gpsStop(){gps=null;for(let m of [mainMapObj,miniMapObj])m?.remove();mainMapObj=miniMapObj=layer=null;for(let id of ['mapCurrentLocation','currentLocationName','hunterLocation','emergencyLocationText','gpsStatusText','mapCoordinateStatus','locationAccuracy','emergencyLocationAccuracy','selectedPlaceDistance'])put(id,'GPS off');html('nearbyPlacesGrid','Enable GPS for nearby sights');show('mapSearchResults',false);maps()}
const dialogs={'edit-trip':'tripEditorModal','edit-return':'returnModal','edit-directorate':'directorateModal','set-budget':'budgetModal','add-expense':'expenseModal','add-contact':'contactModal','open-notifications':'notificationModal'};
function action(a,i,e){
if(dialogs[a])return modal(dialogs[a]);
let next=S.events.find(x=>!x.done);
switch(a){
case 'toggle-theme':S.opts.themeSetting=document.body.dataset.theme==='dark'?'light':'dark';theme();break;
case 'retry-connection':location.reload();break;
case 'open-weather':go('home');$('weatherTemperature').scrollIntoView({block:'center'});case 'refresh-weather':weather();break;
case 'get-location':locate();break;
case 'stop-location':gpsStop();break;
case 'share-location':if(!gps)return toast('Get location first');{let text=url(gps.join(','));if(navigator.share)navigator.share({text}).catch(()=>{});else prompt('Copy this link for family',text)}break;
case 'fullscreen-map':if(document.fullscreenElement)document.exitFullscreen();else if(e.closest('article').requestFullscreen)e.closest('article').requestFullscreen();else toast('Fullscreen unavailable');break;
case 'center-location':gps?mainMapObj?.setView(gps,16):locate();break;
case 'center-bikaner':mainMapObj?.setView([28.02,73.31],13);break;
case 'fit-trip-markers':pins('all');mainMapObj?.fitBounds(places.map(p=>p.slice(3,5)));break;
case 'clear-map-search':$('mapSearchInput').value='';show('mapSearchResults',false);break;
case 'close-selected-place':show('selectedPlacePanel',false);break;
case 'navigate-directorate':if(F.officeAddress)openMap(F.officeName+' '+F.officeAddress+' Bikaner');break;
case 'show-place-map':go('map');requestAnimationFrame(()=>pick(0));break;
case 'pin':pick(i);break;
case 'details':case 'place-details':details(i);break;
case 'navigate':openMap(posName(i));break;
case 'navigate-selected':openMap(posName(selected));break;
case 'save-selected-place':toggle(S.saved,selected);close();break;
case 'star':toggle(S.saved,i);break;
case 'visit':toggle(S.visited,i);break;
case 'show-favourites':category=category==='saved'?'all':'saved';catalogue();$('explorePlacesGrid').scrollIntoView();break;
case 'add-selected-to-plan':activity(selected);break;
case 'nearby-food':openMap('restaurants near '+(gps?gps.join(','):'Bikaner'));break;
case 'suggest-food':food();$('restaurantGrid').scrollIntoView();break;
case 'add-activity':activity();break;
case 'generate-timeline':case 'replan-timeline':generate();break;
case 'delay-activity':{let d=Number(prompt('Delay next activity by minutes','30'));if(next&&d>0&&d<1440){next.t+=d*60000;timeline();toast('Check return booking. Other times unchanged.')}else toast('Add an activity and enter a valid delay.')}break;
case 'navigate-next-activity':case 'route-event':{let x=a==='route-event'?S.events[i]:next;if(x?.loc)openMap(x.loc);else toast('Add exact location first')}break;
case 'complete-next-activity':if(next)next.done=true;timeline();break;
case 'done':S.events[i].done=!S.events[i].done;timeline();break;
case 'remove-event':S.events.splice(i,1);timeline();break;
case 'print-itinerary':print();break;
case 'add-checklist-item':$('customChecklistInput').focus();break;
case 'save-notes':S.notes=val('tripNotes');toast('Notes saved');break;
case 'final-check':{let missing=all('[data-check-id]:not(:checked)').map(b=>b.closest('label').innerText.trim().split('\n')[0]);put('finalCheckMessage',missing.length?'Review: '+missing.join(', '):'Checklist done. Official notice ek baar verify kar lena.')}break;
case 'delete-expense':if(confirm('Delete this expense?'))S.expenses.splice(i,1);wallet();break;
case 'payer':{let w=prompt('Type shyam, brother or both');if(['shyam','brother','both'].includes(w))S.payer=w;wallet()}break;
case 'export-expenses':csv();break;
case 'remove-contact':S.contacts.splice(i,1);contacts();break;
case 'wait':reply(S.stage===5?'Bhaiya ke saath raho. Kaam ho jaaye tab update karna.':'Theek hai, jab ready ho tab update karna.');break;
case 'next':reply(advice());break;
case 'edit-stage':go('journey');$('journey').querySelector('.journey-control').scrollIntoView();break;
case 'speak-hunter':speak($('hunterHomeMessage').innerText);break;
case 'read-message':speak(e.closest('.message-content').innerText);break;
case 'copy-message':navigator.clipboard?.writeText(e.closest('.message-content').innerText);break;
case 'start-voice':listen();break;
case 'stop-voice':recognizer?.abort();show('voiceOverlay',false);break;
case 'toggle-hunter-voice':S.opts.voiceRepliesSetting=!S.opts.voiceRepliesSetting;$('voiceRepliesSetting').checked=S.opts.voiceRepliesSetting;toast(S.opts.voiceRepliesSetting?'Voice on':'Voice off');break;
case 'clear-chat':if(confirm('Clear Hunter messages?')){S.chat=[];html('chatMessages','')}break;
case 'hunter-memory':put('hunterMemoryContent',names[S.stage-1]+' · '+S.visited.length+' visited · '+budgetReply());modal('hunterMemoryModal');break;
case 'hunter-chat-tools':document.querySelector('.hunter-suggestion-grid').scrollIntoView();break;
case 'mark-notifications-read':S.read=$('notificationList').innerText.replace(' | ',',');show('notificationCount',false);close();break;
case 'export-trip':download('hunter.json',JSON.stringify({...S,contacts:[],chat:[],notes:''}));break;
case 'import-trip':$('tripImportInput').click();break;
case 'reset-trip':if(confirm('Clear saved trip and personal data on this browser?')){localStorage.removeItem(key);indexedDB.deleteDatabase('hunter-images');location.reload()}return;
case 'install-app':installEvent?.prompt();break;
}
save()}
document.addEventListener('click',ev=>{
let e=ev.target.closest('button,a,[data-close-modal],#sidebarBackdrop');if(!e)return;let d=e.dataset;
if(['openSidebar','closeSidebar','sidebarBackdrop'].includes(e.id))return side(e.id==='openSidebar');
if('closeModal'in d)return close();if(d.page){ev.preventDefault();return go(d.page)}
if(d.action)return action(d.action,Number(d.i||0),e);
if(d.setStage){if(d.setStage==='work-complete')S.workDone=true;return stage(stages.indexOf(d.setStage)+1)}
if(d.reply){let n=['ready','in-bus','arrived-bikaner','at-directorate','work-done','explore','home'].indexOf(d.reply);if(n<0)return reply(advice());if(n===4)S.workDone=true;return stage(n+2)}
if(d.question)return ask(d.question);
if(d.foodItem)return openMap(d.foodItem+' Bikaner');
if(d.transport)return put('transportResult','Check '+d.transport+' options and confirm fare before leaving. '+posName(selected)+' → use Navigate for directions.');
if(d.backup){show('backupPlanResult');put('backupPlanResult',backup[d.backup]+(d.backup==='office-delay'||d.backup==='tired'?'Check return time first.':plan(d.backup==='budget'?'budget':undefined)))}
if(d.mood||d.category||d.mapFilter){all('#'+e.parentNode.id+' button').forEach(x=>{x.classList.toggle('active',x===e);x.setAttribute('aria-pressed',x===e)});if(d.mood){show('moodRecommendation');put('moodRecommendation',plan(d.mood))}if(d.category){category=d.category;catalogue()}if(d.mapFilter)pins(d.mapFilter)}
});
document.addEventListener('submit',ev=>{
ev.preventDefault();let form=ev.target;
switch(form.id){
case 'hunterMiniForm':case 'hunterChatForm':ask(form.querySelector('input,textarea').value);form.reset();return;
case 'mapSearchForm':return searchMap(val('mapSearchInput'));
case 'foodFinderForm':return food();
case 'hotelFinderForm':return hotels();
case 'smartPlannerForm':show('smartPlanResult');return put('smartPlanResult',plan());
case 'customChecklistForm':S.extras.push(val('customChecklistInput'));form.reset();break;
case 'expenseForm':addExpense();progressTrip();return;
case 'contactForm':S.contacts.push({name:val('contactName'),phone:val('contactPhone')});form.reset();break;
case 'activityForm':S.events.push({name:val('activityTitle'),loc:val('activityLocation'),t:ist(val('activityStart')),min:+val('activityDuration'),cost:+val('activityCost'),done:false});break;
default:
if(form.id==='tripEditorForm'&&val('tripArrival')&&val('tripDeparture')>=val('tripArrival'))return alert('Arrival must be after departure.');
for(let x of form.querySelectorAll('input,select,textarea'))if(x.id)F[x.id]=x.type==='checkbox'?x.checked:x.value
}
save();close();render();toast('Saved on this browser')});
document.addEventListener('input',e=>{if(e.target.id==='exploreSearch')catalogue();if(e.target.id==='expenseSearch')wallet();if(e.target.id==='tripNotes')put('notesCharacterCount',e.target.value.length+' / 3000')});
document.addEventListener('change',async ev=>{
let e=ev.target,id=e.id;
if(e.dataset.checkId){S.checks[e.dataset.checkId]=e.checked;checks()}
if(id.endsWith('Setting')){S.opts[id]=e.type==='checkbox'?e.checked:e.value;if(id==='chatHistorySetting'&&!e.checked)S.chat=[];theme()}
if(id==='expenseFilter')wallet();if(id==='nearbyRadius')nearby();if(id==='exploreSort')catalogue();
if(id==='restaurantSort')show('foodSuggestionResult');if(id==='restaurantSort')put('foodSuggestionResult','Choose distance or price in Maps. Live sorting unavailable.');
if(id==='tripImportInput'&&e.files.length){try{let v=JSON.parse(await e.files[0].text());if(!v.fields||!v.opts||!v.checks||!['expenses','events','extras','saved','visited','contacts','chat'].every(k=>Array.isArray(v[k]))||![...v.saved,...v.visited].every(n=>Number.isInteger(n)&&!!places[n])||!v.events.every(x=>Number.isFinite(x.t))||!v.expenses.every(x=>typeof x.title==='string'&&Number.isFinite(x.amount)))throw Error();if(confirm('Replace local trip with your exported backup?')){localStorage.setItem(key,JSON.stringify({...v,contacts:S.contacts,chat:[],notes:S.notes}));location.reload();return}}catch{toast('Invalid backup')}}
if(id==='memoryPhotoInput')for(let f of e.files)if(/^image\/(png|jpeg|webp)$/.test(f.type)&&f.size<6000000)photos(f);else toast('Use JPG, PNG or WebP under 6 MB');save()});
function photos(file){if(!window.indexedDB)return;let req=indexedDB.open('hunter-images',1);req.onupgradeneeded=()=>req.result.createObjectStore('pics',{autoIncrement:true});req.onsuccess=()=>{let db=req.result,tx=db.transaction('pics','readwrite'),s=tx.objectStore('pics');if(file)s.add(file);let q=s.openCursor();html('memoryGallery','');q.onsuccess=()=>{let c=q.result;if(!c)return;let img=new Image();img.src=URL.createObjectURL(c.value);img.onload=()=>URL.revokeObjectURL(img.src);img.alt='Trip memory';$('memoryGallery')?.append(img);c.continue()};tx.oncomplete=()=>db.close();tx.onabort=()=>toast('Photo could not be stored')}}
for(let [id,x] of Object.entries({...F,...S.opts})){let e=$(id);if(e?.matches('input:not([type=file]),textarea,select')){if(e.type==='checkbox')e.checked=!!x;else e.value=x}}
if($('tripNotes'))$('tripNotes').value=S.notes||'';
let old=S.chat.slice();S.chat=[];for(let [t,u] of old)message(t,u);
window.lucide?.createIcons();render();go(location.hash.slice(1));photos();weather();setInterval(clock,1000);
for(let evt of ['offline','online'])addEventListener(evt,()=>show('offlineBanner',!navigator.onLine));
addEventListener('hashchange',()=>go(location.hash.slice(1)));
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;show('installAppButton')});
let manifest=document.createElement('link');manifest.rel='manifest';manifest.href='manifest.json';document.head.append(manifest);
if('serviceWorker'in navigator&&isSecureContext)navigator.serviceWorker.register('./sw.js').catch(()=>toast('Offline cache unavailable'));

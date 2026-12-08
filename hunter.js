function advice(){let n=S.stage,name=F.profileNickname||'Shyam Bhai';if(F.assistantLanguage==='en')return name+', '+['Check documents and boarding point.','Have you boarded?','Have you reached Bikaner?','Have you reached the office?','Check the counter and collect a receipt. Is the work done?','Review your return time before sightseeing.','Check the return route.','Welcome home!'][n-1];
if(F.assistantLanguage==='hi')return name+', '+['कागज़ और टिकट देख लो।','बस में बैठ गए?','बीकानेर पहुँच गए?','निदेशालय पहुँच गए?','सही काउंटर पूछो। काम पूरा हुआ?','वापसी का समय देखकर घूमना तय करो।','वापसी का रास्ता देख लो।','घर पहुँच गए!'][n-1];
return (S.opts.friendlyModeSetting===false?'':name+', ')+['ticket aur Bhaiya ke documents check kar liye?','boarding point confirm kar lo. Bus mein baith gaye?','Bikaner pahuch gaye?','Nideshalaya pahuch gaye? '+(F.officeAddress?'Address: '+F.officeAddress:'Pehle exact office address confirm karna.'),'reception par sahi counter pooch lo. Originals aur receipt sambhal lena. Kaam ho gaya?',plan(),plan('surprise'),'welcome home! Total expense '+money(spent())+'.'][n-1]}
function speak(t){if(!window.speechSynthesis)return toast('Voice unavailable');speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(t);u.lang=F.assistantLanguage==='en'?'en-IN':'hi-IN';speechSynthesis.speak(u)}
function message(t,user=false){let e=document.createElement('div');e.className='chat-message '+(user?'user-message':'assistant-message');e.innerHTML='<div class="message-bubble">'+esc(t)+'</div>';let box=$('chatMessages');box?.append(e);if(box)box.scrollTop=box.scrollHeight;if(S.opts.chatHistorySetting){S.chat.push([t,user]);S.chat=S.chat.slice(-60);save()}}
function reply(t){message(t);put('hunterHomeMessage',t);put('journeyAssistantResponse',t);if(S.opts.voiceRepliesSetting)speak(t)}
function ask(q){message(q,true);q=q.toLowerCase().trim();if(/^(haan|han|ha|yes|हाँ|हां)$/.test(q)&&S.stage<8){if(S.stage===5)S.workDone=true;return stage(S.stage+1)}
if(/nahi|नहीं|late|delay/.test(q))return reply('Theek hai bhai, ready ho tab update karna.');
if(/kaam ho gaya|work done|काम हो गया/.test(q)){S.workDone=true;return stage(6)}
if(/budget|paise|kharch|पैसे/.test(q))return reply(budgetReply());
if(/return|wapas|वापस/.test(q))return reply(F.returnDeparture?'Return '+fmt(ist(F.returnDeparture))+' IST. Travel time ke alawa 60 min buffer rakho.':'Bhai, My Journey mein return time add kar le.');
if(/food|bhook|kha|खाना/.test(q))return reply('Kachori ya thali? Food Explorer mein paas ke options check karo. '+budgetReply());
if(/photo|surprise|ghoom|घूम/.test(q))return reply(plan(q.includes('photo')?'photography':'surprise'));
reply(advice())}
let recognizer;
function listen(){let R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return info('Voice','Use keyboard on this browser.');recognizer=new R();recognizer.lang=F.assistantLanguage==='en'?'en-IN':'hi-IN';recognizer.onresult=e=>ask(e.results[0][0].transcript);recognizer.onend=()=>show('voiceOverlay',false);recognizer.onerror=()=>toast('Voice unavailable. Type instead.');recognizer.start();show('voiceOverlay')}

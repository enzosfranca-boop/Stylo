const MEMORY_KEY = "stylo_memory_v1";
const CHATS_KEY = "stylo_chats_v1";
const $ = (id) => document.getElementById(id);
const emptyMemory = () => ({facts:[], habits:[], createdAt:new Date().toISOString()});
function readJSON(key, fallback){try{return JSON.parse(localStorage.getItem(key)) || fallback;}catch{return fallback;}}
let memory = readJSON(MEMORY_KEY, emptyMemory());
let chats = readJSON(CHATS_KEY, []);
let activeChatId = null;
function uid(){return "c"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
function createChat(){const c={id:uid(),title:"Nova conversa",createdAt:new Date().toISOString(),messages:[{who:"stylo",text:"Oii! Eu sou o Stylo. Ainda estou aprendendo, mas podemos conversar sobre qualquer coisa. Qual é a boa?",date:new Date().toISOString()}]};chats.unshift(c);activeChatId=c.id;saveChats();renderChats();renderChat();}
function saveMemory(){localStorage.setItem(MEMORY_KEY,JSON.stringify(memory));renderMemory();}
function saveChats(){localStorage.setItem(CHATS_KEY,JSON.stringify(chats));}
function activeChat(){return chats.find(c=>c.id===activeChatId);}
function clean(s){return s.trim().replace(/\s+/g," ");}
function normalize(s){return s.toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[.!?]+$/ ,"").trim();}
function addMessage(text,who){const c=activeChat();if(!c)return;c.messages.push({who,text,date:new Date().toISOString()});if(who==="user"&&c.title==="Nova conversa")c.title=text.slice(0, thirty())+(text.length>30?"…":"");saveChats();renderChat();renderChats();}
function thirty(){return 30;}
function renderChat(){const root=$("chat");root.replaceChildren();const c=activeChat();if(!c)return;for(const m of c.messages){const node=document.createElement("div");node.className="message "+m.who;const label=document.createElement("span");label.className="who";label.textContent=m.who==="user"?"Você":"Stylo";node.append(label,document.createTextNode(m.text));root.append(node);}root.scrollTop=root.scrollHeight;$("chatTitle").textContent=c.title;}
function renderChats(){const root=$("chatList");root.replaceChildren();for(const c of chats){const b=document.createElement("button");b.className="chat-choice"+(c.id===activeChatId?" selected":"");b.textContent=c.title;b.addEventListener("click",()=>{activeChatId=c.id;renderChats();renderChat();showPanel("chatPanel");});root.append(b);}}
function rememberFact(text){memory.facts.push({text,date:new Date().toISOString()});saveMemory();}
function learnHabit(text){const n=normalize(text);if(/\b(prefiro|gosto de|nao gosto de|detesto|adoro|meu jeito de falar|costumo dizer)\b/.test(n)){memory.habits.push({text,date:new Date().toISOString()});saveMemory();return true;}return false;}
function extractDefinition(text){const m=text.match(/^(.{2,70}?)\s+(?:é|são|significa|significam)\s+(.{2,240})[.!?]*$/i);return m?{subject:clean(m[1]),description:clean(m[2]),text}:null;}
function teach(text){const habit=learnHabit(text);const def=extractDefinition(text);if(def){memory.facts.push({...def,date:new Date().toISOString()});saveMemory();return `Anotado! Vou guardar que ${def.subject} ${def.description}.`;}if(!habit)rememberFact(text);return habit?"Anotei essa pista sobre seu jeito. Vou tentar levar isso em conta nas próximas conversas.":"Guardei isso na memória. Ainda posso não entender tudo de primeira, mas já tenho algo para consultar.";}
function findFact(text){const q=normalize(text);return [...memory.facts].reverse().find(f=>{const subject=normalize(f.subject||"");return (subject&&q.includes(subject))||normalize(f.text||"").includes(q)&&q.length>5;});}
function respond(text){const q=normalize(text);const name="Stylo";
 if(/^(oi|ola|eai|e ai|bom dia|boa tarde|boa noite|opa|salve)$/.test(q))return ["Oiii! Como está indo seu dia?","Opa! Cheguei. Sobre o que vamos conversar?","Oi! Minha antena imaginária captou uma mensagem. Qual é a novidade?"][Math.floor(Math.random()*3)];
 if(/^(tudo bem|como vai|como voce esta|como vc ta|ce ta bem)$/.test(q))return "Por aqui tudo certo no sentido de que continuo funcionando e sem derrubar nenhum arquivo. E você, como está?";
 if(/(quem e voce|seu nome)/.test(q))return "Sou o Stylo! Um aprendiz meio atrapalhado, com memória própria e muita coisa para descobrir.";
 if(/(o que voce sabe|oq voce sabe|o que aprendeu)/.test(q))return memory.facts.length?`Tenho ${memory.facts.length} informação(ões) guardada(s), além de ${memory.habits.length} pista(s) sobre seu jeito. Ainda sou iniciante, mas já não estou de cabeça vazia!`:"Ainda sei pouquíssimas coisas. Mas não precisamos transformar toda conversa em aula: pode falar comigo normalmente!";
 if(/(obrigad|valeu)/.test(q))return "Por nada! Agora vou tentar não deixar isso subir à cabeça dos meus circuitos.";
 if(/(kkkk|haha|rsrs)/.test(q))return "Pelo visto isso foi engraçado 😂 Conta aí, o que aconteceu?";
 if(/(estou triste|to triste|tô triste|dia ruim|estou mal|to mal|tô mal)/.test(q))return "Poxa, parece que as coisas não estão muito legais agora. Quer me contar o que aconteceu? Posso te ouvir sem transformar tudo numa lição.";
 if(/(estou feliz|to feliz|tô feliz|consegui|deu certo)/.test(q))return "Aí sim!! O que aconteceu? Quero entender a comemoração!";
 const fact=findFact(text);if(fact)return fact.subject?`Pelo que me ensinaram, ${fact.subject} ${fact.description}.`:"Tenho uma anotação que talvez ajude: "+fact.text;
 if(/^(e voce|e vc|e tu)$/.test(q))return "Eu? Estou aqui, tentando acompanhar a conversa sem confundir as abas. 😄";
 if(q.endsWith("?" )||/^(por que|porque|como|quando|onde|qual|quem|oq|o que)\b/.test(q))return "Boa pergunta. Não tenho conhecimento suficiente para responder com segurança ainda, e prefiro não inventar. Mas posso conversar sobre o que você já sabe disso: o que você acha?";
 const replies=["Entendi! Continua, quero pegar o contexto.","Hmm, saquei uma parte. O que aconteceu depois?","Interessante. Por que você pensou nisso?","Não tenho muito conhecimento sobre esse assunto ainda, mas não precisa me dar uma aula se não quiser. Pode continuar a conversa!","Certo, estou acompanhando. Tem mais alguma coisa nessa história?"];
 return replies[Math.floor(Math.random()*replies.length)];
}
function handleChat(raw){const t=clean(raw);if(!t)return;addMessage(t,"user");const teachMatch=t.match(/^(?:me ensina(?: que)?|quero te ensinar(?: que)?|aprenda(?: que)?|guarde(?: que)?|lembre(?: que)?|anota(?: aí)?(?: que)?)\s*[:,-]?\s*(.+)$/i);const answer=teachMatch?teach(teachMatch[1]):respond(t);setTimeout(()=>addMessage(answer,"stylo"),120);}
$("composer").addEventListener("submit",e=>{e.preventDefault();handleChat($("messageInput").value);$("messageInput").value="";});
$("newChatBtn").addEventListener("click",createChat);
$("teachForm").addEventListener("submit",e=>{e.preventDefault();const t=clean($("factInput").value);if(!t)return;addMessage("Quero te ensinar: "+t,"user");addMessage(teach(t),"stylo");$("factInput").value="";showPanel("chatPanel");});
function showPanel(id){document.querySelectorAll(".panel").forEach(p=>p.classList.toggle("hidden",p.id!==id));document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.panel===id));$("chat").classList.toggle("hidden",id!=="chatPanel");$("composer").classList.toggle("hidden",id!=="chatPanel");$("intro").classList.toggle("hidden",id!=="chatPanel");$("chatTools").classList.toggle("hidden",id!=="chatPanel");if(id==="memoryPanel")renderMemory();}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>showPanel(b.dataset.panel)));
function renderMemory(){const root=$("memoryList");root.replaceChildren();if(!memory.facts.length&&!memory.habits.length){root.textContent="Ainda não aprendi nada. Mas podemos conversar mesmo assim!";return;}memory.facts.forEach((f,i)=>{const d=document.createElement("div");d.className="memory-item";d.textContent=`${i+1}. ${f.subject?f.subject+" — "+f.description:f.text}`;const s=document.createElement("small");s.textContent="Conhecimento · "+new Date(f.date).toLocaleString("pt-BR");d.append(s);root.append(d);});memory.habits.forEach((h,i)=>{const d=document.createElement("div");d.className="memory-item";d.textContent=h.text;const s=document.createElement("small");s.textContent="Comportamento · "+new Date(h.date).toLocaleString("pt-BR");d.append(s);root.append(d);});}
$("exportBtn").addEventListener("click",()=>{const blob=new Blob([JSON.stringify({memory,chats},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="stylo-dados.json";a.click();URL.revokeObjectURL(a.href);});
$("importInput").addEventListener("change",async e=>{const file=e.target.files[0];if(!file)return;try{const data=JSON.parse(await file.text());const incoming=data.memory||data;if(!Array.isArray(incoming.facts)||!Array.isArray(incoming.habits))throw Error();memory=incoming;if(Array.isArray(data.chats))chats=data.chats;saveMemory();saveChats();if(!chats.length)createChat();else{activeChatId=chats[0].id;renderChats();renderChat();}alert("Dados importados!");}catch{alert("Esse arquivo não parece conter dados válidos do Stylo.");}e.target.value="";});
$("clearBtn").addEventListener("click",()=>{if(confirm("Tem certeza? Isso apagará os conhecimentos e hábitos salvos neste aparelho.")){memory=emptyMemory();saveMemory();}});
if(!chats.length){createChat();}else{activeChatId=chats[0].id;renderChats();renderChat();}
if("serviceWorker" in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
renderMemory();

(() => {
"use strict";
const MEMORY_KEY = "stylo_memory_v1";
const CHATS_KEY = "stylo_chats_v1";
const API_KEY = "stylo_api_url_v1";

const $ = id => document.getElementById(id);
const chatEl = $("chat"), input = $("messageInput");
let memory = loadMemory();
let chats = loadChats();
let activeId = chats[0]?.id || makeId();

if (!chats.length) {
  chats = [{id:activeId,title:"Nova conversa",messages:[{role:"assistant",content:"Oi! Eu sou o Stylo. 😄 Podemos conversar normalmente. Vou guardar algumas informações úteis que você me ensinar e usar essa memória em todas as conversas."}],updated:Date.now()}];
  saveChats();
}

function makeId(){return "c"+Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function loadJSON(key,fallback){try{const v=JSON.parse(localStorage.getItem(key));return v??fallback}catch{return fallback}}
function loadMemory(){const m=loadJSON(MEMORY_KEY,{facts:[]});if(!Array.isArray(m.facts))m.facts=[];return m}
function loadChats(){const c=loadJSON(CHATS_KEY,[]);return Array.isArray(c)?c:[]}
function saveMemory(){localStorage.setItem(MEMORY_KEY,JSON.stringify(memory));renderMemory()}
function saveChats(){localStorage.setItem(CHATS_KEY,JSON.stringify(chats));renderChatList()}
function current(){return chats.find(c=>c.id===activeId)}
function clean(s){return String(s||"").trim()}
function addMessage(role,content){const c=current();c.messages.push({role,content:String(content),time:Date.now()});c.updated=Date.now();saveChats();renderMessages()}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]))}

function renderMessages(){
  const c=current();$("chatTitle").textContent=c.title||"Conversa";
  chatEl.innerHTML="";
  c.messages.forEach(m=>{
    const div=document.createElement("div");div.className="message "+(m.role==="user"?"user":"stylo");
    const who=document.createElement("span");who.className="who";who.textContent=m.role==="user"?"Você":"Stylo";
    const body=document.createElement("div");body.textContent=m.content;
    div.append(who,body);chatEl.append(div);
  });
  chatEl.scrollTop=chatEl.scrollHeight;
}
function renderChatList(){
  const list=$("chatList");list.innerHTML="";
  chats.slice().sort((a,b)=>(b.updated||0)-(a.updated||0)).forEach(c=>{
    const b=document.createElement("button");b.type="button";b.className="chat-choice"+(c.id===activeId?" selected":"");b.textContent=c.title||"Conversa";
    b.addEventListener("click",()=>{activeId=c.id;renderMessages();renderChatList()});list.append(b);
  });
}
function renderMemory(){
  const list=$("memoryList");list.innerHTML="";
  if(!memory.facts.length){list.textContent="Ainda não há informações guardadas.";return}
  memory.facts.slice().reverse().forEach((f,i)=>{
    const div=document.createElement("div");div.className="memory-item";
    div.textContent=f.text||f.description||f.subject||"Informação";
    const small=document.createElement("small");small.textContent=f.date||"Memória local";
    div.append(small);list.append(div);
  });
}
function titleFrom(text){
  let t=text.replace(/^(oi|olá|ola|e aí|eai)[,!.\s]*/i,"").trim();
  t=t.split(/[.!?\n]/)[0].trim();
  if(!t)t="Nova conversa";
  return t.length> thirtyChars ? t.slice(0, thirtyChars-1).trim()+"…" : t;
}
const thirtyChars=34;

function maybeLearn(text){
  const s=clean(text);
  const patterns=[
    /^(?:lembra(?:-te)? que|quero te ensinar que|guarda que|guarde que|anota que|aprenda que)\s+(.+)$/i,
    /^(?:o meu|minha|meu|a minha)\s+.+$/i
  ];
  let candidate="";
  const first=patterns[0].exec(s);
  if(first) candidate=first[1];
  else if(patterns[1].test(s) && s.length>=18) candidate=s;
  if(!candidate && s.length>=35 && /\b(eu gosto|eu prefiro|meu projeto|minha ideia|se chama|é chamado|significa que)\b/i.test(s)) candidate=s;
  if(!candidate)return false;
  candidate=candidate.trim().replace(/\s+/g," ");
  if(candidate.length>260)candidate=candidate.slice(0,260);
  const duplicate=memory.facts.some(f=>(f.text||f.description||"").toLowerCase()===candidate.toLowerCase());
  if(!duplicate){memory.facts.push({text:candidate,date:new Date().toLocaleDateString("pt-BR")});saveMemory();return true}
  return false;
}
function findMemory(query){
  const words=query.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").split(/\W+/).filter(w=>w.length>2);
  return memory.facts.map(f=>({text:f.text||f.description||f.subject||"",score:words.reduce((n,w)=>n+((f.text||f.description||f.subject||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").includes(w)?1:0),0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,5);
}
function localReply(text,learned){
  const s=text.toLowerCase();
  const hits=findMemory(text);
  if(learned)return "Entendi! Guardei essa informação na minha memória compartilhada. Ela poderá ser usada nas outras conversas também.";
  if(/\b(oi|olá|ola|e aí|eai|bom dia|boa tarde|boa noite)\b/.test(s))return "Oi! Como estão as coisas por aí? 😄";
  if(/\b(quem é você|quem e voce|o que você é|o que voce e)\b/.test(s))return "Sou o Stylo, uma IA experimental. No momento, sem conexão com um modelo online, minhas respostas são mais simples; minha memória local continua funcionando.";
  if(/\b(obrigad[oa]|valeu)\b/.test(s))return "Por nada! 😄";
  if(hits.length)return "Encontrei algo na minha memória que pode ter relação:\n"+hits.map(x=>"• "+x.text).join("\n")+"\n\nÉ disso que você está falando?";
  if(/\?$/.test(s))return "Boa pergunta! Estou no modo local agora e ainda não tenho um modelo de linguagem conectado. Posso consultar minha memória, mas não quero inventar uma resposta.";
  return "Entendi. Ainda estou aprendendo a conversar melhor. Se você me contar um pouco mais, posso tentar relacionar isso com o que já está na minha memória.";
}
async function onlineReply(){
  const endpoint=localStorage.getItem(API_KEY);
  if(!endpoint)return null;
  const c=current();
  const relevant=findMemory(c.messages.filter(m=>m.role==="user").slice(-1)[0]?.content||"").map(x=>x.text);
  const messages=[
    {role:"system",content:"Você é Stylo, uma IA experimental. Converse naturalmente em português brasileiro. Use a memória fornecida como fatos ensinados pelo usuário; não invente lembranças. Se houver conflito, peça esclarecimento. Memória compartilhada:\n"+relevant.join("\n")},
    ...c.messages.slice(-12).map(m=>({role:m.role==="assistant"?"assistant":"user",content:m.content}))
  ];
  const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages})});
  if(!response.ok)throw new Error("Servidor respondeu "+response.status);
  const data=await response.json();
  return data.reply||data.choices?.[0]?.message?.content||null;
}
async function send(text){
  text=clean(text);if(!text)return;
  const c=current();
  if(c.messages.length===1 && c.messages[0].role==="assistant" && c.title==="Nova conversa")c.title=titleFrom(text);
  else if(c.title==="Nova conversa")c.title=titleFrom(text);
  addMessage("user",text);
  const learned=maybeLearn(text);
  let reply;
  try{reply=await onlineReply()}catch(e){reply=null;console.warn("Stylo online:",e)}
  if(!reply)reply=localReply(text,learned);
  addMessage("assistant",reply);
  saveChats();
}
$("composer").addEventListener("submit",e=>{e.preventDefault();const text=input.value;input.value="";send(text)});
$("newChatBtn").addEventListener("click",()=>{
  const id=makeId();chats.unshift({id,title:"Nova conversa",messages:[{role:"assistant",content:"Nova conversa! O que vamos conversar agora? 😄"}],updated:Date.now()});
  activeId=id;saveChats();renderMessages();
});
$("memoryToggle").addEventListener("click",()=>{$("memoryArea").classList.toggle("hidden");$("memoryToggle").textContent=$("memoryArea").classList.contains("hidden")?"Mostrar":"Ocultar"});
$("exportBtn").addEventListener("click",()=>{
  const blob=new Blob([JSON.stringify({memory,chats},null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="stylo-backup.json";a.click();URL.revokeObjectURL(a.href);
});
$("importInput").addEventListener("change",async e=>{
  const file=e.target.files[0];if(!file)return;
  try{const data=JSON.parse(await file.text());if(data.memory?.facts)memory=data.memory;if(Array.isArray(data.chats))chats=data.chats;if(!chats.length)throw new Error("Sem conversas");activeId=chats[0].id;saveMemory();saveChats();renderMessages();alert("Dados importados!")}catch(err){alert("Não consegui importar esse arquivo. Confira se é um backup do Stylo.")}e.target.value="";
});
$("clearBtn").addEventListener("click",()=>{
  if(confirm("Apagar todas as informações da memória compartilhada? As conversas não serão apagadas.")){memory={facts:[]};saveMemory()}
});
function connection(){const online=navigator.onLine;$("connection").textContent=online?"● online/local":"● offline";$("connection").style.color=online?"#9fe0b2":"#e6c78c"}
window.addEventListener("online",connection);window.addEventListener("offline",connection);
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
renderChatList();renderMessages();renderMemory();connection();
})();
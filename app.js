const KEY = "stylo_memory_v1";
const $ = (id) => document.getElementById(id);
const emptyMemory = () => ({facts:[], habits:[], createdAt:new Date().toISOString()});
let memory = loadMemory();

function loadMemory(){
  try { return JSON.parse(localStorage.getItem(KEY)) || emptyMemory(); }
  catch { return emptyMemory(); }
}
function saveMemory(){ localStorage.setItem(KEY, JSON.stringify(memory)); renderMemory(); }
function clean(s){ return s.trim().replace(/\s+/g," "); }
function addMessage(text, who){
  const node=document.createElement("div");
  node.className="message "+who;
  const label=document.createElement("span"); label.className="who"; label.textContent=who==="user"?"Você":"Stylo";
  node.append(label,document.createTextNode(text));
  $("chat").append(node); $("chat").scrollTop=$("chat").scrollHeight;
}
function normalize(s){return s.toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[.!?]+$/,"").trim();}
function rememberFact(text){
  const fact={text, date:new Date().toISOString()};
  memory.facts.push(fact); saveMemory();
}
function learnHabit(text){
  const patterns=[
    {re:/\b(eu costumo dizer|quando eu digo)\s+(.+?)\s+(quando|para)\s+(.+)/i, kind:"expressão"},
    {re:/\b(eu gosto de|prefiro)\s+(.+)/i, kind:"preferência"},
    {re:/\b(eu nao gosto de|não gosto de)\s+(.+)/i, kind:"preferência"}
  ];
  for(const p of patterns){const m=text.match(p.re);if(m){memory.habits.push({text,kind:p.kind,date:new Date().toISOString()});saveMemory();return true;}}
  return false;
}
function extractDefinition(text){
  const patterns=[
    /^(.{2,70}?)\s+(?:é|são|significa|significam)\s+(.{2,220})[.!?]*$/i,
    /^(.{2,70}?)\s+(?:tem|possui)\s+(.{2,180})[.!?]*$/i
  ];
  for(const re of patterns){const m=text.match(re);if(m)return {subject:clean(m[1]),description:clean(m[2]),text};}
  return null;
}
function teach(text){
  const habit=learnHabit(text);
  const definition=extractDefinition(text);
  if(definition){memory.facts.push({...definition,date:new Date().toISOString()});saveMemory();return "Anotei! Acho que consegui guardar isso direitinho. Se eu misturar as coisas depois, pode me corrigir.";}
  if(habit)return "Anotei uma pista sobre seu jeito de conversar. Ainda estou aprendendo a interpretar essas pistas!";
  rememberFact(text);
  return "Guardei suas palavras como um ensinamento. Ainda não entendi todos os detalhes, mas posso consultar isso depois.";
}
function findFact(question){
  const q=normalize(question);
  const direct=memory.facts.slice().reverse().find(f=>{
    if(!f.subject)return normalize(f.text).includes(q)||q.includes(normalize(f.text).slice(0,35));
    const s=normalize(f.subject);
    return q.includes(s)||s.includes(q.replace(/^(o que e|quem e|me fale sobre)\s*/,""));
  });
  return direct||null;
}
function respond(text){
  const q=normalize(text);
  if(/^(oi|ola|eai|e ai|bom dia|boa tarde|boa noite)$/.test(q))return "Oii! Eu ia dizer algo muito inteligente, mas esqueci no caminho. Como você está?";
  if(q.includes("seu nome")||q==="quem e voce")return "Eu sou o Stylo! Meu nome eu sei. Agora, sobre o resto... estamos trabalhando nisso.";
  if(q.includes("o que voce sabe")||q.includes("oq voce sabe"))return memory.facts.length?`Sei algumas coisas! Tenho ${memory.facts.length} ensinamento(s) guardado(s). Ainda sou um aprendiz, então posso precisar de uma ajudinha.`:"Quase nada ainda. Minha cabeça está tipo uma biblioteca antes da inauguração.";
  const fact=findFact(text);
  if(fact){
    if(fact.subject&&fact.description)return `Pelo que você me ensinou, ${fact.subject} ${fact.description}. Acertei?`;
    return `Eu tenho isto anotado: “${fact.text}”. Ainda estou entendendo como usar essa informação.`;
  }
  if(q.includes("por que")||q.includes("porque")||q.startsWith("como ")){
    const related=memory.facts.filter(f=>f.subject||f.text).slice(-2);
    if(related.length)return "Não tenho certeza. Posso tentar pensar, mas ainda não tenho conhecimento suficiente para responder com confiança. O que você acha?";
  }
  const habit=memory.habits.length? " E acho que estou começando a pegar um pouco do seu jeito de falar.":"";
  const starters=["Não sei responder isso ainda. Minha enciclopédia interna tem umas três páginas e uma delas está de cabeça para baixo.","Essa pergunta foi mais rápida que meu pensamento. Não sei ainda!","Hmm... não aprendi isso. Você me ensina?","Não tenho informação suficiente para responder sem inventar. E inventar não vale!"];
  return starters[Math.floor(Math.random()*starters.length)]+habit;
}
function handleChat(text){
  const t=clean(text);if(!t)return;
  addMessage(t,"user");
  const teachMatch=t.match(/^(me ensina|aprenda que|guarde que|lembre que)\s*[:,-]?\s*(.+)$/i);
  let answer;
  if(teachMatch)answer=teach(teachMatch[2]);
  else answer=respond(t);
  setTimeout(()=>addMessage(answer,"stylo"),180);
}
$("composer").addEventListener("submit",e=>{e.preventDefault();handleChat($("messageInput").value);$("messageInput").value="";});
$("teachForm").addEventListener("submit",e=>{e.preventDefault();const t=clean($("factInput").value);if(!t)return;addMessage("Quero te ensinar: "+t,"user");addMessage(teach(t),"stylo");$("factInput").value="";showPanel("chatPanel");});
function showPanel(id){
  document.querySelectorAll(".panel").forEach(p=>p.classList.toggle("hidden",p.id!==id));
  document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.panel===id));
  $("chat").classList.toggle("hidden",id!=="chatPanel");
  $("composer").classList.toggle("hidden",id!=="chatPanel");
  $("intro").classList.toggle("hidden",id!=="chatPanel");
  if(id==="memoryPanel")renderMemory();
}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>showPanel(b.dataset.panel)));
function renderMemory(){
  const root=$("memoryList");root.replaceChildren();
  if(!memory.facts.length&&!memory.habits.length){root.textContent="Ainda não aprendi nada. Esta seção está tão vazia quanto minha cabeça no primeiro dia.";return;}
  memory.facts.forEach((f,i)=>{const d=document.createElement("div");d.className="memory-item";d.textContent=`${i+1}. ${f.subject?f.subject+" — "+f.description:f.text}`;const s=document.createElement("small");s.textContent="Conhecimento · "+new Date(f.date).toLocaleString("pt-BR");d.append(s);root.append(d);});
  memory.habits.forEach((h,i)=>{const d=document.createElement("div");d.className="memory-item";d.textContent=h.text;const s=document.createElement("small");s.textContent="Comportamento · "+new Date(h.date).toLocaleString("pt-BR");d.append(s);root.append(d);});
}
$("exportBtn").addEventListener("click",()=>{
  const blob=new Blob([JSON.stringify(memory,null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="stylo-memoria.json";a.click();URL.revokeObjectURL(a.href);
});
$("importInput").addEventListener("change",async e=>{
  const file=e.target.files[0];if(!file)return;
  try{const data=JSON.parse(await file.text());if(!Array.isArray(data.facts)||!Array.isArray(data.habits))throw Error();memory=data;saveMemory();alert("Memória importada!");}
  catch{alert("Esse arquivo não parece ser uma memória válida do Stylo.");}
  e.target.value="";
});
$("clearBtn").addEventListener("click",()=>{if(confirm("Tem certeza? Isso apagará os conhecimentos e hábitos salvos neste aparelho.")){memory=emptyMemory();saveMemory();}});
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
renderMemory();

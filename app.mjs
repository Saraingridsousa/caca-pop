import { carregarProgresso, guardarProgresso, dataDisponivel, nomeDia } from './arquivo.mjs?v=3';
import { montarCalendario } from './calendario.mjs?v=3';
import { dataBrasilia, criarGrade, trecho, reconhecer } from './jogo.mjs?v=3';
const $ = id => document.getElementById(id);
const tabuleiro = $('tabuleiro'), lista = $('palavras'), avisos = $('avisos');
const storage = () => {try{return window.localStorage;}catch{return null;}};
const PALETA = ['#b9edd8','#ffcfe9','#fff0a8','#cfe7ff','#e4d1ff','#ffcdbb','#cff1ab','#f5cee0','#cde8f3','#ded1f4'];
const horario = new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const hojeInicial=dataBrasilia(), pedidoDia=new URL(location.href).searchParams.get('dia');
let diaAberto=dataDisponivel(pedidoDia,hojeInicial)&&pedidoDia!==hojeInicial?pedidoDia:null, hojeVisto=hojeInicial;
let jogo, botoes=[], itens=new Map(), achados=new Map();
let origem=null, ponteiro=null, cursor=0, previsual=[], erro=[];
function avisar(msg) { avisos.textContent = msg; }
function inicializar(hoje = dataBrasilia()) {
 const data=diaAberto??hoje;
 if(jogo?.data===data)return;
 jogo=criarGrade(data);
 tabuleiro.style.setProperty('--colunas',jogo.tam);
 $('medida-grade').textContent=jogo.tam+' × '+jogo.tam;
 origem=null;ponteiro=null;cursor=0;previsual=[];erro=[];achados=new Map();itens=new Map();
 $('data').textContent=nomeDia(data);
 $('rotulo-data').textContent=data===hoje?'DESAFIO DE HOJE':'EDIÇÃO DO ARQUIVO';
 $('sobre-rotulo').textContent=data===hoje?'TEMA DE HOJE':'TEMA DA EDIÇÃO';
 $('titulo-lista').textContent=data===hoje?'Palavras do dia':'Palavras da edição';
 $('final-texto').textContent=data===hoje?'Encontrou as 10 palavras do dia.':'Encontrou as 10 palavras desta edição.';
 $('memo-titulo').textContent=data===hoje?'Volta amanhã!':'O desafio de hoje tá no ar.';
 $('ir-hoje').hidden=data===hoje;
 $('data').dateTime=data;
 $('edicao').textContent=jogo.edicao>0?'EDIÇÃO #'+String(jogo.edicao).padStart(3,'0'):'ARQUIVO';
 $('sobre-tema').textContent=jogo.tema;
 const fr=document.createDocumentFragment();
 botoes=jogo.cells.map((letra,i)=>{
  const b=document.createElement('button');
  b.type='button'; b.className='cell'; b.dataset.celula=i; b.textContent=letra; b.tabIndex=i===0?0:-1;
  b.setAttribute('aria-label',letra+', linha '+(Math.floor(i/jogo.tam)+1)+', coluna '+(i%jogo.tam+1));
  fr.append(b);return b;
 });
 tabuleiro.replaceChildren(fr);
 lista.replaceChildren(...jogo.words.map(w=>{
  const li=document.createElement('li'), caixa=document.createElement('span'), t=document.createElement('span');
  caixa.setAttribute('aria-hidden','true');t.textContent=w.rotulo.toLocaleUpperCase('pt-BR');
  li.append(caixa,t);itens.set(w.id,li);return li;
 }));
 for(const x of carregarProgresso(storage(),data)){
  const caminho=trecho(x[0],x[1],jogo.tam), w=reconhecer(jogo.cells,caminho,jogo.words);
  if(w)achados.set(w.id,caminho);
 }
 redesenhar();
}
function salvar() {
 guardarProgresso(storage(),jogo.data,[...achados.values()].map(c=>[c[0],c.at(-1)]));
}
function limparPrevia(){for(const i of previsual)botoes[i]?.classList.remove('preview');previsual=[];}
function mostrar(a,b) {
 limparPrevia();
 if(a===null)return;
 const c=b===null?[a]:trecho(a,b,jogo.tam);
 previsual=c.length?c:[a];for(const i of previsual)botoes[i].classList.add('preview');
}
function limpar() {origem=null;limparPrevia();}
function redesenhar() {
 botoes.forEach(b=>b.classList.remove('found'));
 jogo.words.forEach((w,i)=>{
  const caminho=achados.get(w.id), li=itens.get(w.id), cor=PALETA[i];
  li.classList.toggle('feito',Boolean(caminho));li.style.setProperty('--found',cor);
  li.firstChild.textContent=caminho?'✓':'';
  if(caminho)li.setAttribute('aria-label',w.rotulo+' — encontrada');else li.removeAttribute('aria-label');
  for(const c of caminho??[]){
   botoes[c].classList.add('found');botoes[c].style.setProperty('--found',cor);
  }
 });
 $('total').textContent=achados.size+'/10';
 $('progresso').value=achados.size;
 $('final').hidden=achados.size!==10;
}
function marcar(a,b){
 const caminho=trecho(a,b,jogo.tam), w=reconhecer(jogo.cells,caminho,jogo.words);
 limpar();
 erro.forEach(i=>botoes[i]?.classList.remove('nope'));erro=[];
 if(!w){
  erro=caminho.length>1?caminho:[a,b];
  erro.forEach(i=>botoes[i]?.classList.add('nope'));
  const data=jogo.data, xs=erro;
  setTimeout(()=>{if(jogo.data===data)xs.forEach(i=>botoes[i]?.classList.remove('nope'));},260);
  avisar('Não valeu desta vez. Procure uma das palavras da lista.');
  return;
 }
 if(achados.has(w.id)){avisar('Você já encontrou '+w.rotulo+'.');return;}
 achados.set(w.id,caminho);salvar();redesenhar();
 if(achados.size===10){avisar('Fase completa! Dez de dez palavras.');return;}
 avisar(w.rotulo+' encontrada. '+achados.size+' de 10.');
}
function escolher(i){
 if(origem===null){origem=i;mostrar(i,null);avisar('Primeira letra marcada. Agora escolha a última.');}
 else if(origem===i){limpar();avisar('Seleção cancelada.');}
 else marcar(origem,i);
}
function focar(i,novoFoco=false){
 if(!botoes[i])return;
 botoes[cursor].tabIndex=-1;cursor=i;botoes[cursor].tabIndex=0;
 if(novoFoco)botoes[cursor].focus({preventScroll:true});
}
function celula(el){const b=el?.closest?.('.cell');return b&&tabuleiro.contains(b)?Number(b.dataset.celula):null;}
function naPosicao(e){
 const direta=celula(document.elementFromPoint(e.clientX,e.clientY));
 if(direta!==null||e.pointerType!=='touch')return direta;
 const rect=tabuleiro.getBoundingClientRect(), x=e.clientX-rect.left, y=e.clientY-rect.top;
 // O dedo não precisa acertar o pixel exato entre duas letras.
 if(x < -4||y < -4||x > rect.width+4||y > rect.height+4)return null;
 const linha=Math.max(0,Math.min(jogo.tam-1,Math.floor(y/rect.height*jogo.tam)));
 const coluna=Math.max(0,Math.min(jogo.tam-1,Math.floor(x/rect.width*jogo.tam)));
 return linha*jogo.tam+coluna;
}
tabuleiro.addEventListener('pointerdown',e=>{
 const i=naPosicao(e);
 if(i===null||!e.isPrimary||e.button!==0)return;
 e.preventDefault();
 ponteiro={id:e.pointerId,i,moveu:false};
 focar(i,true);tabuleiro.setPointerCapture(e.pointerId);
 if(origem===null)mostrar(i,null);
});
tabuleiro.addEventListener('pointermove',e=>{
 if(ponteiro?.id!==e.pointerId)return;
 const i=naPosicao(e);
 if(i!==null&&i!==ponteiro.i)ponteiro.moveu=true;
 if(ponteiro.moveu)mostrar(ponteiro.i,i);
});
tabuleiro.addEventListener('pointerup',e=>{
 if(ponteiro?.id!==e.pointerId)return;
 const {i,moveu}=ponteiro;ponteiro=null;
 const b=naPosicao(e);
 if(b===null){limpar();return;}
 if(moveu&&i===b){limpar();return;}
 if(moveu||i!==b)marcar(i,b);else escolher(i);
});
tabuleiro.addEventListener('pointercancel',()=>{ponteiro=null;limpar();});
tabuleiro.addEventListener('click',e=>{
 const i=celula(e.target);
 if(e.detail===0&&i!==null){focar(i);escolher(i);}
});
tabuleiro.addEventListener('keydown',e=>{
 const atual=celula(e.target);if(atual===null)return;
 if(e.key==='Escape'){limpar();return;}
 const d={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];
 if(!d)return;e.preventDefault();
 const y=Math.floor(atual/jogo.tam)+d[0],x=atual%jogo.tam+d[1];
 if(y<0||x<0||y>=jogo.tam||x>=jogo.tam)return;
 focar(y*jogo.tam+x,true);
 if(origem!==null)mostrar(origem,cursor);
});
$('ajuda-abre').addEventListener('click',()=>$('ajuda').showModal());
$('ajuda').addEventListener('click',e=>{if(e.target===$('ajuda'))$('ajuda').close();});
$('compartilhar').addEventListener('click',async()=>{
 const btn=$('compartilhar');
 const txt='CaçaPop! · '+$('data').textContent+'\n'+jogo.tema+' · 10/10 ✨\n'+urlDia(jogo.data).href;
 try {await navigator.clipboard.writeText(txt);btn.textContent='Resultado copiado ✓';avisar('Resultado copiado.');}
 catch {btn.textContent='Não consegui copiar';avisar('A cópia não ficou disponível neste navegador.');}
 setTimeout(()=>{btn.textContent='Copiar meu resultado ↗';},2100);
});
function urlDia(dia){
 const url=new URL(location.href);url.hash='';
 if(dia===dataBrasilia())url.searchParams.delete('dia');else url.searchParams.set('dia',dia);
 return url;
}
function selecionar(dia){
 const hoje=dataBrasilia();
 if(!dataDisponivel(dia,hoje))return;
 diaAberto=dia===hoje?null:dia;
 history.replaceState(null,'',urlDia(dia));
 inicializar(hoje);
 $('sobre-tema').focus({preventScroll:true});
 $('sobre-tema').scrollIntoView({block:'nearest'});
 avisar('Edição de '+nomeDia(dia)+' aberta. Tema: '+jogo.tema+'.');
}
$('ir-hoje').addEventListener('click',()=>selecionar(dataBrasilia()));
$('abrir-calendario').hidden=false;
const atualizarCalendario=montarCalendario({
 qualHoje:dataBrasilia,qualDia:()=>jogo.data,
 contagem:dia=>carregarProgresso(storage(),dia).length,escolher:selecionar,
});
function atualizarRelogio(){
 const hoje=dataBrasilia();
 inicializar(hoje);
 if(hoje!==hojeVisto){hojeVisto=hoje;atualizarCalendario();}
 const [h,m]=horario.format(new Date()).split(':').map(Number);
 const minutos=1440-(h*60+m), hh=Math.floor(minutos/60), mm=minutos%60;
 $('faltam').textContent='Próxima edição em '+(hh?hh+'h ':'')+String(mm).padStart(2,'0')+'min';
}
atualizarRelogio();
setInterval(atualizarRelogio,15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)atualizarRelogio();});
window.addEventListener('pageshow',atualizarRelogio);

import { TAM, dataBrasilia, criarGrade, trecho, reconhecer } from './jogo.mjs';
const $ = id => document.getElementById(id);
const tabuleiro = $('tabuleiro'), lista = $('palavras'), avisos = $('avisos');
const ARMAZENAMENTO = 'cacapop:v1:partida';
const PALETA = ['#b9edd8','#ffcfe9','#fff0a8','#cfe7ff','#e4d1ff','#ffcdbb','#cff1ab','#f5cee0','#cde8f3','#ded1f4'];
const dataBonita = new Intl.DateTimeFormat('pt-BR',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
const horario = new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
let jogo, botoes=[], itens=new Map(), achados=new Map();
let origem=null, ponteiro=null, cursor=0, previsual=[], erro=[];
function avisar(msg) { avisos.textContent = msg; }
function inicializar() {
 const data=dataBrasilia();
 if(jogo?.data===data)return;
 jogo=criarGrade(data);
 origem=null;ponteiro=null;cursor=0;previsual=[];erro=[];achados=new Map();itens=new Map();
 $('data').textContent=dataBonita.format(new Date(data+'T12:00:00Z'));
 $('data').dateTime=data;
 $('edicao').textContent='EDIÇÃO #'+String(Math.max(1,jogo.edicao)).padStart(3,'0');
 $('sobre-tema').textContent=jogo.tema;
 const fr=document.createDocumentFragment();
 botoes=jogo.cells.map((letra,i)=>{
  const b=document.createElement('button');
  b.type='button'; b.className='cell'; b.dataset.celula=i; b.textContent=letra; b.tabIndex=i===0?0:-1;
  b.setAttribute('aria-label',letra+', linha '+(Math.floor(i/TAM)+1)+', coluna '+(i%TAM+1));
  fr.append(b);return b;
 });
 tabuleiro.replaceChildren(fr);
 lista.replaceChildren(...jogo.words.map(w=>{
  const li=document.createElement('li'), caixa=document.createElement('span'), t=document.createElement('span');
  caixa.setAttribute('aria-hidden','true');t.textContent=w.rotulo.toLocaleUpperCase('pt-BR');
  li.append(caixa,t);itens.set(w.id,li);return li;
 }));
 redesenhar();
}
function limparPrevia(){for(const i of previsual)botoes[i]?.classList.remove('preview');previsual=[];}
function mostrar(a,b) {
 limparPrevia();
 if(a===null)return;
 const c=b===null?[a]:trecho(a,b);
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

inicializar();

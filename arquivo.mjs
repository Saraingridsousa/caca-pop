import { tamanhoGrade } from './jogo.mjs?v=3';
export const INICIO_ARQUIVO = '2026-12-01';
const LEGADO = 'cacapop:v1:partida';
const CHAVE_DIA = 'cacapop:v2:dia:';
const FORMATO = /^\d{4}-\d{2}-\d{2}$/;
export function nomeDia(dia,isodate = false) {
 const opcoes={day:'numeric',month:'long',year:'numeric',timeZone:'UTC'};
 if(isodate)opcoes.weekday='long';
 return new Intl.DateTimeFormat('pt-BR',opcoes).format(new Date(dia+'T12:00:00Z'));
}
export function dataDisponivel(dia,hoje) {
 if(typeof dia!=='string'||!FORMATO.test(dia)||dia<INICIO_ARQUIVO||dia>hoje)return false;
 const data=new Date(dia+'T00:00:00Z');
 return Number.isFinite(+data)&&data.toISOString().slice(0,10)===dia;
}
export function mesVizinho(mes,direcao) {
 const data=new Date(mes+'-01T12:00:00Z');
 data.setUTCMonth(data.getUTCMonth()+direcao);
 return data.toISOString().slice(0,7);
}
export function diasDoMes(mes) {
 const primeiro=new Date(mes+'-01T12:00:00Z'), vizinho=new Date(+primeiro);
 vizinho.setUTCMonth(vizinho.getUTCMonth()+1);vizinho.setUTCDate(0);
 return {espacos:primeiro.getUTCDay(),dias:Array.from({length:vizinho.getUTCDate()},(_,i)=>mes+'-'+String(i+1).padStart(2,'0'))};
}
function pares(lista,dia) {
 if(!Array.isArray(lista))return [];
 const limite=tamanhoGrade(dia)**2;
 const p=lista.filter(x=>Array.isArray(x)&&x.length===2&&x[0]!==x[1]&&x.every(i=>Number.isInteger(i)&&i>=0&&i<limite))
 .map(x=>x[0]<x[1]?x:[x[1],x[0]]);
 return [...new Map(p.map(x=>[x.join(','),x])).values()].slice(0,10);
}
export function carregarProgresso(storage,dia) {
 try {
  const ja=storage?.getItem(CHAVE_DIA+dia);
  if(ja!==null&&ja!==undefined)return pares(JSON.parse(ja),dia);
  const anterior=JSON.parse(storage?.getItem(LEGADO)??'null');
  return anterior?.data===dia?pares(anterior.achados,dia):[];
 } catch {return [];}
}
export function guardarProgresso(storage,dia,lista) {
 try {storage?.setItem(CHAVE_DIA+dia,JSON.stringify(pares(lista,dia)));}catch{}
}

import { TEMAS } from './temas.mjs';
export const TAM = 13;
export const INICIO_GRADE_AMPLA = '2026-12-10';
export const tamanhoGrade = data => data >= INICIO_GRADE_AMPLA ? 16 : TAM;
const DIA = 86_400_000;
const ABERTURA = Date.UTC(2026, 11, 9)/DIA;
const DIRECOES = [[0,1],[1,0],[1,1],[1,-1],[0,-1],[-1,0],[-1,-1],[-1,1]];
export const normalizar = palavra => palavra.normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[^a-z]/gi,'').toUpperCase();
export function dataBrasilia(agora = new Date()) {
 const p = new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(agora);
 const d = Object.fromEntries(p.map(x=>[x.type,x.value]));
 return d.year+'-'+d.month+'-'+d.day;
}
const diaUTC = data => Date.parse(data+'T00:00:00Z')/DIA;
const modulo = (n,d) => ((n%d)+d)%d;
function rng(seed) {
 let z = seed >>> 0;
 return () => {
  z = (z+0x6D2B79F5)>>>0;
  let t=Math.imul(z^(z>>>15), z|1);
  t^=t+Math.imul(t^(t>>>7), t|61);
  return ((t^(t>>>14))>>>0)/4294967296;
 };
}
function embaralhar(dados, r) {
 const a=[...dados];
 for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
 return a;
}
export function trecho(a,b,tam=TAM) {
 if(![a,b].every(i=>Number.isInteger(i)&&i>=0&&i<tam*tam)) return [];
 const ra=Math.floor(a/tam),ca=a%tam, dx=b%tam-ca,dy=Math.floor(b/tam)-ra;
 if(dx!==0&&dy!==0&&Math.abs(dx)!==Math.abs(dy)) return [];
 const n=Math.max(Math.abs(dx),Math.abs(dy)), linha=Math.sign(dy), coluna=Math.sign(dx);
 return Array.from({length:n+1},(_,i)=>(ra+i*linha)*tam+ca+i*coluna);
}
const letras = 'AAAAAABCDEEEEEEFGHIIIIJLMNNNOOOOOPQRRRSSTTTUUUVXZ';
export function criarGrade(data) {
 const dia=diaUTC(data), n=dia-ABERTURA, tam=tamanhoGrade(data);
 if(!Number.isInteger(dia))throw new TypeError('Data inválida');
 const [tema,pool]=TEMAS[modulo(n,TEMAS.length)];
 const words=embaralhar(pool.split(',').map(rotulo=>({rotulo,id:normalizar(rotulo)})),rng(dia^0x17734a15)).slice(0,10);
 const ordem=[...words].sort((a,b)=>b.id.length-a.id.length);
 for(let rodada=0;rodada<60;rodada++) {
  const r=rng(dia+107*rodada), cells=Array(tam*tam).fill(''), caminhos=new Map();
  // Três horizontais, três verticais e quatro diagonais, algumas invertidas.
  const rotas=embaralhar([0,0,4,1,1,5,2,3,6,7],r);
  for(const [k,w] of ordem.entries()){
   const candidatas=[];
   for(const d of [rotas[k],...embaralhar(DIRECOES.map((_,i)=>i).filter(i=>i!==rotas[k]),r)]) {
    const [dr,dc]=DIRECOES[d];
    for(let i=0;i<cells.length;i++){
     const t=Math.floor(i/tam), c=i%tam, l=w.id.length-1, tt=t+l*dr, cc=c+l*dc;
     if(tt<0||tt>=tam||cc<0||cc>=tam)continue;
     const caminho=Array.from(w.id,(_,p)=>i+p*(dr*tam+dc));
     if(caminho.every((j,p)=>!cells[j]||cells[j]===w.id[p])){
      const cruza=caminho.filter(j=>cells[j]).length;
      if(cruza<w.id.length){
       const ruido=r()*3;
       let peso=cruza*1.65+ruido;
       if(tam!==TAM){
        let vizinhas=0;
        for(const j of caminho) {
         const y=Math.floor(j/tam), x=j%tam;
         for(const [dy,dx] of DIRECOES)
          if(y+dy>=0&&y+dy<tam&&x+dx>=0&&x+dx<tam&&cells[(y+dy)*tam+x+dx])vizinhas++;
        }
        peso=ruido-cruza*7-vizinhas*.9;
       }
       candidatas.push([caminho,peso]);
      }
     }
    }
    if(candidatas.length)break;
   }
   if(!candidatas.length)break;
   const [caminho]=candidatas.sort((a,b)=>b[1]-a[1])[0];
   caminho.forEach((j,p)=>{cells[j]=w.id[p];}); caminhos.set(w.id,caminho);
  }
  if(caminhos.size!==10)continue;
  for (let i=0;i<cells.length;i++) if(!cells[i])cells[i]=letras[Math.floor(r()*letras.length)];
  return {data,tam,edicao:n+1,tema,cells,words:words.map(w=>({...w,caminho:caminhos.get(w.id)})).sort((a,b)=>a.rotulo.localeCompare(b.rotulo,'pt-BR'))};
 }
 throw new Error('Sem posição para todas as palavras.');
}
export function reconhecer(cells,caminho,words) {
 if(caminho.length<2)return undefined;
 const texto=caminho.map(i=>cells[i]).join('');
 const reverso=[...texto].reverse().join('');
 return words.find(w=>w.id===texto||w.id===reverso);
}

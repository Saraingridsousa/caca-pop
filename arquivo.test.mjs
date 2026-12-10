import test from 'node:test';
import assert from 'node:assert/strict';
import {dataDisponivel,diasDoMes,mesVizinho,carregarProgresso,guardarProgresso} from './arquivo.mjs';
function fake() {
 const m=new Map();
 return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
}
test('só aceita datas reais no intervalo aberto do calendário',()=>{
 const hoje='2027-02-28';
 for(const data of ['2026-11-30','2027-02-29','2027-03-01','2027-13-01','2027-2-01','2026-12-00',null])assert(!dataDisponivel(data,hoje),String(data));
 assert(dataDisponivel('2026-12-01',hoje));assert(dataDisponivel(hoje,hoje));
});
test('calendário respeita semanas, virada de ano e anos bissextos',()=>{
 assert.deepEqual(diasDoMes('2026-12').espacos,2);
 assert.equal(diasDoMes('2028-02').dias.at(-1),'2028-02-29');
 assert.equal(diasDoMes('2027-02').dias.length,28);
 assert.equal(mesVizinho('2026-12',1),'2027-01');assert.equal(mesVizinho('2027-01',-1),'2026-12');
});
test('o progresso antigo permanece e o arquivo salva cada dia separado',()=>{
 const s=fake();s.setItem('cacapop:v1:partida',JSON.stringify({data:'2026-12-09',achados:[[70,76]]}));
 assert.deepEqual(carregarProgresso(s,'2026-12-09'),[[70,76]]);
 assert.deepEqual(carregarProgresso(s,'2026-12-08'),[]);
 guardarProgresso(s,'2026-12-08',[[9,2],[2,9],[7,7],[525,1]]);
 assert.deepEqual(carregarProgresso(s,'2026-12-08'),[[2,9]]);
 assert.deepEqual(carregarProgresso(s,'2026-12-09'),[[70,76]]);
 guardarProgresso(s,'2026-12-09',[[70,76],[0,1]]);
 assert.deepEqual(carregarProgresso(s,'2026-12-09'),[[70,76],[0,1]]);
 assert.deepEqual(carregarProgresso(null,'2026-12-09'),[]);
});
test('o armazenamento aceita posições extras somente nas edições mais amplas',()=>{
 const s=fake();
 guardarProgresso(s,'2026-12-10',[[240,255],[1,256]]);
 assert.deepEqual(carregarProgresso(s,'2026-12-10'),[[240,255]]);
 guardarProgresso(s,'2026-12-09',[[240,255],[160,168]]);
 assert.deepEqual(carregarProgresso(s,'2026-12-09'),[[160,168]]);
});

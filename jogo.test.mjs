import test from 'node:test';
import assert from 'node:assert/strict';
import { TEMAS } from './temas.mjs';
import { TAM, tamanhoGrade, dataBrasilia, normalizar, criarGrade, trecho, reconhecer } from './jogo.mjs';
test('a virada segue Brasília, não UTC',()=>{
 assert.equal(dataBrasilia(new Date('2026-12-10T02:59:59Z')),'2026-12-09');
 assert.equal(dataBrasilia(new Date('2026-12-10T03:00:00Z')),'2026-12-10');
});
test('a grade é determinística e muda a cada dia',()=>{
 assert.deepEqual(criarGrade('2026-12-09'),criarGrade('2026-12-09'));
 const ontem=criarGrade('2026-12-09'),hoje=criarGrade('2026-12-10');
 assert.notEqual(hoje.tema,ontem.tema);
 assert.notDeepEqual(hoje.cells,ontem.cells);
});
test('acentos e hífens só saem da grade',()=>assert.equal(normalizar('gaivão-azul'),'GAIVAOAZUL'));
test('trajetos válidos são retos e aceitam seleção reversa',()=>{
 assert.deepEqual(trecho(0,14),[0,14]);assert.deepEqual(trecho(14,0),[14,0]);assert.deepEqual(trecho(3,16),[3,16]);
 assert.deepEqual(trecho(-1,2),[]);assert.deepEqual(trecho(0,15),[]);assert.deepEqual(trecho(12,13),[]);
 const p=criarGrade('2026-12-09'),w=p.words[2];
 assert.equal(reconhecer(p.cells,[...w.caminho].reverse(),p.words),w);
});
test('os 64 temas têm vocabulário utilizável e 730 edições podem ser resolvidas',()=>{
 assert.equal(TEMAS.length,64);
 for(const [t,p] of TEMAS){
  const w=p.split(',').map(normalizar);
  assert(w.length>=10,t); assert.equal(new Set(w).size,w.length,t);
  assert(w.every(x=>x.length<=TAM&&x.length>=2),t);
 }
 for(let i=0;i<730;i++){
  const data=new Date(Date.UTC(2026,11,9+i)).toISOString().slice(0,10),p=criarGrade(data);
  assert.equal(p.cells.length,tamanhoGrade(data)**2); assert.equal(p.words.length,10);
  for(const w of p.words){
   assert.equal(w.caminho.map(c=>p.cells[c]).join(''),w.id,p.data);
   assert.deepEqual(trecho(w.caminho[0],w.caminho.at(-1),p.tam),w.caminho);
  }
 }
});
test('edições antigas usam 13 colunas, e as novas preservam todos os tipos de direção em 16',()=>{
 const antiga=criarGrade('2026-12-09'), ampla=criarGrade('2026-12-10');
 assert.equal(antiga.tam,13);assert.equal(ampla.tam,16);
 const direcoes=new Set(ampla.words.map(w=>w.caminho[1]-w.caminho[0]));
 assert.equal(direcoes.size,8);
 const posicoes=ampla.words.flatMap(w=>w.caminho);
 assert.ok(new Set(posicoes).size / posicoes.length > .9);
});

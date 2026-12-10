import { INICIO_ARQUIVO, dataDisponivel, mesVizinho, diasDoMes, nomeDia } from './arquivo.mjs?v=3';
const formatoMes=new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric',timeZone:'UTC'});
export function montarCalendario({qualHoje,qualDia,contagem,escolher}) {
 const $=id=>document.getElementById(id);
 const dialog=$('calendario'), abrir=$('abrir-calendario'), lista=$('dias-calendario'), ant=$('mes-anterior'), prox=$('mes-seguinte');
 let mes;
 function desenhar() {
  const hoje=qualHoje(), diaAtual=qualDia();
  $('mes-calendario').textContent=formatoMes.format(new Date(mes+'-01T12:00:00Z'));
  ant.disabled=mes<=INICIO_ARQUIVO.slice(0,7);prox.disabled=mes>=hoje.slice(0,7);
  const {espacos,dias}=diasDoMes(mes), fr=document.createDocumentFragment();
  for(let i=0;i<espacos;i++){
   const vazio=document.createElement('span');vazio.setAttribute('aria-hidden','true');fr.append(vazio);
  }
  for(const dia of dias) {
   const n=+dia.slice(-2);
   if(!dataDisponivel(dia,hoje)){
    const bloqueado=document.createElement('span');bloqueado.className='dia bloqueado';bloqueado.textContent=n;
    bloqueado.setAttribute('aria-hidden','true');fr.append(bloqueado);continue;
   }
   const b=document.createElement('button'), jogadas=contagem(dia), simbolo=document.createElement('small');
   b.type='button';b.className='dia';b.dataset.dia=dia;b.textContent=n;
   let status=jogadas===10?'Concluída':jogadas?'Em andamento, '+jogadas+' de 10':'Não iniciada';
   if(jogadas===10){b.classList.add('concluido');simbolo.textContent='✓';}
   else if(jogadas){b.classList.add('andamento');simbolo.textContent='•';}
   if(dia===hoje)b.classList.add('hoje');
   if(dia===diaAtual)b.setAttribute('aria-current','date');
   simbolo.setAttribute('aria-hidden','true'); b.append(simbolo);
   b.setAttribute('aria-label',nomeDia(dia,true)+(dia===hoje?', hoje':'')+'. '+status);
   fr.append(b);
  }
  lista.replaceChildren(fr);
 }
 function fecharCom(dia){dialog.close();escolher(dia);}
 function abrirDialogo(){
  mes=qualDia().slice(0,7);desenhar();dialog.showModal();
  lista.querySelector('[aria-current="date"]')?.focus({preventScroll:true});
 }
 abrir.addEventListener('click',abrirDialogo);
 $('conquista-calendario').addEventListener('click',()=>{
  $('conquista').close();
  abrirDialogo();
 });
 lista.addEventListener('click',e=>{
  const btn=e.target.closest('button[data-dia]');
  if(btn)fecharCom(btn.dataset.dia);
 });
 ant.addEventListener('click',()=>{mes=mesVizinho(mes,-1);desenhar();if(ant.disabled)prox.focus();});
 prox.addEventListener('click',()=>{mes=mesVizinho(mes,1);desenhar();if(prox.disabled)ant.focus();});
 $('calendario-hoje').addEventListener('click',()=>fecharCom(qualHoje()));
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 return ()=>{if(dialog.open)desenhar();};
}

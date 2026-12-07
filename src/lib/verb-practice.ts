import type { MascotId } from './rewards-shared';
export type VerbForm='base'|'past'|'participle';
export type VerbEntry={id:string;base:string;past:string;participle:string;meaning:string;regular:boolean;sentences:Record<VerbForm,string>};
const rows=[
 ['go','went','gone','ir','Did you ___ home after class?','Yesterday I ___ home early.','When I called, she had already ___ home.'],
 ['buy','bought','bought','comprar','Did you ___ the tickets?','We ___ two tickets yesterday.','By Friday, we had ___ the tickets.'],
 ['eat','ate','eaten','comer','Did you ___ before class?','Yesterday I ___ before class.','When class started, I had already ___.'],
 ['see','saw','seen','ver','Did you ___ the message?','I ___ your message last night.','Before I replied, I had ___ the message.'],
 ['take','took','taken','pegar / levar','Did she ___ the bus?','She ___ the bus yesterday.','When it rained, she had already ___ the bus.'],
 ['make','made','made','fazer / criar','Did you ___ dinner?','I ___ dinner last night.','When they arrived, I had already ___ dinner.'],
 ['do','did','done','fazer','Did they ___ their homework?','They ___ their homework yesterday.','Before dinner, they had ___ their homework.'],
 ['have','had','had','ter','Did you ___ a bike?','I ___ a bike when I was ten.','Before I moved, I had ___ the same bike for years.'],
 ['write','wrote','written','escrever','Did she ___ the email?','She ___ an email yesterday.','Before lunch, she had ___ the email.'],
 ['speak','spoke','spoken','falar','Did you ___ to the teacher?','I ___ to the teacher yesterday.','Before the test, I had ___ to the teacher.'],
 ['give','gave','given','dar','Did he ___ you the key?','He ___ me the key yesterday.','Before he left, he had ___ me the key.'],
 ['come','came','come','vir','Did they ___ to the party?','They ___ to the party last night.','When I arrived, they had already ___ back.'],
 ['find','found','found','encontrar','Did you ___ your keys?','I ___ my keys this morning.','Before I left, I had ___ my keys.'],
 ['know','knew','known','saber / conhecer','Did you ___ her then?','I ___ her when we were children.','When we started working together, I had ___ her for years.'],
 ['think','thought','thought','pensar','Did you ___ about the price?','I ___ about the price yesterday.','Before I bought it, I had ___ about the price.'],
 ['bring','brought','brought','trazer','Did she ___ a notebook?','She ___ a notebook yesterday.','Before class, she had ___ the notebooks inside.'],
 ['work','worked','worked','trabalhar','Did you ___ on Monday?','I ___ on Monday.','Before I moved, I had ___ at the cafe.'],
 ['study','studied','studied','estudar','Did you ___ last night?','I ___ last night.','Before the test started, I had ___ the notes.'],
];
export const verbBank:VerbEntry[]=rows.map(([base,past,participle,meaning,b,p,pp])=>({id:base,base,past,participle,meaning,regular:['work','study'].includes(base),sentences:{base:b,past:p,participle:pp}}));

const eltisExtraRows:[string,string,string,string,string,string,string][]=[
 ['be','was','been','ser / estar','Did she ___ ready for the lab?','He ___ late for homeroom yesterday.','The report had already ___ uploaded.'],
 ['become','became','become','tornar-se','Did the water ___ cloudy?','The solution ___ clear after filtering.','The rules had ___ stricter by May.'],
 ['begin','began','begun','começar','Did class ___ at eight?','The lecture ___ five minutes early.','By noon, the rain had already ___.'],
 ['break','broke','broken','quebrar','Did the glass tube ___?','A beaker ___ on the lab tray.','Someone had ___ the microscope slide.'],
 ['bring','brought','brought','trazer (revisão)','Did you ___ your calculator?','She ___ her notebook to class.','We had ___ extra pencils for the quiz.'],
 ['build','built','built','construir','Did they ___ the bridge model?','Our team ___ a solar oven yesterday.','The bridge was ___ in 1928.'],
 ['burn','burned','burned','queimar','Did the candle ___ evenly?','The dry leaves ___ quickly.','Only the top grass was ___.'],
 ['buy','bought','bought','comprar (revisão)','Did the club ___ supplies?','The treasurer ___ five tickets.','They had ___ the textbooks online.'],
 ['catch','caught','caught','pegar / alcançar','Did he ___ the early bus?','She ___ a mistake in the graph.','His reform had not ___ on yet.'],
 ['choose','chose','chosen','escolher','Did you ___ an essay topic?','Maya ___ the biology project.','Three finalists were ___ by the jury.'],
 ['cost','cost','cost','custar','Did the repair ___ much?','The ticket ___ twelve dollars yesterday.','The delay had ___ them two hours.'],
 ['cut','cut','cut','cortar','Did she ___ the wire cleanly?','He ___ the paper into thirds.','Costs were ___ by twenty percent.'],
 ['draw','drew','drawn','desenhar / atrair','Did you ___ the triangle?','She ___ a neat diagram on the board.','A clear conclusion was ___ from the data.'],
 ['drink','drank','drunk','beber','Did the plant ___ enough water?','He ___ water after practice.','They had ___ all the bottled water.'],
 ['drive','drove','driven','dirigir / impulsionar','Did her parents ___ to the game?','Heat ___ the sap upward in spring.','The buses were ___ by trained staff.'],
 ['fall','fell','fallen','cair','Did temperatures ___ below zero?','Leaves ___ before the first frost.','Shipping costs had ___ by ninety percent.'],
 ['feel','felt','felt','sentir','Did she ___ nervous before speaking?','I ___ confident about the outline.','The tremor was ___ across the town.'],
 ['fight','fought','fought','lutar / combater','Did they ___ the budget cut?','The club ___ for cleaner trails.','The fire was ___ until dawn.'],
 ['fly','flew','flown','voar','Did the monarchs ___ south?','The owls ___ silently over the field.','Birds had ___ across the coast.'],
 ['forget','forgot','forgotten','esquecer','Did he ___ his lab goggles?','She ___ to attach the PDF header.','I had ___ my compass at home.'],
 ['freeze','froze','frozen','congelar','Did the pond ___ last night?','Water ___ inside the narrow pipe.','The northern lake had ___ solid.'],
 ['get','got','gotten','conseguir / ficar','Did you ___ the email on time?','Wagons ___ stuck in spring mud.','She had ___ permission before Friday.'],
 ['grow','grew','grown','crescer / cultivar','Did the seedlings ___ quickly?','Native grasses ___ ten feet deep.','Cities have ___ near major rivers.'],
 ['hang','hung','hung','pendurar','Did they ___ the poster?','The lab coats ___ on metal hooks.','A fabric screen was ___ across the stage.'],
 ['hear','heard','heard','ouvir','Did you ___ the morning bell?','We ___ the choir from the hall.','Judges had not ___ the footsteps.'],
 ['hide','hid','hidden','esconder','Did clouds ___ the sun?','Dark curtains ___ the stage lights.','The error was ___ in the middle step.'],
 ['hold','held','held','segurar / manter','Did the clamp ___ the string?','The heater ___ steady at 64 degrees.','The meeting was ___ in Room 204.'],
 ['keep','kept','kept','manter / guardar','Did they ___ one tray plain?','She ___ her gaze on the pipe.','Silence must be ___ during tests.'],
 ['lead','led','led','levar / liderar','Did practice ___ to progress?','The canal ___ to rapid town growth.','The group was ___ by Mr. Alvarez.'],
 ['leave','left','left','deixar / sair','Did the bus ___ at 7:30?','She ___ the folders on the gray cart.','No seedlings were ___ on the tray.'],
 ['lend','lent','lent','emprestar (dar)','Did you ___ him your ruler?','The library ___ me five books.','Calculators are not ___ during finals.'],
 ['let','let','let','deixar / permitir','Did the teacher ___ you retry?','Membranes ___ pure water pass.','We were ___ into the lab at noon.'],
 ['lie','lay','lain','estar deitado / jazer','Did the folders ___ flat?','Carpet ___ along the stage walkway.','The fossils had ___ buried for ages.'],
 ['lose','lost','lost','perder','Did the battery ___ charge?','The team ___ only one match.','Moisture was ___ through open pores.'],
 ['mean','meant','meant','significar / querer dizer','What did that phrase ___?','The red marker ___ stop lowering.','The rule was ___ for safety.'],
 ['meet','met','met','encontrar / cumprir','Did the club ___ on Thursday?','The committee ___ in the library.','All requirements had been ___.'],
 ['pay','paid','paid','pagar','Did they ___ the setup fee?','The club ___ forty-five dollars.','Attention must be ___ to the units.'],
 ['put','put','put','colocar','Did you ___ the slide on slide five?','She ___ the beakers upside down.','The folders were ___ on the cart.'],
 ['read','read','read','ler','Did you ___ both articles?','He ___ the notice before class.','The instructions had been ___ aloud.'],
 ['ride','rode','ridden','andar de / viajar','Did students ___ the subway?','Riders ___ beneath Boston Common.','That route had been ___ for decades.'],
 ['ring','rang','rung','tocar (sino)','Did the bell ___ at two?','The bell ___ before we finished.','The alarm had already ___.'],
 ['rise','rose','risen','subir / aumentar','Did the river ___ after rain?','Temperatures ___ above freezing.','Sea levels have ___ gradually.'],
 ['run','ran','run','correr / operar','Did they ___ Trial Four again?','Spotlights ___ during fourth period.','Three trials had been ___ by noon.'],
 ['say','said','said','dizer','What did Ms. Rivera ___?','Mr. Alvarez ___ the wall was drafty.','It is ___ that timing matters.'],
 ['sell','sold','sold','vender','Did the bookstore ___ workbooks?','Students ___ used textbooks back.','All concert tickets were ___.'],
 ['send','sent','sent','enviar','Did you ___ the email by ten?','Grass ___ roots deep into soil.','The draft had been ___ on Friday.'],
 ['set','set','set','definir / colocar','Did they ___ up the poster?','He ___ the cord down quietly.','A strict deadline was ___ for March.'],
 ['shake','shook','shaken','agitar / tremer','Did the slam ___ the table?','She ___ the flask gently.','The beaker had not been ___.'],
 ['show','showed','shown','mostrar','Did the graph ___ a drop?','Data ___ higher water retention.','It was ___ that screens reduced bias.'],
 ['shut','shut','shut','fechar','Did you ___ the cabinet?','Plants ___ their leaf pores in heat.','The main entrance was ___ Monday.'],
 ['sing','sang','sung','cantar','Did the choir ___ at one?','The sopranos ___ in the auditorium.','Spirituals were ___ as quiet signals.'],
 ['sink','sank','sunk','afundar','Did the dense plate ___?','The oceanic plate ___ beneath land.','The heavy buoy had ___.'],
 ['sit','sat','sat','sentar','Did the panel ___ in view?','Turbines ___ on the seabed.','We had ___ near the east windows.'],
 ['sleep','slept','slept','dormir','Did you ___ well before the exam?','She ___ eight hours last night.','He had ___ only five hours.'],
 ['spend','spent','spent','gastar / passar','How did she ___ the four pages?','They ___ two weeks weighing waste.','Too much time was ___ on one graph.'],
 ['spread','spread','spread','espalhar','Did the news ___ fast?','The telegraph ___ wire reports wide.','Seeds were ___ across the prairie.'],
 ['stand','stood','stood','ficar de pé / suportar','Did the bridge ___ the storm?','The old oak ___ beside the gate.','She had ___ by the door all morning.'],
 ['steal','stole','stolen','roubar','Did anyone ___ the notes?','Someone ___ a bike outside gym.','Nothing had been ___ from the lab.'],
 ['stick','stuck','stuck','grudar / emperrar','Did the barnacles ___ to blades?','Wagons ___ in the spring mud.','Labels were ___ onto each jar.'],
 ['strike','struck','struck','atingir / entrar em greve','Did lightning ___ nearby?','Workers ___ at the factory in 1936.','The idea had ___ her immediately.'],
 ['swim','swam','swum','nadar','Did fish ___ near the reef?','The otters ___ through the kelp.','They had ___ across the cove.'],
 ['teach','taught','taught','ensinar','Did Ms. Ortiz ___ science?','She ___ AP Chemistry for ten years.','The method was ___ yesterday.'],
 ['tear','tore','torn','rasgar','Did you ___ the permission slip?','He accidentally ___ the chart.','Two pages were ___ from the packet.'],
 ['tell','told','told','contar / mandar','Did the sub ___ you to skip it?','Ms. Kim ___ him to check flyers.','We were ___ to rinse with distilled water.'],
 ['throw','threw','thrown','jogar / descartar','Did they ___ away the scraps?','He ___ the broken tube in glass bin.','Old drafts had been ___ out.'],
 ['understand','understood','understood','entender','Did you ___ the ratio?','Everyone ___ the safety rule.','The cause was clearly ___.'],
 ['wake','woke','woken','acordar','Did she ___ up at six?','He ___ before the alarm rang.','I had ___ early for the bus.'],
 ['wear','wore','worn','vestir / usar','Did they ___ safety goggles?','Students ___ lab coats at the bench.','Goggles must be ___ in the lab.'],
 ['win','won','won','vencer / ganhar','Did our team ___ on Friday?','They ___ three away games last month.','The grant was ___ by the botany club.'],
 ['withdraw','withdrew','withdrawn','retirar','Did she ___ her proposal?','The author ___ the weak claim.','Two teams had ___ before finals.'],
 ['apply','applied','applied','aplicar','Did she ___ the $15 voucher?','He ___ the quadratic formula twice.','The rule was ___ to all essays.'],
 ['compare','compared','compared','comparar','Did you ___ with a neighbor?','They ___ yields over four years.','Costs were ___ in Table 2.'],
 ['measure','measured','measured','medir','Did they ___ urchin density?','Students ___ in centimeters.','Each sample was ___ twice.'],
 ['observe','observed','observed','observar','Did Galileo ___ four moons?','Biologists ___ three coastal coves.','A clear shift was ___ after 1975.'],
 ['reduce','reduced','reduced','reduzir','Did screens ___ bias?','Bike lanes ___ crashes downtown.','Energy loss was ___ by insulation.'],
 ['require','required','required','exigir','Did the lab ___ goggles?','Repairs ___ calm slack-tide windows.','Two full names are ___ on the PDF.'],
];

const EXTRA_REGULAR_IDS = new Set(['burn','apply','compare','measure','observe','reduce','require']);
const extraEntries:VerbEntry[]=[];
const seenExtra=new Set(verbBank.map(v=>v.id));
for(const [base,past,participle,meaning,b,p,pp] of eltisExtraRows){
  if(seenExtra.has(base)) continue;
  seenExtra.add(base);
  extraEntries.push({id:base,base,past,participle,meaning,regular:EXTRA_REGULAR_IDS.has(base),sentences:{base:b,past:p,participle:pp}});
}
export const eltisVerbBank:VerbEntry[]=[...verbBank,...extraEntries];
export const eltisVerbById=new Map(eltisVerbBank.map(verb=>[verb.id,verb]));
export const verbById=eltisVerbById;
export type VerbCard={id:string;verbId:string;form:VerbForm;sentence:string;answer:string};
export const verbCards:VerbCard[]=verbBank.flatMap(verb=>(['base','past','participle'] as const).map(form=>({id:verb.id+':'+form,verbId:verb.id,form,sentence:verb.sentences[form],answer:verb[form]})));
export const eltisVerbCards:VerbCard[]=eltisVerbBank.flatMap(verb=>(['base','past','participle'] as const).map(form=>({id:verb.id+':'+form,verbId:verb.id,form,sentence:verb.sentences[form],answer:verb[form]})));
export const verbCardById=new Map(eltisVerbCards.map(card=>[card.id,card]));
export const verbCardsFor=(id:string)=>eltisVerbCards.filter(card=>card.verbId===id);
export function verbAudioText(id:string){const verb=verbById.get(id);return verb?`${verb.base}. ${verb.past}. ${verb.participle}. ${verb.sentences.past.replace('___',verb.past)} ${verb.sentences.participle.replace('___',verb.participle)}`:null;}
export type VerbReviewItem={attempts:number;independentSuccesses:number;stage:number;dueAt:number;lastAttemptAt:number;lastCorrect:boolean;lastAssisted:boolean};
export type VerbReview={version:1;items:Record<string,VerbReviewItem>};
export type VerbSession={version:1;cardIds:string[];index:number;tries:number;helped:boolean;correct:boolean;results:{cardId:string;attempts:number;assisted:boolean;independent:boolean}[]};
export type VerbFeedback={correct:boolean;feedbackPT:string;feedbackEN:string;answer:string;independent:boolean};
export const blankVerbReview=():VerbReview=>({version:1,items:{}});
export function normalizeVerbReview(value:unknown):VerbReview {
 const clean=blankVerbReview();if(!value||typeof value!=='object')return clean;
 const items=(value as VerbReview).items;if(!items||typeof items!=='object')return clean;
 for(const card of eltisVerbCards){const item=items[card.id];if(!item||!Number.isFinite(item.dueAt)||!Number.isFinite(item.lastAttemptAt))continue;
 clean.items[card.id]={attempts:Math.max(0,Math.min(100000,Math.floor(Number(item.attempts)||0))),independentSuccesses:Math.max(0,Math.min(100000,Math.floor(Number(item.independentSuccesses)||0))),stage:Math.max(0,Math.min(5,Math.floor(Number(item.stage)||0))),dueAt:Math.max(0,Math.min(Date.now()+60*86400000,item.dueAt)),lastAttemptAt:Math.max(0,item.lastAttemptAt),lastCorrect:item.lastCorrect===true,lastAssisted:item.lastAssisted===true};
 }return clean;
}
export function mergeVerbReviews(primary:VerbReview,secondary:VerbReview):VerbReview {
 const merged=blankVerbReview();
 for(const card of eltisVerbCards){
  const a=primary.items[card.id],b=secondary.items[card.id];
  if(!a&&!b) continue;
  if(!a&&b){merged.items[card.id]={...b};continue;}
  if(a&&!b){merged.items[card.id]={...a};continue;}
  merged.items[card.id]=a!.lastAttemptAt>=b!.lastAttemptAt?{...a!,attempts:Math.max(a!.attempts,b!.attempts),independentSuccesses:Math.max(a!.independentSuccesses,b!.independentSuccesses)}:{...b!,attempts:Math.max(a!.attempts,b!.attempts),independentSuccesses:Math.max(a!.independentSuccesses,b!.independentSuccesses)};
 }
 return merged;
}
export function startVerbSession(review:VerbReview,now=Date.now(),count=6,bank:VerbEntry[]=verbBank):VerbSession {
 const cards=bank===verbBank?verbCards:bank.flatMap(v=>(['base','past','participle'] as const).map(f=>({id:v.id+':'+f,verbId:v.id,form:f,sentence:v.sentences[f],answer:v[f]})));
 const priority=(card:VerbCard)=>{const item=review.items[card.id];return !item?1:item.dueAt<=now?0:2;};
 const order=(card:VerbCard)=>{const position=bank.findIndex(verb=>verb.id===card.verbId),form=['base','past','participle'].indexOf(card.form),preferred=(position+1)%3;return position*3+(form-preferred+3)%3;};
 const sorted=[...cards].sort((a,b)=>priority(a)-priority(b)||(review.items[a.id]?.dueAt??0)-(review.items[b.id]?.dueAt??0)||order(a)-order(b));
 const selected:VerbCard[]=[],seen=new Set<string>();
 for(const card of sorted){if(seen.has(card.verbId))continue;selected.push(card);seen.add(card.verbId);if(selected.length>=count)break;}
 return {version:1,cardIds:selected.map(card=>card.id),index:0,tries:0,helped:false,correct:false,results:[]};
}
export const helpVerbSession=(session:VerbSession):VerbSession=>({...session,helped:true});
export function recordVerbHelp(review:VerbReview,cardId:string,now=Date.now()):VerbReview {if(!verbCardById.has(cardId))return review;const old=review.items[cardId];return{version:1,items:{...review.items,[cardId]:{attempts:old?.attempts??0,independentSuccesses:old?.independentSuccesses??0,stage:0,dueAt:now+10*60000,lastAttemptAt:now,lastCorrect:false,lastAssisted:true}}};}
export function answerVerbSession(session:VerbSession,review:VerbReview,input:string,now=Date.now()):{session:VerbSession;review:VerbReview;feedback:VerbFeedback} {
 const card=verbCardById.get(session.cardIds[session.index]);if(!card||session.correct)throw Error('no-active-card');
 const verb=verbById.get(card.verbId)!;const typed=input.trim().toLowerCase();const correct=typed===card.answer.toLowerCase();const independent=correct&&!session.helped&&session.tries===0&&!(review.items[card.id]?.lastAssisted&&review.items[card.id].dueAt>now);
 let pt=correct?'Forma correta.':'Tente mais uma vez.',en=correct?'Correct form.':'Try once more.';
 if(!correct){
  if(card.form==='participle'&&typed===verb.past&&verb.past!==verb.participle){pt=`Had já está correto. Depois dele, use o particípio: ${verb.base} → ${verb.past} → ${verb.participle}.`;en=`Had is already correct. It needs the past participle: ${verb.base} → ${verb.past} → ${verb.participle}.`;}
  else if(card.form==='base'&&[verb.past,verb.participle].includes(typed)){pt=`Did já marca o passado. Depois dele, use a forma base: ${verb.base}.`;en=`Did already marks the past. Use the base form after it: ${verb.base}.`;}
  else if(!verb.regular&&new RegExp('^'+verb.base+'e?d$').test(typed)){pt=`Este verbo é irregular: ${verb.base} → ${verb.past} → ${verb.participle}.`;en=`This verb is irregular: ${verb.base} → ${verb.past} → ${verb.participle}.`;}
  else if(verb.id==='study'){pt='Consoante + y: troque y por i e acrescente ed: study → studied.';en='Consonant + y: change y to i and add ed: study → studied.';}
  else {pt=`Aqui precisamos de ${card.form==='base'?'forma base':card.form==='past'?'passado':'particípio'}: ${card.answer}. Digite só a palavra da lacuna.`;en=`This gap needs the ${card.form==='participle'?'past participle':card.form} form: ${card.answer}. Type only the missing word.`;}
 }
 const old=review.items[card.id];const due=!old||old.dueAt<=now;
 const stage=independent?(due?Math.min(5,(old?.stage??0)+1):old?.stage??0):0;
 const days=[0,1,3,7,14,30];
 const updated:VerbReview={version:1,items:{...review.items,[card.id]:{attempts:(old?.attempts??0)+1,independentSuccesses:(old?.independentSuccesses??0)+(independent?1:0),stage,dueAt:independent?(due?now+days[stage]*86400000:old!.dueAt):now+10*60000,lastAttemptAt:now,lastCorrect:correct,lastAssisted:!correct||!independent}}};
 const result={cardId:card.id,attempts:session.tries+1,assisted:!independent,independent};
 return {session:{...session,tries:session.tries+1,correct,results:correct?[...session.results,result]:session.results},review:updated,feedback:{correct,feedbackPT:pt,feedbackEN:en,answer:card.answer,independent}};
}
export function advanceVerbSession(session:VerbSession):VerbSession {return session.correct?{...session,index:session.index+1,tries:0,helped:false,correct:false}:session;}
export function verbSessionSummary(session:VerbSession){return{finished:session.index>=session.cardIds.length,total:session.cardIds.length,completed:session.results.length,independent:session.results.filter(result=>result.independent).length,assisted:session.results.filter(result=>result.assisted).length};}
export type VerbMascot= MascotId;

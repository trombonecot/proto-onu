'use strict';
// PROTOTYPE - NOT FOR PRODUCTION. The words of taula.js in Catalan: the same shape, laid over the English (idioma.js).
(({ el, El, de, a, cap, vb, g, mes, al, del }) => {
  const X = CATALA.TEXT, aReg = r => r.startsWith('l’Orient') ? 'de l’Orient Mitjà i del nord d’Àfrica' : /^[AE]/.test(r) ? `d’${r}` : `de ${r}`, V = k => k === 'algiers' ? 'l’acord d’Algèria' : k === 'budapest' ? 'l’acord d’Hongria' : `l’acord de ${TEXT.topic[k]}`;
  X.table = {
    name: 'La taula', of: k => `${TEXT.topic[k]}: la taula`, open: 'Seure a negociar', openTip: (n, w) => `${TEXT.places[w]}. Paciència: ${n}.`, openFar: w => `Es troben ${a(TEXT.places[w])}.`, rest: d => `S’han aixecat de la taula. Hi tornaran a seure ${al(d)}.`, now: 'A la taula', resume: 'Torna a la taula', ended: { signed: 'Signat.', left: 'S’han aixecat sense signar.', pause: 'Continuen el mes que ve.' },
    have: n => `Paciència: ${n}`, left: n => `Paciència que queda: ${n}`, why: { panel: 'Hi ajuda la Conciliació', base: 'Mediació', secret: 'Converses llargues, en secret', good: 'Coneix bé el lloc', bad: 'No s’hi troba bé', office: 'Oficina de l’ONU a la regió', patience: 'Té més paciència que ningú', mandate: 'El Consell ha donat suport a les converses', corridor: 'El corredor aguanta', hard: 'Un món dur' },
    rule: { absent: 'Els hongaresos no hi són. Parles per ells: si el text els ven, perds drets humans i legitimitat.', secret: 'Ningú no sap que parlen. Tenen més paciència, i no es pot pressionar ningú.', three: 'Tres parts, i han de signar totes tres.', even: 'Cap de les dues potències no signa si l’altra hi guanya més.', clock: 'Jakarta no té pressa. Cada dos moviments demana una mica més.' },
    weight: ['', 'Aquí podrien cedir.', 'Per a ells és important.', 'És el que han vingut a buscar.'], never: n => `${n} no signarà mai aquesta redacció.`,
    asks9: (n, l) => `Cada part demana ${n} ${n === 1 ? 'punt' : 'punts'} del que li importa${l ? `, perquè la crisi és al nivell ${l}` : ', perquè hi ha guerra'}.`, early: `Tot just comença, i ningú no vol ser el primer de cedir. Al cap de ${tune.table_ripe} mesos demanen menys.`, early9: d => `A partir ${del(d)} demanaran menys.`, needs: n => n === 1 ? 'Li falta 1 per signar' : `Li falten ${n} per signar`, would: 'El signaria', cannot: 'Aquesta redacció no la signarà mai', empty: 'En aquesta cadira no hi seu ningú', sold: 'Aquest text els ven.', heard: 'Aquest text els defensa.',
    pat: 'Paciència', patTip: 'Cada cop que li prens alguna cosa perd paciència, i més si és el que ha vingut a buscar. Si l’hi dones, o acceptes la seva proposta, en recupera una. Quan no n’hi queda, s’aixeca.', offers: 'Proposa', wants: 'Vol', gives9: 'Cedeix', nothing: 'Res', accept: 'Accepta-ho', none9: 'No demana res més.', yet: 'Encara no signarien', cares: (n, w) => `${n}. ${w}`, unknown: n => `Això ho vol ${n}. Quan es mogui, veuràs quant.`,
    hand: { talk: ['Parlar a soles', 'Diu quant val cada punt', 'Els altres perden 1 de paciència'], money: ['Diners', n => `${n} més a prop de signar`, n => `${n} M$`], favour: ['Un favor', n => `${n} més a prop de signar`, 'Un favor de la seva regió'], press: ['Pressionar', '1 més a prop de signar', 'El seu aliat es refreda'], blue: ['Soldats de l’ONU', 'Tothom 1 més a prop', n => `${n} M$`], court: ['Al Tribunal', 'Un punt surt de la taula', 'Un cop a cada taula'] }, cancel: 'Cancel·la', whom: 'Amb qui?', which: 'Quin punt?', noFav: 'No tens cap favor seu', noMoney: 'No hi ha prou diners', spent: 'Ja l’has fet servir', soft: 'Ningú no s’ofèn', sign: 'Signa l’acord', signTip: 'Té efecte a l’instant.', pause: 'Continua el mes que ve', pauseTip: 'Un cop a cada crisi. El que saps no es perd.', up: 'Aixeca’t de la taula', upSure: 'Te’n vas sense acord?', back: 'Torna al mapa',
    gives: 'El que signaries', solid: n => ['', 'Acord fràgil', 'Pot aguantar', 'Acord ferm', 'Acord molt ferm'][n], solidTip: 'Com més en treuen, per sobre del que demanen, més ferm és. Uns mesos després de signar-lo, algú mirarà de trencar-lo.',
    add: 'El que hi pots posar', money: n => `${n} M$`, moneyTip: n => `Per al seu país. ${n === 1 ? 'Un punt' : `${n} punts`} per a ells.`, blue: 'Soldats de l’ONU per vigilar-lo', blueTip: n => `${n} M$. Un punt per a tothom, i un acord més ferm.`, favour: b => `Un favor: ${b}`, favourTip: n => `Els truca algú que ells escolten. ${n} punts per a ells.`, press: 'Pressiona’ls', pressTip: m => `Demanen un punt menys. ${cap(el(m))} ${vb(m, 'quedarà més distant', 'quedaran més distants')}.`, court: 'Al Tribunal', courtTip: 'Un punt surt de la taula, i el decideixen els jutges. Un cop a cada taula.', atCourt: 'Ho decidirà el Tribunal de la Haia', given: 'Fet',
    note: { again: 'Fa mesos que viuen amb el que van signar. El que els feia mal llavors no és el que els fa mal ara.', first: 'Cada bandera és a la redacció que vol aquella part. Mou un punt, i mira-los la cara.', start: 'Mou un punt, i veurem a qui li fa mal.', some: 'Qui cedeix una cosa en una proposta t’està dient que no li importa gaire.', thin: n => `${n} està a punt d’aixecar-se. Dona-li alguna cosa ara.`, near: n => `${n} és a prop. Dona-li el que als altres els importa menys.`, never: n => `${n} no passarà aquesta línia. Mou aquest punt, o no es mourà res.`, far: n => `${n} és lluny d’això. Hauríem de començar pel que ha vingut a buscar.`, uneven: n => `Tots dos el podrien signar, però ${n} hi guanya menys, i amb menys no se’n torna.`, agreed: 'Ara el signarien. Si continues, l’acord pot ser millor, o es poden aixecar.', done9: 'El signarien tots, i a algú no li queda paciència. Ara o mai.', sold: 'El signarien. Els que no són aquí, no.' },
    done: { signed: 'Signat', left: 'S’han aixecat', pause: 'Fins al mes que ve' }, signedAt: (p, d) => `${p}, ${mes(d)}`, leftSay: d => `No tornaran a seure fins ${al(d)}.`, pauseSay: 'El text es queda al calaix, amb el que saps de cadascú.', from: (k, d) => `${TEXT.topic[k]}, ${mes(d)}. Vas signar:`, answered: d => `El que vas respondre ${al(d)}:`,
    of9: {
      suez: { open: 'Ismailia. Les oficines velles de la Companyia del Canal. Algú ha despenjat els retrats, i on eren la paret és més clara.',
        points: [['El canal', 'El porta una junta internacional', 'El porta Egipte, amb delegats dels usuaris', 'El porta Egipte tot sol'], ['Les tropes', 'Es queden fins que la ruta sigui segura', 'Se’n van d’aquí a un mes', 'Se’n van ara'], ['Els diners de la Companyia', 'Egipte paga tots els accionistes', 'Els paga un fons de les Nacions Unides', 'No es paga ningú'], ['Qui hi pot passar', 'Tots els vaixells, també els d’Israel', 'Ho dirà el Tribunal de la Haia', 'Els d’un enemic, no']],
        sides: { uk: { hi: 'Londres voldria sortir d’això abans de Nadal. Amb alguna cosa a la mà.', sign: 'Això ho puc portar a Londres. No dic que els agradi.', up: 'Em sap greu. Tinc un cotxe esperant.', why: ['Un de cada tres vaixells d’aquest canal és nostre. No demanarem permís a un sol home per comprar petroli.', 'Si els nostres homes tornen sense res resolt, cau el Govern.', 'A Surrey hi ha vídues que viuen d’aquestes accions. Rebo les seves cartes.', 'Si es pot aturar una bandera, es poden aturar totes.'] },
          eg: { n: 'Mahmoud Sabri', r: 'Enginyer del canal. Ministre des del juliol.', hi: 'He treballat onze anys en aquest edifici. És el primer cop que entro per la porta principal.', sign: 'Amb això puc tornar a Port Said i mirar la gent a la cara.', up: 'El vam cavar sense vostès. Podem esperar sense vostès.', why: ['Cent vint mil dels nostres van morir cavant-lo. Un era germà del meu avi.', 'No signo res mentre hi hagi botes estrangeres a Port Said.', 'Se n’han endut els beneficis vuitanta anys. Que comptin aquests.', 'Estem en guerra amb Israel. Cap país no obre la porta al seu enemic.'] } } },
      budapest: { open: 'Viena, un hotel a la vora del riu. Hi ha tres cadires. La del costat de la finestra és buida, perquè Moscou no ha deixat venir ningú.',
        points: [['L’exèrcit', 'Es queda mentre Moscou vulgui', 'Se’n va de les ciutats', 'Se’n va del país'], ['Els presos', 'Els jutja Moscou', 'Observadors a cada judici', 'Els alliberen a tots'], ['La frontera', 'Tancada', 'Oberta per a les famílies', 'Oberta per a tothom qui en vulgui sortir'], ['Com se’n diu', '«Els fets d’octubre»', 'No se’n parla', '«La intervenció»']],
        sides: { su: { hi: 'No sé per què som aquí. A Budapest no passa res.', sign: 'El meu Govern no hi té cap objecció. No en digui de cap altra manera.', up: 'No hi ha hagut cap reunió. He vingut a sentir òpera.', why: ['A Budapest no hi ha cap exèrcit. Hi ha ajuda, i algú la va demanar.', 'Són criminals. A Nova York també en tenen.', 'Ja se n’han anat dues-centes mil persones. Qui baixarà a les mines?', 'Paraules, diu vostè. El meu Govern les llegeix totes.'] },
          hu: { n: 'La cadira buida', r: 'El que ens han explicat els refugiats de la frontera.', hi: '', sign: '', up: '', why: ['«Hi ha un tanc a la cantonada on compro el pa.» Un conductor de tramvia, a Andau.', '«El dia quatre es van endur el meu germà. Té dinou anys.» Una infermera, a Traiskirchen.', '«Caminàvem de nit. Darrere nostre n’hi havia que no han arribat.» Un mestre, a Andau.', '«Digueu només que va passar.» Una nota sense nom.'] } } },
      algiers: { open: 'Roma. La rebotiga d’una llibreria, quan ja ha tancat. Cap dels dos no ha estat aquí aquesta nit.',
        points: [['El nom', '«Els departaments francesos»', '«La qüestió algeriana»', '«La nació algeriana»'], ['Els presos', 'Cadascú, a un tribunal militar', 'La Creu Roja els pot visitar', 'Una amnistia per a totes dues parts'], ['L’alto el foc', 'Primer els combatents entreguen les armes', 'Tothom para el mateix dia', 'Primer es parla, i després callen les armes'], ['I després', 'Un estatut dins de França', 'Converses sense condicions', 'Una votació sobre la independència']],
        sides: { fr: { hi: 'Si a París se sap, demà no hi ha Govern. O sigui que parlin baix.', sign: 'Trobaré algú a París que gosi llegir-ho.', up: 'No ens hem vist.', why: ['Hi viu un milió de francesos. Per a ells aquesta paraula és el terra de casa seva.', 'Posen bombes als cafès. Jo coneixia algú que era en un.', 'A Indoxina vam deixar les armes per una promesa. Vaig comptar els taüts.', 'Cap Govern de París no sobreviu a aquesta frase. N’he vist caure cinc.'] },
          fln: { n: 'Tahar Meziane', r: 'Farmacèutic de Sétif. Oficialment, no és aquí.', hi: 'Sap el meu nom, el meu carrer i l’escola dels meus fills. Jo sé que dorm malament.', sign: 'Les muntanyes diran que he cedit massa. Sempre ho diuen.', up: 'Tinc un bon tros per caminar. Bona nit.', why: ['Si no tenim nom, amb qui està parlant?', 'El meu aprenent és en aquesta presó. Té setze anys.', 'El dia que entreguem els fusells, ningú no ens contestarà les cartes.', 'Fa cent vint-i-sis anys que esperem. Podem esperar una urna, si ens ensenyen l’urna.'] } } },
      nicosia: { open: 'Nicòsia, l’hotel Ledra Palace. Tres delegacions, i tres taules separades per esmorzar.',
        points: [['L’illa', 'Continua sent britànica', 'És independent', 'S’uneix a Grècia'], ['Les bases', 'Es queden totes', 'Se’n queden dues', 'Es tanquen'], ['Els turcoxipriotes', 'Policia i escoles pròpies', 'Un veto al parlament', 'La mateixa llei per a tothom'], ['L’arquebisbe', 'Continua a l’exili', 'Torna quan hi hagi calma', 'Torna ara']],
        sides: { uk: { hi: 'A tots ens agradaria anar a casa. La qüestió és a qui deixem les claus.', sign: 'És més del que esperàvem, i menys del que reconeixerem.', up: 'Esmorzaré a l’habitació.', why: ['És un portaavions que ningú no pot enfonsar. No ho dic amb orgull.', 'Sense cap base no hi ha res a parlar. L’estat major ha estat molt clar.', 'No vull deixar enrere dues policies. Ni un barri sense ningú a la porta.', 'Deportar un bisbe va ser una ximpleria. Tornar-lo de pressa en seria una altra.'] },
          gr: { n: 'Stavros Kanellis', r: 'Parla per Atenes i per l’arquebisbe.', hi: 'He portat les signatures de les esglésies. Són noranta-sis de cada cent.', sign: 'A Atenes diré que és un començament.', up: 'Els deixo les signatures. Algú les hauria de llegir.', why: ['Quatre de cada cinc persones d’aquesta illa parlen grec. Ja han dit què volen.', 'El meu poble és al final d’una pista. Vam aprendre a dormir entre dos bombarders.', 'Una sola llei per a tothom. El meu avi en deia democràcia.', 'Ningú no signarà per ell mentre miri el mar des de les Seychelles.'] },
          tr: { n: 'Kemal Soysal', r: 'Jutge d’Esmirna. Parla per Ankara.', hi: 'A vostè li han demanat una illa. Jo només demano un carrer on la meva gent pugui dormir.', sign: 'Ankara hi pot viure. La gent d’aquell carrer, em penso que també.', up: 'Doncs s’hauran de protegir sols. Que Déu ens ajudi a tots.', why: ['Si es fa grega, els meus cosins són estrangers al carrer on van néixer.', 'M’estimo més un anglès amb una base que un veí amb una bandera. Amb dues bases n’hi ha prou.', 'Al juny van cremar el barri turc. Volem un policia a la porta que parli la nostra llengua.', 'Beneeix els homes que posen les bombes.'] } } },
      damascus: { open: 'Ginebra, el palau vell de la Societat de Nacions. Ningú no ha convidat els sirians. El seu delegat s’espera al passadís, amb l’abric posat.',
        points: [['Les divisions turques', 'Es queden a la frontera', 'Reculen cinquanta quilòmetres', 'Tornen a les casernes'], ['Les armes de Moscou', 'No se n’envien més', 'Es declaren a les Nacions Unides', 'Continuen arribant'], ['Els assessors', 'Els soviètics se’n van', 'Cadascú diu quants en té', 'Es queden, convidats de Damasc'], ['El govern de Síria', 'Eleccions abans d’un any', 'Ningú no s’hi fica', 'Es reconeix el que hi ha']],
        sides: { us: { hi: 'El president vol poder dir que no ha perdut res. Comenci per aquí.', sign: 'Això ho puc vendre a Washington, si ningú no m’ajuda.', up: 'Ja sap on soc. Ells també.', why: ['Aquestes divisions són turques. Nosaltres només en paguem la benzina.', 'Tinc fotografies d’aquelles caixes. Vostè també.', 'L’any passat eren assessors al Caire. Ja sap com va acabar.', 'El Senat només em fa una pregunta: qui ha perdut Síria?'] },
          su: { hi: 'Em diuen que Síria és una amenaça. Té menys tancs que una desfilada a Washington.', sign: 'És un paper. N’he signat molts. Aquest no és el pitjor.', up: 'Enviarem la resposta per vaixell.', why: ['Cinquanta mil homes en aquella frontera, i a mi em pregunten per caixes.', 'Un home compra un fusell quan sent que el veí en carrega un.', 'Són enginyers. Fan una presa. Un d’ells toca el violí.', 'Ningú no demana a Washington eleccions a Ankara.'] } } },
      jakarta: { open: 'Jakarta. Tots dos van néixer a Surabaya, amb vuit anys de diferència. El 1945 cadascun era en un costat del mateix carrer.',
        points: [['Nova Guinea', 'Continua sent holandesa', 'La porten uns anys les Nacions Unides', 'Passa a ser d’Indonèsia'], ['Les empreses holandeses', 'Es tornen', 'Es compren a un preu just', 'Se les queda l’Estat'], ['Els holandesos que hi viuen', 'Es poden quedar, protegits', 'Tenen un any per triar', 'Se’n van amb el primer vaixell'], ['Els papús', 'Ho voten ells', 'Se’ls consulta', 'No s’esmenten']],
        sides: { nl: { n: 'Willem Terhorst', r: 'Era funcionari colonial. Nascut a Surabaya.', hi: 'És l’hotel on es van casar els meus pares. Li han canviat el nom.', sign: 'A la Haia diran que m’he fet d’aquí. Fa trenta anys que ho diuen.', up: 'Tenia l’esperança de veure el meu carrer. Un altre dia serà.', why: ['Tota la resta la vam perdre el 1949. La Haia no suporta perdre l’últim tros de selva.', 'La signatura del meu pare és a l’escriptura d’una d’aquelles plantacions.', 'Són cinquanta mil persones. Amb algunes vaig anar a l’escola.', 'Vam prometre als papús que algú els ho preguntaria. És l’única cosa decent que hi vam fer.'] },
          id: { n: 'Sutarjo Wibowo', r: 'Va combatre a Surabaya el 1945. No en parla mai.', hi: 'Parla la nostra llengua millor que els meus fills. Això no li dona la selva.', sign: 'No és tot. El 1945 hauria disparat a qui m’hagués dit que signaria això.', up: 'D’aquí a un mes arriba el monsó. Estem acostumats a esperar-lo.', why: ['El mapa del meu país s’acaba en un interrogant.', 'Tres-cents anys de pebre, i ningú no ens ha preguntat mai què se’ns devia.', 'Han tingut set anys per aprendre que eren convidats.', 'Ara pregunten pels papús. El 1949 no ho va preguntar ningú.'] } } },
    },
  };
  Object.assign(X.tasks, {
    table: ['Seure a negociar', (x, m, p) => { const k = Sim.tableAt(state.sim, p, x); return k ? `${p === k ? '' : `${TEXT.topic[k]}. `}Només un acord acaba una crisi.` : ''; }],
    guard: ['Vetllar per l’acord', () => 'Si funciona, l’acord és un punt més ferm, i aquest mes no el trenca ningú.'],
    rep: ['Representant teu', ''],
    office: ['Quedar-s’hi de representant', (x, m, p) => `Aguanta la regió i en fa més ferms els acords. ${tune.office_cost} M$, i la regió en paga ${tune.rep_pays} al mes.`],
  });
  Object.assign(X.doing, { table: 'És a la taula', guard: 'Vetlla per l’acord', rep: 'Representant', office: 'S’hi queda' });
  X.effect.solid = (k, n) => endsIt(k, n) ? `${TEXT.topic[k]}: l’acord es trenca i torna la crisi` : `${TEXT.topic[k]}: l’acord queda més ${n > 0 ? 'ferm' : 'feble'}`;
  Object.assign(X.news, {
    accord: x => x.war === 0 ? `${x.C}: les dues parts signen, i les armes callen. ${x.A} fa tres dies que no dorm.` : `${x.C}: han signat. ${x.A} t’envia el text, amb les signatures i una taca de cafè.`,
    table_left: x => `${x.C}: s’aixequen de la taula sense signar. ${x.A} és l’última persona que surt de la sala.`, table_pause: x => `${x.C}: les converses continuen el mes que ve. ${x.A} es guarda l’esborrany.`,
    guarded: x => `${x.A} repassa ${V(x.topic)} amb totes dues parts, línia per línia. Ara és més ferm.`, fail_guard: x => `${cap(a(x.P))} ningú no vol rebre ${x.A}. L’acord queda com estava.`,
    break_stopped: x => `${El(x.M)} ${vb(x.M, 'volia', 'volien')} trencar ${V(x.crisis)}. ${x.by === 'rep' ? 'El teu representant se n’ha assabentat a temps.' : x.by === 'talk' ? 'Algú hi ha anat a parlar a temps.' : 'El teu enviat hi era, repassant-lo amb totes dues parts.'}`,
    break_hit: x => `${El(x.M)} ${vb(x.M, 'va', 'van')} contra ${V(x.topic)}. Aguanta, però és més feble.`, accord_broken: x => `${x.M ? `${El(x.M)} ${vb(x.M, 'trenca', 'trenquen')} l’acord` : 'L’acord es trenca'}. ${x.C} torna a ser al nivell ${x.level}.`,
    rep_firm: x => `${({ suez: `${x.A} fa que els dos coronels es truquin cada matí, abans que passi el primer vaixell.`, budapest: `Quan aturen algú a la frontera, ${x.A} ho sap de seguida, i al ministeri ja li agafen el telèfon.`, algiers: `${x.A} fa llegir a totes dues parts la mateixa llista de presos, nom per nom.`, nicosia: `${x.A} pren cafè a banda i banda del carrer, i ara cada banda pregunta què ha dit l’altra.`, damascus: `${x.A} ha aconseguit que els dos llocs de frontera s’avisin de l’hora de cada patrulla.`, jakarta: `${x.A} ha aconseguit que la Haia i Jakarta responguin les mateixes cartes la mateixa setmana.` })[x.crisis] || `${x.A} ha acostumat totes dues parts a parlar-se.`} Queda més ferm ${V(x.crisis)}.`,
    rep_answers: x => `${x.A}, des ${de(x.P)}, ho resol sense haver-t’ho de preguntar: ${TEXT.needs[x.need][0].replace(/^./, c => c.toLowerCase())}.`, mission_quiet: x => `${x.C} està en calma, amb soldats de l’ONU a la línia. Només un acord ho acabaria.`,
  });
  Object.assign(X.plot, { solid: 'L’acord s’afebleix', breaks: 'L’acord es trenca', stopBreak: 'S’atura si hi vas a parlar i funciona, si un enviat vetlla per l’acord, o si hi tens un representant.', rep: x => `${x} ho vigila`, air: 'Explica-ho per Ràdio ONU', airTip: m => `El pla s’atura quan tothom el sap. ${El(m)} ${vb(m, 'quedarà més distant', 'quedaran més distants')}.` });
  for (const k in CATALA.TEXT.topic) X.plots['x_' + k] = [`Vol trencar l’acord ${k === 'algiers' ? 'd’Algèria' : k === 'budapest' ? 'd’Hongria' : `de ${CATALA.TEXT.topic[k]}`}.`, '', ''];
  X.accords = { title: 'Acords', none9: 'Aquest mes no hi ha ningú lliure.', firm: n => `${n} acords, i aguanten`, more: n => n === 1 ? '1 més, que aguanta' : `${n} més, que aguanten`, fewer: 'Només els que perillen', none: 'Encara no has signat cap acord.', on: (k, d) => `${TEXT.topic[k]}, ${mes(d)}`, broken: d => `Trencat ${al(d)}`, solid: 'Com és de ferm', cheque: n => `Paga-ho: ${n} M$`, rep: 'Representants', repHere: (x, r) => `${x} representa l’ONU a ${r}`, unrep: 'Fes que torni', unrepTip: 'Deixa la regió, i l’oficina es tanca.', blue: 'Envia-hi soldats de l’ONU ara', blueTip: n => `Sense esperar el Consell. ${n} M$.`, verb: n => `Una altra vegada d’aquí a ${n === 1 ? 'un mes' : `${n} mesos`}` };
  Object.assign(X.dilemmas, {
    e_suez_stay: ['Encara són a Port Said', 'Escriu un pescador de Port Said: «Vau signar que els soldats es quedarien fins que la ruta fos segura. Ja ho és. Encara els tinc a la porta.» Londres demana tres mesos més.', ['Digues a Londres que s’ha acabat el temps', 'Dona’ls tres mesos']],
    e_suez_ship: ['El primer vaixell', 'Un vaixell de càrrega israelià espera a l’entrada del canal, com permet l’acord. També l’espera una multitud. El pràctic demana que algú de les Nacions Unides pugi al pont.', ['Envia observadors a bord', 'Demana al vaixell que esperi']],
    e_suez_toll: ['Les dragues', 'Egipte porta el canal tot sol, com vas signar, i s’omple de sorra. Mahmoud Sabri et demana dragues. Diu que s’estima més demanar-les a tu que a Londres.', ['Paga les dragues', 'Digues-li que el canal és seu']],
    e_suez_bill: ['Els estalvis de la senyoreta Penrose', 'Alice Penrose, de 74 anys, de Hastings, tenia els estalvis a la Companyia del Canal. Pregunta qui va decidir que no es pagaria ningú. Londres i París pregunten el mateix, amb menys educació.', ['Respon que Egipte no devia res', 'Obre un fons per als petits estalviadors']],
    e_suez_board: ['Ningú d’Egipte', 'La junta que porta el canal s’ha reunit quatre vegades. Els pràctics són noruecs, i els advocats, suïssos. L’enginyer egipci que el va mantenir obert durant la crisi no hi està convidat.', ['Deixa la junta com està', 'Exigeix-hi una cadira per a ell']],
    e_hu_silence: ['«Els fets d’octubre»', 'Una mestra de Győr ha llegit l’acord. «En dieu els fets d’octubre. La meva filla era un d’aquests fets.» Et demana una sola frase, en públic.', ['Digues-la en públic', 'No responguis']],
    e_hu_trial: ['La sentència ja està escrita', 'Han començat els judicis que vas deixar a Moscou. Tres dels acusats no tenen vint-i-un anys. Un advocat ha vist la sentència, escrita a màquina, amb un espai en blanc per a la data.', ['Publica els seus noms', 'Demana-ho a Moscou en privat']],
    e_hu_border: ['El pont d’Andau', 'La frontera és oberta, com vas signar, i aquesta setmana l’han travessada nou mil persones. A Àustria no queda cap llit. Dilluns la tancaran, si no paga algú.', ['Paga els camps', 'Deixa que la tanquin']],
    e_hu_tanks: ['L’últim tren', 'Divendres se’n va l’últim tren de tancs, com vas signar. Un general soviètic demana de deixar-hi dos regiments, «per cuidar els cementiris».', ['Ni un regiment', 'Deixa que s’hi quedin']],
    e_hu_strike: ['Les fàbriques de Csepel', 'Trenta mil obrers han aturat les fàbriques de Csepel. L’exèrcit que el teu acord hi va deixar és a les portes. Pregunten què vas signar, exactament.', ['Digues que tenen dret a la vaga', 'Demana’ls que tornin a la feina']],
    e_al_free: ['Hélène', 'Entre els alliberats per l’amnistia hi ha un noi de dinou anys que va deixar una bomba en un cafè. T’escriu la mare d’una de les víctimes. No demana res. Vol que sàpigues com es deia la seva filla: Hélène.', ['Respon-li, i defensa l’amnistia', 'Demana a París que revisi el cas']],
    e_al_vote: ['Onze mil pobles', 'Falten dos mesos per a la votació que vas signar. Les paperetes només són en francès. Hi ha onze mil pobles, i ni un sol observador.', ['Envia-hi observadors', 'Confia en París']],
    e_al_french: ['Nou de sis-cents', 'Els diputats algerians del teu acord ja seuen a París. Són nou, en una cambra de sis-cents. Aquest matí n’han dimitit vuit.', ['Digues que no n’hi ha prou', 'Demana’ls que hi tornin']],
    e_al_name: ['Dues paraules', 'Un impressor d’Alger és a la presó per haver imprès dues paraules del teu acord: «nació algeriana». El jutge diu que el text no val res a França.', ['Demana que l’alliberin', 'Deixa que ho decideixi el jutge']],
    e_cy_union: ['El port de Famagusta', 'Des que l’illa està promesa a Grècia, quatre-centes famílies turques han baixat els mobles al port. Demanen un vaixell, o un motiu per quedar-se.', ['Envia policia als seus carrers', 'Envia vaixells']],
    e_cy_bishop: ['El balcó', 'L’arquebisbe ha tornat, com vas signar, i l’esperaven dues-centes mil persones. Et vol al seu costat, al balcó. Londres s’estimaria més que tinguessis feina.', ['Ves-hi', 'Excusa-te’n']],
    e_cy_wall: ['El carrer Ledra', 'Cada comunitat té la seva policia, com vas signar. Dimarts van posar filferro al mig del carrer Ledra, amb un sol pas. Un forner escriu que té el forn en un costat i la botiga a l’altre.', ['Paga patrulles a tots dos costats', 'Deixa el filferro on és']],
    e_cy_flag: ['Una bandera', 'La república nova necessita una bandera. No pot ser ni blava ni vermella, ni portar cap creu ni cap mitja lluna. Pregunten si les Nacions Unides en podrien proposar una.', ['Envia’ls algú que sàpiga dibuixar', 'Que la trobin ells']],
    e_sy_border: ['Catorze anys', 'Les divisions turques encara són a la frontera, com vas signar. Ahir a la nit van matar d’un tret un pastor de catorze anys. Cada part diu que la bala venia de l’altra.', ['Envia-hi un inspector', 'Accepta l’informe turc']],
    e_sy_guns: ['El port de Latàquia', 'Un altre vaixell soviètic descarrega a Latàquia, com permet l’acord. Un estibador ha comptat seixanta tancs i t’ha enviat la llista, amb el seu nom.', ['Publica-la, sense el nom', 'Guarda-la al calaix']],
    e_sy_polls: ['Candidats raonables', 'Síria votarà abans d’un any, com vas signar. Washington ja ha enviat a Damasc una llista dels candidats que trobaria raonables.', ['Dona la llista a la premsa', 'No diguis res']],
    e_ng_ships: ['Neu', 'Onze-centes persones van sortir de Surabaya amb el vaixell que vas signar. Anna de Wit, de 62 anys, escriu des d’una pensió prop de Rotterdam. No havia vist mai la neu. Pregunta quant de temps s’hi han de quedar.', ['Obre un fons per a ells', 'Respon que se n’ocuparà Holanda']],
    e_ng_papua: ['En quina pàgina', 'Un mestre de les muntanyes de Nova Guinea ha caminat sis dies fins a una missió amb ràdio. Parla per quaranta pobles. Pregunta en quina pàgina de l’acord surten.', ['Torna a obrir la qüestió', 'Respon que està tancada']],
    e_ng_flag: ['Dues cerimònies', 'Ahir van arriar la bandera holandesa a Nova Guinea. Hi va haver dues cerimònies: una per a les fotografies i una de nit, per als que ploraven. Jakarta demana un oficial de l’ONU per al primer any.', ['Envia’n un', 'No ens necessiten']],
    e_l_witness: ['Un home que és viu', 'Vas publicar la llista dels morts d’Hongria. Un d’ells escriu des de Linz: és viu, i per culpa de la llista han detingut la seva dona a Budapest. Moscou diu que és falsa tota sencera.', ['Corregeix el nom, i defensa la resta', 'Retira la llista']],
    e_l_leak: ['La llista ha sortit', 'La llista dels morts d’Hongria, la que vas guardar en secret, és a la portada d’un diari de Viena. Saben que fa mesos que la tens.', ['Reconeix-ho', 'Digues que encara la comprovaves']],
    e_l_book: ['El llibre del traductor', 'El traductor que vas protegir ha escrit un llibre sobre els anys a l’ambaixada. Hi surten noms. Moscou vol que s’aturi, i ell et demana un pròleg.', ['Escriu el pròleg', 'Demana-li que s’esperi']],
    e_l_returned: ['Una taula buida', 'El traductor va anar a la reunió que vas permetre. Aquella mateixa nit va agafar l’avió cap a Moscou. La seva taula és com la va deixar, amb un diccionari obert. Els companys et pregunten què ha passat.', ['Reclama’l a Moscou, en públic', 'Digues que se’n va voler anar']],
    e_l_togo: ['El resultat de Togo', 'Vas acceptar la votació de Togo. Un escrivent t’envia el cens del seu poble: quaranta-un dels que van votar que sí ja eren morts.', ['Demana una votació nova', 'Arxiva la carta']],
    e_l_helmets: ['El casc equivocat', 'Vas deixar que cada país portés els seus cascos. A Al-Arish, un guàrdia va disparar a una patrulla que li semblava britànica. El caporal Lindqvist no tornarà a caminar. El seu pare pregunta què hauria costat pintar-los.', ['Pinta’ls tots, i escriu-li', 'Expressa el teu condol']],
    e_l_film: ['La pel·lícula', 'S’ha estrenat la pel·lícula que van rodar a l’edifici. L’assassí és el secretari general. Els estudis et conviden a l’estrena, i a somriure per a la fotografia.', ['Ves-hi, i dona els diners als refugiats', 'Envia una queixa']],
    e_l_palace: ['El soterrani', 'El palau que vas acceptar ja està a punt. T’escriu una dona de la neteja: al soterrani hi ha una presó, i no és buida. La primera conferència és la setmana que ve.', ['Canvia la conferència de lloc, i digues per què', 'Pregunta-ho al general, en privat']],
  });
  X.accords.cheque9 = 'Paga-ho des de Nova York'; X.notes9 = { back: 'Mesos anteriors', next: 'Mesos següents', echo: { signed: d => `Ho vas signar ${al(d)}`, said: d => `Ho vas contestar ${al(d)}` }, title: 'Quadern', all: 'Tot el quadern',
    first: ['El despatx és al pis trenta-vuit. De nit s’hi veuen les llums de quatre barris, i cap dels llocs d’on arriben els telegrames.'],
    accord: { suez: ['El canal s’obrirà. Dilluns no es volien saludar. Dijous l’un va encendre el cigarret de l’altre. He de recordar que ha estat possible.'], budapest: ['He signat per gent que no era a la sala. Espero que els hagi sentit bé.'], algiers: ['Ningú no escriurà res sobre Roma. Dos homes que l’un per a l’altre no existeixen s’han posat d’acord en una data.'], nicosia: ['Tres signatures, per una illa que es travessa en un matí.'], damascus: ['Han signat sobre Síria, sense Síria. Ha aturat una guerra. Totes dues coses són certes.'], jakarta: ['Dos homes nascuts a la mateixa ciutat, als dos costats d’una guerra. L’un va demanar la ploma a l’altre.'] },
    sold: ['A Viena hi havia una cadira buida, i he actuat com si només fos una cadira.'],
    broken: ['Aquesta nit he tornat a llegir l’acord, buscant la línia on em vaig equivocar. No n’hi ha cap. Senzillament, han deixat de tenir por.', 'Un acord és paper fins que algú paga per trencar-lo. Aquest ha sortit barat.'],
    war: ['Els avions van sortir a trenc d’alba. A trenc d’alba jo encara corregia una coma.', 'M’han dit el nombre de morts. He demanat els noms.'],
    died: [x => `${x} portava una carta meva. L’havia signada sense llegir-la dues vegades.`],
    gone: [x => `${x} ha plegat. He dit que ho entenia. Ho entenc.`],
    left: ['S’han aixecat de la taula. He après a tenir més por del soroll d’una cadira que dels crits.', 'Érem a prop, o això vull creure. He desat l’esborrany al calaix, no a la paperera.'],
    veto: ['Una mà alçada, i s’ha acabat. Demà hauré d’explicar a gent sota les bombes que això funciona així.', 'El delegat que l’ha aturat m’ha trobat al passadís, i m’ha preguntat per la salut.'],
    passed: ['El text ha passat. Ara algú ha de caminar per un carrer amb ell a la mà.', 'Les mans s’han anat alçant una darrere l’altra. Sé què n’han costat quatre.'],
    missed: ['No hem contestat a temps. No en parlarà cap titular.', 'Ha arribat un telegrama que ens dona les gràcies per no res, amb molta educació. L’he guardat.'],
    helped: ['Una caixa ha arribat on havia d’arribar. Sé que no és gaire. També sé qui l’esperava.', 'Algú que no coneixeré mai aquesta nit no té fred. Hi ha dies que amb això n’hi ha d’haver prou.'],
    stay: [x => `${x} es queda a viure allà. M’ha demanat llibres, i un mapa millor.`],
    worse: ['Tinc un mapa a la paret, amb agulles. Aquesta nit n’he mogut una en la mala direcció.', 'Tothom em demana paciència. Els que es moren no me’n demanen.'],
    quiet: ['Un mes sense morts, que sapiguem. «Que sapiguem» és gairebé tota la meva feina.', 'He tornat a casa a peu. Ningú no sabia qui era. Ha estat la millor hora de la setmana.', 'He llegit informes fins a les tres. No diuen mai quina olor fa un lloc, ni qui hi té por.', 'En un sopar m’han preguntat què han evitat mai les Nacions Unides. El que s’evita no té data.', 'Un vell amic em pregunta per carta si dormo. Li he contestat amb dues pàgines sobre el canal.'],
    end: ['Quinze mesos. Vaig venir a arreglar el món, i he après el nom d’alguna de la gent que hi viu.'] };
  X.lock = { need: n => `Cal ${/^El /.test(n) ? n.replace(/^El /, 'el ') : /^[AEIOUÀÈÉÍÒÓÚ]/i.test(n) ? `l’${n}` : { 'Comissió de Dret': `la ${n}`, 'Ràdio ONU': n, Conciliació: `la ${n}`, UNEF: `la ${n}` }[n] || (/^(UNTSO|UNICEF)$/.test(n) ? n : `el ${n}`)}`, see: 'Clica per veure com s’aconsegueix.' };
  { const of = X.ag.of, pil = w => `${w} ${tune.ag_gain} cada ${tune.ag_every} mesos.`, put = (k, long, short) => { of[k][2] = long; of[k][3] = short; };
    put('untso', () => `Els enviats poden preparar una missió de l’ONU i vetllar per un acord. El Consell hi pot enviar observadors. ${pil('La pau puja')}`, () => 'Obre: missions i observadors');
    put('unhcr', () => `Els enviats poden portar ajuda, i obrir un corredor segur enmig d’una guerra. ${pil('Els drets humans pugen')}`, () => 'Obre: ajuda i corredors');
    put('trustee', () => `Els enviats poden parlar amb totes dues parts abans que comenci una crisi. Una resolució pot reconèixer el dret a decidir. ${pil('La justícia puja')}`, () => 'Obre: parlar abans d’una crisi');
    put('unta', () => `Un enviat es pot quedar a viure en una regió, de representant teu. ${pil('L’entesa puja')}`, () => 'Obre: representants');
    put('panel', () => 'Una paciència més a cada taula.', () => 'Taules: +1 paciència');
    put('field', () => 'Els teus enviats no prenen mai mal en una crisi. El Consell hi pot enviar una força de l’ONU, i en una taula pots oferir soldats que vigilin el que se signi.', () => 'Obre: forces de l’ONU');
    put('unef', () => `Un cop cada ${tune.verb_rest} mesos pots enviar soldats de l’ONU a una crisi sense esperar el Consell. Totes les missions comencen amb ${tune.ag_ready} de força més.`, () => 'Obre: soldats sense votació');
    put('ilc', () => 'A cada taula pots portar un punt al Tribunal de la Haia, i deixa de ser un obstacle. Un text vetat ja no et fa perdre legitimitat.', () => 'Obre: el Tribunal a la taula');
    put('unicef', () => `L’ajuda i les peticions costen ${tune.ag_cheap} M$ menys. Les pots atendre des de Nova York.`, () => 'Obre: atendre des de Nova York');
    put('radio', () => `Un cop cada ${tune.verb_rest} mesos pots explicar a tothom un pla secret, i s’atura. Una crisi abandonada triga ${tune.ag_cameras} mes més a empitjorar.`, () => 'Obre: explicar un pla secret');
    put('bank', () => 'Els diners que poses en una taula valen el doble. Mantenir les missions costa la meitat.', () => 'A la taula, els diners valen doble');
  }
})(GRAM);

Object.assign(CATALA.TEXT, {
  signed9: {
    suez: [['Una junta internacional portarà el canal', 'Egipte accepta que els pràctics i els peatges depenguin d’una junta de vuit països. Al Caire, els quioscos han tancat d’hora.'], ['Egipte i els usuaris, junts al canal', 'El Caire cobrarà el peatge, i els països que hi passen veuran els comptes. El primer petrolier ja espera a Port Said.'], ['El canal és d’Egipte', 'Londres i París ho signen sense discurs. A Ismailia hi ha una bandera a cada fanal, fins a tocar de l’aigua.'], ['El Tribunal dirà de qui és el canal', 'Totes dues parts deixen la pregunta a la Haia. Mentrestant, els vaixells hi passen.']],
    budapest: [['Un acord a Hongria, amb l’exèrcit a dins', 'Moscou signa sense posar data a la sortida. Han obert les fleques, i la gent compra per a uns quants dies.'], ['Els tancs surten de Budapest', 'Les columnes han marxat abans de l’alba cap a les casernes del camp. Una dona escombra els vidres davant del cinema Corvin.'], ['L’exèrcit soviètic se’n va d’Hongria', 'Els trens surten cap a l’est amb les lones abaixades. A l’estació ningú no crida. Ningú no s’ho acaba de creure.'], ['El Tribunal dirà si l’exèrcit es pot quedar', 'Moscou ho accepta sense reconèixer el Tribunal. Els advocats diuen que no ho havien vist mai.']],
    algiers: [['França signa sense dir Algèria', 'El text parla dels departaments francesos. Els rebels el signen amb una nota a peu de pàgina, que París diu que no ha vist.'], ['Acord sobre Algèria, a Roma', 'Dues delegacions que oficialment no es coneixien han signat el mateix paper. Han sortit per portes diferents.'], ['París escriu «la nació algeriana»', 'És la primera vegada que un ministre francès signa aquestes paraules. A Alger s’han apagat els llums d’un barri, i s’han encès els d’un altre.'], ['El Tribunal dirà què és Algèria', 'Ni París ni els rebels no volien escriure-hi el nom. Ho faran uns jutges, a la Haia.']],
    nicosia: [['Xipre continua sent britànica', 'Londres conserva l’illa i li promet un govern propi. A Nicòsia, les botigues gregues no han obert.'], ['Xipre serà independent', 'Tres governs hi renuncien el mateix dia. L’illa encara no té himne, i en la bandera no hi ha pensat ningú.'], ['Xipre s’uneix a Grècia', 'Les campanes d’Atenes han tocat tota la tarda. Al barri turc de Nicòsia, la gent ha sopat amb la porta tancada amb clau.'], ['El Tribunal decidirà el futur de Xipre', 'Londres, Atenes i Ankara esperaran els jutges. Al port de Famagusta també esperen les taronges.']],
    damascus: [['Acord a Síria, amb els turcs a la frontera', 'Les divisions no es mouen, però tenen els motors apagats. Els sirians diuen que els senten igual.'], ['Els tancs reculen cinquanta quilòmetres', 'A la frontera de Síria queden les roderes, i un camp de cotó per collir. Els pagesos hi han tornat abans que els diplomàtics.'], ['L’exèrcit turc torna a les casernes', 'Ankara diu que les maniobres s’han acabat tal com estava previst. A Alep ningú no recorda cap previsió.'], ['El Tribunal dirà on pot ser l’exèrcit turc', 'Washington i Moscou ho han signat a Ginebra. Damasc ho ha sabut per la ràdio.']],
    jakarta: [['Nova Guinea continua sent holandesa', 'Indonèsia ho signa, i diu que ho tornarà a demanar. A Hollandia hi ha hagut concert a la plaça.'], ['Les Nacions Unides portaran Nova Guinea', 'És la primera vegada que l’organització governa un país. Hi envia un administrador, sis metges i dues màquines d’escriure.'], ['Nova Guinea passa a ser d’Indonèsia', 'A Hollandia abaixaran la bandera holandesa a trenc d’alba. Als pobles de l’interior encara no ho sap ningú.'], ['El Tribunal dirà de qui és Nova Guinea', 'Totes dues parts envien a la Haia els mateixos mapes, amb colors diferents.']],
  },
  broke9: {
    suez: ['Es trenca l’acord del canal', 'Torna a haver-hi soldats a la riba, i els vaixells s’esperen a fora.'], budapest: ['Tornen els tancs a Budapest', 'Han entrat de nit, pels mateixos carrers.'], algiers: ['Tornen els trets a Algèria', 'Han cremat una granja a prop de Constantina, i l’endemà un poble.'],
    nicosia: ['Es trenca l’acord de Xipre', 'Torna a haver-hi filferro al mig de Nicòsia.'], damascus: ['Tornen els tancs a la frontera de Síria', 'Els pagesos han deixat el cotó a mig collir.'], jakarta: ['Jakarta abandona l’acord', 'Torna a haver-hi piquets davant de les oficines holandeses.'], held: n => n < 2 ? 'L’acord ha durat un mes.' : `L’acord ha durat ${n} mesos.`,
  },
  second9: (k, n, id) => [`Segon acord sobre ${k}`, `El primer va durar ${n < 2 ? 'un mes' : `${n} mesos`}. ${{
    suez: 'Aquest cop ningú no ha demanat fotografies, i totes dues delegacions han llegit cada pàgina abans de signar.',
    budapest: 'A Viena han tornat a posar la cadira buida a la taula. Moscou no ha demanat que la traguin.',
    algiers: 'Les dues delegacions han sortit per la mateixa porta, i a Roma no les ha reconegut ningú.',
    nicosia: 'Aquest cop cada delegació ha signat tres còpies, una en cada llengua de l’illa.',
    damascus: 'Han cridat els generals a Ginebra perquè vegin per on passa la línia. S’han portat els llapis de casa.',
    jakarta: 'Els dos homes que han signat s’han donat la mà sense que ningú els ho demanés.',
  }[id]}`],
  court9: 'Ho dirà el Tribunal de la Haia.',
});

Object.assign(CATALA.TEXT.dilemmas, {
  q_hammarskjold_0: ['Poemes de matinada', 'Hammarskjöld ha acabat de traduir un llibre de poemes, entre dos telegrames. Te’n deixa una còpia a la taula, i demana perdó pels errors.', ['Llegeix-lo aquesta nit', 'Envia’n una còpia a cada ambaixador']],
  q_hammarskjold_1: ['Una postal de Lapònia', 'Hammarskjöld ha caminat vuit dies per les muntanyes. Escriu que hi ha sentit el silenci, i que ja sap què s’ha de respondre a Moscou.', ['Fes servir la seva resposta', 'Guarda-la per a més endavant']],
  q_sandvik_0: ['L’altre ministre', 'El ministeri que Sandvik va rebutjar se’l va quedar un altre. Avui ha votat contra els refugiats. Ella t’ha deixat el diari damunt de la taula, sense dir res.', ['Truca a Oslo', 'Parla’n amb ella']],
  q_sandvik_1: ['Carta de la ministra', 'Sandvik escriu des d’Oslo. Ha trobat lloc per a cent refugiats. Diu que un despatx petit té més portes que un de gran, i pregunta pels altres quatre.', ['Accepta els cent llocs', 'Demana-li diners']],
  q_iriarte_0: ['El segon sopar', 'Els dinou ambaixadors n’han portat onze més. Iriarte diu que aquest cop han cuinat ells. S’hi ha cremat una cortina.', ['Paga la cortina', 'Demana un favor a algun d’ells']],
  q_iriarte_1: ['El rellotge', 'Iriarte va pagar aquell sopar venent el rellotge del seu pare. T’ho ha explicat l’ambaixador que l’ha comprat, per tornar-l’hi.', ['Disculpa’t', 'Fes com si no ho sabessis']],
  q_lacasse_0: ['La quarta pàgina', 'El coronel ha contestat a Lacasse. Tres pàgines parlen de pesca. La quarta diu quin dia es mouran els tancs.', ['Avisa el Consell', 'Protegeix el coronel']],
  q_lacasse_1: ['Quatre ratlles', 'El coronel soviètic a qui Lacasse volia escriure ha mort a casa seva. Un diari militar li dedica quatre ratlles. Lacasse les ha retallades.', ['Envia el condol', 'Dona-li el dia lliure']],
  q_haddad_0: ['Vint-i-set noms', 'El germà de Haddad és lliure. Ha arribat a Nova York amb una maleta i una llista de vint-i-set noms: els que encara són a la cel·la.', ['Demana per tots vint-i-set', 'Desa la llista']],
  q_haddad_1: ['La maleta', 'Han tornat a la família de Haddad la maleta del seu germà, i res més. Ella ha vingut a treballar igualment, a l’hora de sempre.', ['Digues el nom del germà en públic', 'Acompanya-la a casa']],
  q_okoro_0: ['Okoro contra l’hotel', 'El jutge ha donat la raó a l’hotel. A la vorera l’esperaven dues-centes persones, amb el seu nom escrit en cartrons.', ['Apel·la la sentència', 'Dona-li les gràcies']],
  q_okoro_1: ['El rètol', 'L’hotel que vas deixar estar ha penjat un rètol nou. Ara ho té per escrit. Okoro te n’envia una fotografia, sense cap comentari.', ['Treu totes les delegacions de l’hotel', 'Arxiva la fotografia']],
  q_raman_0: ['La cua', 'El consultori de Raman té cua. Avui hi ha anat un ambaixador, per la porta de servei, i s’ha hagut d’esperar com tothom.', ['Obre’l dos dies més', 'Convida-hi més ambaixadors']],
  q_raman_1: ['El torn de nit', 'Un vigilant de l’edifici ha mort d’una pneumònia. Anava al consultori que vas tancar. El torn de nit ha deixat la seva gorra al teu pis.', ['Torna a obrir el consultori', 'Ves a l’enterrament']],
  q_byrne_0: ['La vídua', 'La vídua que Byrne va defensar ha escrit a la premsa, i explica què li preguntava aquell periodista. N’han publicat la carta sencera.', ['Dona-li les gràcies', 'Demana normes per a la premsa']],
  q_byrne_1: ['La disculpa', 'Byrne es va disculpar. El periodista ha emmarcat la carta, i l’ensenya als bars. La vídua se n’ha anat a viure a una altra ciutat.', ['Escriu a la vídua', 'Reclama la carta al diari']],
  q_kowalska_0: ['Un cotxe gris', 'Hi ha un cotxe gris davant de casa de Kowalska des que ho vas dir a Washington. No és polonès.', ['Fes que el retirin', 'Busca-li una altra casa']],
  q_kowalska_1: ['Paraula per paraula', 'Kowalska envia a Varsòvia informes que s’inventa. Avui un diplomàtic soviètic te n’ha citat un, paraula per paraula.', ['Que continuï', 'Que pari']],
  q_varela_0: ['Els que van escoltar', 'Els exiliats van parlar. L’endemà el dictador va cridar el seu ambaixador a casa, i tres països veïns van enviar els seus a escoltar.', ['Torna’ls a convidar', 'Convida el dictador']],
  q_varela_1: ['En veu alta', 'Els amics de Varela van tornar a casa. Un d’ells surt a la llista de detinguts d’avui. Ella l’ha llegida en veu alta a la reunió, sense mirar-te.', ['Pregunta per ell', 'Continua la reunió']],
  q_fahmy_0: ['Sis quilòmetres', 'Fahmy ha netejat sis quilòmetres de riba. Els nens hi juguen a futbol. En falten nou, i el mapa d’aquests és a Londres.', ['Demana el mapa a Londres', 'Paga més desminadors']],
  q_fahmy_1: ['Dos cercles', 'La primera mina l’ha trobada un ruc, i la segona, un noi de dotze anys. Fahmy les havia marcades totes dues amb un cercle, al mapa que et va donar.', ['Paga la feina ara', 'Envia el mapa a l’exèrcit']],
  q_azari_0: ['El mateix riu', 'El tractat d’Azari ja surt als llibres. Dos països el fan servir per reclamar el mateix riu.', ['Reuneix-los', 'Digues que és només història']],
  q_azari_1: ['Una nota al peu', 'L’informe va sortir corregit, amb el nom d’Azari en una nota al peu. Un professor de Cambridge l’ha felicitada per la feina del seu superior.', ['Que signi ella el pròxim', 'Contesta tu al professor']],
  q_aydin_0: ['Aprenent de forner', 'El desertor treballa en un forn de Göteborg. Ha enviat a Aydın una capsa de galetes, i una fotografia on no se li veu la cara.', ['Busca lloc per a altres desertors', 'Crema la fotografia']],
  q_aydin_1: ['Quinze anys', 'El desertor que vas tornar ha estat condemnat a quinze anys. El tribunal va donar les gràcies a les Nacions Unides per la seva ajuda.', ['Demana clemència', 'No diguis res']],
  q_tekle_0: ['Dinou més', 'Tekle va tornar a la vall i en va treure dinou més. L’avió té sis forats. Demana pintura, i permís per deixar-ne un de destapat.', ['Que el deixi', 'Busca-li un altre avió']],
  q_tekle_1: ['La vall', 'Han obert la vall. Dels ferits que Tekle volia anar a buscar, en queden dos. Un recorda el soroll de l’avió, la primera vegada.', ['Treu-los-en avui', 'Explica-l’hi tu']],
  q_mensah_0: ['Un petjapapers', 'Londres ha tornat a enviar la medalla a Mensah, sense cap nota. Ella l’ha donada a l’escola, i serveix de petjapapers.', ['Explica-ho als diaris', 'No ho expliquis a ningú']],
  q_mensah_1: ['La pregunta d’una alumna', 'El dia de la independència, una alumna va preguntar a Mensah per què portava aquella medalla. No va saber què dir-li. Se l’ha treta.', ['Digues-li que la torni', 'Digues-li que ho decideixi ella']],
  q_cooper_0: ['Sis-centes cartes', 'Han arribat sis-centes cartes per a Cooper. La meitat són insults. L’altra meitat porten diners, i un hotel d’Atlanta li ofereix habitació.', ['Dona els diners als refugiats', 'Que llegeixi els insults per la ràdio']],
  q_cooper_1: ['La cinta', 'L’emissora es va cansar d’esperar, i va gravar a sobre de la cinta de Cooper. Ara hi ha un concurs de preguntes.', ['Torna-la a gravar, aquí', 'Demana-li perdó']],
  q_khin_0: ['Per quina porta', 'Khin Aye ha tornat amb tres capses de te i una pregunta de Pequín: si algun dia els convidéssim, per quina porta entrarien?', ['Per la principal', 'No contestis']],
  q_khin_1: ['Un lloc a taula', 'A Pequín van deixar una cadira buida al sopar, amb el nom de Khin Aye. El diari n’ha publicat la fotografia.', ['Demana disculpes', 'Digues que no hi havia cap invitació']],
  q_morita_0: ['Bon dia', 'Les empreses han pagat. L’ambaixador que n’és amic diu bon dia a tothom al passadís, menys a Morita i a tu.', ['Publica els comptes', 'Convida’l a dinar']],
  q_morita_1: ['El cunyat', 'Morita ha trobat una altra factura doble, de l’empresa nova. És del cunyat del mateix ambaixador.', ['Ara sí, als tribunals', 'Que ho torni, i no diguis res']],
  q_rahayu_0: ['Amb l’esquerra', 'El soldat del llit del costat ha escrit a Rahayu des de Marsella. Ha après a escriure amb l’esquerra. Pregunta com es deia el rebel.', ['Busca el rebel', 'Envia-li el nom']],
  q_rahayu_1: ['Dues tendes', 'Una tenda tenia morfina, i l’altra no. Rahayu va passar la nit fent anar ampolles d’una a l’altra, per sota de la lona.', ['Envia’n a totes dues', 'Torna a una sola tenda']],
  q_hayes_0: ['El nom a la porta', 'La sala ja porta el nom de la petroliera. Avui s’hi ha parlat del preu del petroli. Un delegat ha preguntat si podia dir mal de l’amfitrió.', ['Treu-ne el nom', 'Deixa’l-hi']],
  q_hayes_1: ['Catorze dòlars', 'Una escola d’Ohio ha sabut que vas rebutjar els diners de la petroliera. T’ha enviat 14 dòlars i 30 centaus, en monedes.', ['Emmarca-les', 'Escriu a l’escola']],
});

CATALA.TEXT.wires9 = { title: (x, p) => `${x} escriu des ${GRAM.de(p)}`,
  eu: ['La mestressa m’ha llogat l’habitació que dona a la comissaria. Diu que així tots estalviem temps.', 'El forner em guarda un pa. A canvi li llegeixo les cartes del seu fill, que va passar la frontera i escriu en alemany perquè no l’entenguin. Ell tampoc no l’entén.', 'Han tapat els forats de bala de l’escola, tots menys un. El director diu que s’ha acabat el guix. Al pati n’hi havia tres sacs.', 'Avui algú m’ha portat la contrària al carrer, en veu alta, i ha continuat caminant. Feia mesos que ho esperava.', 'He après a callar en la llengua d’aquí. És la part més difícil de la gramàtica.'],
  me: ['El veí em pregunta cada matí si la guerra arriba avui. Li dic que no. Se’n va i obre la botiga. És molta responsabilitat per a un no.', 'Hi ha aigua de quatre a sis. Faig les reunions a dos quarts de set: la gent hi arriba rentada, i de més bon humor.', 'Un home m’ha portat la clau d’una casa de l’altra banda de la línia. No hi vol tornar. Vol que comprovi si està tancada.', 'Dilluns va pujar el pa, i dimarts ens van trencar el vidre. Dimecres el vidrier no em va voler cobrar. La pedra l’havia tirada ell.', 'M’han convidat a un casament. Hi havia oficials de totes dues bandes, en taules ben separades. A mitjanit algú va ajuntar les taules per tenir lloc per ballar.'],
  af: ['M’han donat el despatx de l’antic comissari. Al calaix hi havia un mapa ple de línies rectes, i el regle.', 'El funcionari que segella els passaports del país nou els signa tots amb el nom sencer. Diu que algun dia algú voldrà saber qui va ser.', 'He trigat dos dies a arribar a un poble per explicar-los què són les Nacions Unides. M’han escoltat fins al final, i m’han preguntat per què no hi havíem anat abans.', 'Les pluges s’han endut la carretera. Els camions s’han aturat, i els soldats també. És la treva més llarga que hem tingut, i no he firmat res.', 'L’escola té quaranta alumnes i un llibre. El saben tan bé que corregeixen el mestre.'],
  as: ['Visc a sobre d’un sastre. Ha fet uniformes per a quatre exèrcits amb el mateix patró. Només canvia els botons.', 'Vaig demanar una llista dels desapareguts. Me’n van portar una dels presents, i em van dir que fes la resta.', 'Els dies de mercat totes dues bandes venen a les mateixes parades. L’arròs no sap de qui és, diu la dona que el pesa.', 'La barca travessa el riu encara que hi hagi trets. El barquer xiula dos cops, i paren. No sap qui els en va ensenyar.', 'Ja fa prou temps que soc aquí perquè se’m queixin del soroll de la màquina d’escriure. Ja no soc un convidat.'],
  am: ['El coronel em va rebre sota el retrat del president. Encara s’hi veien els forats dels claus dels tres anteriors.', 'La companyia bananera m’ha ofert una casa amb jardí. N’he llogat una sense. Ara els pagesos hi entren sense netejar-se els peus, i parlen.', 'El diari ha sortit amb tres columnes en blanc. És el primer número que tothom ha llegit de cap a cap.', 'Un capellà em truca quan detenen algú. Deixa sonar el telèfon dos cops i penja. Aquest mes no ha sonat, i he comprovat que funciona.', 'La dona del general m’ha demanat un passaport, per si de cas. No l’hi he dit al general. Ell me n’ha demanat un altre.'],
};

CATALA.TEXT.after9 = { title: 'Els enviats',
  hammarskjold: ['Al calaix hi va tenir sempre un llibre de poemes i una camisa neta, a punt per viatjar. Ningú no el va haver d’esperar mai.', 'No va aprendre mai a descansar. El llum del pis trenta-vuit era el primer que veien els forners de la Primera Avinguda.', 'Va tornar a les muntanyes cada setembre. Deia que els tractats més difícils els havia escrit allà, sense paper.'],
  sandvik: ['Als seixanta anys va tornar a Oslo i va ensenyar mediació. El primer dia feia callar els alumnes una hora.', 'Li van oferir el ministeri dues vegades més. Va guardar les tres cartes juntes, i no en va contestar cap.', 'Va ser ministra quatre anys. Els cent refugiats que va acollir li envien una postal cada Nadal.'],
  iriarte: ['Se n’anava l’últim de totes les recepcions, i era el primer de saber qui hi havia faltat.', 'Els sopars es van tornar costum. En deu anys s’hi van tancar més acords que a la sala del costat, i s’hi van cremar quatre cortines més.', 'Va continuar pagant els cafès de la seva butxaca. Quan es va jubilar, dinou ambaixadors li van comprar un altre rellotge entre tots.'],
  lacasse: ['Va formar observadors durant onze anys. La primera lliçó era comptar tancs sense que es notés que comptaves.', 'Va conèixer el coronel el 1969, en un llac de Finlàndia. No van pescar res. Van parlar de tota la resta.', 'Va portar sempre les quatre ratlles del diari a la cartera. Deia que era la carta més llarga que no havia enviat mai.'],
  haddad: ['Va obrir una escola a prop de Trípoli amb el que havia sobrat de tres campanyes: tendes, pissarres i arròs.', 'El seu germà fa classe a l’escola que ella va obrir. A la llista de vint-i-set noms n’hi ha dinou de ratllats.', 'No va tenir mai notícies del seu germà. L’escola que ella va obrir porta el seu nom, en tres alfabets.'],
  okoro: ['Va ser jutgessa a Lagos vint anys. Ningú no la va sentir mai alçar la veu, ni la va veure canviar una sentència.', 'El 1964 la llei va fer el que l’hotel no volia fer. Ella hi va anar a prendre un cafè, i no hi va deixar propina.', 'No va tornar a passar mai per aquell carrer. Va guanyar onze casos com aquell, per a altra gent.'],
  raman: ['Va tornar a Madràs amb dues maletes, una plena de vacunes. Va haver de discutir sis hores a la duana.', 'El consultori del soterrani encara és obert. A la porta només hi ha un horari, perquè no hi va voler cap placa.', 'Va obrir un consultori a Madràs que no tancava mai de nit. Al penja-robes hi tenia una gorra de vigilant.'],
  byrne: ['Va tornar a una granja de Galway. Al poble saben que va ser a fora, i que val més no preguntar-l’hi.', 'La vídua li va enviar un pastís cada any. Ell no va gosar dir-li mai que no li agradaven les ametlles.', 'Va aprendre a tenir les mans a les butxaques. El periodista va morir el 1970, i ell hi va enviar flors sense nom.'],
  kowalska: ['Va fer d’intèrpret en sis cimeres. A les memòries hi diu qui roncava, i res més.', 'Va canviar quatre vegades d’adreça. No va tornar mai a Varsòvia, però els diumenges cuinava com si hi fos.', 'El 1990 li van ensenyar el seu expedient. Hi havia tres-cents informes, tots inventats, i tots amb la nota de fiables.'],
  hayes: ['No va tornar mai al banc. Deia que aquí també tothom demanava crèdit, però que almenys deien per a què.', 'La sala va perdre el nom el 1973, quan va pujar el petroli. La placa la va descargolar ell mateix, i es va quedar els cargols.', 'Els catorze dòlars de l’escola d’Ohio són penjats al seu despatx. És l’únic donatiu que va apuntar dues vegades als comptes.'],
  varela: ['Va escriure la llei d’asil del seu país. Té dues pàgines. Deia que la tercera servia per buscar-hi excuses.', 'El dictador va caure el 1961. Tres dels exiliats que van parlar aquell dia van ser ministres. El quart va continuar protestant.', 'El 1962 va trobar l’amic de la llista, viu i sense dents. No van parlar mai d’aquella reunió.'],
  fahmy: ['Va construir dos ponts i un pou. Del pou n’està més orgullós.', 'L’última mina de la riba va sortir el 1959. El camp de futbol encara hi és, i una porteria és una mica torta.', 'Va continuar marcant cercles als mapes. El 1960 va tornar a la riba pagant-s’ho ell, i hi va estar nou dies.'],
  azari: ['Va acabar la seva història dels tractats de Pèrsia. S’acaba el 1957, amb una nota al peu que parla de tu.', 'El litigi del riu encara és obert. Tots dos països la citen, i cap dels dos no l’ha convidada.', 'La resta de la seva obra la va signar amb el nom sencer, en lletres grosses. El professor de Cambridge no li va tornar a escriure.'],
  aydin: ['Va servir quatre anys més. Deia que una bona patrulla és la que no té res per explicar.', 'El 1965 va anar a Göteborg. El forner no li va deixar pagar res. A la fotografia d’aquell dia sí que se li veu la cara.', 'El desertor va sortir al cap de nou anys. Aydın l’esperava a la porta. Van caminar fins a l’estació sense parlar.'],
  tekle: ['Va volar fins que li va fallar la vista. Després va ensenyar a altres a aterrar on no hi havia pista.', 'L’avió dels sis forats és en un museu d’Addis Abeba. N’hi ha un de destapat, i sempre hi ha una criatura que hi fica el dit.', 'No va tornar a demanar mai permís per anar a buscar algú. T’ho deia quan ja havia aterrat.'],
  mensah: ['Va ser la primera directora d’una escola de quatre-centes noies. En va aprendre tots els noms, cada any.', 'La medalla encara és a la taula de la sala de mestres. Té un bony, del dia que la van fer servir per trencar nous.', 'L’alumna que va preguntar per la medalla va ser ministra el 1979. Li quedava una pregunta, i li va trucar per fer-la-hi.'],
  cooper: ['Va gravar nou-centes hores de gent que no havia parlat mai davant d’un micròfon. De les cintes, ell s’hi esborrava.', 'El programa es va emetre cada setmana fins al 1968. Cada un començava amb un insult, llegit a poc a poc.', 'Va guardar la cinta del concurs. Si s’escolta bé, a sota, entre dues preguntes, encara se’l sent.'],
  khin: ['Va continuar parlant tan fluix que la gent se li havia d’acostar. Era el secret, i no el va dir mai a ningú.', 'Pequín hi va entrar el 25 d’octubre de 1971, per la porta principal. Ella era a l’última fila, amb un termos de te.', 'A Pequín li van guardar la cadira catorze anys. El 1971 hi va anar a seure, una nit.'],
  morita: ['Va tancar els comptes de cada any sense que hi fallés un cèntim. Als últims hi ha una línia que diu: cafè, meu.', 'Les empreses no han tornat a cobrar doble. L’ambaixador ara li diu bon dia, i abans que ningú.', 'Va guardar una còpia de totes les factures dobles. Quan es va jubilar les va deixar damunt la taula del següent, ordenades.'],
  rahayu: ['Va formar dues-centes infermeres. Totes pleguen les mantes de la mateixa manera, i així es reconeixen.', 'El soldat i el rebel es van trobar el 1966, a Marsella. A ella li’n va arribar una fotografia: dormen, cadascú a la seva gandula.', 'No va tornar a muntar mai dues tendes. Deia que la lona no para els gemecs, i que val més saber de qui són.'],
};
CATALA.TEXT.back9 = {
  suez: { uk: 'En aquesta sala em vaig acomiadar de vostè. Hi vaig deixar el paraigua: alguna cosa devia saber.', eg: 'Vaig penjar l’acord al meu despatx. Ahir el vaig despenjar. El clau encara hi és.' },
  budapest: { su: 'Vam signar per cortesia. La cortesia té un límit, i surt al mapa.' },
  algiers: { fr: 'El Govern va caure igualment. El nou també m’hi ha enviat a mi. Diuen que ja sé el camí.', fln: 'Onze dels que es van creure el primer paper són morts. Els en diré els noms, i després comencem.' },
  nicosia: { uk: 'L’altra vegada vam repartir una illa en un matí. Aquest cop he reservat la sala tota la setmana.', gr: 'La meva gent va tocar les campanes per aquell acord. No els pot demanar que les toquin dues vegades.', tr: 'El carrer que ens van donar, dilluns tenia un mur al mig.' },
  damascus: { us: 'El president m’ha preguntat què havíem signat. Vaig haver de buscar el paper.', su: 'Jo vaig guardar la meva còpia. L’he llegida als americans en veu alta, a poc a poc, i en anglès.' },
  jakarta: { nl: 'Jo ja havia desfet les maletes. La meva dona no: llegeix els diaris millor que jo.', id: 'Ens van enviar els arbres del primer any, ja serrats. No portaven cap carta.' },
};

Object.assign(CATALA.TEXT.dilemmas, {
});

CATALA.TEXT.pact = {
  who9: 'Qui l’ha de signar', kicker: 'Un text teu', ask: 'Què escriuries, si no t’ho demanés ningú?', needs: () => `Calen ${tune.pact_need} signatures de 7 països.`,
  of: { tests: ['Una pausa en les proves', 'El vent no mira els mapes.', () => `Fins a +${tune.pact_worth} de pau, i s’acaben les proves nuclears.`], papers: ['Un paper per a qui fuig', 'A qui no té papers, no li poden ni dir que no.', () => `Fins a +${tune.pact_worth} de drets humans, i +1 cada mes.`], sea: ['Una llei per al mar', 'És gairebé tot el món, i no hi ha ningú a qui trucar.', () => `Fins a +${tune.pact_worth} de justícia, i +1 cada mes.`] },
  title: 'El teu tractat', signed: (n, of) => `${n} de ${of} signatures`, conds: (n, of) => `${n} de ${of} condicions`, now: 'Si se signés avui', waits: 'No li ho has demanat', wants: 'Demana', done: d => `En vigor des ${GRAM.del(d)}`, tip: 'Qui ha signat, i què demanen els altres', go: 'Ves-hi',
  plain: ['Demana només la signatura', 'El text queda com és.'], cond: ['Accepta la condició', x => `Va al tractat: «${x}»`], cut: () => `El tractat val ${tune.pact_cut} punts menys.`, full: () => `El text ja té ${tune.pact_max} condicions. No n’aguanta cap més.`,
  mine: { plain: 'No he vingut a canviar cap paraula. He vingut a buscar un nom.', cond: 'L’hi escriuré. Llegeixi-ho abans de signar.' }, says: { plain: { dry: 'Demana molt poca cosa, i és moltíssim. Trucaré.', warm: 'Deixi-me’l aquesta nit. El vull llegir a casa.', hard: 'Sense condicions. O són molt valents, o estan molt cansats.' }, cond: { dry: 'Llavors tinc ploma.', warm: 'Llavors tenim tractat. Vingui, segui.', hard: 'Bé. Ara és un text seriós.' } }, will: m => `${GRAM.El(m)} ${GRAM.vb(m, 'signa', 'signen')}`,
  after: { tests: 'El comptador del terrat fa setmanes que no sona. El vigilant es pensava que s’havia espatllat.', papers: 'Un home ha ensenyat el paper en una frontera, i el policia li ha dit bon dia.', sea: 'Dos pescadors s’han citat l’un a l’altre un article nostre. S’han equivocat de número.' },
  news: {
    tests: [['Cinc països signen contra les proves', 'El text cap en una pàgina i gairebé no té condicions. A Nevada han enviat els cuiners a casa.'], ['Cinc països signen contra les proves', 'Les condicions són més llargues que el text. Tot i així, aquest mes ningú no fa cap compte enrere.']],
    papers: [['Un paper per a qui no té país', 'És gris, es plega en tres i hi ha lloc per a una fotografia. Els primers ja s’imprimeixen a Ginebra.'], ['Un paper per a alguns dels qui fugen', 'És gris i es plega en tres. Al darrere, en lletra petita, diu qui no en pot tenir.']],
    sea: [['El mar ja té llei', 'Cinc països es posen d’acord sobre on s’acaba una costa. Els capitans la portaran a bord abans que s’acabi l’any.'], ['El mar ja té llei, amb excepcions', 'Cinc països es posen d’acord sobre on s’acaba una costa, gairebé a tot arreu. Les excepcions tenen un mapa propi.']],
  },
  ask9: {
    tests: {
      US: ['Podem aturar tot el que es pugui mesurar. El que es faci sota terra és cosa nostra.', 'Sota terra, es pot continuar.'],
      SU: ['Signarem aquesta nit. Però a casa nostra no hi ve ningú a mirar.', 'Ningú no inspecciona ningú.'],
      UK: ['Després del setembre. Tenim una sèrie que ja està pagada.', 'El Regne Unit comença a l’octubre.'],
      FR: ['Ens demana que renunciem a una cosa que encara no hem tingut. Ho entendrà.', 'No obliga qui encara no n’ha provat cap.'],
      SE: ['Jo signaria ara. El meu Govern vol una porta, per si els altres no ho compleixen.', 'Al cap de tres anys, qui vulgui en pot sortir.'],
      AU: ['Han fet proves a la nostra terra. Els nostres pagesos fan preguntes. Més val que el text no en faci.', 'No es diu res dels llocs on ja se n’han fet.'],
      CU: ['De bombes no en tenim. Tenim gent que desapareix. El meu Govern signarà si el text no mira cap endins.', 'No toca el que passa dins de cap país.'],
    },
    papers: {
      US: ['Els qui fugen del comunisme, tots. Els altres, d’un en un.', 'Primer, els qui venen de l’Est.'],
      SU: ['Dels nostres països no en fuig ningú. Hi ha gent que s’ha perdut. Escrigui que els tornaran a casa.', 'A qui el reclamin, el tornen.'],
      UK: ['A Hong Kong n’hi ha set-cents mil. Si donem un paper a cadascun, l’illa s’enfonsa.', 'Hong Kong en queda fora.'],
      FR: ['Posi-hi la paraula que vulgui, menys una. A Algèria no hi ha refugiats. Hi ha francesos que es muden.', 'La paraula “algerians” no hi surt.'],
      SE: ['El 1945 vaig portar un camp. Jo no li demano res. El meu Govern demana un número.', 'Cada país diu quants.'],
      AU: ['Volem gent. La volem triar.', 'Cada país tria qui acull.'],
      IQ: ['Els palestins fa nou anys que esperen. No els vull perduts en un paràgraf general.', 'Els palestins, en un full a part.'],
    },
    sea: {
      US: ['Un mar amb lleis, molt bé. Els nostres vaixells hi passen per tot arreu, amb els canons a bord.', 'Els vaixells de guerra poden passar per tot arreu.'],
      SU: ['Dotze milles. Ni una menys. Compti-les des de la nostra costa.', 'Dotze milles, per a qui les reclami.'],
      UK: ['Tres milles. És on arribava un canó el 1702, i no veiem cap motiu per córrer.', 'Tres milles, per a qui s’hi quedi.'],
      CO: ['Els nostres veïns ja en reclamen dues-centes. No volem ser els únics que ho hem demanat abans.', 'Al Pacífic, dues-centes milles.'],
      PH: ['Som set mil illes. L’aigua que hi ha entremig no és el mar. Són els nostres carrers.', 'L’aigua entre illes és de les illes.'],
      CU: ['Els homes que baixen a buscar esponges són d’aquí. Els vaixells que se les enduen, no.', 'El que creix al fons és de la costa més propera.'],
      SE: ['El Bàltic es glaça. Els qui hi vivim sabem què cal fer. Els altres fan nosa.', 'Al Bàltic, només hi decideixen els qui hi viuen.'],
    },
  },
};
CATALA.TEXT.tasks.pact = ['El teu tractat', () => 'Demana la signatura.']; CATALA.TEXT.doing.pact = 'Demana una signatura'; CATALA.TEXT.talk.of.pact = () => TEXT.pact.title; CATALA.TEXT.luck.bare = 'sense condicions';
CATALA.TEXT.news.pact_plain = x => `${GRAM.El(x.M)} ${GRAM.vb(x.M, 'signa', 'signen')} el teu tractat, sense condicions.`; CATALA.TEXT.news.pact_cond = x => `${GRAM.El(x.M)} ${GRAM.vb(x.M, 'signa', 'signen')} el teu tractat, amb la seva condició.`;
CATALA.TEXT.cause.pact = x => TEXT.pact.of[x][0]; CATALA.TEXT.notes9.pact = { tests: 'He signat després de cinc noms. El meu és l’únic que no mana ningú.', papers: 'M’han demanat una mostra. L’he omplert amb el meu nom, per veure com quedava.', sea: 'L’he escrit en un despatx sense vistes al mar. He baixat a mirar el riu.' };

CATALA.TEXT.friend9 = {
  US: [['Com ha anat el cap de setmana?', 'He anat a casa. M’han preguntat què faig, aquí. Els he dit que escolto gent. Es pensaven que estava malalt.'], ['Va llegir el llibre que li vaig deixar?', 'Se’l va endur el meu fill. Té dinou anys i se’l creu sencer. No li he dit res.'], ['I el seu fill?', 'S’ha allistat. Ara, abans de votar, miro el mapa dues vegades.'], ['Que ha escrit?', 'Sobre el menjar. Em pregunta si a l’ONU són tan seriosos com semblen. Li he dit que vostès venen encara que no vulguin res.']],
  SU: [['Vol que sortim a caminar?', 'Si caminem, són dos informes. Si seiem, n’és un. Segui.'], ['Juga als escacs?', 'Jugava. El meu contrincant va marxar el 1937, a mitja partida. Encara recordo la posició.'], ['He portat un tauler.', 'Tanqui la porta. No, l’alfil va aquí. Li tocava moure a ell.'], ['Qui guanyava?', 'Ell. En dues jugades. És la primera vegada que ho dic en veu alta.']],
  UK: [['Què és, aquell mapa de la paret?', 'Una ratlla que vaig dibuixar el 1947, en una tarda. Feia molta calor. Passa pel mig d’una cuina.'], ['De qui és, la cuina?', 'M’escriuen cada Nadal. Sempre són molt educats. Em pregunten si és definitiva.'], ['Els ha contestat mai?', 'Aquest any. He fet dotze esborranys. Al Foreign Office d’això en diem una negociació.'], ['I què diuen?', 'Que han obert una segona porta. Diuen que el te és bo a totes dues bandes. Vaig haver de sortir del despatx.']],
  FR: [['Qui són, els de la fotografia?', 'Érem nou, en un pont, el 1944. El que té els ulls tancats soc jo.'], ['Què se n’ha fet?', 'En queden tres. Un és a Alger, d’uniforme. No ens escrivim.'], ['Li ha escrit?', 'Ahir. Una pàgina. Li pregunto què n’hauria dit, d’ell mateix, el 1944.'], ['Ha contestat?', 'M’ha tornat la fotografia. La seva còpia. Al darrere hi ha escrit: «No ho sé».']],
  CN: [['D’on és, vostè?', 'D’una ciutat on no puc anar. Al pati hi ha un caquier. Aquest mes són madurs.'], ['I l’arbre?', 'Un cosí m’escriu des de Hong Kong. Han tirat a terra el mur. L’arbre, no.'], ['Sap res de la seva mare?', 'És viva. M’ho va dir un empleat d’un banc de Zuric. No ho podia fer.'], ['Què hi ha, a la capsa?', 'Tres caquis. Han trigat dos mesos a arribar, i són podrits. No m’han regalat mai res de millor.']],
};
CATALA.TEXT.pact.sign9 = {
  US: 'Sense condicions. Els meus advocats necessitaran una setmana per creure-s’ho. Doni’m la ploma abans que entrin.',
  SU: 'Fa dos dies que hi busco el parany. No n’hi ha cap. Això és el que em preocupa.',
  UK: 'Una pàgina, i s’entén. A Londres no sabran on arxivar-la.',
  FR: 'A París diré que ho vaig llegir malament. Deixi-ho aquí.',
  SE: 'El meu Govern preguntarà què hi guanyem. Els diré: això.',
  AU: 'Als pagesos els agradarà. No és habitual, amb un paper d’aquí.',
  CU: 'Està ben escrit! L’ha fet vostè? Es nota. Deixi’m la ploma.',
  CO: 'Hi hauria posat una coma més. La resta, la signo.',
  PH: 'He signat dues rendicions. Va bé signar una altra cosa.',
  IQ: 'Llegeixi-m’ho una altra vegada, a poc a poc. Sí. Volia sentir com sonava en aquesta habitació.',
};
CATALA.TEXT.end9 = {
  accord: {
    suez: 'han signat al pont d’una draga, perquè cap de les dues parts no volia baixar a terra. {A} aguantava el tinter.',
    budapest: 'han signat. {A} va demanar un minut de silenci, i en va durar quatre.',
    algiers: 'han signat sense mirar-se. En sortir, l’un ha aguantat la porta a l’altre. {A} ho ha fet constar en acta.',
    nicosia: 'tres signatures, en tres alfabets. {A} t’envia el text, i demana que no en corregeixin cap accent.',
    damascus: 'han signat a l’hora que l’hotel serveix l’esmorzar. {A} diu que ningú no havia demanat el compte.',
    jakarta: 'han signat amb les finestres obertes, per la calor. {A} diu que plovia, i que a ningú no li ha importat.',
  },
  truce: {
    suez: 'signen, i les armes callen. {A} ha sentit la sirena del primer vaixell a les sis del matí.',
    budapest: 'signen, i les armes callen. {A} diu que els tramvies ja passaven abans que s’eixugués la tinta.',
    algiers: 'signen, i les armes callen. {A} fa tres dies que no dorm, i ara tampoc no pot.',
    nicosia: 'signen, i les armes callen. {A} ha travessat la ciutat de punta a punta, per assegurar-se’n.',
    damascus: 'signen, i les armes callen. {A} diu que al basar no havien tancat mai del tot.',
    jakarta: 'signen, i les armes callen. {A} diu que a algunes illes la notícia hi trigarà quatre dies.',
  },
  left: {
    suez: 's’aixequen sense signar. {A} s’ha guardat els dos rètols amb els noms, per si de cas.',
    budapest: 's’aixequen sense signar. La cadira que era buida ho continua sent. {A} ha recollit els gots.',
    algiers: 's’aixequen sense signar. {A} diu que ha estat per una paraula, i que no era gaire llarga.',
    nicosia: 's’aixequen sense signar, un darrere l’altre. {A} s’hi ha quedat fins que han apagat els llums.',
    damascus: 's’aixequen sense signar. En arribar s’havien donat la mà. {A} diu que aquesta vegada no.',
    jakarta: 's’aixequen sense signar. {A} diu que cadascú es pensava que l’altre el cridaria.',
  },
  pause: {
    suez: 'les converses continuen el mes que ve. {A} es guarda l’esborrany, i la clau de la sala.',
    budapest: 'les converses continuen el mes que ve. {A} ha deixat el te pagat.',
    algiers: 'les converses continuen el mes que ve. Oficialment, {A} feia vacances.',
    nicosia: 'les converses continuen el mes que ve. {A} té tres esborranys, i no diuen el mateix.',
    damascus: 'les converses continuen el mes que ve. Han demanat a {A} que reservi la mateixa taula.',
    jakarta: 'les converses continuen el mes que ve. {A} diu que tots dos s’hi han deixat el barret.',
  },
};
{
  const say = (k, x) => `${x.C}: ${CATALA.TEXT.end9[k][x.crisis].replace('{A}', x.A)}`, N = CATALA.TEXT.news;
  N.accord = x => say(x.war === 0 ? 'truce' : 'accord', x); N.table_left = x => say('left', x); N.table_pause = x => say('pause', x);
}
CATALA.TEXT.pact.asked10 = 'Vint-i-dos científics es reuneixen al Canadà i demanen que no es faci cap més bomba. Alguns van fer les primeres.';
// l'última pàgina de l'informe. Cada paràgraf: què va passar, i les dues maneres d'acabar-lo
CATALA.TEXT.cause.last9 = () => 'L’última pàgina de l’informe';
CATALA.TEXT.last9 = {
  tab: 'L’última pàgina', head: 'Introducció a l’informe anual', count: n => `Paràgraf ${n} de 3`, ask: ['El que va funcionar', 'El que no', 'Qui vingui després'],
  good: {
    suez: ['La qüestió del canal es va resoldre en una taula.', 'Als dos homes que ho van fer els van escridassar quan van tornar a casa.', 'Els noms dels pràctics que van fer passar el primer vaixell són a l’annex.'],
    budapest: ['A Viena vam signar un acord sobre Hongria.', 'En aquella taula hi havia una cadira buida. Ha de constar en acta.', 'Des d’aleshores, per aquella frontera passen trens en tots dos sentits.'],
    algiers: ['França i els algerians es van posar d’acord en una data.', 'Tots dos neguen encara haver estat a Roma.', 'En un poble m’han preguntat com s’ha d’anar vestit per votar.'],
    nicosia: ['L’acord sobre Xipre té tres signatures.', 'El mercat de Nicòsia torna a vendre a les dues bandes del carrer.', 'Ningú no té l’illa que volia. Tothom en té una per viure-hi.'],
    damascus: ['No hi va haver guerra a Síria.', 'Ningú no et dona les gràcies per una guerra que no ha passat. Ho recomano igualment.', 'Es va acordar sense Síria a la sala. No s’ha de convertir en un costum.'],
    jakarta: ['Els Països Baixos i Indonèsia han signat sobre Nova Guinea.', 'Ningú no ha preguntat encara a la gent que hi viu.', 'Van compartir una ploma. És el primer que comparteixen en vuit anys.'],
    pact: ['Hi ha un tractat que no havia demanat cap govern.', 'La primera signatura va ser la més difícil. Els altres només volien no ser els primers.', 'Fa dues pàgines, i es pot llegir en veu alta.'],
    none: ['Enguany no puc informar de cap acord que aguanti.', 'Demano que se’m jutgi per això.', 'Puc informar de les converses. En algunes, algú escoltava.'],
  },
  bad: {
    died: [n => `${n} no va tornar.`, 'L’informe té una columna per a les pèrdues. No hi cap.', 'Algú va agafar l’avió següent i va acabar la feina. No ho vaig haver de demanar.'],
    war: [c => `Hi va haver una guerra a ${c}.`, 'El telegrama que ens n’avisava s’imprimeix sencer, amb la data.', 'Vaig llegir el telegrama que ens n’avisava, i el vaig deixar per a dilluns. En aquesta pàgina hi ha el meu nom.'],
    broken: [c => `L’acord sobre ${c} es va trencar.`, 'La pàgina de les signatures s’imprimeix aquí, perquè es puguin tornar a llegir.', 'Un acord es pot signar dues vegades. Les cadires encara hi són.'],
    mended: [c => `L’acord sobre ${c} es va trencar, i es va tornar a signar.`, 'Les dues pàgines de signatures s’imprimeixen juntes. Només han canviat les dates.', 'La segona vegada tothom va arribar abans d’hora.'],
    missed: [c => `Ens van demanar ajuda des de ${c}, i no hi va anar ningú.`, 'La seva carta té data. Aquesta pàgina també.', 'Era qüestió d’un avió. Demano un avió a l’Assemblea.'],
    veto: [c => `El text sobre ${c} va ser vetat.`, 'La Carta dona el dret de fer-ho. A mi em dona el d’escriure-ho.', 'El pròxim tindrà una línia menys i un vot més.'],
    none: ['Enguany ha tornat a casa tothom que vam enviar.', 'Ho escric aquí perquè no sortirà a cap diari.', 'Va ser bona feina. També va ser sort, i el pressupost no hi hauria de comptar.'],
  },
  next: {
    stay: ['El Consell m’ha demanat que em quedi.', 'He demanat la mateixa taula, i una cadira més a l’altra banda.', 'Encara no sé com es fa. Sé millor a qui ho he de preguntar.'],
    leave: ['A l’abril algú altre llegirà aquesta pàgina a la meva taula.', 'Comenceu per qui no ha trucat.', 'Quan les dues parts es queixin de vosaltres, continueu.'],
  },
};
CATALA.TEXT.pact.force = 'en vigor';
CATALA.TEXT.outOf9 = 'de';
Object.assign(CATALA.TEXT.end, { rewind: d => `Torna ${GRAM.al(d).replace(/ de \d+$/, '')}`, anew: 'Comença de nou' }); CATALA.TEXT.end.sheet.backs = n => n === 1 ? 'Ha tornat enrere un cop' : `Ha tornat enrere ${n} cops`;
CATALA.TEXT.situation.broke9 = 'L’acord s’acaba de trencar. Fins a final de mes, no anirà a pitjor.';
CATALA.TEXT.edge9 = { war: 'La tensió mundial arriba al límit: és la guerra.', legit: 'Et quedes sense legitimitat: s’acaba el mandat.' };
// el mateix any, explicat un segon cop
CATALA.TEXT.second = {
  world: {
    2: ['Els autobusos de Montgomery', 'El Tribunal Suprem diu que negres i blancs poden seure junts als autobusos de Montgomery, a Alabama. Fa onze mesos que dura el boicot.'],
    3: ['L’últim dia a Melbourne', 'Els Jocs s’acaben amb tots els atletes barrejats, sense anar per països. Ho havia proposat per carta un aprenent de fuster.'],
    4: ['El Sarre canvia de país', 'L’1 de gener el Sarre deixa el control francès i s’uneix a l’Alemanya Occidental. S’ha votat, no ha disparat ningú, i de moment encara s’hi paga en francs.'],
    5: ['Ministre nou a Moscou', 'Andrei Gromiko és el nou ministre soviètic d’Afers Estrangers. Al Consell el recorden bé: hi va vetar més de vint textos.'],
    6: ['La duana confisca poemes', 'La duana de San Francisco reté 520 exemplars de Howl, d’Allen Ginsberg. El responsable diu que no voldria que els trobés cap criatura.'],
    7: ['Divuit físics diuen que no', 'Divuit físics alemanys, entre ells Otto Hahn i Werner Heisenberg, declaren que no treballaran en cap arma atòmica.'],
    8: ['L’ambaixada de Taipei', 'Un consell de guerra absol un sergent americà que va matar un home a Taipei. L’endemà, una multitud destrossa l’ambaixada dels Estats Units.'],
    9: ['El tabac', 'El Consell de Recerca Mèdica britànic diu que fumar causa càncer de pulmó. Els fabricants responen que és qüestió d’opinions.'],
    10: ['Althea Gibson guanya Wimbledon', 'És la primera tennista negra que el guanya, i la reina li dona el trofeu. Fa set anys va ser la primera que van convidar al campionat americà.'],
    11: ['Vint-i-quatre hores dempeus', 'El senador Strom Thurmond parla vint-i-quatre hores i divuit minuts contra una llei de drets civils. El Senat l’aprova igualment.'],
    12: ['L’informe Wolfenden', 'Un comitè britànic recomana que l’homosexualitat entre adults deixi de ser delicte. El Govern agraeix l’informe, i no promet res.'],
    13: ['Nobel de la Pau per a Lester Pearson', 'És el canadenc que va proposar posar soldats de les Nacions Unides entre dos exèrcits. Fa un any no ho havia provat ningú.'],
    14: ['Els convidats d’Apalachin', 'La policia atura una seixantena d’homes ben vestits en una casa de camp de l’estat de Nova York. Tots diuen que anaven a veure un amic malalt.'],
    15: ['Camus a Estocolm', 'Albert Camus, nascut a Algèria, hi ha anat a recollir el Nobel. En un col·loqui amb estudiants li pregunten per Algèria. Respon que creu en la justícia, però que abans defensarà la seva mare.'],
  },
  born: {
    suez: ['El canal canvia d’amo', 'Ara és Egipte qui cobra els peatges. Londres i París han cridat els reservistes, i la flota desembarcarà d’aquí a poques setmanes.'],
    budapest: ['Tomben l’estàtua de Stalin a Budapest', 'Al pedestal només hi han quedat les botes. Hi ha tancs soviètics als carrers, i no hi tenim ningú que els pugui comptar.'],
    algiers: ['Persianes abaixades a Alger', 'Fa vuit dies que a la casba no obre cap botiga. Els soldats arrenquen les persianes amb camions, i París vetarà qualsevol crítica.'],
    nicosia: ['Pintades i toc de queda a Xipre', 'Cada nit apareix una paraula a les parets, i cada matí els soldats fan que els veïns l’esborrin. Els grecs hi escriuen unió; els turcs, partició.'],
    damascus: ['Síria reparteix fusells', 'A Damasc donen fusells als civils i obren trinxeres. A l’altra banda de la frontera hi ha l’exèrcit turc. Washington li fa costat, i Moscou l’amenaça.'],
    jakarta: ['Un altre no de la Haia', 'Indonèsia torna a reclamar l’oest de Nova Guinea, i els holandesos tornen a dir que no. A Jakarta, les seves botigues es lleven plenes de pintades.'],
  },
  ag: {
    untso: ['Sense armes i amb prismàtics', 'Una dotzena d’oficials de sis exèrcits pugen als punts d’observació de Jerusalem. Tenen un telèfon, una llibreta i cap arma.'],
    panel: ['Una llista de gent pacient', 'Jutges i diplomàtics jubilats accepten que els truquin a qualsevol hora. La llista és en un calaix de les Nacions Unides, per països i per llengües.'],
    field: ['Jeeps blancs surten en tren de Ginebra', 'Quaranta jeeps pintats de blanc van cap a les zones en crisi. Els conductors tenen ordre de no avançar mai cap columna militar.'],
    unef: ['D’on surten els cascos blaus', 'No hi havia boines blaves per a tothom, i han pintat cascos americans. Deu països tindran soldats a punt per posar-se’ls.'],
    disarm: ['Cinc homes i una taula verda a Londres', 'Tornen les converses de desarmament. El primer matí se’n va en l’ordre del dia. No s’ha aixecat ningú, i demà hi tornen.'],
    iaea: ['Algú que compti l’urani', 'La nova agència de Viena ja té els primers inspectors. Viatgen amb balances, precintes i guants de plom.'],
    unhcr: ['Un llit i un paper, a Àustria', 'Els camps continuaran oberts. Cada família rep una estufa, mantes i un document amb el nom ben escrit.'],
    unicef: ['Llet a tones', 'Lleteries de Dinamarca i del Canadà envien llet en pols a Copenhaguen. Cada llauna diu, en tres llengües, quanta aigua s’hi ha d’afegir.'],
    who: ['Guerra al mosquit', 'Els equips de l’Organització Mundial de la Salut fumiguen casa per casa, i apunten la data amb guix a cada porta.'],
    fao: ['Gra que no es pot vendre', 'Roma aparta una part de la collita. Només pot sortir de la sitja quan un país digui que no té res per menjar.'],
    radio: ['Un micròfon a cada crisi', 'Ràdio ONU hi envia corresponsals amb gravadores de deu quilos. El que enregistrin se sentirà la mateixa setmana, en vint-i-cinc llengües.'],
    chr: ['Preguntaran als veïns', 'Quan s’acabin els combats en una ciutat, la comissió de drets humans hi anirà a escoltar. La primera norma és parlar amb la gent sense cap oficial a la sala.'],
    trustee: ['Peticions sota un arbre', 'Una missió de l’ONU escolta els pobles de Tanganyika. Hi ha qui ha caminat dos dies per donar un full de paper.'],
    ilc: ['Per què heu dit que no?', 'Els juristes volen que qui faci servir el veto n’escrigui els motius. Ningú no hi ha votat en contra, i ningú no ha dit que ho farà.'],
    fourth: ['Més cadires a la comissió de les colònies', 'Han hagut de canviar de sala, perquè no hi cabien. Els delegats que escoltaven des del fons ara seuen a la taula.'],
    uniting: ['Una porta al costat del veto', 'Quan un veto aturi el Consell, es podrà convocar l’Assemblea en un dia. Els telegrames ja estan escrits, sense la data.'],
    ecosoc: ['Divuit vots, tots iguals', 'Al consell econòmic ningú no pot aturar un text tot sol. Els països petits han començat a enviar-hi la seva millor gent.'],
    icj: ['Quinze jutges llegiran els textos', 'El Consell pot preguntar a la Haia si el que ha de votar respecta la llei. Els jutges s’ho prenen amb calma, i apunten qui no hi està d’acord.'],
    unta: ['Es busca gent que sàpiga fer pous', 'Trenta països han enviat la llista del que necessiten. Gairebé tots demanen aigua, mestres i algú que sàpiga arreglar un tractor.'],
    contrib: ['Qui ha pagat', 'La llista és penjada al passadís dels delegats, escrita a màquina i per ordre alfabètic. Dos ambaixadors han preguntat quan la trauran.'],
    ece: ['Un sol preu per al carbó', 'A Ginebra, delegats de les dues meitats d’Europa s’entenen sobre el carbó i sobre l’amplada dels vagons de mercaderies. No han parlat de res més.'],
    unesco: ['Els enviats tornen a escola', 'A París, el personal de l’ONU aprèn com se saluda, com es regateja i què no s’ha de dir en onze països.'],
    icao: ['Un seient a cada vol', 'Totes les companyies guardaran un seient per a les Nacions Unides fins a deu minuts abans de l’enlairament.'],
    bank: ['Washington deixa diners per a la pau', 'El Banc Mundial en deixava per a preses i ferrocarrils. Ara també en deixarà perquè uns soldats no disparin.'],
  },
};
Object.assign(CATALA.TEXT.dilemmas, {
  hot2_suez: ['Els pràctics han deixat el canal', 'Els pràctics britànics i francesos se n’han anat a casa. Egipte guia els vaixells amb quatre homes que no han dormit. Un sol vaixell encallat donaria la raó a Londres.', ['Paga pràctics de països neutrals', 'Digues en públic que el canal funciona']],
  cool2_suez: ['L’estàtua de Port Said', 'És el francès que va obrir el canal, i una multitud la vol tombar. París demana que l’hi tornin sencera.', ['Envia l’estàtua a França', 'Que ho decideixi la ciutat']],
  hot2_budapest: ['Un ministre en una ambaixada', 'Un ministre hongarès s’ha refugiat a l’ambaixada iugoslava. Moscou li promet que podrà tornar a casa, i et demana que diguis que la promesa és bona.', ['Digues que és bona', 'Digues que no ho pots saber']],
  cool2_budapest: ['Vuit cadires buides', 'La universitat torna a obrir. A la primera classe hi ha vuit cadires buides, i els estudiants no deixen que ningú les toqui. T’hi conviden.', ['Ves-hi, i que les cadires es quedin on són', 'Ajorna la visita']],
  hot2_algiers: ['Una bomba en un cafè', 'L’han trobada a temps, sota una taula d’estudiants. El general vol que la condemnis. Un advocat pregunta per les cases que l’exèrcit va volar la setmana passada.', ['Condemna totes dues coses', 'Condemna la bomba']],
  cool2_algiers: ['La primera lliçó', 'Tots dos bàndols volen obrir les escoles. No es posen d’acord en la llengua de la primera lliçó, i et demanen que ho decideixis tu, per poder-te’n donar la culpa.', ['Primer, l’àrab', 'Totes dues, un dia cadascuna']],
  hot2_nicosia: ['Una sentència per a divendres', 'Un noi de dinou anys duia un fusell, i divendres el penjaran. Londres diu que la llei és la llei. A Xipre no es parla de res més.', ['Demana en públic que no el matin', 'Truca a Londres aquesta nit']],
  cool2_nicosia: ['Un partit de futbol', 'Fa dos anys que els clubs grecs i els turcs no juguen entre ells. Diumenge jugarien, si l’àrbitre ve de les Nacions Unides.', ['Envia-hi un àrbitre i paga el camp', 'Ves-hi, i seu enmig de tots dos']],
  hot2_jakarta: ['Els vaixells que porten l’arròs', 'La naviliera holandesa se’n va amb tota la flota. Sense ella, centenars d’illes no tenen ni arròs ni correu.', ['Lloga vaixells per a un mes', 'Demana a les tripulacions que es quedin']],
  cool2_jakarta: ['Pobles sense nom', 'Un topògraf holandès t’envia els seus mapes de Nova Guinea. La meitat dels pobles no hi tenen nom, perquè ningú no el va preguntar.', ['Envia-hi algú que ho pregunti', 'Fes servir els mapes tal com són']],
  hot2_damascus: ['El dia de les maniobres', 'Ankara t’ha dit en privat quin dia es mourà el seu exèrcit. Si Damasc descobreix que ho sabies, no es refiarà mai més de tu.', ['Digues-ho a Damasc', 'Demana a Ankara que canviï el dia']],
  cool2_damascus: ['Quaranta mil ovelles', 'Cada hivern passen la frontera per anar a pasturar. Enguany hi ha mines al camí, i els pastors pregunten qui les traurà.', ['Paga la feina', 'Demana als dos exèrcits que ho facin junts']],
  money2: ['Moscou s’ofereix a pagar', 'La Unió Soviètica pagarà tot el que deu de cop, amb la condició que no se’n gasti res a Hongria.', ['Agafa els diners', 'Rebutja la condició']],
  algiers2: ['Una cadira per a una tarda', 'Els algerians no tenen seient a l’Assemblea. El Caire els deixarà el seu per a un sol discurs. L’ambaixador francès diu que sortirà de la sala.', ['Permet-ho', 'No ho permetis']],
  hungary2: ['Qui parla per Hongria', 'El govern nou ha enviat els seus delegats. Molts països dubten que representin ningú. Moscou et demana que n’acceptis els papers i no diguis res.', ['Deixa els papers sense resposta', 'Accepta’ls']],
  canal2: ['Onze homes en un remolcador', 'Els bussos els han trobat al fons del canal. No porten uniforme, i tant el Caire com Londres diuen que són seus.', ['Enterra’ls junts, sense bandera', 'Que cada país s’endugui els seus']],
});
CATALA.TEXT.front.several = [n => `El Consell aprova ${['dos', 'tres', 'quatre', 'cinc', 'sis'][n - 2]} textos`, l => l.map(([k, n], i) => `${TEXT.topic[k]}, ${n}${i ? '' : ' vots a favor'}.`).join(' ')];
{ const { a, el, del, al } = GRAM, C = CATALA.TEXT, N = ['Cap', 'Una', 'Dues', 'Tres', 'Quatre', 'Cinc', 'Sis'], cap9 = x => x[0].toUpperCase() + x.slice(1); C.last10 = { n: N,
  burning: (c, n) => n < 2 ? ['La guerra que ningú no va aturar', `${c} encara és en guerra. El secretari general tanca l’informe i deixa la carpeta oberta.`] : [`${N[n]} guerres encara cremen`, `${c}. Les resolucions són a l’arxiu, i els morts encara no s’han comptat.`],
  died: (n, p, d) => ['La taula que ningú no ha buidat', `${n} va morir ${a(p)} ${al(d)}. Les banderes van onejar a mig pal un sol dia. Al pis trenta-vuit, el seu llum encara és a la taula.`],
  twice: (c, m) => ['Signat, trencat i tornat a signar', `L’acord sobre ${el(c)} es va trencar al cap ${m === 1 ? 'd’un mes' : `de ${m} mesos`}, i els mateixos van tornar a seure a la mateixa taula. El segon aguanta.`],
  truce: (c, d) => ['Una guerra que es va aturar', `${c}: no hi dispara ningú des ${del(d)}. L’acord va arribar tard, però va arribar.`],
  quiet: n => ['Les guerres que no van passar', `${N[n]} crisis en quinze mesos, i cap no tindrà capítol als llibres d’història. D’això es tractava.`],
  tests: d => ['Cap bomba al cel', `La pausa en les proves nuclears aguanta des ${del(d)}. A Nevada i al Kazakhstan, les torres encara són dretes.`],
  papers: d => ['Un paper per a qui no en té', `Un sol full, igual a tots els països. Des ${del(d)}, qui fuig el pot ensenyar a qualsevol frontera.`],
  sea: d => ['El mar té llei', `Des ${del(d)}, els pesquers i els creuers obeeixen la mateixa pàgina. El mar no és de ningú, i ara consta per escrit.`],
  term: n => ['Cinc anys més', `${n} dels onze membres del Consell volen que el secretari general es quedi. Ho han firmat al passadís, entre dues reunions.`],
  peace: () => ['Les escoles tornen a obrir', 'Han obert als llocs on van anar els enviats. Allà ningú no sap com es diu el secretari general.'],
  rights: () => ['Els noms estan escrits', 'Els presos, els refugiats i els desapareguts tenen una fitxa a Nova York, amb el nom. Abans només hi havia una xifra.'],
  justice: () => ['Els països petits ja saben el camí', 'Delegacions que s’esperaven al passadís ara demanen la paraula. Les grans potències s’han posat els auriculars.'],
  common: () => ['No estan d’acord, i es queden a la sala', 'Fa quinze mesos es responien amb comunicats. Ara discuteixen a la mateixa taula, i no s’aixeca ningú.'],
}; }
// la mateixa gent a les mateixes sis taules, amb altres paraules
CATALA.TEXT.second.table = {
  suez: { open: 'Ismailia. Des de la finestra de la sala dels pràctics es veu el canal. Des d’aquest matí no hi ha passat res.', sides: {
    uk: { hi: 'Vaig aprendre àrab en aquesta ciutat. M’estimaria més que això no constés en acta.', sign: 'No és cap victòria. Els demanaré que busquin aquesta paraula en un altre document.', up: 'No porto res més a la cartera.', why: ['Per prendre’l n’hi va haver prou amb una firma. Londres vol saber què més es pot prendre amb una altra.', 'He vist com marxàvem de Delhi i de Jerusalem. Totes dues vegades teníem pressa, i totes dues vegades va cremar.', 'Els empleats de la Companyia no cobren des del juliol. N’hi ha uns quants drets davant d’aquesta porta.', 'El meu germà anava en un comboi. Deia que el mar és de qui hi és aquella nit.'] },
    eg: { hi: 'Deien que sense els seus pràctics enfonsaríem un vaixell cada dia. N’hem passat dos mil.', sign: 'La meva filla ho llegirà a l’escola. Li puc explicar cada línia.', up: 'Els fars del canal són encesos. Hi he d’anar.', why: ['Quan era petit, en aquella platja hi havia un cartell. Deia qui s’hi podia banyar.', 'Un sergent ocupa la casa de la meva mare. Diu que li rega les plantes. Continua sent casa seva.', 'La Companyia no va pagar mai l’hospital. Primer pagarem l’hospital.', 'Tinc un fill al Sinaí. No em demani que saludi aquella bandera.'] } } },
  budapest: { open: 'Viena. Algú ha parat taula per a tres. El cambrer pregunta si la tercera persona arriba tard.', sides: {
    su: { hi: 'Tinc vint minuts. Em diuen que a Budapest fa bon temps.', sign: 'Diré que vostè és raonable. Pel seu bé, no ho repeteixi.', up: 'El meu abric, si us plau.', why: ['El 1942 van venir a Vorónej, els hongaresos, amb els altres. Jo hi era. Vostè no.', 'Hi ha una llei, i hi ha un jutge. Al jutge no l’he triat jo.', 'Si a Budapest la porta és oberta, a Varsòvia algú provarà el pany.', 'A Moscou algú buscarà una paraula en aquest full. Jo sé quina és. Vostè també.'] },
    hu: { r: 'El que ens han dit als camps d’Àustria.', why: ['«Dormen a la meva classe. Han cremat els pupitres per escalfar-se.» Una mestra, a Eisenstadt.', '«Va sortir a buscar pa, i el seu nom és en una llista.» Una mare, a Traiskirchen.', '«Els bitllets els té el meu marit. És a l’altra banda.» Una dona amb dues criatures, a Andau.', '«Al diari diu que nosaltres no hi érem.» Un impressor, a Eisenstadt.'] } } },
  algiers: { open: 'Roma. El llibreter els ha deixat la clau i una ampolla d’aigua. Hi ha dos gots, i no els ha tocat ningú.', sides: {
    fr: { hi: 'Durant la guerra em van amagar un any a Constantina. Hi havia un jardí. Comencem abans que me’n recordi.', sign: 'Em diran traïdor un dimarts, i home d’estat al cap de deu anys. Potser no visc deu anys.', up: 'La llibreria tanca a mitjanit. Jo també.', why: ['Tres departaments, amb el número a la matrícula dels cotxes. Sembla poca cosa, i ho és tot.', 'Els generals volen un judici. Si hi ha amnistia, algú preguntarà pels generals.', 'A una mare de Lió no li puc dir que vam parar primer nosaltres.', 'Aquí ho puc dir. El que no puc és dir-ho dret, a la Cambra, amb els micròfons oberts.'] },
    fln: { hi: 'Faig xarop per a la tos. Fa sis anys ningú no m’hauria demanat que signés res.', sign: 'El meu pare no sabia escriure. Signaré a poc a poc.', up: 'El meu tren surt d’hora. No és el que vostè es pensa.', why: ['Als meus papers hi diu «francès musulmà». He buscat aquest país al mapa.', 'Llegeixen els noms a trenc d’alba. Tota la presó canta, perquè ningú no mori en silenci.', 'Ja vam parar una vegada, el vuit de maig. El dia deu encara disparaven.', 'No li demano el resultat. Li demano que compti.'] } } },
  nicosia: { open: 'Nicòsia. L’hotel ha acostat les tres taules. A la nit, algú les ha tornat a separar.', sides: {
    uk: { hi: 'He plantat rosers a la casa del governador. Sembla que no els veuré florir.', sign: 'Ho enviaré aquesta nit, abans que a Londres es desperti ningú.', up: 'El toc de queda és a les sis. També val per a mi.', why: ['He tornat tres illes a la vida. No m’ha escrit mai ningú per dir-me com els va.', 'Quedin-se les platges. Nosaltres voldríem conservar les dues pistes.', 'La setmana passada un policia va morir a mans de qui li venia el tabac. Digui’m qui ha de vigilar qui.', 'És un home intel·ligent, i ha tingut un any per pensar què em dirà.'] },
    gr: { hi: 'Els meus clients són els morts dels últims dos anys. Són uns clients molt pacients.', sign: 'Ho llegiré en veu alta a l’església, sencer, també la part dolenta.', up: 'Tinc un enterrament a les cinc.', why: ['Han penjat un noi de dinou anys per un fusell. Després d’això costa parlar de comes.', 'Des d’aquestes pistes van bombardejar Egipte. La gent que viu a sota dels bombarders és la nostra.', 'En aquesta ciutat jo defensava turcs, abans de fer política. No em van caldre mai dos codis.', 'Demanen pau al ramat, i tenen el pastor en una roca al mig de l’oceà.'] },
    tr: { hi: 'Fa trenta anys que soc jutge. He après a mirar qui falta a la sala.', sign: 'He signat sentències més dures que aquesta, i he dormit pitjor.', up: 'M’esperaré a baix. En sé, d’esperar.', why: ['La majoria és molt bona cosa, quan en formes part.', 'Els soldats no són amics nostres. Però quan són a la cantonada, la meva cosina surt a comprar pa.', 'No demano cap favor. Demano una porta que es tanqui per dins.', 'El rebran al port amb banderes. Miri qui abaixa les persianes, aquell dia.'] } } },
  damascus: { open: 'Ginebra. Al passadís, el delegat sirià s’ha tret l’abric. Ha demanat una cadira i un diari.', sides: {
    us: { hi: 'Tenia un bon amic a Damasc. Li van donar dos dies per fer les maletes.', sign: 'No hi ha cap dolent. La premsa no sabrà on posar-ho.', up: 'Me’n vaig a trucar. Ja s’imagina què diré.', why: ['El nostre aliat veu tancs russos des de la finestra. No li puc dir que tanqui les cortines.', 'Al Caire també va començar amb fusells, i amb una encaixada molt cordial.', 'En diuen enginyers. Nosaltres també en tenim, d’enginyers així.', 'A mi em demanen un govern que dilluns encara hi sigui.'] },
    su: { hi: 'Som dos països que no són Síria. És un bon començament per parlar de Síria.', sign: 'Signaré amb la seva ploma. La meva fa falta a Moscou.', up: 'Ja llegirà què en pensem. A tots els diaris alhora.', why: ['Des d’Alep se senten els seus motors. Es veu que des de Nova York, no.', 'Washington en ven i nosaltres també. La diferència és que nosaltres fem factura.', 'Si els nostres se’n van, qui hi haurà a l’hotel la setmana següent?', 'No és el govern que jo triaria. Per això ningú no pot dir que l’he triat jo.'] } } },
  jakarta: { open: 'Jakarta. S’han preguntat per una escola, un forner i una línia de tramvia. Cap dels dos no ha preguntat pel 1945.', sides: {
    nl: { hi: 'Els meus pares són enterrats a seixanta quilòmetres d’aquí. M’agradaria poder-hi tornar.', sign: 'Seré l’últim que ha signat alguna cosa en aquesta ciutat. Algú ho havia de ser.', up: 'Aniré al port a peu. Ja sé el camí.', why: ['La Haia parla de principis. Hi ha un ministre que té el mapa penjat al dormitori.', 'La meva cuinera tenia accions del tramvia. És tan indonèsia com vostè vulgui.', 'Els seus fills no parlen holandès a casa. Els han dit que fessin les maletes, en holandès.', 'Un mestre de Hollandia va ensenyar als alumnes la paraula «després». M’agradaria que tingués una data.'] },
    id: { hi: 'M’ha preguntat pel forner. No li he explicat què li va passar, al forner.', sign: 'Els meus homes em preguntaran per a què va servir. Els he guardat una frase.', up: 'M’he esperat en llocs pitjors que aquest.', why: ['De Sabang a Merauke. Ho cantàvem abans de tenir país.', 'Vaig ser escrivent en una d’aquestes empreses. Havia d’entrar per la cuina.', 'No tinc res contra ells. El 1945 tampoc no hi tenia res.', 'Si voten, que ho votin tot. També els holandesos.'] } } },
};
// l'última pàgina de l'informe, escrita un segon cop
CATALA.TEXT.second.last9 = {
  good: {
    suez: ['Pel canal tornen a passar vaixells.', 'Va caldre una taula i quatre àpats. A l’últim ja es passaven la sal.', 'Un pescador de Port Said ha recuperat la barca. Em va demanar que ho posés per escrit.'],
    budapest: ['Hi ha un acord sobre Hongria, i hi falta una signatura.', 'Vaig signar a sota de l’espai buit. No el vaig omplir.', 'A les cases de la vora del riu torna a haver-hi llum. Va ser el primer que vaig demanar.'],
    algiers: ['Hi ha un paper que diu quan es deixa de disparar a Algèria.', 'El van escriure a mà, una línia cadascú, perquè cap dels dos no es refiava de la màquina de l’altre.', 'Hi ha una data. A un poble se li pot demanar que esperi, si hi ha una data.'],
    nicosia: ['Sobre Xipre es van posar d’acord els tres que la volien.', 'Una mestra ha obert la classe als dos barris. Van venir onze criatures.', 'S’ha aixecat el toc de queda. Al vespre se senten els cafès.'],
    damascus: ['La qüestió de Síria es va resoldre sobre paper, a Ginebra.', 'A totes dues bandes d’aquella frontera han pogut collir el blat. És el que havia demanat.', 'Cada part ha hagut d’escriure quants n’hi havia enviat. Ara està escrit.'],
    jakarta: ['Hi ha un acord sobre Nova Guinea, i es va signar a Jakarta.', 'He demanat que es llegeixi en veu alta als pobles de la selva, en les seves llengües.', 'Van parlar en la llengua del carrer on van néixer tots dos. L’intèrpret va fer festa.'],
    pact: ['Vam proposar un text nostre, i s’ha convertit en llei.', 'Es va llegir en dotze capitals, i cadascuna es pensa que ha guanyat.', 'A partir d’ara, qui el trenqui almenys haurà d’explicar per què.'],
    none: ['No tinc cap acord per posar en aquesta pàgina.', 'Deixo l’espai en blanc, perquè es vegi.', 'Tinc el telèfon de tothom qui n’hauria de signar un. S’hi posen.'],
  },
  bad: {
    died: [n => `Hi vaig enviar ${n}, i no ho havia d’haver fet.`, 'He escrit a la família. És l’única pàgina de l’any que he escrit a mà.', 'Allà hi ha una carretera que era tallada, i ara és oberta. Porta aquest nom.'],
    war: [c => `No vam aturar a temps la guerra ${GRAM.de(c)}.`, 'He demanat que els morts de totes dues bandes es comptin a la mateixa columna.', 'A totes les capitals havien llegit el mateix informe. L’any que ve l’hauríem de llegir plegats.'],
    broken: [c => `El que vam signar sobre ${c} no va durar.`, 'Qui ho va trencar surt a la pàgina quatre. Va costar una setmana de discussions que hi quedés el nom.', 'Vam vigilar el text, i no el carrer. La pròxima vegada, el carrer.'],
    mended: [c => `Sobre ${c} vam signar dues vegades.`, 'També s’hi imprimeix el primer text, amb la línia que va fallar subratllada.', 'Una signatura només és el primer dia. Ho vaig aprendre amb aquesta.'],
    missed: [c => `La petició ${GRAM.de(c)} encara era a la meva taula quan ja era tard.`, 'Portava tots els segells. N’esperàvem un altre.', 'Se’n van sortir sense nosaltres. M’ho diuen sense retrets, i això és pitjor.'],
    veto: [c => `Una sola mà va aturar el text sobre ${c}.`, 'El text és a l’annex, perquè es pugui veure què es va rebutjar.', 'Qui va alçar aquella mà ha trucat després. Hem començat un altre esborrany.'],
    none: ['Cap avió nostre no va tornar amb un seient buit.', 'En sé tots els noms, i aquesta nit els he dit en veu alta.', 'Ens van deixar guardes, conductors i un metge gent que no en tenia prou.'],
  },
  next: {
    stay: ['L’any que ve encara seré aquí.', 'Voldria començar anant a veure els que van votar en contra meu.', 'He deixat un calaix buit, per a allò que encara no se li ha acudit a ningú.'],
    leave: ['Deixo el despatx amb el llum encès.', 'Al segon calaix hi ha les cartes sense resposta. Són les importants.', 'Mengeu amb ells abans de parlar-hi. No surt a la Carta, i funciona.'],
  },
};
CATALA.TEXT.end.held9 = (c, r, n) => `${n > 1 ? `Les guerres ${GRAM.de(c)} continuen obertes` : `La guerra ${GRAM.de(c)} continua oberta`}. En aquest cas, la nota no pot passar de «${r}».`;
// les cartes que arriben quan l'últim mes ja s'ha acabat
CATALA.TEXT.post9 = { tab: 'Correu de gener', say: stay => stay ? 'Han arribat pel que vas signar i pel que vas respondre. Són les primeres del teu segon mandat.' : 'Han arribat pel que vas signar i pel que vas respondre. Les obrirà algú altre.' };
CATALA.TEXT.tabs9 = { last: 'L’informe', five: 'Els enviats', real: 'La història real', record: 'Registre' };
// el terreny per segon cop: el que diu qui torna al mateix lloc a fer la mateixa feina, i unes altres últimes paraules
CATALA.TEXT.bound9 = { rep: n => [`${n} fa de representant, i no es mou del lloc.`, 'Acaba la representació'], seat: (n, k) => [`${n} és a la taula: ${k}.`, 'Torna a la taula'] };
CATALA.TEXT.accords.chequeTip = 'Des de Nova York, sense enviar-hi ningú.';

// l’agost de 1957: el primer míssil entre continents, al diari
CATALA.TEXT.missile9 = ['Un míssil que travessa oceans', 'Moscou diu que n’ha provat un que pot arribar a qualsevol punt de la Terra. Els diaris de la tarda de Nova York publiquen un mapa amb cercles.'];

// una ordre es compleix a l’instant, i l’enviat queda ocupat fins que passa el mes
CATALA.TEXT.did9 = (n, what) => `${n} ja ha actuat aquest mes. ${what}.`; CATALA.TEXT.act.done9 = 'Aquest mes ja ha actuat'; CATALA.TEXT.doing.arrived9 = 'Ja hi ha arribat'; CATALA.TEXT.doing.done9 = 'Fet';
CATALA.TEXT.news.arrived9 = x => `${x.A} ja és ${GRAM.a(x.P)}, i hi podrà actuar el mes que ve.`;
CATALA.TEXT.side = { title: 'Assumptes oberts', less: 'Plega el panell', more: 'Obre el panell', plot: 'T’ho han dit en privat. Si no hi va ningú a parlar, passarà a final de mes.', good: 'T’ho han dit en privat. Passarà a final de mes, i et va a favor.', need: 'Governs que volen algú de les Nacions Unides allà.', arms: d => `Previstes per ${GRAM.al(d)}. La tensió mundial pujarà 1, si no tens una relació cordial amb tots dos.`, word: 'Hi vas donar la paraula. Si no la compleixes, perds la seva confiança.', deal: 'S’afebleixen quan algú hi va en contra, sobretot els mesos tranquils. Si arriben a zero, torna la crisi.', signs: 'Mira les signatures', weak: l => `Molt ${/,/.test(l) ? 'febles' : 'feble'}: ${l}`, hit9: l => `${/,/.test(l) ? 'Els' : 'El'} volen trencar: ${l}`, firm: 'Tots aguanten', state: (n, hit) => hit ? 'L’ataquen' : n <= 1 ? 'A punt de trencar-se' : n === 2 ? 'Fràgil' : 'Aguanta' };

CATALA.TEXT.creds.years9 = 'anys $1';
CATALA.TEXT.stake9 = 'Si surt bé';
CATALA.TEXT.last9.un = ['Nacions Unides', 'Assemblea General', 'Distribució general'];
CATALA.TEXT.pact.title9 = 'Tractat obert a la signatura';
CATALA.TEXT.table.gave9 = 'El que aporta';
CATALA.TEXT.act.never9 = 'Massa lluny: s’acaba el mandat'; CATALA.TEXT.act.far9 = 'És massa lluny. El mandat s’acaba aquest mes, abans que hi arribi ningú.';
Object.assign(CATALA.TEXT.side, { crises: 'Crisis', crisisHow: 'Clica’n una per veure què hi passa i què hi pots fer.', there: n => `Hi treballa ${n}` });
Object.assign(CATALA.TEXT.result, { calm9: (a, b) => `La missió calma la situació: ${a}% \u2192 ${b}%`, ready9: n => `Pròxima missió de l’ONU aquí: +${n} de força` });
CATALA.TEXT.situation.night9 = n => `+${n} aquest mes`;
// com et rep cada ambaixador quan hi tornes
CATALA.TEXT.hail9 = { US: { back: ['Tanqui la porta, si us plau. Bé, avui què és?', 'Ara mateix l’anava a trucar. Així ens estalviem la trucada.'], warm: ['Li he dit al president que vindria. M’ha contestat que li dediqui el temps que calgui.'], cold: ['Segui. Cada matí em pregunten per a què serveix el seu despatx, i avui no he sabut què dir.'] },
  SU: { back: ['Tinc els seus papers de l’última vegada. Hi he subratllat quatre paraules.', 'A Moscou pregunten per què ve tant. He dit que li agrada el te.'], warm: ['Vostè és puntual i no alça la veu. A Moscou n’han pres nota. Segui.'], cold: ['El te és fred. Les instruccions que tinc, també.'] },
  UK: { back: ['Ah. L’esperava més aviat dijous. Tant és, segui.', 'Tinc quinze minuts i un telegrama molt llarg. Per on vol començar?'], warm: ['La meva dona diu que parlo de vostè a l’hora d’esmorzar. Bé, vull dir.'], cold: ['Londres ha fet servir la paraula «inoportú». No la fem servir a la lleugera.'] },
  FR: { back: ['Segui. He dormit quatre hores, així que parli clar.', 'No s’ha rendit. Millor. L’hauria tingut en menys consideració.'], warm: ['Per un cop, París no em porta la contrària quan parlo bé de vostè. Segui.'], cold: ['El ministre m’ha demanat que sigui breu amb vostè. Doncs bé: no. Ara ja pot començar.'] },
  CN: { back: ['L’ascensor torna a no anar. Gràcies per pujar a peu.', 'Li he posat la cadira a la finestra. No se sent tant el carrer.'], warm: ['Poca gent torna aquí quan no necessita res. Segui, si us plau.'], cold: ['M’han dit que el rebi a peu dret. Perdoni’m.'] },
  CU: { back: ['Escric quatre ratlles a un amic mort. Segui, que ell es pot esperar.', 'Per fi algú que no ve a llegir-me una llista!'], warm: ['Avui el cafè no el paga vostè, i demà tampoc.'], cold: ['Una vegada vaig escriure una cosa bonica de vostè. La tinc aquí, ratllada.'] },
  PE: { back: ['El seu segon paràgraf i el cinquè es contradiuen. Segui.', 'Vaig ser jutge onze anys. Conec la cara de qui ve a recórrer.'], warm: ['L’he citat davant dels meus estudiants. Han pres apunts, i això és ben estrany.'], cold: ['He posat les meves objeccions per escrit. N’hi ha nou. Les hi llegiré totes.'] },
  BE: { back: ['S’ha aprimat. Que no hi ha ningú que li doni de menjar, en aquell edifici?', 'Tinc vint minuts abans d’un sopar que m’estalviaria de bon grat.'], warm: ['Diumenge vaig brindar per vostè. Els convidats van preguntar qui era, i els ho vaig explicar amb calma.'], cold: ['Faré portar cafè, perquè toca. No serà un cafè agradable.'] },
  YU: { back: ['Parli baix. La paret d’aquell costat és d’algú altre.', 'A la muntanya, qui tornava per segona vegada era un amic o un ximple. Segui.'], warm: ['A Belgrad els he dit una sola cosa de vostè: que diu el mateix a tots els despatxos.'], cold: ['M’han arribat dues versions del seu text. Voldria saber quina és la nostra.'] },
  IR: { back: ['El te ja és a punt. A casa diem que les males notícies volen sucre.', 'Esperava que fos vostè. L’última visita es va estar dues hores i no va dir res.'], warm: ['La meva mare m’ha preguntat qui és vostè. Li he promès una carta sencera.'], cold: ['El te és el de sempre. La resta, em sap greu dir-ho, no.'] },
  AU: { back: ['Eixugui’s els peus, si no li fa res. Què necessita?', 'El meu germà m’escriu que encara no ha plogut. Au, doni’m una alegria.'], warm: ['El primer ministre ha preguntat com s’escriu el seu nom. És bon senyal.'], cold: ['Vaig donar la cara per vostè, i ara a Canberra me la fan pagar.'] },
  CO: { back: ['He fet una llista de preguntes. En són massa, ja ho sé.', 'Els altres ambaixadors diuen que l’hauria de fer esperar. No sé com es fa.'], warm: ['He escrit al meu pare sobre vostè. Era mestre, i m’ha demanat el text.'], cold: ['El seu últim informe l’he hagut de llegir dues vegades. A la segona esperava que digués una altra cosa.'] },
  SE: { back: ['Primer la versió curta, si us plau. Després la llarga, si la hi demano.', 'Tinc un mapa aquí. Assenyali-m’ho.'], warm: ['He demanat a Estocolm que llegeixin els seus informes abans que els altres. Són més curts i diuen més.'], cold: ['He comptat el que es va prometre i el que va arribar. La resta no li agradarà.'] },
  IQ: { back: ['Una altra vegada aquí, i amb papers. A l’exèrcit en teníem menys.', 'Comenci pel final. En aquesta ciutat he après a escoltar així.'], warm: ['A Bagdad ja no em pregunten qui és vostè. Em pregunten quan hi anirà.'], cold: ['He defensat clients pitjors que vostè, però no gaires, i pagaven.'] },
  PH: { back: ['Segui, segui! La meva filla m’ha enviat mangos, i no me’ls puc menjar tots.', 'He vist el seu cotxe per la finestra. He pensat: ara sí que tindrem feina.'], warm: ['Un diari de Manila porta una foto seva. La meva dona l’ha retallada.'], cold: ['He fet marxes més llargues que aquesta, però avui, li ho dic de debò, em cansa.'] } };
CATALA.TEXT.go9 = ['I de la resta?', 'L’escolto.', 'Alguna cosa més?'];
// la mateixa objecció amb la veu de qui la fa
CATALA.TEXT.tone9 = { warm: { hate: { calm: 'Demana calma a tothom. Ai, ja els ho havien demanat abans.', cease: 'Un alto el foc, avui, ho deixa tot on és. I on és, per a nosaltres, és un mal lloc.', condemn: 'Vostè diu el nom del culpable. Potser fins i tot hi estic d’acord, però no puc alçar la mà per això.', t_none: 'He buscat les tropes al seu text, dues vegades. No hi són.', phased: 'A poc a poc, diu. Com de poc? A casa m’ho preguntaran, i no ho sé.', now: 'Tothom fora de seguida: queda bé, escrit. Ningú no farà cas, i vostè ho sap.', f_none: 'I qui hi haurà, per veure que es compleix? No ho diu.', observers: 'Observadors, amb els seus prismàtics. Em sap greu, no els hi volem.', keepers: 'Els soldats amb casc blau també són soldats. Això no ho podem votar.', takeover: 'Volen governar aquell lloc vostès mateixos. No els ho desitjo, ni a vostès ni a ells.' },
    want: { calm: 'Demani calma i aturi’s aquí, i a casa en podré parlar bé.', cease: 'Només un alto el foc, sense adjectius. Amb això el puc ajudar.', condemn: 'Escrigui qui va començar. El meu país necessita llegir-hi aquest nom.', t_none: 'Aquest cop deixi fora la línia de les tropes, i veurà que fàcil que soc.', phased: 'Que les tropes marxin per fases. Això sí que ho podria defensar.', now: 'Escrigui que les tropes marxen ara. No un dia, no per fases: ara.', f_none: 'No hi enviï ningú, i crec que podrem ser al seu costat.', observers: 'Enviï-hi gent que miri i apunti, sense armes. Això no pot ofendre ningú.', keepers: 'Posi els seus soldats entre les dues bandes. Jo dormiria més tranquil.', takeover: 'Que ho portin les Nacions Unides una temporada. De ningú més no se’n refien totes dues bandes.' } },
  hard: { hate: { calm: 'Calma. És el que s’escriu quan no hi ha res a dir.', cease: 'Un alto el foc premia qui s’ha mogut primer. No.', condemn: 'Això és una sentència, no una resolució. Nosaltres no votem sentències.', t_none: 'Hi ha exèrcits sobre el terreny, i el seu text no se n’ha adonat.', phased: 'El seu text diu «per fases». Vol dir mai, i no votarem un mai.', now: 'El seu text diu «de seguida». Els exèrcits no se’n van per un adverbi.', f_none: 'No hi va ningú a comprovar-ho. Aleshores només és paper.', observers: 'Els observadors són espies amb passi. No els hi volem.', keepers: 'Soldats estrangers amb una altra bandera. La resposta és no.', takeover: 'Ens demana un territori. En aquesta sala no regalem territoris.' },
    want: { calm: 'Demani calma. Una línia. Si n’hi ha dues, no hi compti.', cease: 'Un alto el foc i res més. Llavors ja ho veurem.', condemn: 'Digui el nom del responsable. Sense un nom, no ens interessa.', t_none: 'Tregui la línia de les tropes. Llavors en podem parlar.', phased: 'Escrigui «per fases», i surt cap a la meva capital aquesta nit.', now: 'Les tropes fora, de seguida i per escrit. És la nostra condició.', f_none: 'Ni observadors, ni soldats, ni ningú. Llavors, potser.', observers: 'Observadors, i sense armes. Fins aquí arribem, i no més enllà.', keepers: 'Enviï-hi soldats. El paper no atura ningú.', takeover: 'Facin-se càrrec vostès del territori. Si no, tot això tornarà l’any que ve.' } } };
CATALA.TEXT.table.paper9 = ['Projecte d’acord', 'Acord'];

CATALA.TEXT.before9 = {
  dilemmas: {
    hot_suez: ['La flota, davant de Port Said', 'Els paracaigudistes són a Xipre i esperen l’ordre. El comandant egipci pregunta si l’ONU ajudarà Egipte.', ['Sí, hi enviem gent aquesta nit', 'Fem tot el que podem']],
    cool_suez: ['La flota se’n torna a casa', 'Londres i París volen passar per davant de Port Said amb les banderes hissades i salves de canó. El Caire s’hi oposa.', ['Permet-ho', 'No ho permetis']],
    e_suez_stay: ['Encara són a Port Said', 'Escriu un pescador de Port Said: «Vau signar que els vaixells de guerra es quedarien fins que la ruta fos segura. Ja ho és. Encara pesco entremig.» Londres demana tres mesos més.', ['Digues a Londres que s’ha acabat el temps', 'Dona’ls tres mesos']],
  },
  point: ['La flota', 'Es queda fins que la ruta sigui segura', 'Se’n va d’aquí a un mes', 'Se’n va ara'],
  why: { uk: 'Si els vaixells tornen sense res resolt, cau el Govern.', eg: 'No signo res mentre aquells vaixells de guerra es vegin des de Port Said.' },
  why2: { eg: 'La meva mare dorm al soterrani, amb els nens dels veïns. Diu que des del terrat els vaixells fan molt de goig.' },
};

Object.assign(CATALA.TEXT.chamber, { call9: 'Els qui estiguin a favor del projecte de resolució, que aixequin la mà.', chair9: 'El president del Consell' });
Object.assign(CATALA.TEXT.chamber, { law9: (n, d) => `Resolució ${n} (${d.slice(-4)})` });
Object.assign(CATALA.TEXT.chamber, { lawA9: (n, e) => `Resolució ${n} (ES-${e})` });

CATALA.TEXT.front.known9 = { suez: 'Pel canal passa gairebé tot el petroli de l’Europa occidental.', budapest: 'A l’octubre, una marxa d’estudiants es va convertir en revolta. L’exèrcit soviètic va entrar per tornar-ho tot com estava.', algiers: 'Un milió d’europeus viuen a Algèria i la consideren casa seva. París diu que Algèria és França.', nicosia: 'La majoria dels illencs són grecs, i molts volen unir-se a Grècia. Els turcs de l’illa ho temen.', damascus: 'Síria ha comprat armes a Moscou. Turquia, amb Washington al darrere, té l’exèrcit a la frontera.', jakarta: 'Indonèsia és independent des del 1949, però els holandesos s’han quedat l’oest de Nova Guinea.' };

// qui paga tard, o envia de més: el segon cop i el tercer s'explica d'una altra manera
CATALA.TEXT.swing.more9 = {
  late: {
    US: ['Un senador d’Indiana vol que es comptin totes les taules d’aquest edifici abans de votar els diners. Washington pagarà el mes que ve.', 'El xec de Washington està signat, però no el votaran fins després de les vacances. Arribarà el mes que ve.'],
    SU: ['Moscou ha tornat la factura, amb dues sumes subratllades en vermell. Els diners arribaran el mes que ve.', 'El banc soviètic diu que no troba la transferència. La buscarà el mes que ve.'],
    UK: ['Londres compta els dòlars abans de comprar petroli. Les Nacions Unides cobraran el mes que ve.', 'El Tresor escriu que el pagament «està en curs». Vol dir el mes que ve.'],
    FR: ['París té un ministre de Finances nou, el tercer d’aquest any. Llegirà l’expedient el mes que ve.', 'La guerra d’Algèria ha buidat el calaix d’on surt la teva quota. París demana un mes més.'],
    CN: ['Taipei demana un mes. Hi adjunta el rebut de l’any passat, com a prova de bona fe.', 'Un tifó ha travessat l’illa. Taipei pagarà el mes que ve, i ningú no gosa insistir.'],
    rest: ['La collita va tard en onze països, i els diners també. Arribaran el mes que ve.', 'Set països petits escriuen per disculpar-se, cadascun amb el seu millor paper. Pagaran el mes que ve.'],
  },
  extra: {
    US: ['Una església d’Ohio ha recollit diners per als refugiats, i Washington els ha doblat.', 'La Casa Blanca arrodoneix la quota cap amunt. La nota només diu: «Per a l’hivern».'],
    SU: ['Moscou paga abans d’hora, i hi afegeix alguna cosa. L’ambaixador demana que ho facis saber.', 'La quota soviètica arriba amb més diners dels que tocaven. Al banc no ho havien vist mai.'],
    UK: ['Una crida per ràdio al Regne Unit ha anat més bé del que s’esperava. Londres l’afegeix a la quota.', 'Londres ho paga tot i una mica més, amb una nota escrita a mà pel ministre.'],
    FR: ['París paga el que deu i hi afegeix alguna cosa per a les escoles. La carta està molt ben escrita.', 'La Cambra francesa et vota més diners dels que havies demanat, a les dues de la matinada.'],
    CN: ['Taipei envia més del que li toca, i en persona: el delegat puja el xec al pis trenta-vuit.', 'Aquest mes el xec de Taipei és més gros. El delegat voldria una fotografia.'],
    rest: ['Ceilan envia te, perquè es vengui. Amb el que hi afegeixen els altres, és més del que els toca.', 'Les escoles de nou països petits han fet una col·lecta. Una part arriba en segells.'],
  },
};

// el Consell decideix el mateix sobre el mateix lloc per segona vegada: un altre titular, una altra escena
CATALA.TEXT.front.twice9 = {
  pass: [c => `Aprovat un segon text sobre ${c}`, {
    suez: n => `${n} vots a favor d’un text que hi torna a insistir. Un empleat del port de Port Said els ha penjat tots dos, de costat.`,
    budapest: n => `${n} vots a favor. Ràdio Viena llegeix el text cap a Hongria dues vegades, a poc a poc, per als que el copien.`,
    algiers: n => `${n} vots a favor. Aquest cop el delegat francès no va demanar la paraula.`,
    nicosia: n => `${n} vots a favor. Una escola de Nicòsia ha fet subratllar als alumnes què ha canviat respecte del primer.`,
    damascus: n => `${n} vots a favor. A la frontera, tots dos exèrcits l’han rebut del mateix correu.`,
    jakarta: n => `${n} vots a favor. La traducció a l’indonesi ja era feta abans que s’acabés la votació.` }],
  veto: [c => `Un altre veto al text sobre ${c}`, {
    suez: n => `${n} vots, i torna a haver-n’hi prou amb una mà. El públic va marxar sense esperar els discursos.`,
    budapest: n => `${n} vots, i torna a haver-n’hi prou amb una mà. Aquest cop no va cridar ningú a la galeria.`,
    algiers: n => `${n} vots, i torna a haver-n’hi prou amb una mà. Un delegat va demanar que es rellegís el mateix discurs, per guanyar temps.`,
    nicosia: n => `${n} vots, i torna a haver-n’hi prou amb una mà. La notícia va arribar a l’illa després del toc de queda.`,
    damascus: n => `${n} vots, i torna a haver-n’hi prou amb una mà. El delegat sirià va donar les gràcies als que hi havien votat, pel nom.`,
    jakarta: n => `${n} vots, i torna a haver-n’hi prou amb una mà. A Jakarta la ràdio va donar el resultat entre dues cançons.` }],
};
CATALA.TEXT.front.thrice9 = {
  pass: [c => `Aprovat un tercer text sobre ${c}`, n => `${n} vots a favor. L’escrivent de la sala ja no pregunta com s’escriu el títol.`],
  veto: [c => `Tercer veto al text sobre ${c}`, n => `${n} vots, i una mà en contra. La galeria del públic era mig buida.`],
};
CATALA.TEXT.colony9 = { algiers: 'Governada per França', nicosia: 'Colònia britànica', leopoldville: 'Congo Belga', hongkong: 'Colònia britànica', geneva: 'Seu europea de les Nacions Unides', peking: 'Sense seient a les Nacions Unides', accra: 'Colònia britànica fins al març del 1957', kualalumpur: 'Protectorat britànic fins a l’agost del 1957' };
// the conversation goes on after the fourth visit, and with the elected members after the first (whose first reply is their own V.court)
for (const [m, l] of Object.entries({
  US: [['Com està el seu fill?', 'L’han destinat a Alemanya. Diu que hi fa fred i que la gent és amable. Jo hi vaig ser fa dotze anys, i no vaig escriure cap de les dues coses.'], ['Té notícies de casa?', 'Ha demanat el llibre que vostè em va deixar. El mateix. No sé si és un bon senyal.'], ['Vol que torni un altre dia?', 'No. Segui. Avui he parlat amb trenta persones, i totes sabien què volien.']],
  SU: [['Acabem la partida?', 'No. Comencem-ne una altra. Aquella la deixo com està.'], ['Li toca a vostè.', 'Ja ho sé. Deixi’m pensar. És l’únic lloc on ningú no em fa contestar de pressa.'], ['Hi falta l’alfil.', 'El té el meu secretari. L’ha adjuntat a un informe. Farem servir un tap de tinter.'], ['Qui li va ensenyar a jugar?', 'La meva mare. Deixava guanyar els convidats. A mi, mai.'], ['Li han tornat l’alfil?', 'Amb un número d’inventari a la base. Jugui, abans que en vinguin a buscar un altre.'], ['Avui no juga com sempre.', 'He rebut una carta. És de la filla de l’home del 1937. Em demana com era la veu del seu pare.'], ['Què li ha contestat?', 'Que parlava fluix, i que guanyava sovint. He trigat tres nits a escriure dues línies.'], ['Taules?', 'Taules. Anoti-ho vostè. Vull que consti en algun paper que no sigui meu.']],
  UK: [['Han tornat a escriure?', 'M’hi conviden. Per entrar-hi em cal un visat de cada costat. Un l’he de demanar a gent que vaig formar jo.'], ['Hi anirà?', 'Quan em jubili. He demanat si els calia res. M’han contestat que una taula més llarga.'], ['Encara té el mapa a la paret.', 'Hi he clavat una agulla on hi ha la cuina. El mapa no en deia res.']],
  FR: [['I el seu amic d’Alger?', 'Ha demanat el trasllat. No n’ha dit el motiu. A París tampoc no li han preguntat.'], ['On era, el pont?', 'Sobre el Loira. El vam volar nosaltres. Ara n’hi ha un de nou, i els nens hi pesquen.'], ['Ha tornat a posar la fotografia.', 'Totes dues, de costat. Són iguals. La seva està més gastada.']],
  CN: [['Ha pogut escriure a la seva mare?', 'No. Però sé que li van llegir el meu nom al diari. Era un insult. El va voler sentir dues vegades.'], ['Va guardar els pinyols?', 'N’he plantat un en un test, a la finestra. Diuen que triga vuit anys a fer fruit. M’he comprat una cadira.'], ['Com va l’arbre?', 'Quatre fulles. El giro cada matí, perquè creixi dret.']],
  CU: ['', ['Encara escriu versos?', 'Cada nit. El Govern me’n publicava, fins que en va entendre un.'], ['Me’n llegeix un?', 'No. L’hi deixo. Llegeixi’l a casa, i no l’ensenyi a l’Havana.']],
  PE: ['', ['Enyora els jutjats?', 'Enyoro el silenci d’abans de la sentència. Aquí la gent parla fins i tot mentre vota.']],
  BE: ['', ['Què recorda de Londres?', 'Una habitació amb cinc ministres i una estufa. Governàvem un país sencer des d’allà. El país no en sabia res.']],
  YU: ['', ['Hi torna mai, a les muntanyes?', 'Cada setembre. Cada any som menys, i el camí fa més pujada.']],
  IR: ['', ['Com és, Xiraz?', 'Hi ha la tomba d’un poeta. La gent hi va a fer-li preguntes i obre el llibre a l’atzar. A mi em va sortir un viatge.']],
  AU: ['', ['Qui li porta les ovelles?', 'La meva dona. Són quatre mil. Diu que el Consell li sembla un lloc tranquil.'], ['Encara vola?', 'No. Una vegada vaig visitar una ciutat que havia bombardejat. Des de llavors agafo el tren.']],
  CO: ['', ['Ja coneix més gent?', 'L’ascensorista. És de Barranquilla, com jo. Quan plega, baixem a sopar junts.']],
  SE: ['', ['Què va aprendre als camps?', 'Que primer s’ha de demanar el nom, i després donar la manta. Al principi ho fèiem al revés.'], ['Sap què se n’ha fet, d’aquella gent?', 'D’una nena, sí. És infermera a Malmö. Em va reconèixer per la veu.']],
  IQ: ['', ['Per què va deixar l’exèrcit?', 'Em van donar una ordre, i la vaig demanar per escrit. Aquella nit vaig començar a estudiar dret.']],
  PH: ['', ['No en parla mai, de Bataan.', 'A casa, sí. Posem un plat de més a la taula. Els meus fills no pregunten per a qui és.']],
})) CATALA.TEXT.friend9[m] = (CATALA.TEXT.friend9[m] || []).concat(l);
// què fa cada botó de les barres, i amb quina tecla
CATALA.TEXT.tip9 = {
  key: k => `Tecla ${k}.`, powers: ['Els onze que voten: com et van i què volen.', 'P'], agenda: ['El que ja té data, mes a mes.', 'C'], record: ['Tot el que ha passat fins ara.', 'L'], opts: ['Opcions, manual, partides desades i sortida.', 'O'],
  agencies: ['Les agències de l’ONU: el que tens i el que pots pagar.', 'G'], maps: ['Pinta el mapa segons els vots o els amics.', 'F'], open: ['El text que votarà el Consell, i qui hi està d’acord.', 'R'], idle: ['Et porta a algú que encara pot actuar.', 'E'], end: ['Acaba el mes. Després actuen els altres.', 'E'],
};

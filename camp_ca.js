// PROTOTYPE - NOT FOR PRODUCTION
// Question: can one good hour in the shoes of the Secretary-General carry a grand-strategy game?
// Date: 2026-12-25
// The words of some jobs, of the amendments and of the two nights, in Catalan.
'use strict';
// el que diu un enviat quan torna d’una feina en una crisi: [malament, bé, molt bé], i de cada un dues versions
CATALA.TEXT.came = {
  hold: [['No podíem ser a tot arreu. Això també ho han vist.', 'Ens han envoltat. No costa gens. Hi ha més camins que soldats.'], ['Ha aguantat, més o menys. Totes dues parts saben que aquí hi ha algú.', 'Jo no en diria pau. El mercat ha obert tres dies de cinc.'], ['Cinc dies, i ni un tret. No en parlarà ningú.', 'El cinquè dia algú ha estès la roba. N’he fet una fotografia.']],
  bring: [['Vam sortir amb els camions plens i hem tornat amb les mans buides.', 'No ha arribat res. Al vespre han enviat un nen a preguntar si encara veníem.'], ['Alguna cosa ha arribat. És més que la setmana passada.', 'Hi ha arribat la meitat. S’ho han repartit a cullerades, amb una llista.'], ['Ha arribat tot. Tinc les signatures, i una bossa de nous que no he pogut refusar.', 'Ens han fet el dinar amb la farina que portàvem. No he sabut dir que no.']],
  out: [['El camí és tancat. No es refiaran de nosaltres un altre cop.', 'Han tornat a les cases que havien deixat. En una ja hi vivia algú.'], ['Uns quants ja són a l’altra banda. Els altres ara saben el camí.', 'Uns quants han arribat. Ens pregunten pels altres, i nosaltres mirem la carretera.'], ['Han passat tots. Tinc la llista, amb les edats.', 'L’últim que ha passat era un nen amb una gàbia. L’ocell no havia piulat en tot el camí.']],
  line: [['S’han après el nostre horari. Passen quan ja hem passat.', 'Hem sortit cada nit. Ells s’han apuntat l’hora.'], ['Algú se n’ha tornat a casa. Els altres ho han vist.', 'Un camió menys en aquella carretera. L’he hagut de comptar dos cops per creure-m’ho.'], ['Han tornat a les casernes, i no ha disparat ningú. El sergent diu que han estat els fars.', 'Aquest matí la carretera era buida. Al mig hi dormia un gos.']],
};
// ---- un mes amb els cascos blaus que ja hi són
CATALA.TEXT.tasks.patrol = ['Sortir amb els cascos blaus', (x, m, k) => { const M = (state.sim.crises[k] || {}).mission; return M && M.str >= tune.mission_max ? `Si funciona, aquest mes la missió té ${tune.patrol_power} de força més per calmar la crisi.` : `Si funciona, la missió té 1 de força més, i aquest mes en té ${tune.patrol_power} més per calmar la crisi.`; }]; CATALA.TEXT.doing.patrol = 'Patrulla';
Object.assign(CATALA.TEXT.news, { patrolled: x => `${x.A} ha passat el mes a la carretera amb els cascos blaus ${GRAM.a(x.C)}. Ja saben com es diuen els sentinelles.`, fail_patrol: x => `Fan recular la patrulla ${GRAM.a(x.C)}, al tercer control. ${x.A} fa l’última milla a peu.` });
// ---- una esmena: abans de votar, un país demana canviar una línia
{ const { el, El, de, vb } = GRAM; CATALA.TEXT.floor9 = { first: 'Primer, contesta.', asks: m => `${El(m)} ${vb(m, 'demana', 'demanen')} la paraula`, yes: n => `Canvia la línia ${n}`, no: 'Deixa-la com està', off: m => `${m}: un pas més lluny del sí`, falls: (a, b) => a > b ? `La crisi baixaria ${a}, i no ${b}` : a ? `La crisi només baixaria ${a}, i no ${b}` : 'La crisi ja no baixaria', done: (m, a, n) => a ? `La línia ${n} ara és com la ${vb(m, 'volia', 'volien')} ${el(m)}.` : `${El(m)} ${vb(m, 'volia', 'volien')} canviar la línia ${n}, i has dit que no.`, paper: m => `Una línia es va canviar a última hora, a petició ${de(m)}.`,
  say: {
    calm: ['Ratlli aquesta paraula i escrigui “calma”. Contra la calma no hi pot votar ningú.', 'El meu govern pot viure amb un desig. Amb una ordre, no.'],
    cease: ['Demani que deixin de disparar. Tota la resta es pot dir després.', 'Un dia i una hora. Això ho entén qualsevol soldat.'],
    condemn: ['Si hi ha un culpable, el paper ha de dir qui és.', 'A casa em faran una sola pregunta: els heu dit pel nom?'],
    t_none: ['Aquí hi ha una línia sobre soldats. Sense aquesta línia, puc aixecar la mà.', 'A cap govern no li agrada llegir al diari on ha de tenir l’exèrcit.'],
    phased: ['“De seguida”, no. Un exèrcit necessita temps fins i tot per marxar.', 'Escrigui “per fases”. És el mateix camí, amb llocs per seure.'],
    now: ['“Per fases” és el que es diu per quedar-se.', 'Posi-hi un dia. Si no hi ha dia, no hi ha retirada.'],
    f_none: ['Ni un uniforme més, allà, sigui del color que sigui el casc.', 'Primer el paper. Els soldats, un altre dia.'],
    observers: ['Enviï-hi gent amb llibretes, i no amb fusells.', 'Dotze oficials i una ràdio. Això ho podríem acceptar.'],
    keepers: ['Al mig s’hi ha de posar algú. Un paper no s’hi aguanta dret.', 'Si no hi va ningú, a la primavera tornarem a votar el mateix.'],
    takeover: ['Una força a mitges la paguen els que viuen allà.', 'O les Nacions Unides manen, o hi són de convidades.'],
    e_none: ['L’última línia és una altra qüestió, i es mereix un altre dia.', 'Tregui l’última línia. No en tinc instruccions.'],
    extra: ['En aquest text no hi ha ningú. Posi la gent a l’última línia.', 'Afegeixi l’última línia, i tindré alguna cosa per llegir a casa.'],
  } }; }
CATALA.TEXT.why.floor = () => 'Li vas acceptar l’esmena'; CATALA.TEXT.why.floored = () => 'Li vas refusar l’esmena';
Object.assign(CATALA.TEXT.notes9, { amend1: ['M’han canviat una línia a última hora. M’hi havia passat tres setmanes, i ells l’han dita sense respirar.', 'El text que s’ha votat avui ja no és meu. Potser era per a això.'], amend0: ['Avui m’he negat a canviar una línia. De tornada a casa n’he anat buscant una de millor.', 'He dit que no a una esmena, davant de tothom. El delegat ha plegat el paper en quatre i se l’ha guardat per a un altre dia.'] });
// la línia que una esmena va canviar, o no, torna uns mesos després
Object.assign(CATALA.TEXT.dilemmas, {
  f_fight: ['Un exercici de còpia', 'Una mestra ha fet copiar la resolució a la classe. Un nen de nou anys pregunta qui ha d’obeir la primera línia, ara que diu una altra cosa.', ['Envia la pregunta als dos governs', 'Escriu al nen']],
  f_troops: ['La pàgina dos', 'Un tinent escriu per saber fins quan s’ha de quedar. Ha llegit la resolució dues vegades, i es pensa que a la seva còpia hi falta una pàgina.', ['Publica la carta', 'Digues-li que no hi falta cap pàgina']],
  f_force: ['Quatre-centes mantes', 'La línia es va canviar a les deu de la nit. A aquella hora l’intendent ja havia comptat les mantes per a l’altre text. Pregunta quin dels dos s’ha de creure.', ['Envia-hi les mantes igualment', 'El que es va votar']],
  f_extra: ['El text del cafè', 'Un cafè ha emmarcat la teva resolució. Sota l’última línia algú ha escrit en llapis com era abans.', ['Signa totes dues versions', 'Demana que esborrin el llapis']],
  f_no: ['Plegat en quatre', 'El delegat a qui vas refusar l’esmena te l’ha passada per sota la porta. Al darrere hi ha una frase millor que la teva.', ['Fes-la servir, i digues de qui és', 'Guarda-la al calaix']],
});
// les dues nits que venen una vegada com a molt
Object.assign(CATALA.TEXT.dilemmas, {
  phone: ['Les tres de la matinada', 'No és ni Moscou ni Washington. Truca un oficial que no ho hauria de fer. Diu que els bombarders són a la pista, i que les tripulacions esmorzen.', ['Desperta els dos governs, per la mateixa línia', 'Llegeix per la ràdio el que ha dit']],
  e_phone: ['Una carta de recomanació', 'Un oficial ha perdut la feina per haver fet servir un telèfon. En busca una en una escola, i et demana que n’escriguis dues ratlles.', ['Escriu què va fer', 'Escriu que és puntual']],
  resign: ['Una carta sense data', 'La teva dimissió és al calaix des del primer dia. Aquest matí un diari en publica una que no has escrit tu. Està ben escrita.', ['Posa la data a la teva, i porta-la a l’Assemblea', 'Estripa-la, i ensenya els comptes']],
});

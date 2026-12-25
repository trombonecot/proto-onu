'use strict';
// PROTOTYPE - NOT FOR PRODUCTION. The words of the negotiating table, of the letters that come back and of the notebook.
// who sits at each table (n: name, r: who they are, hi: what they say as they sit down, sign: when they would sign, up: when they leave, why: what each point is to them)
TEXT.table = {
  name: 'The table', of: k => `${TEXT.topic[k]}: the table`, open: 'Sit down to negotiate', openTip: (n, w) => `${TEXT.places[w]}. Patience: ${n}.`, openFar: w => `They meet in ${TEXT.places[w]}.`, rest: d => `They got up from the table. They will sit down again in ${d}.`, now: 'At the table', resume: 'Back to the table', ended: { signed: 'Signed.', left: 'They got up without signing.', pause: 'They go on next month.' },
  have: n => `Patience: ${n}`, left: n => `Patience left: ${n}`, why: { panel: 'The Conciliation Panel helps', base: 'Mediation', secret: 'Long talks, in secret', good: 'Knows the place well', bad: 'Is not at ease there', office: 'UN office in the region', patience: 'Has more patience than anybody', mandate: 'The Council has backed the talks', corridor: 'The corridor holds', hard: 'A harsh world' },
  rule: { absent: 'The Hungarians are not here. You speak for them: if the text sells them, you lose human rights and legitimacy.', secret: 'Nobody knows that they are talking. They have more patience, and nobody can be pressed.', three: 'Three sides, and all three have to sign.', even: 'Neither power signs if the other gets more out of it.', clock: 'Jakarta is in no hurry. Every two moves it asks for a little more.' },
  weight: ['', 'They could give way here.', 'It matters to them.', 'This is what they came for.'], never: n => `${n} will never sign this wording.`,
  asks9: (n, l) => `Each side asks for ${n} ${n === 1 ? 'point' : 'points'} of what matters to it${l ? `, because the crisis is at level ${l}` : ', because there is war'}.`, early: `This has only just begun, and nobody wants to be the first to give way. After ${tune.table_ripe} months they ask for less.`, early9: d => `From ${d} they will ask for less.`, needs: n => `${n} short of signing`, would: 'Would sign it', cannot: 'Will never sign this wording', empty: 'Nobody sits in this chair', sold: 'This text sells them.', heard: 'This text defends them.',
  pat: 'Patience', patTip: 'Every time you take something from them they lose patience, and more if it is what they came for. Give them what they came for, or accept their proposal, and they get one back. With none left, they get up.', offers: 'Proposes', wants: 'Wants', gives9: 'Gives up', nothing: 'Nothing', accept: 'Accept', none9: 'Has nothing to ask for.', yet: 'They would not sign yet', cares: (n, w) => `${n}. ${w}`, unknown: n => `${n} wants this. How much, you will see when it moves.`,
  hand: { talk: ['In private', 'Says what each point is worth', 'The others lose 1 patience'], money: ['Money', n => `${n} closer to signing`, n => `$${n} million`], favour: ['A favour', n => `${n} closer to signing`, 'One favour of their region'], press: ['Press them', '1 closer to signing', 'Their ally gets colder'], blue: ['UN soldiers', 'Everybody 1 closer', n => `$${n} million`], court: ['To the Court', 'One point leaves the table', 'Once in each table'] }, cancel: 'Cancel', whom: 'With whom?', which: 'Which point?', noFav: 'You have no favour of theirs', noMoney: 'Not enough money', spent: 'Already used', soft: 'Nobody takes offence', sign: 'Sign the agreement', signTip: 'It takes effect at once.', pause: 'Go on next month', pauseTip: 'Once in each crisis. What you know is not lost.', up: 'Leave the table', upSure: 'Leave without an agreement?', back: 'Back to the map',
  gives: 'What you would sign', solid: n => ['', 'Fragile agreement', 'It could hold', 'Firm agreement', 'Very firm agreement'][n], solidTip: 'The more they get beyond what they ask, the firmer it is. Some months after it is signed, somebody will try to break it.',
  add: 'What you can add', money: n => `$${n} million`, moneyTip: n => `For their country. ${n === 1 ? 'One point' : `${n} points`} for them.`, blue: 'UN soldiers to guard it', blueTip: n => `$${n} million. One point for everybody, and a firmer agreement.`, favour: b => `A favour: ${b}`, favourTip: n => `Somebody they listen to calls them. ${n} points for them.`, press: 'Press them', pressTip: m => `They ask for one point less. ${m} will be colder.`, court: 'To the Court', courtTip: 'One point leaves the table, and the judges decide it. Once in each table.', atCourt: 'The Court at The Hague will decide', given: 'Done',
  note: { again: 'They have lived for months with what they signed. What hurt them then is not what hurts them now.', first: 'Each flag is on the wording that side wants. Move a point, and watch their faces.', start: 'Move a point, and we will see who it hurts.', some: 'Whoever gives something up in a proposal is telling you that it does not matter much to them.', thin: n => `${n} is about to get up. Give them something now.`, near: n => `${n} is close. Give them what the others care least about.`, never: n => `${n} will not cross that line. Move that point, or nothing will move.`, far: n => `${n} is far from this. We should start from what they came for.`, uneven: n => `They both could sign it, but ${n} gets less, and will not go home with less.`, agreed: 'They would sign it now. If you go on, it may be a better agreement, or they may get up.', done9: 'They would all sign, and nobody has any patience left. Now or never.', sold: 'They would sign it. The ones who are not here would not.' },
  done: { signed: 'Signed', left: 'They have got up', pause: 'Until next month' }, signedAt: (p, d) => `${p}, ${d}`, leftSay: d => `They will not sit down again before ${d}.`, pauseSay: 'The text stays in the drawer, with what you know of each of them.', from: (k, d) => `${TEXT.topic[k]}, ${d}. You signed:`, answered: d => `What you answered in ${d}:`,
  of9: {
    suez: { open: 'Ismailia. The old offices of the Canal Company. Somebody has taken the portraits down, and the walls are paler where they hung.',
      points: [['The canal', 'An international board runs it', 'Egypt runs it, with delegates of the users', 'Egypt runs it alone'], ['The troops', 'They stay until the route is safe', 'They leave within a month', 'They leave now'], ['The Company\u2019s money', 'Egypt pays the shareholders in full', 'A fund of the United Nations pays them', 'Nobody is paid'], ['Who may pass', 'Every ship, Israel\u2019s too', 'The Court at The Hague will say', 'Not the ships of an enemy']],
      sides: { uk: { hi: 'London would like to be out of this before Christmas. With something in its hand.', sign: 'I can take this to London. I do not say they will enjoy it.', up: 'I am sorry. I have a car waiting.', why: ['One ship in three on that canal is ours. We will not ask one man\u2019s leave to buy oil.', 'If our men come home with nothing settled, the Government falls.', 'There are widows in Surrey who live on those shares. I get their letters.', 'If one flag can be stopped, any flag can be stopped.'] },
        eg: { n: 'Mahmoud Sabri', r: 'Canal engineer. A minister since July.', hi: 'I have worked in this building for eleven years. It is the first time I use the front door.', sign: 'With this I can go back to Port Said and look at people.', up: 'We dug it without you. We can wait without you.', why: ['A hundred and twenty thousand of us died digging it. One was my grandfather\u2019s brother.', 'I sign nothing while there are foreign boots in Port Said.', 'They took the profits for eighty years. Let them count those.', 'We are at war with Israel. No country opens the door to its enemy.'] } } },
    budapest: { open: 'Vienna, a hotel by the river. There are three chairs. The one by the window is empty, because Moscow has not let anybody come.',
      points: [['The army', 'It stays as long as Moscow decides', 'It leaves the cities', 'It leaves the country'], ['The prisoners', 'Moscow tries them', 'Observers at every trial', 'All of them are freed'], ['The border', 'Closed', 'Open for families', 'Open to anyone who wants to leave'], ['What it is called', '\u201cThe events of October\u201d', 'It is not mentioned', '\u201cThe intervention\u201d']],
      sides: { su: { hi: 'I do not know why we are here. Nothing is happening in Budapest.', sign: 'My Government has no objection. Do not call it anything else.', up: 'There was no meeting. I came to hear the opera.', why: ['There is no army in Budapest. There is help, and it was asked for.', 'They are criminals. You also have criminals in New York.', 'Two hundred thousand have gone already. Who will go down the mines?', 'Words, you say. My Government reads every one of them.'] },
        hu: { n: 'The empty chair', r: 'What the refugees at the border have told us.', hi: '', sign: '', up: '', why: ['\u201cThere is a tank on the corner where I buy bread.\u201d A tram driver, at Andau.', '\u201cThey took my brother on the fourth. He is nineteen.\u201d A nurse, at Traiskirchen.', '\u201cWe walked at night. Some were behind us who did not arrive.\u201d A schoolteacher, at Andau.', '\u201cOnly say that it happened.\u201d A note with no name.'] } } },
    algiers: { open: 'Rome. The back room of a bookshop, after closing time. Neither of them has been here tonight.',
      points: [['The name', '\u201cThe French departments\u201d', '\u201cThe Algerian question\u201d', '\u201cThe Algerian nation\u201d'], ['The prisoners', 'Each goes before a military court', 'The Red Cross may visit them', 'An amnesty for both sides'], ['The cease-fire', 'The fighters hand in their arms first', 'Everybody stops on the same day', 'First the talks, then the silence'], ['Afterwards', 'A statute inside France', 'Talks with no conditions', 'A vote on independence']],
      sides: { fr: { hi: 'If this is known in Paris, there is no Government tomorrow. So speak quietly.', sign: 'I will find somebody in Paris who dares to read it.', up: 'We have not met.', why: ['A million French people live there. For them that word is the floor of their house.', 'They put bombs in cafés. I knew somebody who was in one.', 'We laid down our arms on a promise in Indochina. I counted the coffins.', 'No Government in Paris outlives that sentence. I have seen five fall.'] },
        fln: { n: 'Tahar Meziane', r: 'Pharmacist from Sétif. Officially, he is not here.', hi: 'He knows my name, my street and the school of my children. I know that he sleeps badly.', sign: 'The mountains will say that I gave too much. They always do.', up: 'I have a long way to walk. Good night.', why: ['If we have no name, who is he talking to?', 'My apprentice is in that prison. He is sixteen.', 'The day we hand in the rifles, nobody will answer our letters.', 'We have waited for a hundred and twenty-six years. We can wait for a ballot box, if we are shown the box.'] } } },
    nicosia: { open: 'Nicosia, the Ledra Palace hotel. Three delegations, three separate tables for breakfast.',
      points: [['The island', 'It stays British', 'It is independent', 'It joins Greece'], ['The bases', 'All of them stay', 'Two of them stay', 'They close'], ['The Turkish Cypriots', 'Their own police and schools', 'A veto in the parliament', 'The same law for everybody'], ['The Archbishop', 'He stays in exile', 'He comes back when it is calm', 'He comes back now']],
      sides: { uk: { hi: 'We should all like to go home. The question is to whom we leave the keys.', sign: 'It is more than we expected, and less than we shall admit.', up: 'I shall have breakfast in my room.', why: ['It is an aircraft carrier that nobody can sink. I do not say so with pride.', 'Without a base there is nothing to discuss. The Chiefs of Staff have been quite clear.', 'I do not want to leave two police forces behind me. Nor a quarter with nobody at the door.', 'Deporting a bishop was foolish. Bringing him back in a hurry would be another mistake.'] },
        gr: { n: 'Stavros Kanellis', r: 'Speaks for Athens and for the Archbishop.', hi: 'I have brought the signatures from the churches. There are ninety-six for every hundred.', sign: 'I will say in Athens that it is a beginning.', up: 'I leave you the signatures. Somebody should read them.', why: ['Four of every five people on this island speak Greek. They have said what they want.', 'My village is at the end of a runway. We learned to sleep between two bombers.', 'One law for everybody. My grandfather called that democracy.', 'Nobody will sign for him while he looks at the sea from the Seychelles.'] },
        tr: { n: 'Kemal Soysal', r: 'Judge from Izmir. Speaks for Ankara.', hi: 'They have asked you for an island. I only ask for a street where my people can sleep.', sign: 'Ankara can live with this. So can the people in that street, I think.', up: 'Then they will have to protect themselves. God help us all.', why: ['If it becomes Greek, my cousins are foreigners in the street where they were born.', 'I prefer an Englishman with a base to a neighbour with a flag. Two bases are enough.', 'They burned the Turkish quarter in June. We want a policeman at the door who speaks our language.', 'He blesses the men who place the bombs.'] } } },
    damascus: { open: 'Geneva, the old palace of the League of Nations. Nobody has invited the Syrians. Their delegate waits in the corridor, with his coat on.',
      points: [['The Turkish divisions', 'They stay on the border', 'They go back fifty kilometres', 'They go back to barracks'], ['The arms from Moscow', 'No more are sent', 'They are declared to the United Nations', 'They go on arriving'], ['The advisers', 'The Soviet ones leave', 'Each side says how many it has', 'They stay, as guests of Damascus'], ['The government of Syria', 'Elections within a year', 'Nobody meddles', 'The present one is recognised']],
      sides: { us: { hi: 'The President wants to be able to say that he lost nothing. Start from there.', sign: 'I can sell this in Washington, if nobody helps me.', up: 'You know where to find me. So do they.', why: ['Those divisions are Turkish. We only pay for the petrol.', 'I have photographs of those crates. So have you.', 'Last year it was advisers in Cairo. You know how that ended.', 'The Senate has one question for me: who lost Syria?'] },
        su: { hi: 'I am told that Syria is a threat. It has fewer tanks than your parade in May.', sign: 'It is a paper. I have signed many. This one is not the worst.', up: 'We will send our answer by ship.', why: ['Fifty thousand men on that border, and I am asked about crates.', 'A man buys a rifle when he hears his neighbour load one.', 'They are engineers. They are building a dam. One of them plays the violin.', 'Nobody asks Washington for elections in Ankara.'] } } },
    jakarta: { open: 'Jakarta. They were both born in Surabaya, eight years apart. In 1945 each of them was on one side of the same street.',
      points: [['New Guinea', 'It stays Dutch', 'The United Nations runs it for some years', 'It becomes Indonesian'], ['The Dutch companies', 'They are given back', 'They are bought at a fair price', 'The State keeps them'], ['The Dutch who live here', 'They may stay, and are protected', 'They have a year to choose', 'They leave on the next ship'], ['The Papuans', 'They vote on it', 'They are consulted', 'They are not mentioned']],
      sides: { nl: { n: 'Willem Terhorst', r: 'Was a colonial official. Born in Surabaya.', hi: 'The hotel is the one my parents were married in. They have changed the name.', sign: 'The Hague will say that I have gone native. They have said so for thirty years.', up: 'I had hoped to see my old street. Another time.', why: ['We lost all the rest in 1949. The Hague cannot bear to lose the last piece of forest.', 'My father\u2019s signature is on the deed of one of those plantations.', 'There are fifty thousand of them. I went to school with some.', 'We promised the Papuans that somebody would ask them. It is the one decent thing we did there.'] },
        id: { n: 'Sutarjo Wibowo', r: 'Fought at Surabaya in 1945. Never speaks of it.', hi: 'He speaks our language better than my children. That does not give him the forest.', sign: 'It is not everything. In 1945 I would have shot whoever told me I would sign this.', up: 'The monsoon will be here in a month. We are used to waiting for it.', why: ['The map of my country ends in a question mark.', 'Three hundred years of pepper, and nobody has sent us the bill to be paid.', 'They had seven years to learn that they were guests.', 'Now you ask about the Papuans. In 1949 nobody asked.'] } } },
  },
};
Object.assign(TEXT.tasks, {
  table: ['Sit down to negotiate', (x, m, p) => { const k = Sim.tableAt(state.sim, p, x); return k ? `${p === k ? '' : `${TEXT.topic[k]}. `}Only an agreement ends a crisis.` : ''; }],
  guard: ['Watch over the agreement', () => 'If it works, the agreement is one point firmer, and this month nobody breaks it.'],
  rep: ['Your representative', ''],
  office: ['Stay as your representative', (x, m, p) => `Holds the region and makes its agreements firmer. $${tune.office_cost} million, and the region pays $${tune.rep_pays} a month.`],
});
Object.assign(TEXT.doing, { table: 'At the table', guard: 'Guarding the agreement', rep: 'Representative', office: 'Staying on' });
// with one point left, a blow does not weaken the agreement: it ends it, and the text says so before you choose
const endsIt = (k, n) => n < 0 && !!state.sim && !!state.sim.accords[k] && state.sim.accords[k].solid + n <= 0;
TEXT.effect.solid = (k, n) => endsIt(k, n) ? `${TEXT.topic[k]}: the agreement breaks and the crisis is back` : `${TEXT.topic[k]}: the agreement is ${n > 0 ? 'firmer' : 'weaker'}`;
Object.assign(TEXT.news, {
  accord: x => x.war === 0 ? `${x.C}: the two sides sign, and the guns stop. ${x.A} has not slept for three days.` : `${x.C}: they have signed. ${x.A} sends you the text, with four signatures and a coffee stain.`,
  table_left: x => `${x.C}: they get up from the table without signing. ${x.A} is the last to leave the room.`, table_pause: x => `${x.C}: the talks go on next month. ${x.A} keeps the draft.`,
  guarded: x => `${x.A} goes through the agreement on ${TEXT.topic[x.topic]} with both sides, line by line. It is firmer now.`, fail_guard: x => `Nobody wants to see ${x.A} in ${x.P}. The agreement is as it was.`,
  break_stopped: x => `${x.M} wanted to break the agreement on ${x.C}. ${x.by === 'rep' ? 'Your representative found out in time.' : x.by === 'talk' ? 'Somebody went to see them in time.' : 'Your envoy was there, going through it with both sides.'}`,
  break_hit: x => `${x.M} goes against the agreement on ${TEXT.topic[x.topic]}. It holds, but it is weaker.`, accord_broken: x => `${x.M ? `${x.M} breaks the agreement` : 'The agreement breaks'}. ${x.C} is back at level ${x.level}.`,
  rep_firm: x => `${({ suez: `${x.A} has the two colonels on the telephone every morning, before the first ship goes through.`, budapest: `${x.A} hears first when somebody is stopped at the frontier, and the ministry has begun to pick up the telephone.`, algiers: `${x.A} has the two sides read the same list of prisoners, name by name.`, nicosia: `${x.A} drinks coffee on both sides of the street, and now each side asks what the other said.`, damascus: `${x.A} has the two frontier posts send each other the hour of every patrol.`, jakarta: `${x.A} has The Hague and Jakarta answer the same letters in the same week.` })[x.crisis] || `${x.A} has got both sides used to talking.`} The agreement on ${x.C} is firmer.`,
  rep_answers: x => `${x.A} answers from ${x.P}, without having to ask you: ${TEXT.needs[x.need][0].replace(/^./, c => c.toLowerCase())}.`, mission_quiet: x => `${x.C} is quiet, with UN soldiers on the line. Only an agreement would end it.`,
});
Object.assign(TEXT.plot, { solid: 'The agreement weakens', breaks: 'The agreement breaks', stopBreak: 'A talk there that works stops it, or an envoy who guards the agreement, or your representative.', rep: a => `${a} is guarding it`, air: 'Tell it on UN Radio', airTip: m => `The plan stops when everybody knows it. ${m} will be colder.` });
for (const k in TEXT.topic) TEXT.plots['x_' + k] = [`Wants to break the agreement on ${TEXT.topic[k]}.`, '', ''];
TEXT.accords = { title: 'Agreements', none9: 'Nobody is free this month.', firm: n => `${n} agreements, and they hold`, more: n => `${n} more, and they hold`, fewer: 'Only those in danger', none: 'You have not signed any agreement yet.', on: (k, d) => `${TEXT.topic[k]}, ${d}`, broken: d => `Broken in ${d}`, solid: 'How firm it is', cheque: n => `Pay: $${n} million`, rep: 'Representatives', repHere: (a, r) => `${a} is your representative in ${r}`, unrep: 'Call back', unrepTip: 'Leaves the region and the office closes.', blue: 'Send UN soldiers now', blueTip: n => `Without waiting for the Council. $${n} million.`, verb: n => `Again in ${n === 1 ? 'a month' : `${n} months`}` };
// ---- what was signed comes back
Object.assign(TEXT.dilemmas, {
  e_suez_stay: ['Port Said, still', 'A fisherman writes from Port Said: \u201cYou signed that the soldiers would stay until the route was safe. It is safe. They are still at my door.\u201d London asks for three months more.', ['Tell London that the time is up', 'Give them three months']],
  e_suez_ship: ['The first ship', 'An Israeli cargo ship waits at the mouth of the canal, as the agreement allows. There is a crowd waiting for it too. The pilot asks for somebody from the United Nations on the bridge.', ['Send observers on board', 'Ask the ship to wait']],
  e_suez_toll: ['The dredgers', 'Egypt runs the canal alone, as you signed, and it is filling with sand. Mahmoud Sabri asks you for dredgers. He says he would rather ask you than ask London.', ['Pay for the dredgers', 'Tell him that it is his canal']],
  e_suez_bill: ['Miss Penrose\u2019s savings', 'Alice Penrose, aged 74, of Hastings, had her savings in the Canal Company. She asks who decided that nobody would be paid. London and Paris ask the same, less politely.', ['Answer that Egypt owed nothing', 'Open a fund for the small savers']],
  e_suez_board: ['Nobody from Egypt', 'The board that runs the canal has met four times. The pilots are Norwegian and the lawyers Swiss. The Egyptian engineer who kept it open during the crisis has not been invited.', ['Leave the board as it is', 'Demand a chair for him']],
  e_hu_silence: ['\u201cThe events of October\u201d', 'A schoolteacher from Győr has read the agreement. \u201cYou call them the events of October. My daughter was one of those events.\u201d She asks you for one sentence, in public.', ['Say it in public', 'Do not answer']],
  e_hu_trial: ['The sentence is already typed', 'The trials that you left to Moscow have begun. Three of the accused are under twenty-one. A lawyer has seen the sentence, typed, with a gap for the date.', ['Publish their names', 'Ask Moscow in private']],
  e_hu_border: ['The bridge at Andau', 'The border is open, as you signed, and nine thousand people have crossed this week. Austria has no beds left. On Monday it will close, unless somebody pays.', ['Pay for the camps', 'Let it close']],
  e_hu_tanks: ['The last train', 'The last train of tanks leaves on Friday, as you signed. A Soviet general asks to leave two regiments, \u201cto look after the cemeteries\u201d.', ['Not one regiment', 'Let them stay']],
  e_hu_strike: ['The Csepel works', 'Thirty thousand workers have stopped the factories of Csepel. The army that your agreement left there is at the gates. They ask what it was, exactly, that you signed.', ['Say that they have the right to strike', 'Ask them to go back to work']],
  e_al_free: ['H\u00e9l\u00e8ne', 'Among those freed by the amnesty there is a boy of nineteen who left a bomb in a caf\u00e9. The mother of one of the dead has written to you. She asks for nothing. She wants you to know her daughter\u2019s name: H\u00e9l\u00e8ne.', ['Answer her, and defend the amnesty', 'Ask Paris to look at his case again']],
  e_al_vote: ['Eleven thousand villages', 'The vote you signed is two months away. The ballots are printed in French only. There are eleven thousand villages, and not one observer.', ['Send observers', 'Trust Paris']],
  e_al_french: ['Nine in six hundred', 'The Algerian deputies of your agreement have taken their seats in Paris. There are nine of them, in a chamber of six hundred. This morning eight have resigned.', ['Say that it is not enough', 'Ask them to go back']],
  e_al_name: ['Two words', 'A printer in Algiers is in prison for printing two words of your agreement: \u201cAlgerian nation\u201d. The judge says that the text has no force in France.', ['Ask for his release', 'Let the judge decide']],
  e_cy_union: ['The harbour of Famagusta', 'Since the island was promised to Greece, four hundred Turkish families have taken their furniture down to the harbour. They ask for a ship, or for a reason to stay.', ['Send police to their streets', 'Send ships']],
  e_cy_bishop: ['The balcony', 'The Archbishop is back, as you signed, and two hundred thousand people were waiting for him. He wants you beside him on the balcony. London would rather you were busy.', ['Go', 'Send your regrets']],
  e_cy_wall: ['Ledra Street', 'Each community has its own police, as you signed. On Tuesday they put wire across Ledra Street, with one gate. A baker writes that his oven is on one side and his shop on the other.', ['Pay for patrols on both sides', 'Leave the wire where it is']],
  e_cy_flag: ['A flag', 'The new republic needs a flag. It cannot be blue or red, and it cannot have a cross or a crescent. They ask whether the United Nations could suggest one.', ['Send them somebody who draws', 'They should find it themselves']],
  e_sy_border: ['Fourteen years old', 'The Turkish divisions are still on the border, as you signed. Last night a shepherd of fourteen was shot. Each side says that the bullet came from the other.', ['Send an inspector', 'Accept the Turkish report']],
  e_sy_guns: ['The harbour of Latakia', 'Another Soviet ship is unloading in Latakia, as the agreement allows. A docker has counted sixty tanks, and has sent you the list, with his name.', ['Publish it, without the name', 'Keep it in a drawer']],
  e_sy_polls: ['Reasonable candidates', 'Syria will vote within the year, as you signed. Washington has already sent Damascus a list of the candidates it would find reasonable.', ['Give the list to the press', 'Say nothing']],
  e_ng_ships: ['Snow', 'Eleven hundred people left Surabaya on the ship that you signed for. Anna de Wit, aged 62, writes from a boarding house near Rotterdam. She had never seen snow. She asks how long they have to stay.', ['Open a fund for them', 'Answer that Holland will see to it']],
  e_ng_papua: ['Which page', 'A teacher from the hills of New Guinea has walked for six days to reach a mission with a radio. He speaks for forty villages. He asks which page of the agreement they are on.', ['Open the question again', 'Answer that it is closed']],
  e_ng_flag: ['Two ceremonies', 'Yesterday the Dutch flag came down in New Guinea. There were two ceremonies: one for the photographs, and one at night, for those who cried. Jakarta asks for a UN officer for the first year.', ['Send one', 'They do not need us']],
  e_l_witness: ['A man who is alive', 'You published the list of the dead of Hungary. One of them writes from Linz: he is alive, and his wife has been arrested in Budapest because of it. Moscow says that the whole list is false.', ['Correct his name, and defend the rest', 'Withdraw the list']],
  e_l_leak: ['The list is out', 'The list of the dead of Hungary, which you kept secret, is on the front page of a newspaper in Vienna. They know that you have had it for months.', ['Admit it', 'Say that you were still checking it']],
  e_l_book: ['The translator\u2019s book', 'The translator you protected has written a book about his years in the embassy. There are names in it. Moscow wants it stopped, and he asks you for a foreword.', ['Write the foreword', 'Ask him to wait']],
  e_l_returned: ['An empty desk', 'The translator went to the meeting that you allowed. He took the plane to Moscow that same night. His desk is as he left it, with a dictionary open. His colleagues ask you what happened.', ['Ask Moscow for him, in public', 'Say that he chose to go']],
  e_l_togo: ['The result in Togo', 'You accepted the vote in Togo. A clerk has sent you the voters\u2019 roll of his village: forty-one of the people who voted yes were already dead.', ['Ask for a new vote', 'File the letter']],
  e_l_helmets: ['The wrong helmet', 'You let each country keep its own helmets. In El Arish a guard fired at a patrol he took for British. Corporal Lindqvist will not walk again. His father asks what it would have cost to paint them.', ['Paint them all, and write to him', 'Express your regret']],
  e_l_film: ['The film', 'The film shot in the building has opened. In it, the Secretary-General is the murderer. The studio invites you to the first night, and to smile for the photograph.', ['Go, and give the fee to the refugees', 'Send a complaint']],
  e_l_palace: ['The cellar', 'The palace that you accepted is ready. A cleaner has written to you: there is a prison in the cellar, and it is not empty. The first conference is next week.', ['Move the conference, and say why', 'Ask the general in private']],
});
// ---- the notebook: what somebody who wants to fix the world writes down at night. One entry a month
TEXT.accords.cheque9 = 'Pay from New York';
TEXT.notes9 = { back: 'Earlier months', next: 'Later months', echo: { signed: d => `You signed it in ${d}`, said: d => `You answered in ${d}` }, title: 'Notebook', all: 'The whole notebook',
  first: ['The office is on the thirty-eighth floor. At night you see the lights of four boroughs, and none of the places that the telegrams come from.'],
  accord: { suez: ['The canal will open. On Monday they would not greet each other. On Thursday one lit the other\u2019s cigarette. I must remember that it was possible.'], budapest: ['I have signed for people who were not in the room. I hope that I heard them well.'], algiers: ['Nobody will write about Rome. Two men who do not exist for each other have agreed on a date.'], nicosia: ['Three signatures, for an island that you can cross in a morning.'], damascus: ['They have signed about Syria, without Syria. It has stopped a war. Both things are true.'], jakarta: ['Two men born in the same city, on the two sides of a war. One of them borrowed the other\u2019s pen.'] },
  sold: ['There was an empty chair in Vienna, and I behaved as if it were only a chair.'],
  broken: ['I have read the agreement again tonight, looking for the line where I went wrong. There is none. They had simply stopped being afraid.', 'An agreement is paper until somebody pays for breaking it. This one was cheap.'],
  war: ['The planes left at dawn. At dawn I was still correcting a comma.', 'They have told me the number of the dead. I have asked for the names.'],
  died: [a => `${a} was carrying a letter of mine. I had signed it without reading it twice.`],
  gone: [a => `${a} has gone. I said that I understood. I do understand.`],
  left: ['They got up from the table. I have learned to fear the sound of a chair more than shouting.', 'We were close, or so I want to believe. I have put the draft in the drawer, not in the basket.'],
  veto: ['One hand, and it was over. Tomorrow I shall have to explain to people under fire that this is how it works.', 'The delegate who stopped it found me in the corridor, and asked after my health.'],
  passed: ['The text has passed. Now somebody has to walk down a street with it.', 'The hands went up one after another. I know what four of them cost.'],
  missed: ['We did not answer in time. There will be no headline about it.', 'A telegram came to thank us for nothing, very politely. I have kept it.'],
  helped: ['A crate arrived where it had to arrive. I know that it is not much. I also know who was waiting for it.', 'Somebody whom I shall never meet is not cold tonight. Some days that has to be enough.'],
  stay: [a => `${a} is staying there to live. They have asked me for books, and for a better map.`],
  worse: ['I have a map on the wall with pins. Tonight I moved one the wrong way.', 'Everybody asks me for patience. The ones who are dying do not ask me for that.'],
  quiet: ['A month with no dead, as far as we know. \u201cAs far as we know\u201d is most of my work.', 'I walked home. Nobody knew who I was. It was the best hour of the week.', 'I read reports until three. They never say how a place smells, or who is afraid.', 'At dinner somebody asked me what the United Nations has ever prevented. What is prevented has no date.', 'An old friend asks in a letter whether I sleep. I have answered with two pages about the canal.'],
  end: ['Fifteen months. I came to fix the world, and I have learned the names of some of the people in it.'] };
// ---- what each agency opens: without it the job is there to be seen, but nobody can do it
TEXT.lock = { need: n => `Needs ${n}`, see: 'Click to see how to get it.' };
{ const of = TEXT.ag.of, pil = (k, w) => `${w} rises by ${tune.ag_gain} every ${tune.ag_every} months.`;
  const put = (k, long, short) => { of[k][2] = long; of[k][3] = short; };
  put('untso', () => `Your envoys can prepare a UN mission and watch over an agreement. The Council can send observers. ${pil('untso', 'Peace')}`, () => 'Opens: missions and observers');
  put('unhcr', () => `Your envoys can bring relief and open a safe corridor in a war. ${pil('unhcr', 'Human rights')}`, () => 'Opens: relief and corridors');
  put('trustee', () => `Your envoys can talk to both sides before a crisis begins. A resolution can recognise the right to decide. ${pil('trustee', 'Justice')}`, () => 'Opens: talks before a crisis');
  put('unta', () => `An envoy can stay and live in a region as your representative. ${pil('unta', 'Common ground')}`, () => 'Opens: representatives');
  put('panel', () => 'One more patience at every table.', () => 'Tables: +1 patience');
  put('field', () => 'Your envoys never come to harm in a crisis. The Council can send a UN force, and at a table you can offer soldiers to guard what is signed.', () => 'Opens: UN forces');
  put('unef', () => `Once every ${tune.verb_rest} months you can send UN soldiers to a crisis without waiting for the Council. Every mission begins with ${tune.ag_ready} more strength.`, () => 'Opens: soldiers without a vote');
  put('ilc', () => 'At each table you can send one point to the Court at The Hague, and it stops being an obstacle. A vetoed text no longer costs legitimacy.', () => 'Opens: the Court at the table');
  put('unicef', () => `Relief and requests cost $${tune.ag_cheap} million less. You can answer them from New York.`, () => 'Opens: answering from New York');
  put('radio', () => `Once every ${tune.verb_rest} months you can tell everybody a secret plan, and it stops. A crisis left alone takes ${tune.ag_cameras} more month to get worse.`, () => 'Opens: telling a secret plan');
  put('bank', () => 'The money you put on a table counts double. Keeping missions costs half.', () => 'Money counts double at a table');
}
if (typeof module !== 'undefined') module.exports = {};

// the front page of an agreement: by what was written on its first point (the last one, when the Court was asked), and the one of an agreement that breaks
TEXT.signed9 = {
  suez: [['An international board will run the canal', 'Egypt accepts that pilots and tolls depend on a board of eight countries. In Cairo the newspaper stands closed early.'], ['Egypt and the users, together on the canal', 'Cairo will collect the tolls, and the countries that use the canal will see the accounts. The first tanker is already waiting at Port Said.'], ['The canal is Egypt’s', 'London and Paris sign without a speech. In Ismailia there is a flag on every lamp post, down to the water.'], ['The Court will say whose canal it is', 'Both sides leave the question to The Hague. In the meantime, ships go through.']],
  budapest: [['An agreement in Hungary, with the army inside', 'Moscow signs without giving a date to leave. The bakeries are open, and people buy for several days.'], ['The tanks leave Budapest', 'The columns set off before dawn for the barracks in the country. A woman is sweeping up the glass outside the Corvin cinema.'], ['The Soviet army leaves Hungary', 'The trains go east with their covers down. Nobody shouts at the station. Nobody quite believes it.'], ['The Court will say whether the army can stay', 'Moscow agrees to it without recognising the Court. The lawyers say that they have never seen such a thing.']],
  algiers: [['France signs without saying Algeria', 'The text speaks of the French departments. The rebels sign it with a footnote, which Paris says that it has not seen.'], ['An agreement on Algeria, in Rome', 'Two delegations that did not officially know each other have signed the same paper. They left by different doors.'], ['Paris writes “the Algerian nation”', 'It is the first time that a French minister signs those words. In Algiers the lights went out in one quarter, and came on in another.'], ['The Court will say what Algeria is', 'Neither Paris nor the rebels wanted to write the name. Some judges in The Hague will do it.']],
  nicosia: [['Cyprus remains British', 'London keeps the island and promises it a government of its own. In Nicosia the Greek shops have not opened.'], ['Cyprus will be independent', 'Three governments give it up on the same day. The island has no anthem yet, and nobody has thought about the flag.'], ['Cyprus joins Greece', 'The bells of Athens rang all afternoon. In the Turkish quarter of Nicosia people had supper with the door locked.'], ['The Court will decide the future of Cyprus', 'London, Athens and Ankara will wait for the judges. In the port of Famagusta the oranges are waiting too.']],
  damascus: [['An agreement on Syria, with the Turks at the border', 'The divisions do not move, but their engines are off. The Syrians say that they hear them all the same.'], ['The tanks go back fifty kilometres', 'What is left at the Syrian border is the tracks, and a cotton field to pick. The farmers were back before the diplomats.'], ['The Turkish army goes back to barracks', 'Ankara says that the exercises have ended as planned. In Aleppo nobody remembers a plan.'], ['The Court will say where the Turkish army can be', 'Washington and Moscow have signed it in Geneva. Damascus heard about it on the radio.']],
  jakarta: [['New Guinea remains Dutch', 'Indonesia signs, and says that it will ask again. In Hollandia there was a concert in the square.'], ['The United Nations will run New Guinea', 'It is the first time that the organisation governs a country. It is sending an administrator, six doctors and two typewriters.'], ['New Guinea becomes part of Indonesia', 'The Dutch flag will come down in Hollandia at dawn. In the villages of the interior nobody knows yet.'], ['The Court will say whose New Guinea is', 'Both sides are sending the same maps to The Hague, in different colours.']],
};
TEXT.broke9 = {
  suez: ['The canal agreement breaks', 'There are soldiers on the bank again, and the ships are waiting outside.'], budapest: ['The tanks are back in Budapest', 'They came in at night, by the same streets.'], algiers: ['Shots again in Algeria', 'A farm was burned near Constantine, and the next day a village.'],
  nicosia: ['The Cyprus agreement breaks', 'There is wire once more across the middle of Nicosia.'], damascus: ['The tanks are back at the Syrian border', 'The farmers have left the cotton half picked.'], jakarta: ['Jakarta gives up the agreement', 'There are pickets once more outside the Dutch offices.'], held: n => n < 2 ? 'The agreement lasted a month.' : `The agreement lasted ${n} months.`,
};
TEXT.second9 = (k, n, id) => [`A second agreement on ${k}`, `The first one lasted ${n < 2 ? 'a month' : `${n} months`}. ${{
  suez: 'This time nobody asked for photographs, and both delegations read every page before signing.',
  budapest: 'In Vienna the empty chair has been put back at the table. Moscow has not asked for it to be taken away.',
  algiers: 'The two delegations left through the same door, and nobody in Rome recognised them.',
  nicosia: 'This time each delegation has signed three copies, one in every language of the island.',
  damascus: 'The generals have been called to Geneva to see where the line runs. They have brought their own pencils.',
  jakarta: 'The two men who signed have shaken hands without being asked to.',
}[id]}`];
TEXT.court9 = 'The Court in The Hague will say.';

// the second chapter of each envoy's own letter: q_, the envoy, and what you answered the first time
Object.assign(TEXT.dilemmas, {
  q_hammarskjold_0: ['Poems, before dawn', 'Hammarskjöld has finished translating a book of poems, between two telegrams. He leaves a copy on your desk, and apologises for the mistakes.', ['Read it tonight', 'Send a copy to every ambassador']],
  q_hammarskjold_1: ['A postcard from Lapland', 'Hammarskjöld walked in the mountains for eight days. He writes that he heard the silence there, and that he knows what to answer Moscow.', ['Use his answer', 'Keep it for later']],
  q_sandvik_0: ['The other minister', 'Somebody else took the ministry that Sandvik refused. Today he voted against the refugees. She has left the newspaper on your desk, without a word.', ['Call Oslo', 'Talk to her']],
  q_sandvik_1: ['A letter from the minister', 'Sandvik writes from Oslo. She has found places for a hundred refugees. She says that a small office has more doors than a big one, and asks after the other four.', ['Accept the places', 'Ask her for money']],
  q_iriarte_0: ['The second dinner', 'The nineteen ambassadors have brought eleven more. Iriarte says that this time they did the cooking. A curtain was burned.', ['Pay for the curtain', 'Ask one of them for a favour']],
  q_iriarte_1: ['The watch', 'Iriarte paid for the dinner by selling his father’s watch. You know it from the ambassador who bought it, to give it back to him.', ['Apologise', 'Pretend that you do not know']],
  q_lacasse_0: ['The fourth page', 'The colonel has answered Lacasse. Three pages are about fishing. The fourth says on what day the tanks will move.', ['Warn the Council', 'Protect the colonel']],
  q_lacasse_1: ['Four lines', 'The Soviet colonel that Lacasse wanted to write to has died at home. A military newspaper gives him four lines. Lacasse has cut them out.', ['Send your condolences', 'Give him the day off']],
  q_haddad_0: ['Twenty-seven names', 'Haddad’s brother is free. He has come to New York with a suitcase and a list of twenty-seven names: those who are still in the cell.', ['Ask for all twenty-seven', 'Put the list away']],
  q_haddad_1: ['The suitcase', 'Haddad’s family have been given back her brother’s suitcase, and nothing else. She came to work all the same, at the usual time.', ['Say his name in public', 'Walk her home']],
  q_okoro_0: ['Okoro against the hotel', 'The judge has ruled for the hotel. On the pavement two hundred people were waiting for her, with her name on pieces of cardboard.', ['Appeal', 'Thank her']],
  q_okoro_1: ['The sign', 'The hotel that you let alone has put up a new sign. Now it is in writing. Okoro sends you a photograph, and no comment.', ['Take every delegation out of the hotel', 'File the photograph']],
  q_raman_0: ['The queue', 'There is a queue at Raman’s clinic. Today an ambassador came in by the service door, and had to wait like everybody else.', ['Open it two more days', 'Invite more ambassadors']],
  q_raman_1: ['The night shift', 'A guard of the building has died of pneumonia. He used to go to the clinic that you closed. The night shift has left his cap on your floor.', ['Open the clinic again', 'Go to the funeral']],
  q_byrne_0: ['The widow', 'The widow that Byrne defended has written to the press, and tells what that journalist was asking her. They have printed the whole letter.', ['Thank her', 'Ask for rules for the press']],
  q_byrne_1: ['The apology', 'Byrne apologised. The journalist has framed the letter, and shows it in bars. The widow has moved to another city.', ['Write to the widow', 'Ask the newspaper for the letter']],
  q_kowalska_0: ['A grey car', 'There has been a grey car outside Kowalska’s house since you told Washington. It is not a Polish one.', ['Have it removed', 'Find her another house']],
  q_kowalska_1: ['Word for word', 'Kowalska has been sending Warsaw reports that she makes up. Today a Soviet diplomat quoted one of them to you, word for word.', ['Let her go on', 'Tell her to stop']],
  q_varela_0: ['Those who listened', 'The exiles spoke. The next day the dictator called his ambassador home, and three of his neighbours sent theirs to listen.', ['Invite them again', 'Invite the dictator']],
  q_varela_1: ['Read aloud', 'Varela’s friends went home. One of them is on today’s list of people arrested. She read it aloud at the meeting, without looking at you.', ['Ask about him', 'Go on with the meeting']],
  q_fahmy_0: ['Six kilometres', 'Fahmy has cleared six kilometres of the bank. Children play football there. Nine are left, and the map of those is in London.', ['Ask London for the map', 'Pay for more men']],
  q_fahmy_1: ['Two circles', 'A donkey found the first mine, and a boy of twelve the second. Fahmy had marked both with a circle on the map that he gave you.', ['Pay for the work now', 'Send the map to the army']],
  q_azari_0: ['The same river', 'Azari’s treaty is in the books now. Two countries are using it to claim the same river.', ['Bring both of them together', 'Say that it is only history']],
  q_azari_1: ['A footnote', 'The report came out corrected, with Azari’s name in a footnote. A professor in Cambridge has congratulated her on the work of her superior.', ['Have her sign the next one', 'Answer the professor yourself']],
  q_aydin_0: ['A baker’s apprentice', 'The deserter works at a bakery in Gothenburg. He has sent Aydın a box of biscuits, and a photograph where his face cannot be seen.', ['Find places for other deserters', 'Burn the photograph']],
  q_aydin_1: ['Fifteen years', 'The deserter that you gave back has been sentenced to fifteen years. The court thanked the United Nations for their help.', ['Ask for clemency', 'Say nothing']],
  q_tekle_0: ['Nineteen more', 'Tekle went back to the valley and brought nineteen more. There are six holes in the plane. He asks for paint, and for leave to keep one of them open.', ['Let him keep it', 'Get him another plane']],
  q_tekle_1: ['The valley', 'The valley is open. Of the wounded that Tekle wanted to go back for, two are left. One of them remembers the noise of the plane, the first time.', ['Fly them out today', 'Tell him yourself']],
  q_mensah_0: ['A paperweight', 'London has sent Mensah her medal again, without a note. She has given it to the school, where it holds down the papers.', ['Tell the newspapers', 'Keep it to yourself']],
  q_mensah_1: ['A pupil’s question', 'On the day of independence a pupil asked Mensah why she was wearing that medal. She did not know what to say. She has taken it off.', ['Tell her to give it back', 'Tell her that it is for her to decide']],
  q_cooper_0: ['Six hundred letters', 'Six hundred letters have come for Cooper. Half of them are insults. The other half have money inside, and a hotel in Atlanta offers him a room.', ['Give the money to the refugees', 'Let him read the insults on the air']],
  q_cooper_1: ['The tape', 'The radio station got tired of waiting, and recorded over Cooper’s tape. There is a quiz show on it now.', ['Record it again, here', 'Say that you are sorry']],
  q_khin_0: ['By which door', 'Khin Aye is back with three boxes of tea and a question from Peking: if they were invited here one day, by which door would they come in?', ['By the main one', 'Do not answer']],
  q_khin_1: ['A place at dinner', 'In Peking they left an empty chair at dinner, with Khin Aye’s name on it. The newspaper printed the photograph.', ['Apologise', 'Say that there was no invitation']],
  q_morita_0: ['Good morning', 'The companies have paid. Their friend the ambassador says good morning to everybody in the corridor, except Morita and you.', ['Publish the accounts', 'Invite him to lunch']],
  q_morita_1: ['The brother-in-law', 'Morita has found another double bill, from the new company. It belongs to the brother-in-law of the same ambassador.', ['This time, to court', 'Make him pay, and say nothing']],
  q_rahayu_0: ['With his left hand', 'The soldier in the next bed has written to Rahayu from Marseilles. He has learned to write with his left hand. He asks what the rebel’s name was.', ['Look for the rebel', 'Send him the name']],
  q_rahayu_1: ['Two tents', 'One tent had morphine, and the other did not. Rahayu spent the night passing bottles from one to the other, under the canvas.', ['Send some to both', 'Go back to a single tent']],
  q_hayes_0: ['The name on the door', 'The room already has the name of the oil company. Today it was used to discuss the price of oil. A delegate asked whether he might speak ill of the host.', ['Take the name down', 'Leave it there']],
  q_hayes_1: ['Fourteen dollars', 'A school in Ohio has heard that you refused the money of the oil company. It has sent $14.30, in coins.', ['Frame them', 'Write to the school']],
});

// what a representative writes to you, from the region where they live
TEXT.wires9 = { title: (a, p) => `${a} writes from ${p}`,
  eu: ['The landlady has rented me the room with the window that looks onto the police station. She says that this way we all save time.', 'The baker keeps me a loaf. In return I read him the letters from his son, who crossed the border and writes in German so that nobody understands them. Neither does he.', 'They have repaired the bullet holes in the school, all but one. The headmaster says that they ran out of plaster. There were three bags of it in the yard.', 'Today somebody contradicted me in the street, out loud, and went on walking. I had been here for months waiting for that.', 'I have learned to be silent in the language of here. It is the hardest part of the grammar.'],
  me: ['My neighbour asks every morning whether the war comes today. I tell him no. He goes and opens the shop. It is a great deal of responsibility for a no.', 'There is water from four to six. I hold my meetings at half past six: people come washed, and in a better mood.', 'A man brought me the key of a house on the other side of the line. He does not want to go back. He wants me to check that it is locked.', 'The price of bread went up on Monday, and on Tuesday they broke our window. On Wednesday the glazier would not charge me. He had thrown the stone.', 'They have invited me to a wedding. There were officers from both sides, at tables far apart. At midnight somebody put the tables together to have room to dance.'],
  af: ['They have given me the office of the former commissioner. In the drawer there was a map with straight lines, and the ruler.', 'The clerk who stamps the passports of the new country signs every one with his full name. He says that somebody will want to know who it was.', 'It took me two days to reach a village to explain to them what the United Nations are. They listened to me until the end, and asked why we had not come before.', 'The rains have carried off the road. The lorries have stopped, and so have the soldiers. It is the longest truce that we have had, and I signed nothing.', 'The school has forty pupils and one book. They know it so well that they correct the teacher.'],
  as: ['I live above a tailor. He has made uniforms for four armies with the same pattern. He only changes the buttons.', 'I asked for a list of the missing. They brought me a list of those present, and told me to do the subtraction.', 'On market day both sides sell at the same stalls. The rice does not know whose it is, says the woman who weighs it.', 'The ferry crosses even when there is shooting. The boatman whistles twice, and they stop. He does not know who taught them.', 'I have been here long enough for them to complain to me about the noise of the typewriter. I am no longer a guest.'],
  am: ['The colonel received me under the portrait of the president. The nail holes of the three before could still be seen.', 'The banana company has offered me a house with a garden. I have rented one with no garden. Now the peasants come in without wiping their feet, and they talk.', 'The newspaper came out with three columns blank. It is the first issue that everybody has read from beginning to end.', 'A priest rings me when they arrest somebody. He lets it ring twice and hangs up. This month the telephone has been quiet, and I have checked that it works.', 'The general’s wife has asked me for a passport, just in case. I have not told the general. He asked me for another.'],
};

// what became of each envoy: if they never wrote to you, and after each of the two answers
TEXT.after9 = { title: 'Your envoys',
  hammarskjold: ['Kept a book of poems and a clean shirt in the drawer, ready to travel. Nobody ever had to wait for him.', 'Never learned to rest. The light on the thirty-eighth floor was the first thing that the bakers of First Avenue saw.', 'Went back to the mountains every September. He used to say that the hardest treaties had been written there, with no paper.'],
  sandvik: ['Went home to Oslo at sixty and taught mediation. On the first day she made her students be silent for an hour.', 'They offered her the ministry twice more. She kept the three letters together, and answered none of them.', 'Was a minister for four years. The hundred refugees that she took in send her a card every Christmas.'],
  iriarte: ['Was the last to leave every reception, and the first to know who had not come.', 'The dinners became a custom. In ten years they closed more agreements than the room next door, and burned four more curtains.', 'Went on paying for the coffee himself. When he retired, nineteen ambassadors put in the money for another watch.'],
  lacasse: ['Trained observers for eleven years. The first lesson was how to count tanks without looking as if you were counting.', 'Met the colonel in 1969, at a lake in Finland. They caught nothing. They talked about everything else.', 'Kept the four lines of the newspaper in his wallet. He used to say that it was the longest letter he had never sent.'],
  haddad: ['Opened a school near Tripoli with what was left over from three campaigns: tents, blackboards and rice.', 'Her brother teaches at the school that she opened. On the list of twenty-seven names there are nineteen crossed out.', 'Never had any news of her brother. The school that she opened has his name, in three alphabets.'],
  okoro: ['Was a judge in Lagos for twenty years. Nobody ever saw her raise her voice, or change a sentence.', 'In 1964 the law did what the hotel would not. She went to have a coffee there, and left no tip.', 'Never went through that street again. She won eleven cases like that one, for other people.'],
  raman: ['Went back to Madras with two suitcases, one of them full of vaccines. She had to argue at the customs for six hours.', 'The clinic in the basement is still open. On the door there is only a timetable, because she did not want a plaque.', 'Opened a clinic in Madras. It never closed at night. She kept a guard’s cap on the coat rack.'],
  byrne: ['Went back to a farm in Galway. In the village they know that he was abroad, and that it is better not to ask him.', 'The widow sent him a cake every year. He never dared to tell her that he did not like almonds.', 'Learned to keep his hands in his pockets. The journalist died in 1970, and he sent flowers with no name.'],
  kowalska: ['Interpreted at six summits. In her memoirs she says who snored, and nothing more.', 'Changed address four times. She never went back to Warsaw, but on Sundays she cooked as if she had.', 'In 1990 she was shown her file. It had three hundred reports in it, all invented, and all marked as reliable.'],
  hayes: ['Left the bank for good. He used to say that here, too, everybody asked for credit, but at least they said what it was for.', 'The room lost its name in 1973, when the price of oil went up. He unscrewed the plate himself, and kept the screws.', 'The fourteen dollars of the school in Ohio hang in his office. It is the only gift that he put in the accounts twice.'],
  varela: ['Wrote the law on asylum of her country. It is two pages long. She said that the third was for finding excuses.', 'The dictator fell in 1961. Three of the exiles who spoke that day became ministers. The fourth went on protesting.', 'Found the friend from the list in 1962, alive, and with no teeth. They never spoke of that meeting.'],
  fahmy: ['Built two bridges and a well. He is prouder of the well.', 'The last mine of the bank came out in 1959. The football pitch is still there, and one goal is a little crooked.', 'Went on marking circles on maps. In 1960 he went back to the bank at his own expense, and took nine days.'],
  azari: ['Finished her history of the treaties of Persia. It ends in 1957, with a footnote about you.', 'The dispute over the river is still open. Both countries quote her, and neither has invited her.', 'Signed all her later work with her full name, in large letters. The professor from Cambridge never wrote to her again.'],
  aydin: ['Served four more years. He used to say that a good patrol is one of which there is nothing to tell.', 'Went to Gothenburg in 1965. The baker did not let him pay. Now his face can be seen in the photograph.', 'The deserter came out after nine years. Aydın was waiting for him at the gate. They walked to the station without talking.'],
  tekle: ['Flew until his eyes failed him. Afterwards he taught others to land where there was no runway.', 'The plane with six holes is in a museum in Addis Ababa. One of them is uncovered, and there is always a child with a finger in it.', 'Never again asked for permission to go back for somebody. He would tell you when he landed.'],
  mensah: ['Was the first headmistress of a school with four hundred girls. She learned all their names, every year.', 'The medal is still on the table of the staff room. It has a dent from the day that they used it to crack nuts.', 'The pupil who asked about the medal was a minister in 1979. She had one question left, and rang her to ask it.'],
  cooper: ['Recorded nine hundred hours of people who had never spoken into a microphone. He used to erase himself from the tapes.', 'The programme was broadcast every week until 1968. He opened each one with an insult, read slowly.', 'Kept the tape with the quiz show. If you listen carefully, underneath, between two questions, he can still be heard.'],
  khin: ['Went on speaking so softly that people had to come closer. It was the secret, and she never told anybody.', 'Peking came in on 25 October 1971, by the main door. She was in the last row, with a flask of tea.', 'The chair was kept for her in Peking for fourteen years. She went to sit in it in 1971, for one evening.'],
  morita: ['Closed every year’s accounts without a cent astray. In the last ones there is a line that says: coffee, mine.', 'The companies have not charged double since. The ambassador now says good morning to him, first thing.', 'Kept a copy of all the double bills. When he retired, he left them on the desk of the next one, in order.'],
  rahayu: ['Trained two hundred nurses. They all fold blankets in the same way, and that is how they recognise one another.', 'The soldier and the rebel met in 1966, in Marseilles. She was sent a photograph: they are asleep, each in a deckchair.', 'Never again put up two tents. She used to say that canvas does not stop groans, and that it is better to know whose they are.'],
};

// the first words of each delegate when the first agreement has broken, and they meet again
TEXT.back9 = {
  suez: { uk: 'I said goodbye to you in this room. I left my umbrella here, so I must have known.', eg: 'I hung the agreement in my office. Yesterday I took it down. The nail is still there.' },
  budapest: { su: 'We signed out of courtesy. Courtesy has a limit, and it is on the map.' },
  algiers: { fr: 'The Government fell anyway. The new one has sent me too. They say that I know the way.', fln: 'Eleven of those who believed in the first paper are dead. I have come to tell you their names, and then we begin.' },
  nicosia: { uk: 'Last time we divided an island in one morning. This time I have booked the room for the whole week.', gr: 'My people rang the bells for that agreement. You cannot ask them to ring them twice.', tr: 'The street that you gave us had a wall across it on Monday.' },
  damascus: { us: 'The President has asked me what we signed. I had to look for the paper.', su: 'I kept my copy. I have read it aloud to the Americans, slowly, in English.' },
  jakarta: { nl: 'I had already unpacked. My wife has not: she reads the newspapers better than I do.', id: 'They sent us the trees of the first year, sawn. There was no letter with them.' },
};

Object.assign(TEXT.dilemmas, {
});

// ---- the treaty that you write yourself
TEXT.pact = {
  who9: 'Who has to sign', kicker: 'A text of your own', ask: 'What would you write, if nobody asked you to?', needs: () => `${tune.pact_need} signatures needed, out of 7 countries.`,
  of: { tests: ['A pause in the tests', 'The wind does not read maps.', () => `Up to +${tune.pact_worth} peace, and no more nuclear tests.`], papers: ['A paper for whoever flees', 'A person with no papers cannot even be refused.', () => `Up to +${tune.pact_worth} human rights, and +1 every month.`], sea: ['A law for the sea', 'It is most of the world, and there is nobody to call.', () => `Up to +${tune.pact_worth} justice, and +1 every month.`] },
  title: 'Your treaty', signed: (n, of) => `${n} of ${of} signatures`, conds: (n, of) => `${n} of ${of} conditions`, now: 'If it were signed today', waits: 'Has not been asked', wants: 'Asks for', done: d => `In force since ${d}`, tip: 'Who has signed, and what the others ask for', go: 'Go and see them',
  plain: ['Ask for the signature alone', 'The text stays as it is.'], cond: ['Accept the condition', x => `It goes into the treaty: “${x}”`], cut: () => `The treaty is worth ${tune.pact_cut} points less.`, full: () => `The text already has ${tune.pact_max} conditions. It cannot bear another.`,
  mine: { plain: 'I have not come to change a word. I have come for a name.', cond: 'I shall write it in. Read it before you sign.' }, says: { plain: { dry: 'You ask for very little, and it is a great deal. I shall telephone.', warm: 'Leave it with me tonight. I want to read it to my wife.', hard: 'With no conditions. You are either very brave or very tired.' }, cond: { dry: 'Then I have a pen.', warm: 'Then we have a treaty. Come, sit down.', hard: 'Good. Now it is a serious text.' } }, will: m => `${m} signs`,
  after: { tests: 'The meter on the roof has not clicked for weeks. The guard thought that it was broken.', papers: 'A man showed his paper at a border, and the policeman said good morning.', sea: 'Two fishermen have quoted an article of ours to each other. They were wrong about the number.' },
  news: {
    tests: [['Five countries sign against the bomb tests', 'The text fits on one page and has hardly a condition. In Nevada they have sent the cooks home.'], ['Five countries sign against the bomb tests', 'The conditions are longer than the text. All the same, this month nobody is counting down.']],
    papers: [['A paper for those who have no country', 'It is grey, folds in three, and has room for a photograph. The first ones are being printed in Geneva.'], ['A paper for some of those who flee', 'It is grey and folds in three. On the back, in small print, it says who may not have one.']],
    sea: [['The sea has a law', 'Five countries agree on where a coast ends. The captains will have it on board before the end of the year.'], ['The sea has a law, with exceptions', 'Five countries agree on where a coast ends, almost everywhere. The exceptions have a map of their own.']],
  },
  ask9: {
    tests: {
      US: ['We can stop whatever can be measured. What is done underground is our own affair.', 'Underground, tests may go on.'],
      SU: ['We shall sign tonight. But nobody comes to our country to look.', 'Nobody inspects anybody.'],
      UK: ['After September. We have a series that has already been paid for.', 'The United Kingdom begins in October.'],
      FR: ['You ask us to give up something that we have not had yet. You will understand.', 'It does not bind whoever has not tested yet.'],
      SE: ['I would sign now. My Government wants a door, in case the others do not keep it.', 'Whoever wishes may leave after three years.'],
      AU: ['They have tested on our land. Our farmers ask questions. The text had better not ask any.', 'Nothing is said about the places already used.'],
      CU: ['We have no bomb. We have people who disappear. My Government will sign if the text does not look inside.', 'It does not touch what happens inside any country.'],
    },
    papers: {
      US: ['Those who flee from communism, all of them. The others, one at a time.', 'First, those who come from the East.'],
      SU: ['Nobody flees from our countries. There are people who have lost their way. Write that they are to be sent home.', 'Whoever is claimed is sent back.'],
      UK: ['In Hong Kong there are seven hundred thousand. If we give a paper to each of them, the island sinks.', 'Hong Kong is left out.'],
      FR: ['Put any word you like, except one. In Algeria there are no refugees. There are French people who move.', 'The word ‘Algerians’ does not appear.'],
      SE: ['In 1945 I ran a camp. I ask you for nothing. My Government asks for a number.', 'Each country says how many.'],
      AU: ['We want people. We want to choose them.', 'Each country chooses whom it takes.'],
      IQ: ['The Palestinians have been waiting for nine years. I will not have them lost in a general paragraph.', 'The Palestinians, on a separate sheet.'],
    },
    sea: {
      US: ['A sea with laws, very well. Our ships go through all of it, with their guns on board.', 'Warships may pass everywhere.'],
      SU: ['Twelve miles. Not one less. Count them from our coast.', 'Twelve miles, for whoever claims them.'],
      UK: ['Three miles. It is what a cannon could reach in 1702, and we see no reason to hurry.', 'Three miles, for whoever keeps to them.'],
      CO: ['Our neighbours already claim two hundred miles. We do not want to be the only ones who asked first.', 'On the Pacific, two hundred miles.'],
      PH: ['We are seven thousand islands. The water between them is not the sea. It is our streets.', 'The water between islands belongs to them.'],
      CU: ['The men who dive for sponges are from here. The ships that take them away are not.', 'What grows on the sea bed belongs to the nearest coast.'],
      SE: ['The Baltic freezes over. Those who live there know what to do. The others get in the way.', 'In the Baltic, only those who live there decide.'],
    },
  },
};
TEXT.tasks.pact = ['Your treaty', () => 'Ask for the signature.']; TEXT.doing.pact = 'Asking for a signature'; TEXT.talk.of.pact = () => TEXT.pact.title; TEXT.luck.bare = 'no conditions';
TEXT.news.pact_plain = x => `${x.M} signs your treaty, with no conditions.`; TEXT.news.pact_cond = x => `${x.M} signs your treaty, with its condition.`;
TEXT.cause.pact = x => TEXT.pact.of[x][0]; TEXT.notes9.pact = { tests: 'I have signed under five names. Mine is the only one that commands nobody.', papers: 'They have asked me for a sample. I have filled it in with my own name, to see how it looked.', sea: 'I wrote it in an office with no view of the sea. I have gone down to look at the river.' };

// ---- the visits after the first go on with the same conversation; each treaty, each table, has its own last line
TEXT.friend9 = {
  US: [['How was the weekend?', 'I went home. They asked me what I do here. I said that I listen to people. They thought I was ill.'], ['Did you read the book I left you?', 'My son took it. He is nineteen, and he believes every word. I have not told him anything.'], ['And your son?', 'He has enlisted. Now, before I vote, I look at the map twice.'], ['Has he written?', 'About the food. He asks whether you are as serious as you look. I told him that you come even when you want nothing.']],
  SU: [['Shall we go for a walk?', 'If we walk, that is two reports. If we sit, it is one. Sit down.'], ['Do you play chess?', 'I used to. My opponent left in 1937, in the middle of a game. I still remember the position.'], ['I have brought a board.', 'Close the door. No, the bishop goes there. It was his move.'], ['Who was winning?', 'He was. In two moves. It is the first time that I have said it aloud.']],
  UK: [['What is that map on the wall?', 'A line I drew in 1947, in one afternoon. It was very hot. It goes through somebody’s kitchen.'], ['Whose kitchen?', 'They write to me every Christmas. They are always very polite. They ask me whether it is final.'], ['Have you ever answered them?', 'This year. It took me twelve drafts. In the Foreign Office that is called a negotiation.'], ['What do they say?', 'That they have opened a second door. They say that the tea is good on both sides. I had to leave the room.']],
  FR: [['Who are they, in the photograph?', 'Nine of us, on a bridge, in 1944. The one who blinked is me.'], ['What became of them?', 'Three are alive. One is in Algiers, in uniform. We do not write to each other.'], ['Have you written to him?', 'Yesterday. One page. I asked him what he would have said of himself in 1944.'], ['Did he answer?', 'He has sent me back the photograph. His copy. On the back he has written: “I do not know.”']],
  CN: [['Where are you from?', 'From a city where I cannot go. There is a persimmon tree in the yard. This month they are ripe.'], ['And the tree?', 'A cousin writes to me from Hong Kong. They have pulled down the wall, not the tree.'], ['Do you have any news of your mother?', 'She is alive. A bank clerk in Zurich told me. He was not supposed to.'], ['What is in the box?', 'Three persimmons. They took two months to arrive, and they are rotten. Nobody has ever given me anything better.']],
};
TEXT.pact.sign9 = {
  US: 'With no conditions. My lawyers will need a week to believe it. Give me the pen before they come in.',
  SU: 'I have looked for the trap for two days. There is none. That is what worries me.',
  UK: 'One page, and one can understand it. London will not know where to file it.',
  FR: 'I shall say in Paris that I read it badly. Leave it there.',
  SE: 'My Government will ask what we get out of it. I shall say: this.',
  AU: 'The farmers will like it. That is not usual, with a paper from here.',
  CU: 'It is well written! Did you do it yourself? One can tell. Lend me your pen.',
  CO: 'I would have put one more comma. The rest, I sign.',
  PH: 'I have signed two surrenders. It is good to sign something else.',
  IQ: 'Read it to me once more, slowly. Yes. I wanted to hear how it sounded in this room.',
};
TEXT.end9 = {
  accord: {
    suez: 'they have signed on the bridge of a dredger, because neither side wanted to go ashore. {A} held the ink.',
    budapest: 'they have signed. {A} asked for a minute’s silence, and it lasted for four.',
    algiers: 'they have signed without looking at each other. On the way out, one held the door for the other. {A} has it in the minutes.',
    nicosia: 'three signatures, in three alphabets. {A} sends you the text, and asks that nobody correct an accent.',
    damascus: 'they have signed at the hour when the hotel serves breakfast. {A} says that nobody had asked for the bill.',
    jakarta: 'they have signed with the windows open, for the heat. {A} says that it was raining, and that nobody minded.',
  },
  truce: {
    suez: 'they sign, and the guns stop. {A} heard the first ship’s horn at six in the morning.',
    budapest: 'they sign, and the guns stop. {A} says that the trams were running before the ink was dry.',
    algiers: 'they sign, and the guns stop. {A} has not slept for three days, and cannot now either.',
    nicosia: 'they sign, and the guns stop. {A} walked across the town from one end to the other, to make sure.',
    damascus: 'they sign, and the guns stop. {A} says that in the bazaar they had never quite closed.',
    jakarta: 'they sign, and the guns stop. {A} says that the news will take four days to reach some of the islands.',
  },
  left: {
    suez: 'they get up without signing. {A} has kept the two nameplates, in case.',
    budapest: 'they get up without signing. The chair that was empty is still empty. {A} was the last to leave.',
    algiers: 'they get up without signing. {A} says that it was one word, and that it was not a long one.',
    nicosia: 'they get up without signing, one after another. {A} stayed until they put out the lights.',
    damascus: 'they get up without signing. They had shaken hands on arriving. {A} says that this time they did not.',
    jakarta: 'they get up without signing. {A} says that each one thought the other would call them back.',
  },
  pause: {
    suez: 'the talks go on next month. {A} keeps the draft, and the key of the room.',
    budapest: 'the talks go on next month. {A} has left the tea paid.',
    algiers: 'the talks go on next month. Officially, {A} has been on holiday.',
    nicosia: 'the talks go on next month. {A} has three drafts, and they do not agree.',
    damascus: 'the talks go on next month. They have asked {A} to book the same table.',
    jakarta: 'the talks go on next month. {A} says that both of them left their hats.',
  },
};
{
  const say = (k, x) => `${x.C}: ${TEXT.end9[k][x.crisis].replace('{A}', x.A)}`, N = TEXT.news;
  N.accord = x => say(x.war === 0 ? 'truce' : 'accord', x); N.table_left = x => say('left', x); N.table_pause = x => say('pause', x);
}
TEXT.pact.asked10 = 'Twenty-two scientists meet in Canada and ask that nobody ever makes another bomb. Some of them made the first ones.';
// the last page of the report. Every paragraph: what happened, and the two ways to end it
TEXT.cause.last9 = () => 'The last page of the report';
TEXT.last9 = {
  tab: 'The last page', head: 'Introduction to the annual report', count: n => `Paragraph ${n} of 3`, ask: ['What worked', 'What did not', 'Whoever comes after'],
  good: {
    suez: ['The question of the canal was settled at a table.', 'The two men who did it were shouted at when they got home.', 'The names of the pilots who took the first ship through are in the annex.'],
    budapest: ['In Vienna we signed an agreement about Hungary.', 'There was an empty chair at that table. It should be in the minutes.', 'Since then, there have been trains across that border in both directions.'],
    algiers: ['France and the Algerians agreed on a date.', 'Each of them still denies having been in Rome.', 'I have been asked in a village what people wear to vote.'],
    nicosia: ['The agreement on Cyprus has three signatures.', 'The market in Nicosia sells to both sides of the street again.', 'Nobody got the island they wanted. Everybody has one to live on.'],
    damascus: ['There was no war in Syria.', 'Nobody thanks you for a war that did not happen. I recommend it all the same.', 'It was agreed without Syria in the room. That must not become a habit.'],
    jakarta: ['The Netherlands and Indonesia have signed about New Guinea.', 'Nobody has yet asked the people who live there.', 'They shared a pen. It is the first thing they have shared in eight years.'],
    pact: ['There is a treaty that no government had asked for.', 'The first signature was the hardest. The others only wanted not to be first.', 'It is two pages long, and it can be read aloud.'],
    none: ['This year I cannot report one agreement that holds.', 'I ask to be judged for it.', 'I can report the conversations. In some of them, somebody listened.'],
  },
  bad: {
    died: [n => `${n} did not come back.`, 'The report has a column for losses. It does not fit there.', 'Somebody took the next plane and finished the work. I did not have to ask.'],
    war: [c => `There was a war over ${c}.`, 'The telegram that warned us is printed in full, with its date.', 'I read the telegram that warned us, and I left it for Monday. It is my name on this page.'],
    broken: [c => `The agreement on ${c} was broken.`, 'The page with the signatures is printed here, so that they can be read again.', 'An agreement can be signed twice. The chairs are still there.'],
    mended: [c => `The agreement on ${c} was broken, and signed again.`, 'The two pages of signatures are printed side by side. Only the dates have changed.', 'The second time, everybody arrived early.'],
    missed: [c => `${c} asked us for help, and nobody went.`, 'Their letter has a date. So has this page.', 'It was a matter of one aeroplane. I ask the Assembly for one aeroplane.'],
    veto: [c => `The text on ${c} was vetoed.`, 'The Charter gives the right to do it. It also gives me the right to write it down.', 'The next one will have a line less, and a vote more.'],
    none: ['This year everybody we sent came home.', 'I write it here because it will not be in any newspaper.', 'It was good work. It was also luck, and the budget should not count on it.'],
  },
  next: {
    stay: ['The Council has asked me to stay.', 'I have asked for the same desk, and for one more chair on the other side of it.', 'I still do not know how it is done. I know better whom to ask.'],
    leave: ['In April somebody else will read this page at my desk.', 'Begin with whoever has not telephoned.', 'When both sides complain about you, go on.'],
  },
};
TEXT.pact.force = 'in force';
TEXT.outOf9 = 'of';
Object.assign(TEXT.end, { rewind: d => `Go back to ${d.replace(/ \d+$/, '')}`, anew: 'Start again' }); TEXT.end.sheet.backs = n => n === 1 ? 'Went back once' : `Went back ${n} times`;
TEXT.situation.broke9 = 'The agreement has just broken. Nothing will get worse before the end of the month.';
TEXT.edge9 = { war: 'World tension reaches its limit: it is war.', legit: 'You are left with none: your term is over.' };
// the same year told a second time: other true stories of 1956 and 1957, and other words for the crises and the agencies. The first game never uses them
TEXT.second = {
  world: {
    2: ['Montgomery’s buses', 'The Supreme Court says that black and white passengers may sit together on the buses of Montgomery, Alabama. The boycott is eleven months old.'],
    3: ['The last day in Melbourne', 'The Games end with all the athletes mixed together, and not country by country. An apprentice carpenter had suggested it in a letter.'],
    4: ['The Saar changes country', 'On 1 January the Saar leaves French control and joins West Germany. People voted, nobody fired a shot, and for now they still pay in francs.'],
    5: ['A new minister in Moscow', 'Andrei Gromyko is the new Soviet foreign minister. The Council remembers him well: he vetoed more than twenty texts there.'],
    6: ['Customs seizes a book of poems', 'San Francisco customs holds back 520 copies of Howl, by Allen Ginsberg. The man in charge says that he would not want children to find it.'],
    7: ['Eighteen physicists say no', 'Eighteen German physicists, Otto Hahn and Werner Heisenberg among them, declare that they will not work on any atomic weapon.'],
    8: ['The embassy in Taipei', 'A court martial acquits an American sergeant who killed a man in Taipei. The next day a crowd wrecks the American embassy.'],
    9: ['Tobacco', 'Britain’s Medical Research Council says that smoking causes lung cancer. The manufacturers answer that this is a matter of opinion.'],
    10: ['Althea Gibson wins Wimbledon', 'She is the first black player to win it, and the Queen hands her the trophy. Seven years ago she was the first one ever invited to the American championships.'],
    11: ['Twenty-four hours standing', 'Senator Strom Thurmond speaks for twenty-four hours and eighteen minutes against a civil rights bill. The Senate passes it anyway.'],
    12: ['The Wolfenden report', 'A British committee recommends that homosexuality between adults should no longer be a crime. The government welcomes the report, and promises nothing.'],
    13: ['Nobel Peace Prize for Lester Pearson', 'It goes to the Canadian who proposed putting United Nations soldiers between two armies. A year ago nobody had tried it.'],
    14: ['The guests at Apalachin', 'Police stop some sixty well-dressed men at a country house in New York State. They all say that they came to visit a sick friend.'],
    15: ['Camus in Stockholm', 'Albert Camus, born in Algeria, has gone there for the Nobel Prize. At a talk with students, somebody asks him about Algeria. He answers that he believes in justice, but will defend his mother first.'],
  },
  born: {
    suez: ['The canal has a new owner', 'Egypt now collects the tolls. London and Paris have called up their reservists, and the fleet will land within weeks.'],
    budapest: ['Stalin’s statue comes down in Budapest', 'Only the boots are left on the pedestal. There are Soviet tanks in the streets, and we have no one there who can count them.'],
    algiers: ['Shutters down in Algiers', 'For eight days no shop has opened in the Casbah. Soldiers pull the shutters off with lorries, and Paris will veto any criticism.'],
    nicosia: ['Paint and curfew in Cyprus', 'Every night a word appears on the walls, and every morning soldiers make the neighbours scrub it off. The Greeks write union; the Turks, partition.'],
    damascus: ['Syria hands out rifles', 'Damascus gives rifles to civilians and digs trenches. Across the border is the Turkish army. Washington stands behind it, and Moscow threatens it.'],
    jakarta: ['Another no from The Hague', 'Indonesia claims western New Guinea once more, and once more the Dutch refuse. The Dutch shops wake up covered in slogans.'],
  },
  ag: {
    untso: ['Unarmed, with binoculars', 'A dozen officers from six armies go up to the observation posts in Jerusalem. They have a telephone, a notebook and no weapons.'],
    panel: ['A list of patient people', 'Judges and retired diplomats agree to be called at any hour. The list is in a drawer at the United Nations, by country and by language.'],
    field: ['White jeeps leave Geneva by train', 'Forty jeeps painted white are on their way to the crisis zones. The drivers have orders never to overtake an army column.'],
    unef: ['Where the blue helmets come from', 'There were not enough blue berets for everybody, so American helmets have been painted. Ten countries will keep soldiers ready to wear them.'],
    disarm: ['Five men and a green table in London', 'The disarmament talks begin again. The first morning goes on the agenda. Nobody has walked out, and they meet again tomorrow.'],
    iaea: ['Somebody to count the uranium', 'The new agency in Vienna has its first inspectors. They travel with scales, seals and lead gloves.'],
    unhcr: ['A bed and a paper, in Austria', 'The camps will stay open. Each family is given a stove, blankets and a document with its name spelled right.'],
    unicef: ['Milk by the ton', 'Dairies in Denmark and Canada send powdered milk to Copenhagen. Every tin says, in three languages, how much water to add.'],
    who: ['War on the mosquito', 'Teams from the World Health Organization spray house by house, and chalk the date on every door.'],
    fao: ['Grain that cannot be sold', 'Rome puts part of the harvest aside. It can only leave the silo when a country says that it has nothing to eat.'],
    radio: ['A microphone in every crisis', 'UN Radio sends out correspondents with ten-kilo recorders. What they record will be heard the same week, in twenty-five languages.'],
    chr: ['They will ask the neighbours', 'When the fighting ends in a city, the human rights commission will go there to listen. The first rule is to talk to people with no officer in the room.'],
    trustee: ['Petitions under a tree', 'A UN mission listens to the villages of Tanganyika. Some people have walked for two days to hand over a sheet of paper.'],
    ilc: ['Why did you say no?', 'The jurists want whoever uses the veto to write down the reasons. Nobody has voted against it, and nobody has said that they will do it.'],
    fourth: ['More chairs for the committee on the colonies', 'It has had to move to a larger room. The delegates who used to listen from the back now sit at the table.'],
    uniting: ['A door beside the veto', 'When a veto stops the Council, the Assembly can be called within a day. The telegrams are already written, without the date.'],
    ecosoc: ['Eighteen votes, all alike', 'In the economic council nobody can stop a text alone. Small countries have begun to send their best people there.'],
    icj: ['Fifteen judges will read the texts', 'The Council can ask The Hague whether what it is about to vote on respects the law. The judges take their time, and note down who disagrees.'],
    unta: ['Wanted: people who can dig a well', 'Thirty countries have sent a list of what they need. Nearly all ask for water, teachers and somebody who can mend a tractor.'],
    contrib: ['Who has paid', 'The list hangs in the delegates’ corridor, typed and in alphabetical order. Two ambassadors have asked when it will be taken down.'],
    ece: ['One price for coal', 'In Geneva, delegates from both halves of Europe agree on coal, and on the width of a goods wagon. They have talked of nothing else.'],
    unesco: ['Envoys go back to school', 'In Paris, UN staff learn how people greet, how they bargain and what must not be said in eleven countries.'],
    icao: ['A seat on every flight', 'Every airline will hold one seat for the United Nations until ten minutes before take-off.'],
    bank: ['Washington lends for peace', 'The World Bank used to lend for dams and railways. Now it will also lend so that some soldiers do not shoot.'],
  },
};
// the letters that every game must send (each crisis about to burn or nearly over, and the four of the year) have a second one, for whoever has read the first
Object.assign(TEXT.dilemmas, {
  hot2_suez: ['The pilots have left the Canal', 'The British and French pilots have gone home. Egypt guides the ships with a few men who have not slept. One ship aground would give London its reason.', ['Pay for pilots from neutral countries', 'Say in public that the Canal works']],
  cool2_suez: ['The statue at Port Said', 'It is the Frenchman who dug the Canal, and a crowd wants to pull him down. Paris asks for him back, in one piece.', ['Ship the statue to France', 'Leave it to the city']],
  hot2_budapest: ['A minister in an embassy', 'A Hungarian minister has taken shelter in the Yugoslav embassy. Moscow promises him a safe journey home, and asks you to say that the promise is good.', ['Say that it is good', 'Say that you cannot know']],
  cool2_budapest: ['Eight empty chairs', 'The university is open again. In the first class there are eight empty chairs, and the students will not let anybody move them. You are invited to visit.', ['Go, and leave the chairs where they are', 'Put the visit off']],
  hot2_algiers: ['A bomb in a café', 'It was found in time, under a table of students. The general wants you to condemn it. A lawyer asks about the houses that the army blew up last week.', ['Condemn both things', 'Condemn the bomb']],
  cool2_algiers: ['The first lesson', 'Both sides want the schools open. They cannot agree on the language of the first lesson, and they ask you to decide, so that they can blame you.', ['Arabic first', 'Both, on alternate days']],
  hot2_nicosia: ['A sentence for Friday', 'A boy of nineteen was carrying a rifle, and he will be hanged on Friday. London says that the law is the law. Nobody in Cyprus talks of anything else.', ['Ask for his life in public', 'Telephone London tonight']],
  cool2_nicosia: ['A football match', 'The Greek and the Turkish clubs have not played each other for two years. They would play on Sunday, if the referee comes from the United Nations.', ['Send a referee, and pay for the ground', 'Go yourself, and sit between them']],
  hot2_jakarta: ['The ships that carry the rice', 'The Dutch shipping line is leaving with its whole fleet. Without it, hundreds of islands have neither rice nor post.', ['Charter ships for a month', 'Ask the Dutch crews to stay']],
  cool2_jakarta: ['Villages with no name', 'A Dutch surveyor sends you his maps of New Guinea. Half of the villages have no name, because nobody asked for it.', ['Send somebody to ask', 'Use the maps as they are']],
  hot2_damascus: ['The day of the manoeuvres', 'Ankara has told you in private which day its army will move. If Damascus finds out that you knew, it will not trust you again.', ['Tell Damascus', 'Ask Ankara to change the day']],
  cool2_damascus: ['Forty thousand sheep', 'Every winter they cross the border to find grass. This year there are mines on the way, and the shepherds ask who will take them out.', ['Pay for the work', 'Ask both armies to do it together']],
  money2: ['Moscow offers to pay', 'The Soviet Union will pay what it owes, all at once, on condition that none of it is spent on Hungary.', ['Take the money', 'Refuse the condition']],
  algiers2: ['A chair for one afternoon', 'The Algerians have no seat in the Assembly. Cairo will lend them its own for one speech. The French ambassador says that he will leave the hall.', ['Allow it', 'Do not allow it']],
  hungary2: ['Who speaks for Hungary', 'The new government has sent its delegates. Many countries doubt that they represent anybody. Moscow asks you to accept their papers and say nothing.', ['Leave the papers unanswered', 'Accept them']],
  canal2: ['Eleven men in a tugboat', 'The divers have found them at the bottom of the Canal. They wear no uniform, and Cairo and London both claim them.', ['Bury them together, with no flag', 'Let each country take its own']],
});
// one evening of the Council with more than one text adopted is one piece of news, not three
TEXT.front.several = [n => `Council adopts ${['two', 'three', 'four', 'five', 'six'][n - 2]} texts`, l => l.map(([k, n], i) => `${TEXT.topic[k]}, ${n}${i ? '' : ' in favour'}.`).join(' ')];
// ---- the last front page: a headline taken from what happened in this game
TEXT.last10 = { n: ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'],
  burning: (c, n) => n < 2 ? ['The war that nobody stopped', `${c} is still at war. The Secretary-General closes the report and leaves the file open.`] : [`${TEXT.last10.n[n]} wars are still burning`, `${c}. The resolutions are in the archive, and the dead have not been counted yet.`],
  died: (n, p, d) => ['The desk that nobody has cleared', `${n} died in ${p} in ${d}. The flags were at half mast for one day. On the thirty-eighth floor the lamp is still on the desk.`],
  twice: (c, m) => ['Signed, broken and signed again', `The agreement on ${c} broke after ${m === 1 ? 'a month' : `${m} months`}, and the same people sat down again at the same table. The second one holds.`],
  truce: (c, d) => ['A war that stopped', `Nobody has fired in ${c} since ${d}. The agreement came late, and it came.`],
  quiet: n => ['The wars that did not happen', `${TEXT.last10.n[n]} crises in fifteen months, and not one of them will have a chapter in the history books. That was the work.`],
  tests: d => ['No bomb in the sky', `The pause in nuclear tests has held since ${d}. In Nevada and in Kazakhstan the towers are still standing.`],
  papers: d => ['A paper for those who have none', `One sheet, the same in every country. Since ${d} whoever flees can show it at any border.`],
  sea: d => ['The sea has a law', `Since ${d} fishing boats and cruisers obey the same page. The sea belongs to nobody, and now it is written down.`],
  term: n => ['Five more years', `${n} of the eleven members of the Council want the Secretary-General to stay. They signed it in the corridor, between two meetings.`],
  peace: () => ['The schools are open again', 'They have opened in the places where the envoys went. Nobody there knows the name of the Secretary-General.'],
  rights: () => ['The names are written down', 'The prisoners, the refugees and the missing have a file in New York, with a name on it. Before, there was only a number.'],
  justice: () => ['The small countries know the way', 'Delegations that used to wait in the corridor now ask for the floor. The great powers have put on their headphones.'],
  common: () => ['They disagree, and they stay in the room', 'Fifteen months ago they answered one another with communiqués. Now they argue at the same table, and nobody gets up.'],
};
// the same people at the same six tables, with other words, for whoever has already heard the first ones
TEXT.second.table = {
  suez: { open: 'Ismailia. From the window of the pilots’ room you can see the canal. Nothing has passed since this morning.', sides: {
    uk: { hi: 'I learned Arabic in this town. I should prefer it if you did not mention that in the minutes.', sign: 'It is not a victory. I shall ask them to look for that word in another document.', up: 'I have nothing else in my briefcase.', why: ['It took a stroke of a pen to take it. London wants to know what another stroke could take.', 'I have watched us leave Delhi and Jerusalem. Both times we were in a hurry, and both times it burned.', 'The clerks of the Company have not been paid since July. Some of them are standing at that door.', 'My brother was on a convoy. He used to say that the sea belongs to whoever is on it that night.'] },
    eg: { hi: 'They said that without their pilots we would sink a ship a day. We have passed two thousand.', sign: 'My daughter will read this at school. I can explain every line to her.', up: 'The lamps of the canal are lit. I must go and see to them.', why: ['When I was a boy there was a sign on that beach. It said who could swim.', 'A sergeant has my mother’s house. He waters the plants, she says. It is still her house.', 'The Company never paid for the hospital. We shall pay for the hospital first.', 'My son is in the Sinai. Do not ask me to wave at that flag.'] } } },
  budapest: { open: 'Vienna. Somebody has set the table for three. The waiter asks if the third person is late.', sides: {
    su: { hi: 'I have twenty minutes. The weather in Budapest is good, I am told.', sign: 'I shall say that I found you reasonable. For your sake, do not repeat it.', up: 'My coat, please.', why: ['In 1942 they came to Voronezh, Hungarians, with the others. I was there. You were not.', 'There is a law, and there is a judge. I did not choose the judge.', 'If the door is open in Budapest, somebody will try the handle in Warsaw.', 'A man in Moscow will look for one word on this page. I know which one. So do you.'] },
    hu: { r: 'What we have been told in the camps in Austria.', why: ['“They sleep in my classroom. They have burned the desks to keep warm.” A teacher, at Eisenstadt.', '“He went out to look for bread, and his name is on a list.” A mother, at Traiskirchen.', '“My husband has the tickets. He is on the other side.” A woman with two children, at Andau.', '“In the newspaper it says that we were not there.” A printer, at Eisenstadt.'] } } },
  algiers: { open: 'Rome. The bookseller has left them the key and a bottle of water. There are two glasses, and nobody has touched them.', sides: {
    fr: { hi: 'They hid me in Constantine for a year, during the war. There was a garden. Let us begin before I remember it.', sign: 'They will call me a traitor on a Tuesday, and a statesman ten years later. I may not live ten years.', up: 'The bookshop closes at midnight. So do I.', why: ['Three departments with their number on the registration plates. That is how small it looks, and how large it is.', 'The generals want a trial. If there is an amnesty, somebody will ask about the generals.', 'I cannot tell a mother in Lyon that we stopped first.', 'I can say it here. I cannot say it standing up, in the Chamber, with the microphones on.'] },
    fln: { hi: 'I make cough syrup. Six years ago nobody would have asked me to sign anything.', sign: 'My father could not write. I shall sign slowly.', up: 'My train leaves early. It is not the one that you think.', why: ['On my papers it says “French Muslim”. I have looked for that country on the map.', 'They read the names out at dawn. The whole prison sings, so that nobody dies in silence.', 'We stopped once, on the eighth of May. They were still shooting on the tenth.', 'I do not ask you for the result. I ask you to count.'] } } },
  nicosia: { open: 'Nicosia. The hotel has moved the three tables closer together. During the night somebody has moved them apart again.', sides: {
    uk: { hi: 'I have planted roses at Government House. It seems that I shall not see them.', sign: 'I shall send it tonight, before anybody in London wakes up.', up: 'Curfew is at six. It applies to me too.', why: ['I have given back three islands in my life. Nobody has ever written to say how they are.', 'You may have the beaches. We should like to keep the two runways.', 'Last week a policeman was killed by the man who used to sell him tobacco. Tell me who is to guard whom.', 'He is an intelligent man, and he has had a year to think of what he will say to me.'] },
    gr: { hi: 'My clients are the dead of the last two years. They are very patient clients.', sign: 'I shall read it aloud in the church, all of it, also the bad part.', up: 'I have a funeral at five.', why: ['They have hanged a boy of nineteen for a rifle. After that it is difficult to talk of commas.', 'From those runways they bombed Egypt. The people under the bombers are ours.', 'I defended Turks in this city before I was a politician. I never needed two codes of law.', 'You ask the flock for peace, and you keep the shepherd on a rock in the ocean.'] },
    tr: { hi: 'I have been a judge for thirty years. I have learned to look at who is not in the room.', sign: 'I have signed heavier sentences than this one, and slept worse.', up: 'I shall wait downstairs. I know how to wait.', why: ['A majority is a fine thing, when you are in it.', 'The soldiers are not our friends. But when they are on the corner, my cousin goes out to buy bread.', 'I do not ask for a favour. I ask for a door that locks from the inside.', 'He will be met at the harbour with flags. Look at who closes the shutters that day.'] } } },
  damascus: { open: 'Geneva. In the corridor the Syrian delegate has taken off his coat. He has asked for a chair and a newspaper.', sides: {
    us: { hi: 'I had a good friend in Damascus. They gave him two days to pack.', sign: 'It has no villain in it. The press will not know where to put it.', up: 'I am going to telephone. You can guess what I shall say.', why: ['Our ally sees Russian tanks from the window. I cannot tell him to draw the curtains.', 'It began with rifles in Cairo too, and a very friendly handshake.', 'They call them engineers. We have engineers like those.', 'I am asked for a government that will still be there on Monday.'] },
    su: { hi: 'We are two countries that are not Syria. It is a good beginning for a talk about Syria.', sign: 'I will sign with your pen. Mine is needed in Moscow.', up: 'You will read what we think. In all the newspapers at once.', why: ['From Aleppo you can hear their engines. From New York, it seems, you cannot.', 'You sell and we sell. The difference is that we send the invoice.', 'If ours go home, whose will be in the hotel the following week?', 'It is not a government that I would choose. That is why nobody can say that I chose it.'] } } },
  jakarta: { open: 'Jakarta. They have asked each other about a school, a baker and a tram line. Neither has asked about 1945.', sides: {
    nl: { hi: 'My parents are buried forty miles from here. I would like to be able to come back.', sign: 'I will be the last one to have signed anything in this city. Somebody had to be.', up: 'I shall walk to the harbour. I know the way.', why: ['The Hague talks of principles. There is a minister who has the map in his bedroom.', 'My cook had shares in the tramway. She is as Indonesian as you like.', 'Their children do not speak Dutch at home. They were told to pack, in Dutch.', 'A teacher in Hollandia taught his pupils the word “later”. I would like it to have a date.'] },
    id: { hi: 'He asked me about the baker. I did not tell him what happened to the baker.', sign: 'My men will ask me what it was for. I have kept a sentence for them.', up: 'I have waited in worse places than this one.', why: ['From Sabang to Merauke. We sang it before we had a country.', 'I was a clerk in one of those companies. I had to go in through the kitchen.', 'I have nothing against them. I had nothing against them in 1945.', 'If they vote, let them vote on everything. On the Dutch as well.'] } } },
};
// the last page of the report, written a second time
TEXT.second.last9 = {
  good: {
    suez: ['Ships go through the canal again.', 'It took one table and four meals. By the last one they were passing each other the salt.', 'A fisherman in Port Said has his boat back. He asked me to put it in writing.'],
    budapest: ['There is an agreement on Hungary, with one signature missing.', 'I signed below the empty space. I did not fill it.', 'The lights are on again in the houses by the river. I asked for that before anything else.'],
    algiers: ['There is a paper that says when the shooting stops in Algeria.', 'They wrote it by hand, one line each, because neither trusted the other’s typewriter.', 'It has a date in it. A people can be asked to wait, if there is a date.'],
    nicosia: ['Cyprus was agreed by the three who wanted it.', 'A schoolteacher has opened her class to both quarters. Eleven children came.', 'The curfew has been lifted. In the evening you can hear the cafés.'],
    damascus: ['The question of Syria was settled on paper, in Geneva.', 'On both sides of that border the harvest is in. It is what I had asked for.', 'Each side has had to write down how many it had sent. Now it is written.'],
    jakarta: ['There is an agreement on New Guinea, and it was signed in Jakarta.', 'I have asked for it to be read aloud in the villages of the forest, in their own languages.', 'They spoke in the language of the street where they were both born. The interpreter had the day off.'],
    pact: ['We proposed a text of our own, and it has become law.', 'It was read in twelve capitals, and each of them believes that it won.', 'From now on, whoever breaks it will at least have to explain why.'],
    none: ['I have no agreement to put on this page.', 'I leave the space blank, so that it can be seen.', 'I have the telephone numbers of everybody who should sign one. They answer.'],
  },
  bad: {
    died: [n => `I sent ${n}, and I should not have.`, 'I have written to the family. It is the only page of the year that I wrote by hand.', 'There is a road there that was closed, and it is open. It has that name.'],
    war: [c => `We did not stop the war over ${c} in time.`, 'I have asked for the dead of both sides to be counted in the same column.', 'In every capital they had read the same report. Next year we should read it together.'],
    broken: [c => `What we signed on ${c} did not last.`, 'Whoever broke it is named on page four. It took a week of arguments to keep that name.', 'We guarded the text, and not the street. Next time, the street.'],
    mended: [c => `We signed twice on ${c}.`, 'The first text is printed too, with the line that broke underlined.', 'A signature is only the first day. I had to learn it with this one.'],
    missed: [c => `The request from ${c} was still on my desk when it was too late.`, 'It had the right stamps. We were waiting for one more.', 'They managed without us. They tell me so without reproach, and that is worse.'],
    veto: [c => `One hand stopped the text on ${c}.`, 'The text is printed in the annex, so that people can see what was refused.', 'The hand that stopped it has telephoned since. We have started on another draft.'],
    none: ['No plane of ours came back with an empty seat.', 'I know the names of all of them, and I have said them aloud tonight.', 'We were lent guards, drivers and a doctor by people who did not have enough.'],
  },
  next: {
    stay: ['I shall be here next year.', 'I would like to begin by going to see those who voted against me.', 'I have kept one drawer empty, for whatever nobody has yet thought of.'],
    leave: ['I hand over the office with the lamp on.', 'In the second drawer there are the letters without an answer. They are the important ones.', 'Eat with them before you talk to them. It is not in the Charter, and it works.'],
  },
};
TEXT.end.held9 = (c, r, n) => `${n > 1 ? `The wars over ${c} are` : `The war over ${c} is`} still open. In that case the rating cannot be higher than \u201c${r}\u201d.`;
// the letters that arrive when the last month is over
TEXT.post9 = { tab: 'January post', say: stay => stay ? 'They have come because of what you signed and what you answered. They are the first ones of your second term.' : 'They have come because of what you signed and what you answered. Somebody else will open them.' };
TEXT.tabs9 = { last: 'The report', five: 'Your envoys', real: 'Real history', record: 'Record' };
// the ground a second time: what the envoy says on going back to the same place for the same work, and other last words
// an envoy who cannot be sent anywhere this month, and the way out: [what is said, what the button says]
TEXT.bound9 = { rep: n => [`${n} is a representative, and stays in one place.`, 'End the posting'], seat: (n, k) => [`${n} is at the table: ${k}.`, 'Back to the table'] };
TEXT.accords.chequeTip = 'From New York, without sending anybody.';

// August 1957: the first missile between continents, in the paper
TEXT.missile9 = ['A missile that crosses oceans', 'Moscow says that it has tested one that can reach any point on Earth. The New York evening papers print a map with circles.'];

// an order is carried out at once, and the envoy is taken until the month passes
TEXT.did9 = (n, what) => `${n} has already acted this month. ${what}.`; TEXT.act.done9 = 'Has already acted this month'; TEXT.doing.arrived9 = 'Has arrived'; TEXT.doing.done9 = 'Done';
TEXT.news.arrived9 = x => `${x.A} is now in ${x.P}, and can act there next month.`;
// the panel of matters in hand
TEXT.side = { title: 'Matters in hand', less: 'Fold away', more: 'Open the panel', plot: 'You have been told this in private. If nobody goes to talk, it happens when the month ends.', good: 'You have been told this in private. It happens when the month ends, and it helps you.', need: 'Governments that want somebody from the United Nations there.', arms: d => `Planned for ${d}. World tension rises by 1, unless both are on warm terms with you.`, word: 'What you gave your word for. Breaking it costs you their trust.', deal: 'They weaken when somebody acts against them, most of all in quiet months. At zero, the crisis is back.', signs: 'See the signatures', weak: l => `Very weak: ${l}`, hit9: l => `Under attack: ${l}`, firm: 'They all hold', state: (n, hit) => hit ? 'Under attack' : n <= 1 ? 'Close to breaking' : n === 2 ? 'Fragile' : 'Holds' };

TEXT.creds.years9 = '$1s';
TEXT.stake9 = 'If it works';
TEXT.last9.un = ['United Nations', 'General Assembly', 'General distribution'];
TEXT.pact.title9 = 'Treaty open for signature';
TEXT.table.gave9 = 'What it brings';
TEXT.act.never9 = 'Too far: the term ends'; TEXT.act.far9 = 'Too far. Your term ends this month, before anyone gets there.';
Object.assign(TEXT.side, { crises: 'Crises', crisisHow: 'Click one to see what is happening and what you can do.', there: n => `${n} is working there` });
Object.assign(TEXT.result, { calm9: (a, b) => `The mission calms the crisis: ${a}% \u2192 ${b}%`, ready9: n => `Next UN mission here: +${n} strength` });
TEXT.situation.night9 = n => `+${n} this month`;
// how each ambassador receives you when you come back
TEXT.hail9 = { US: { back: ['Close the door, please. Now, what is it this time?', 'I was about to telephone you. That saves us both a call.'], warm: ['I told the President you would come. He said to give you as long as you need.'], cold: ['Sit down. I am asked every morning what your office is for, and today I had no answer.'] },
  SU: { back: ['I have your papers from last time. I have underlined four words.', 'Moscow asks why you come so often. I said that you like the tea.'], warm: ['You keep your appointments and you do not raise your voice. In Moscow that has been noted. Sit down.'], cold: ['The tea is cold. So are my instructions.'] },
  UK: { back: ['Ah. I had rather expected you on Thursday. No matter, sit down.', 'I have fifteen minutes and a very long telegram. Which would you like first?'], warm: ['My wife says I speak of you at breakfast. Kindly, I should add.'], cold: ['London has used the word “unhelpful”. We do not use it lightly.'] },
  FR: { back: ['Sit down. I have slept four hours, so please be clear.', 'You have not given up. Good. I would have thought less of you.'], warm: ['For once Paris does not contradict me when I defend you. Sit down.'], cold: ['My minister has asked me to be brief with you. So: no. Now you may begin.'] },
  CN: { back: ['The lift is not working again. Thank you for taking the stairs.', 'I have moved your chair to the window. One hears the street less.'], warm: ['Few people come back here when they need nothing. Please, sit.'], cold: ['I have been told to receive you standing. Forgive me.'] },
  CU: { back: ['I am writing four lines to a dead friend. Sit down, he can wait.', 'At last, somebody who does not come to read me a list!'], warm: ['Today you do not pay for the coffee, and tomorrow neither.'], cold: ['I wrote something kind about you once. I have it here, and I have crossed it out.'] },
  PE: { back: ['Your second paragraph and your fifth do not agree with each other. Sit down.', 'I was a judge for eleven years. I know the face of somebody who comes to appeal.'], warm: ['I have quoted you to my students. They took notes, which is rare.'], cold: ['I have written down my objections. There are nine. I shall read them all.'] },
  BE: { back: ['You are thinner. Is nobody feeding you in that building?', 'I have twenty minutes before a dinner I would gladly miss.'], warm: ['I raised my glass to you on Sunday. My guests had to ask who you were, and I told them at length.'], cold: ['I shall send for coffee, because one must. It will not be a pleasant coffee.'] },
  YU: { back: ['Speak low. The wall on that side belongs to somebody else.', 'In the mountains, whoever came back a second time was a friend or a fool. Sit down.'], warm: ['I have told Belgrade one thing about you: that you say the same in every room.'], cold: ['Two versions of your text have reached me. I would like to know which one is ours.'] },
  IR: { back: ['The tea is ready. In my family we say that bad news needs sugar.', 'I hoped it would be you. The last visitor stayed two hours and said nothing.'], warm: ['My mother has asked who you are. I have promised to write her a whole letter.'], cold: ['The tea is the same as always. The rest, I am sorry to say, is not.'] },
  AU: { back: ['Boots on the mat, if you would. What do you need?', 'My brother writes that it still has not rained. So go on, cheer me up.'], warm: ['The Prime Minister asked how to spell your name. That is a good sign.'], cold: ['I went out on a limb for you, and Canberra is standing there with the saw.'] },
  CO: { back: ['I have made a list of questions. They are too many, I know.', 'My ambassador friends say I ought to make you wait. I do not know how that is done.'], warm: ['I have written to my father about you. He was a teacher, and he has asked for the text.'], cold: ['I had to read your last report twice. The second time I hoped that it would say something else.'] },
  SE: { back: ['Short version first, please. Then the long one if I ask for it.', 'I have a map here. Show me.'], warm: ['I have asked Stockholm to read your reports before the others. They are shorter, and they say more.'], cold: ['I counted what was promised and what arrived. You will not like the subtraction.'] },
  IQ: { back: ['You again, and with papers. In the army we had fewer papers.', 'Begin with the end. I have learned to listen that way in this city.'], warm: ['In Baghdad they no longer ask me who you are. They ask when you are coming.'], cold: ['I have defended worse clients than you, but not many, and they paid.'] },
  PH: { back: ['Sit, sit! My daughter has sent mangoes, and I cannot eat them all.', 'I saw your car from the window. I said: now we shall have some work.'], warm: ['There is a photograph of you in a Manila newspaper. My wife has cut it out.'], cold: ['I have marched farther than this on less, but I must say that today I am tired of you.'] } };
TEXT.go9 = ['And the rest?', 'I am listening.', 'Something else?'];
// the same objection in the voice of whoever makes it. The dry ones say it as it is written in SPOKEN
TEXT.tone9 = { warm: { hate: { calm: 'You ask everybody to be calm. My friend, they have been asked before.', cease: 'A ceasefire today freezes things where they are, and where they are is bad for us.', condemn: 'You name the guilty one. I may even agree with you, but I cannot raise my hand for it.', t_none: 'I looked for the troops in your text, twice. They are not there.', phased: 'Little by little, you say. How little? At home they will ask me, and I do not know.', now: 'Everybody out at once: it reads well. Nobody will obey it, and you know that.', f_none: 'And who will be there to see it done? You do not say.', observers: 'Observers, with their binoculars. I am sorry, we do not want them there.', keepers: 'Soldiers in blue helmets are still soldiers. We cannot vote for that.', takeover: 'You want to govern the place yourselves. I would not wish that on you, or on them.' },
    want: { calm: 'Call for calm and stop there, and I can speak for it at home.', cease: 'Only a ceasefire, without adjectives. With that I can help you.', condemn: 'Write down who began it. My country needs to read that name.', t_none: 'Leave out the line about the troops this time, and you will see how easy I am.', phased: 'Let the troops leave by stages. That I could defend.', now: 'Write that the troops leave now. Not one day, not by stages: now.', f_none: 'Do not send anybody, and I think that we can be with you.', observers: 'Send people who look and write, and carry no weapons. Nobody can be offended by that.', keepers: 'Put your soldiers between the two sides. I would sleep better.', takeover: 'Let the United Nations run it for a while. Nobody else is trusted by both.' } },
  hard: { hate: { calm: 'Calm. That is what one writes when there is nothing to say.', cease: 'A ceasefire rewards whoever moved first. No.', condemn: 'This is a verdict, not a resolution. We do not vote for verdicts.', t_none: 'There are armies on the ground, and your text has not noticed.', phased: 'Your text says “by stages”. That means never, and we will not vote for never.', now: 'Your text says “at once”. Armies do not leave because of an adverb.', f_none: 'Nobody goes there to check. Then it is only paper.', observers: 'Observers are spies with a pass. We do not want them there.', keepers: 'Foreign soldiers under another flag. The answer is no.', takeover: 'You ask us for a territory. We do not give away territories in this room.' },
    want: { calm: 'Call for calm. One line. More than that, and you lose us.', cease: 'A ceasefire and nothing else. Then we will see.', condemn: 'Name whoever is responsible. Without a name, we are not interested.', t_none: 'Take out the line about the troops. Then we can talk.', phased: 'Write “in stages”, and it goes to my capital tonight.', now: 'The troops out, at once and in writing. That is our condition.', f_none: 'No observers, no soldiers, nobody. Then, perhaps.', observers: 'Observers, without weapons. We go that far and no further.', keepers: 'Send soldiers. Paper does not stop anybody.', takeover: 'Take charge of the territory yourselves. Otherwise all this comes back next year.' } } };
TEXT.table.paper9 = ['Draft agreement', 'Agreement'];

// Suez while no shot has been fired: the fleet is there, the troops have not landed. Laid over the usual words (ui.js, before9)
TEXT.before9 = {
  dilemmas: {
    hot_suez: ['The fleet is off Port Said', 'The paratroopers are on Cyprus, waiting for the order. The Egyptian commander asks if the UN is going to help Egypt.', ['Yes, we are sending people tonight', 'We are doing everything we can']],
    cool_suez: ['The fleet goes home', 'London and Paris want to sail past Port Said with their flags up and a salute of guns. Cairo is against it.', ['Allow it', 'Do not allow it']],
    e_suez_stay: ['Port Said, still', 'A fisherman writes from Port Said: \u201cYou signed that the warships would stay until the route was safe. It is safe. I still fish between them.\u201d London asks for three months more.', ['Tell London that the time is up', 'Give them three months']],
  },
  point: ['The fleet', 'It stays until the route is safe', 'It leaves within a month', 'It leaves now'],
  why: { uk: 'If our ships come home with nothing settled, the Government falls.', eg: 'I sign nothing while those warships can be seen from Port Said.' },
  why2: { eg: 'My mother sleeps in the cellar, with the children from next door. She says that from the roof the ships look very handsome.' },
};

// the president of the Council opens the vote
Object.assign(TEXT.chamber, { call9: 'Will those in favour of the draft resolution please raise their hands.', chair9: 'The President of the Council' });
Object.assign(TEXT.chamber, { law9: (n, d) => `Resolution ${n} (${d.slice(-4)})` });
Object.assign(TEXT.chamber, { lawA9: (n, e) => `Resolution ${n} (ES-${e})` });

// what everybody knows about each crisis: it goes under a front page when this month there are only rumours
TEXT.front.known9 = { suez: 'Nearly all the oil of Western Europe passes through the canal.', budapest: 'In October a march of students became a revolt. The Soviet army came in to put the old order back.', algiers: 'A million Europeans live in Algeria and call it home. Paris says that Algeria is France.', nicosia: 'Most of the islanders are Greek, and many want to join Greece. The Turks of the island are afraid of that.', damascus: 'Syria has bought arms in Moscow. Turkey, with Washington behind it, has its army on the border.', jakarta: 'Indonesia has been independent since 1949, but the Dutch have kept the west of New Guinea.' };

// who pays late, or sends more: the second and the third time it is told another way
TEXT.swing.more9 = {
  late: {
    US: ['A senator from Indiana wants every desk in this building counted before he votes the money. Washington pays next month.', 'The cheque from Washington is signed, but the vote on it is after the recess. It comes next month.'],
    SU: ['Moscow has sent back the bill, with two sums underlined in red. The money comes next month.', 'The Soviet bank says it cannot find the transfer. It will look for it next month.'],
    UK: ['London is counting its dollars before it buys oil. The United Nations will be paid next month.', 'The Treasury writes that the payment is “in hand”. That means next month.'],
    FR: ['Paris has a new minister of finance, the third this year. He will read the file next month.', 'The war in Algeria has emptied the drawer from which you are paid. Paris asks for one more month.'],
    CN: ['Taipei asks for a month. It encloses last year’s receipt, as proof of good faith.', 'A typhoon has crossed the island. Taipei will pay next month, and nobody has the heart to insist.'],
    rest: ['The harvest is late in eleven countries, and so is the money. It comes next month.', 'Seven small countries write to apologize, each on its best paper. They will pay next month.'],
  },
  extra: {
    US: ['A church in Ohio has raised money for the refugees, and Washington has doubled it.', 'The White House rounds its share up. The note says only: “For the winter.”'],
    SU: ['Moscow pays early, and adds something. The ambassador asks you to mention it.', 'The Soviet share arrives with more than was owed. Nobody at the bank has seen that before.'],
    UK: ['A radio appeal in Britain has gone better than expected. London adds it to its share.', 'London pays in full and a little over, with a note in the Chancellor’s own hand.'],
    FR: ['Paris pays what it owes and adds something for the schools. The letter is very well written.', 'The French parliament votes you more than you asked for, at two in the morning.'],
    CN: ['Taipei sends more than its share, in person: the delegate brings the cheque to the thirty-eighth floor.', 'The cheque from Taipei is larger this month. The delegate would like a photograph.'],
    rest: ['Ceylon sends tea, to be sold. With what others add, it is more than their share.', 'Schools in nine small countries have held a collection. Some of it comes in stamps.'],
  },
};

// the Council, or the Assembly, decides the same about the same place a second time: another headline, another scene
TEXT.front.twice9 = {
  pass: [c => `Second text on ${c} adopted`, {
    suez: n => `${n} votes in favour, on a text that asks again. A shipping clerk in Port Said has pinned both side by side.`,
    budapest: n => `${n} votes in favour. Vienna radio reads the text into Hungary twice, slowly, for those who copy it down.`,
    algiers: n => `${n} votes in favour. This time the French delegate did not ask for the floor.`,
    nicosia: n => `${n} votes in favour. In Nicosia a school asks the pupils to underline what has changed since the first.`,
    damascus: n => `${n} votes in favour. On the border both armies received it by the same courier.`,
    jakarta: n => `${n} votes in favour. The translation into Indonesian was ready before the vote was over.` }],
  veto: [c => `Text on ${c} vetoed again`, {
    suez: n => `${n} votes, and one hand is enough again. The gallery left without waiting for the speeches.`,
    budapest: n => `${n} votes, and one hand is enough again. Nobody in the gallery shouted this time.`,
    algiers: n => `${n} votes, and one hand is enough again. A delegate asked for the same speech to be read, to save time.`,
    nicosia: n => `${n} votes, and one hand is enough again. The news reached the island after the curfew.`,
    damascus: n => `${n} votes, and one hand is enough again. The Syrian delegate thanked those who voted, by name.`,
    jakarta: n => `${n} votes, and one hand is enough again. In Jakarta the radio gave the result between two songs.` }],
};
TEXT.front.thrice9 = {
  pass: [c => `Third text on ${c} adopted`, n => `${n} votes in favour. The clerk of the chamber no longer asks how the title is spelt.`],
  veto: [c => `Third veto on ${c}`, n => `${n} votes, and one hand against. The visitors’ gallery was half empty.`],
};
// who rules the places that have no seat and no army of their own
TEXT.colony9 = { algiers: 'Governed by France', nicosia: 'British colony', leopoldville: 'Belgian Congo', hongkong: 'British colony', geneva: 'European seat of the United Nations', peking: 'No seat in the United Nations', accra: 'British colony until March 1957', kualalumpur: 'British protectorate until August 1957' };
// the conversation goes on after the fourth visit, and with the elected members after the first (whose first reply is their own V.court)
for (const [m, l] of Object.entries({
  US: [['How is your son?', 'They have sent him to Germany. He says that it is cold and that people are kind. I was there twelve years ago, and I wrote neither of those things.'], ['Any news from home?', 'He has asked for the book you left me. The same one. I do not know whether that is a good sign.'], ['Shall I come back another day?', 'No. Sit down. I have talked to thirty people today, and every one of them knew what they wanted.']],
  SU: [['Shall we finish the game?', 'No. Let us start another. That one I leave as it is.'], ['It is your move.', 'I know. Let me think. This is the only place where nobody makes me answer quickly.'], ['The bishop is missing.', 'My secretary has it. It has been attached to a report. We shall use the cap of an inkwell.'], ['Who taught you to play?', 'My mother. She let the guests win. Me, never.'], ['Did they give you the bishop back?', 'With an inventory number on its base. Play, before they come for another.'], ['You are not playing as usual today.', 'I have had a letter. It is from the daughter of the man of 1937. She asks me what her father’s voice was like.'], ['What did you answer?', 'That he spoke softly, and that he often won. It took me three nights to write two lines.'], ['A draw?', 'A draw. You write it down. I want it to be on some paper that is not mine.']],
  UK: [['Have they written again?', 'They have invited me. To get in I need a visa from each side. One of them I must ask of people whom I trained.'], ['Will you go?', 'When I retire. I asked whether they needed anything. They said a longer table.'], ['You still have the map on the wall.', 'I have put a pin where the kitchen is. The map did not mention it.']],
  FR: [['And your friend in Algiers?', 'He has asked for a transfer. He gave no reason. Paris did not ask him for one either.'], ['Where was the bridge?', 'On the Loire. We blew it up ourselves. There is a new one now, and children fish from it.'], ['You have put the photograph back.', 'Both of them, side by side. They are the same. His is more worn.']],
  CN: [['Have you been able to write to your mother?', 'No. But I know that somebody read her my name in the newspaper. It was an insult. She asked to hear it twice.'], ['Did you keep the seeds?', 'I have planted one in a pot, on the window sill. They say it takes eight years to bear fruit. I have bought a chair.'], ['How is the tree?', 'Four leaves. I turn it every morning, so that it grows straight.']],
  CU: ['', ['Do you still write poems?', 'Every night. The Government used to publish them, until it understood one.'], ['Will you read me one?', 'No. I will lend it to you. Read it at home, and do not show it in Havana.']],
  PE: ['', ['Do you miss the courts?', 'I miss the silence before the sentence. Here people talk even while they vote.']],
  BE: ['', ['What do you remember of London?', 'One room, with five ministers and a stove. We governed a whole country from there. The country knew nothing about it.']],
  YU: ['', ['Do you ever go back to the mountains?', 'Every September. Each year there are fewer of us, and the path is steeper.']],
  IR: ['', ['What is Shiraz like?', 'There is the tomb of a poet. People go there with a question and open the book at random. Mine said a journey.']],
  AU: ['', ['Who looks after the sheep?', 'My wife. There are four thousand of them. She says the Council sounds like a quiet place.'], ['Do you still fly?', 'No. I once visited a city that I had bombed. Since then I take the train.']],
  CO: ['', ['Do you know more people now?', 'The lift operator. He is from Barranquilla, like me. When he finishes we go down to supper together.']],
  SE: ['', ['What did the camps teach you?', 'That first you ask for the name, and then you give the blanket. At the beginning we did it the other way round.'], ['Do you know what became of those people?', 'Of one girl, yes. She is a nurse in Malmö. She knew me by my voice.']],
  IQ: ['', ['Why did you leave the army?', 'They gave me an order, and I asked for it in writing. That night I began to study law.']],
  PH: ['', ['You never talk about Bataan.', 'At home I do. We lay one plate more at the table. My children do not ask who it is for.']],
})) TEXT.friend9[m] = (TEXT.friend9[m] || []).concat(l);
// what each button of the bars does, and its key
TEXT.tip9 = {
  key: k => `Key ${k}.`, powers: ['The eleven who vote: how they get on with you, and what they want.', 'P'], agenda: ['What already has a date, month by month.', 'C'], record: ['Everything that has happened so far.', 'L'], opts: ['Options, manual, saved games and the way out.', 'O'],
  agencies: ['The UN agencies: what you have and what you can pay for.', 'G'], maps: ['Paints the map by votes or by friends.', 'F'], open: ['The text the Council will vote on, and who agrees with it.', 'R'], idle: ['Takes you to somebody who can still act.', 'E'], end: ['Ends the month. Then the others act.', 'E'],
};

// PROTOTYPE - NOT FOR PRODUCTION
// Question: can one good hour in the shoes of the Secretary-General carry a grand-strategy game?
// Date: 2026-12-25
// The words of some jobs, of the amendments and of the two nights that come once at the most.
'use strict';
// what an envoy says on coming back from a job in a crisis: [badly, well, very well], and two versions of each
TEXT.came = {
  hold: [['We could not be everywhere. They have seen that too.', 'They went round us. It is not difficult. There are more paths than soldiers.'], ['It held, more or less. Both sides know now that there is somebody here.', 'I would not call it peace. The market opened on three days out of five.'], ['Five days, and not one shot. Nobody will write about it.', 'On the fifth day somebody hung out the washing. I have taken a photograph of it.']],
  bring: [['We went out with full trucks and came back with empty hands.', 'Nothing has arrived. In the evening they sent a boy to ask whether we were still coming.'], ['Something has arrived. It is more than last week.', 'Half of it is there. They have shared it out by the spoonful, with a list.'], ['Everything has arrived. I have the signatures, and a bag of walnuts that I could not refuse.', 'They have cooked for us with the flour that we brought. I did not know how to say no.']],
  out: [['The road is closed. They will not trust us a second time.', 'They have gone back to the houses they had left. One had already been taken.'], ['Some of them are across. The others know the way now.', 'Some of them have arrived. They ask us about the others, and we look at the road.'], ['All of them are across. I have the list, with their ages.', 'The last one to cross was a boy with a cage. The bird had been silent the whole way.']],
  line: [['They have learned our timetable. They pass when we have passed.', 'We went out every night. They have written down when.'], ['Somebody has gone home. The others have seen it.', 'One lorry fewer on that road. I had to count twice to believe it.'], ['They have gone back to barracks, and nobody has fired. The sergeant says that it was the headlights.', 'This morning the road was empty. A dog was asleep in the middle of it.']],
};
// ---- a month with the blue helmets who are already there
TEXT.tasks.patrol = ['Go out with the blue helmets', (a, m, k) => { const M = (state.sim.crises[k] || {}).mission; return M && M.str >= tune.mission_max ? `If it works, this month the mission is ${tune.patrol_power} stronger to calm the crisis.` : `If it works, the mission is 1 stronger, and this month it has ${tune.patrol_power} more to calm the crisis.`; }]; TEXT.doing.patrol = 'On patrol';
Object.assign(TEXT.news, { patrolled: x => `${x.A} has spent the month on the road with the blue helmets in ${x.C}. They know the names of the sentries now.`, fail_patrol: x => `The patrol in ${x.C} is turned back at the third roadblock. ${x.A} walks the last mile.` });
// ---- an amendment: before the vote, a member asks for one line to be changed
TEXT.floor9 = { first: 'First, answer.', asks: m => `${m} asks for the floor`, yes: n => `Change line ${n}`, no: 'Leave it as it is', off: m => `${m}: one step further from yes`, falls: (a, b) => a > b ? `The crisis would fall ${a}, not ${b}` : a ? `The crisis would fall only ${a}, not ${b}` : 'The crisis would no longer fall', done: (m, a, n) => a ? `Line ${n} is now the way ${m} wanted it.` : `${m} asked to change line ${n}, and you said no.`, paper: m => `One line was changed at the last minute, at the request of ${m}.`,
  say: {
    calm: ['Strike out that word and write ‘calm’. Nobody can vote against calm.', 'My government can live with a wish. It cannot live with an order.'],
    cease: ['Ask them to stop firing. Everything else can be said afterwards.', 'A date and an hour. Any soldier would understand that.'],
    condemn: ['If somebody is guilty, the paper has to say who.', 'At home they will ask me one question: did you name them?'],
    t_none: ['There is one line here about soldiers. Without it, I can raise my hand.', 'No government likes to read in a newspaper where its army has to be.'],
    phased: ['Not ‘at once’. An army needs time even to leave.', 'Write ‘phased’. It is the same road, with places to sit down.'],
    now: ['‘Phased’ is what one says in order to stay.', 'Give them a day. If there is no day, there is no withdrawal.'],
    f_none: ['Not one more uniform there, whatever the colour of the helmet.', 'The paper first. The soldiers, another day.'],
    observers: ['Send people with notebooks, not with rifles.', 'Twelve officers and a radio. We could accept that.'],
    keepers: ['Somebody has to stand in the middle, and paper does not stand.', 'If nobody goes there, we shall be voting on this again in the spring.'],
    takeover: ['Half of a force is paid for by the people who live there.', 'Either the United Nations is in charge, or it is a guest.'],
    e_none: ['The last line is another matter, and it deserves another day.', 'Take out the last line. I have no instructions for it.'],
    extra: ['There are no people in this text. Put them in the last line.', 'Add the last line, and I shall have something to read at home.'],
  } };
TEXT.why.floor = () => 'You accepted its amendment'; TEXT.why.floored = () => 'You refused its amendment';
Object.assign(TEXT.notes9, { amend1: ['They have changed one line of mine at the last minute. I had spent three weeks on it, and it took them one breath.', 'The text that was voted on today is no longer mine. Perhaps that is what it was for.'], amend0: ['Today I refused to change a line. All the way home I have been looking for a better one.', 'I said no to an amendment, in public. The delegate folded the paper in four and put it away, for another day.'] });
// the line that an amendment changed, or did not, comes back some months later
Object.assign(TEXT.dilemmas, {
  f_fight: ['A copying exercise', 'A schoolteacher has had her class copy out the resolution. A boy of nine asks who has to obey the first line, now that it says something else.', ['Send his question to the two governments', 'Write to the boy']],
  f_troops: ['Page two', 'A lieutenant writes to ask how long he has to stay. He has read the resolution twice, and believes that his copy has a page missing.', ['Print his letter', 'Tell him that no page is missing']],
  f_force: ['Four hundred blankets', 'The line was changed at ten at night. By then the quartermaster had counted out the blankets for the other text. He asks which of the two he should believe.', ['Send the blankets all the same', 'The one that was voted']],
  f_extra: ['The text in the café', 'A café has framed your resolution. Under the last line somebody has written in pencil how it read before.', ['Sign both versions', 'Ask them to rub out the pencil']],
  f_no: ['Folded in four', 'The delegate whose amendment you refused has slipped it under your door. On the back there is a sentence better than yours.', ['Use it, and say whose it is', 'Put it away in the drawer']],
});
// the two nights that come once at the most
Object.assign(TEXT.dilemmas, {
  phone: ['Three in the morning', 'The telephone is neither Moscow nor Washington. It is an officer who should not be calling. The bombers are on the runway, he says, and their crews are eating breakfast.', ['Wake up both governments, on the same line', 'Read his words on the radio']],
  e_phone: ['A reference', 'An officer has lost his post for using a telephone. He is applying for one at a school, and he asks you to write two lines about him.', ['Write what he did', 'Write that he is punctual']],
  resign: ['A letter with no date', 'Your resignation has been in the drawer since the first day. This morning a newspaper prints one that you did not write. It is well written.', ['Put the date on yours, and take it to the Assembly', 'Tear it up, and open the accounts']],
});

'use strict';
// PROTOTYPE - NOT FOR PRODUCTION. Who speaks, and how: the fifteen people of the Council and your ten agents.
// All the names of ambassadors are invented. Player text, in English, like text.js. The rules are in data.js (EARS).
// who: name, r: who they are, t: tone (dry, warm or hard), hello: the first time, back: any other time,
// y u n: what they think of your text, on: each crisis, like and hate: the argument they want to hear and the one they do not,
// neg, prom, press, court: what they answer; works, fails: the end of the month; vy vn va: their words when they vote
const VOICES = {
  US: { who: 'Harlan Whitlock', r: 'Former senator. Close to the President.', t: 'dry',
    hello: 'Thank you for coming. I have half an hour before I speak to Washington.', back: 'Good to see you again. Where were we?',
    warm: 'Come in, sit down. The President asked me about you this week.', cold: 'I will hear you out. Washington is not happy with your office at the moment.',
    y: 'We can support this text as it stands.', u: 'Washington has not given me instructions yet. It could go either way.', n: 'As it is written, I have to vote against it.',
    on: { suez: 'London and Paris have sent a fleet without telling us, in the week of an election.', budapest: 'The Hungarians expected help from us, and we are not going to send troops.', algiers: 'France is an ally. We cannot condemn it in public over Algeria.', nicosia: 'Britain, Greece and Turkey are all allies of ours. We want this kept quiet.', damascus: 'The Soviets are arming Syria. That is what worries us, more than Turkey.', jakarta: 'The Dutch are our allies, and we do not want to push Indonesia towards Moscow. We would rather not choose.' },
    like: 'If this keeps the Russians out, I can defend it at the White House.', hate: 'I know what the Charter says. That argument will not move Washington.',
    neg: 'I will send this to the State Department tonight.', prom: 'All right. We will count on that when the time comes.', press: 'I would advise you not to put it to the President in those terms.', court: 'I appreciate a visit that is not about a vote.',
    works: 'Washington finds your arguments reasonable and is reviewing its position.', fails: 'The State Department thanks you, and its position does not change.',
    vy: 'The United States votes in favour.', vn: 'The United States votes against.', va: 'The United States abstains.' },
  SU: { who: 'Arkady Velichko', r: 'Career diplomat. Three times ambassador.', t: 'hard',
    hello: 'Sit down, please. You asked for this meeting, so you begin.', back: 'You are back. Has something changed in your text?',
    warm: 'Come in, please. There is tea. We can speak frankly today.', cold: 'I have ten minutes. Moscow did not want me to receive you.',
    y: 'The Soviet Union will vote for this text.', u: 'Moscow is studying the text. There is no decision.', n: 'The Soviet Union cannot accept this text.',
    on: { suez: 'Britain and France are preparing to attack Egypt. The Council has to say so.', budapest: 'Hungary is an internal matter. Its government asked us for help and we gave it.', algiers: 'France has half a million soldiers in Algeria. That is a colonial war.', nicosia: 'Cyprus is a British military base. That is why London will not leave.', damascus: 'Turkey has moved its army to the Syrian border with American approval.', jakarta: 'New Guinea is a colony, and Indonesia wants it to stop being one. Our position is clear.' },
    like: 'That is a serious argument. We have interests in this, and you understand them.', hate: 'We lost twenty million people in the war. Do not lecture us about suffering.',
    neg: 'I will report this to the Ministry. They will decide.', prom: 'I will inform Moscow of your offer, word for word.', press: 'The Soviet Union does not vote under threats.', court: 'It is unusual for your office to come without a demand. I will mention it.',
    works: 'Moscow has asked for the Russian text and for two days to study it.', fails: 'Moscow has not replied to your proposal.',
    vy: 'The Soviet Union votes in favour.', vn: 'The Soviet Union votes against.', va: 'The Soviet Union abstains.' },
  UK: { who: 'Sir Edmund Pryce-Hale', r: 'Thirty years in the Foreign Office.', t: 'dry',
    hello: 'How do you do. I am afraid it has been a difficult week for us.', back: 'Do come in. I have read your latest draft.',
    warm: 'Do come in. London was most grateful for your help.', cold: 'I can spare you a few minutes. I should say that London is rather annoyed.',
    y: 'Her Majesty\u2019s Government is content with the text.', u: 'The Cabinet is divided. I am waiting for instructions.', n: 'I am sorry, but we could not possibly vote for this.',
    on: { suez: 'Most of our oil comes through the Canal. We cannot leave it in Colonel Nasser\u2019s hands.', budapest: 'What the Russians are doing in Budapest is a disgrace, and we shall say so.', algiers: 'Algeria is a matter for the French. We would rather it stayed off the agenda.', nicosia: 'Cyprus is British territory, and we need the bases there.', damascus: 'Our friends in Baghdad are alarmed about Syria. So are we.', jakarta: 'We support the Dutch. We also have our own islands in that sea.' },
    like: 'Yes, trade is the point. If shipping can start again, the Cabinet will listen.', hate: 'We do know the law. We should prefer not to be reminded of it just now.',
    neg: 'I shall telegraph London this evening.', prom: 'That is a fair offer. I shall see that the Foreign Secretary hears of it.', press: 'I do not think that tone will help either of us.', court: 'That is kind of you. We have not had many friendly visits lately.',
    works: 'London thinks there is something in what you say, and will look at the text again.', fails: 'London has considered your points and regrets that it cannot agree.',
    vy: 'The United Kingdom votes in favour.', vn: 'The United Kingdom votes against.', va: 'The United Kingdom abstains.' },
  FR: { who: '\u00c9tienne Vauclair', r: 'In the Resistance during the war. Diplomat since 1945.', t: 'hard',
    hello: 'Good morning. I must tell you that Paris is very angry with the United Nations.', back: 'You again. I hope you bring something new.',
    warm: 'Come in, please. You have been fair to France, and I told my minister so.', cold: 'I receive you because it is my job. Go on.',
    y: 'France will vote for the text.', u: 'The government in Paris is weak and cannot decide. Give me time.', n: 'France will not vote for this. The text is unjust to us.',
    on: { suez: 'Nasser sends arms to the rebels in Algeria. That is why we have sent the fleet.', budapest: 'In Paris there are demonstrations every night for Hungary. We must do something.', algiers: 'Algeria is part of France. A million French people live there. It is not for the United Nations.', nicosia: 'It is a British affair. We have enough with our own.', damascus: 'We governed Syria for twenty-five years. We still have schools and friends there.', jakarta: 'If the Council can take New Guinea from the Dutch, it will come for Algeria next.' },
    like: 'Yes, that is what matters: the people who live there. That I can say in Paris.', hate: 'In 1938 they also told us it was for the sake of peace. No.',
    neg: 'I will telephone the minister tonight.', prom: 'Good. I will tell Paris that you gave your word.', press: 'You will get nothing from France in this way.', court: 'I am glad you came. We feel very alone at the United Nations.',
    works: 'Paris agrees to look at the text again before the vote.', fails: 'Paris refuses to discuss the text.',
    vy: 'France votes in favour.', vn: 'France votes against.', va: 'France abstains.' },
  CN: { who: 'Lin Shao-ting', r: 'Speaks for the government in Taipei.', t: 'dry',
    hello: 'You are welcome here. Not everybody visits this delegation.', back: 'Thank you for coming back. Please sit down.',
    warm: 'It is good to see you. Taipei values what you have done for us.', cold: 'My government has read what you said about Peking. We were disappointed.',
    y: 'My delegation will vote for the text.', u: 'We would like to know first how Washington will vote.', n: 'My delegation is instructed to vote against.',
    on: { suez: 'We have no direct interest in the Canal, but we do not like borders changed by force.', budapest: 'We know what a Communist army does. We support the Hungarians.', algiers: 'France votes for our seat here. We cannot offend Paris.', nicosia: 'We have no position on Cyprus, except that it should be settled by agreement.', damascus: 'Soviet arms in Syria are a danger. We have seen the same in our own country.', jakarta: 'There are many Chinese shopkeepers in Jakarta. We are thinking about them.' },
    like: 'We hold our seat by the rules of this house, so we want them respected.', hate: 'Please do not offer us advantages. It puts me in a difficult position.',
    neg: 'I will write to Taipei today.', prom: 'Thank you. A public visit would mean a great deal to us.', press: 'We are under enough pressure already. I ask you to withdraw that.', court: 'You are kind to come. We are often forgotten here.',
    works: 'Taipei accepts your reasons and gives its delegate more freedom.', fails: 'Taipei thanks you and keeps its position.',
    vy: 'The Republic of China votes in favour.', vn: 'The Republic of China votes against.', va: 'The Republic of China abstains.' },
  CU: { who: 'Rafael Quesada', r: 'Journalist and poet before he was a diplomat.', t: 'warm',
    hello: 'Welcome, welcome! Sit down. Will you have coffee?', back: 'My friend, come in! I was hoping you would come.',
    warm: 'Come here, give me your hand! You did well, and Havana knows it.', cold: 'I am upset with you, and I prefer to say it to your face.',
    y: 'You have our vote. I am happy to give it.', u: 'I would vote yes today, but Havana has not answered me.', n: 'I cannot vote for this. I am sorry.',
    on: { suez: 'Egypt has the right to its own canal. In Panama they think the same.', budapest: 'They are students, almost children, and they are fighting tanks. The whole of Havana talks about it.', algiers: 'Every week I get letters from mothers in Algiers. I cannot forget them.', nicosia: 'The Cypriots want to decide for themselves. I understand them very well.', damascus: 'It is far away, but if there is a war the price of sugar goes mad.', jakarta: 'I had to look for it on a map. But a colony is a colony.' },
    like: 'Yes! Talk about the people. That is why I took this job.', hate: 'Please, not the money. I do not want to vote for that reason.',
    neg: 'I will call Havana now, while they are still in the office.', prom: 'Thank you! Come to Havana and announce it there.', press: 'Do not speak to me like that. We are a small country, but we have our pride.', court: 'What a pleasure! Stay for lunch, and we will not talk about work.',
    works: 'Havana agrees with you and is ready to say it in public.', fails: 'Havana still has not answered.',
    vy: 'Cuba votes in favour.', vn: 'Cuba votes against.', va: 'Cuba abstains.' },
  PE: { who: 'Augusto Belmonte', r: 'Professor of law and former judge.', t: 'dry',
    hello: 'Good afternoon. I have your draft here, with some notes.', back: 'Good. I have read the text again since your last visit.',
    warm: 'A pleasure. Lima was impressed with the way you handled this.', cold: 'You should know that Lima has serious objections to your conduct.',
    y: 'The text is legally sound. Peru will vote for it.', u: 'I still have doubts about two of the clauses.', n: 'I cannot recommend this text to my government.',
    on: { suez: 'Egypt may nationalise a company if it pays for it. An invasion is another matter.', budapest: 'The Hungarian government that asked for those troops was not the legal one.' },
    like: 'Exactly. The question is what the Charter allows, and here it is clear.', hate: 'Peru has nothing to gain here. We vote on the law.',
    neg: 'I will study it tonight and write to Lima.', prom: 'I accept, provided that we have it in writing.', press: 'I was a judge for twenty years. That does not work with me.', court: 'I am glad to talk without an agenda. It does not happen often.',
    works: 'Belmonte has withdrawn his objections and recommends the text to Lima.', fails: 'Belmonte has sent back the text with a list of objections.',
    vy: 'Peru votes in favour.', vn: 'Peru votes against.', va: 'Peru abstains.' },
  BE: { who: 'Baron Joris van Eycken', r: 'Was in the government in exile in London.', t: 'warm',
    hello: 'Come in, come in. Have you had lunch? I can send for something.', back: 'Ah, good. Sit down and tell me how it is going.',
    warm: 'My friend! Brussels is very pleased with you. Sit, sit.', cold: 'I will be honest with you. Brussels is not pleased.',
    y: 'Belgium will vote yes, with pleasure.', u: 'We do not want to upset Paris or London. I need a little more time.', n: 'I am sorry. We cannot vote against our neighbours on this.',
    on: { suez: 'London and Paris are our closest friends. It is very awkward for us.', budapest: 'We have already taken in three thousand Hungarians. People want to help.' },
    like: 'My country was invaded twice in thirty years. Anything that prevents a war, we listen to.', hate: 'I would rather not talk about profit when people are being killed.',
    neg: 'I will speak to Brussels this afternoon.', prom: 'That is generous. We will remember it.', press: 'Oh, please. There is no need for that between us.', court: 'How nice. Stay a while, I have good coffee.',
    works: 'Brussels is ready to support you, if Paris is not singled out.', fails: 'Brussels prefers to wait and see what Paris does.',
    vy: 'Belgium votes in favour.', vn: 'Belgium votes against.', va: 'Belgium abstains.' },
  YU: { who: 'Milan Dragovi\u0107', r: 'Fought with the partisans. Close to Tito.', t: 'hard',
    hello: 'Good day. First tell me who has seen this text before me.', back: 'You came back. Good. Let us continue.',
    warm: 'Come in. Belgrade trusts you, and we do not trust many people.', cold: 'You went to the big powers first, and to us last. We noticed.',
    y: 'Yugoslavia will vote for it.', u: 'We have not decided. We do not follow Washington or Moscow.', n: 'We will vote against. This text serves one side.',
    on: { suez: 'Nasser is our friend, and he is within his rights. The fleet must turn back.', budapest: 'There are Soviet divisions close to our border too. I have to be careful with what I say.' },
    like: 'The same rules for large and small countries. We have always asked for that.', hate: 'Everybody says peace. It depends on who has to give way.',
    neg: 'I will speak with Belgrade tonight.', prom: 'Good. Come to Belgrade and say it to the President.', press: 'We said no to Stalin. We can say no to you.', court: 'You are welcome. We talk little with people who want nothing.',
    works: 'Belgrade accepts your reasons and will consider voting with you.', fails: 'Belgrade is not convinced that the text is impartial.',
    vy: 'Yugoslavia votes in favour.', vn: 'Yugoslavia votes against.', va: 'Yugoslavia abstains.' },
  IR: { who: 'Farid Nouri', r: 'Diplomat from an old family of Shiraz.', t: 'warm',
    hello: 'You are very welcome. Please, some tea first.', back: 'How good to see you again. Please sit down.',
    warm: 'My dear friend, you honour us. Tehran speaks very well of you.', cold: 'You are welcome, as always. But I must tell you that Tehran was hurt.',
    y: 'I am happy to say that Iran will vote for the text.', u: 'We have the Soviet Union on our border. We must think carefully.', n: 'I am truly sorry. Iran cannot vote for it.',
    on: { suez: 'We also nationalised our oil, in 1951, and we paid dearly for it.', budapest: 'Soviet troops occupied the north of my country in 1946. We know what this is.' },
    like: 'Now I can see what it means for my country. That will help me in Tehran.', hate: 'It is very sad, I agree. But my minister will ask me what we gain.',
    neg: 'I will bring it to my minister at the right moment.', prom: 'You are generous. Tehran will be glad to hear it.', press: 'I am sorry to hear you speak like this. It will not help.', court: 'Then let us have tea and talk calmly. I am very pleased.',
    works: 'Tehran has received your message warmly and looks at the text with interest.', fails: 'Tehran thanks you for your visit and says nothing about the vote.',
    vy: 'Iran votes in favour.', vn: 'Iran votes against.', va: 'Iran abstains.' },
  AU: { who: 'Jack Tolliver', r: 'Sheep farmer. Bomber pilot in the war.', t: 'warm',
    hello: 'G\u2019day. Have a seat. What can I do for you?', back: 'Good to see you. How are the numbers looking?',
    warm: 'Come in, mate. You did a good job out there.', cold: 'Come in. I have to say Canberra is pretty cross with you.',
    y: 'We are with you on this one.', u: 'I am not sure yet. Canberra wants to know more.', n: 'Sorry, we cannot back it. London is against.',
    on: { suez: 'All our wool goes through the Canal. The Prime Minister backs London on this.', budapest: 'The Hungarian team is in Melbourne for the Olympics. Half of them do not want to go back.', algiers: 'We do not know much about Algeria. We would normally vote with the French.', nicosia: 'That is Britain\u2019s business, as we see it.', damascus: 'If the Americans and the Russians get into it over Syria, we will all be in it.', jakarta: 'The other half of that island is ours to look after. We do not want an army on the border.' },
    like: 'I flew thirty raids over Germany. If this stops another war, I am listening.', hate: 'I am no lawyer. Just tell me what happens if we do nothing.',
    neg: 'I will ring Canberra tonight, when they are up.', prom: 'Good enough for me. I will pass it on.', press: 'Steady on. There is no need for that.', court: 'That is decent of you. Do you want a beer?',
    works: 'Canberra says it can live with the text.', fails: 'Canberra will stay with London on this.',
    vy: 'Australia votes in favour.', vn: 'Australia votes against.', va: 'Australia abstains.' },
  CO: { who: 'Juli\u00e1n Restrepo', r: 'Young lawyer. His first post abroad.', t: 'warm',
    hello: 'It is an honour to meet you. I have read all your reports.', back: 'I am glad you are here. I have been thinking about what you said.',
    warm: 'Come in! Bogot\u00e1 is proud to have worked with you.', cold: 'I defended you to my government, and now I have to explain myself.',
    y: 'Colombia will vote yes.', u: 'I would like to vote for it, but I need better arguments for Bogot\u00e1.', n: 'I cannot vote for it. I think the text is wrong.',
    on: { suez: 'We have offered soldiers for a United Nations force in Suez. We mean it.', budapest: 'If the Council does nothing about Hungary, I do not know what we are here for.', algiers: 'We have had a civil war at home for ten years. I know what Algeria is going through.', nicosia: 'They should negotiate. Our two parties are trying to do that now.', damascus: 'Two great powers are using Syria and Turkey. The Council should say so.', jakarta: 'It is a question of law, and there is a court in The Hague for that. The Dutch have it at home.' },
    like: 'Yes, the Charter. That is why small countries joined.', hate: 'I did not expect you to talk to me about advantages.',
    neg: 'I will write to Bogot\u00e1 tonight and recommend it.', prom: 'Thank you. I will tell Bogot\u00e1 that we have your word.', press: 'You did not have to say that. I was trying to help you.', court: 'You came just to talk? Thank you. I still know very few people here.',
    works: 'Bogot\u00e1 follows its ambassador\u2019s advice and leans towards you.', fails: 'Bogot\u00e1 thinks its ambassador is going too fast.',
    vy: 'Colombia votes in favour.', vn: 'Colombia votes against.', va: 'Colombia abstains.' },
  SE: { who: 'Ingrid Dahlstr\u00f6m', r: 'Ran refugee camps in 1945.', t: 'dry',
    hello: 'Good morning. I have read the draft, so we can go straight to it.', back: 'Come in. What do you need from us?',
    warm: 'Come in, sit down. You have done good work this month.', cold: 'I will be direct. Stockholm thinks you handled this badly.',
    y: 'Sweden will vote for it.', u: 'I am not convinced yet that it will change anything on the ground.', n: 'No. I do not think this text helps anybody.',
    on: { suez: 'A landing would be illegal. What we want is a ceasefire and somebody to supervise it.', budapest: 'Refugees are arriving in Sweden every day. They need beds, doctors and papers.', algiers: 'We have reliable reports of torture in Algiers. We cannot keep quiet about it.', nicosia: 'Greeks and Turks have lived together there for a long time. It is still possible.', damascus: 'There are villages on both sides of that border. Nobody has asked who will protect them.', jakarta: 'Nobody has asked the people who live there. There are seven hundred thousand of them.' },
    like: 'Good. That is the first thing we should be talking about.', hate: 'Sweden is not looking for an advantage here.',
    neg: 'I will recommend it to Stockholm.', prom: 'If the money goes to the refugees, we agree.', press: 'That was not necessary. I will overlook it once.', court: 'Thank you. I would like to hear how you see the coming months.',
    works: 'Stockholm accepts the recommendation of its ambassador.', fails: 'Stockholm has practical objections, and wants to see them answered.',
    vy: 'Sweden votes in favour.', vn: 'Sweden votes against.', va: 'Sweden abstains.' },
  IQ: { who: 'Salim al-Rawi', r: 'Army officer, then lawyer.', t: 'hard',
    hello: 'Welcome. You should know that my country has little patience with resolutions.', back: 'Sit down. Tell me what is new.',
    warm: 'Welcome, my friend. In Baghdad they speak well of you now.', cold: 'You are my guest, so I will be polite. Baghdad is not satisfied.',
    y: 'Iraq will vote for the text.', u: 'The government thinks one thing and the street another. I cannot promise anything.', n: 'We cannot vote for this. There would be riots in Baghdad.',
    on: { suez: 'We are not friends of Nasser. But an attack on Egypt is an attack on Arabs.', budapest: 'We are for the Hungarians. I would like to see the same concern for Algeria.', algiers: 'The Algerians have a right to their own state. Every Arab country will tell you that.', nicosia: 'We have treaties with Britain and with Turkey. I would rather not take sides.', damascus: 'Syria is our neighbour. If there is a war there, it will reach us.', jakarta: 'We stood with Indonesia at Bandung, and we stand with it now.' },
    like: 'Good. Tell me what my country gets from it, and I can defend it in Baghdad.', hate: 'You ask us to keep calm. We have been asked that since 1948.',
    neg: 'I will speak with Baghdad.', prom: 'Hospitals and roads, that is what we need. I will tell them.', press: 'We have had enough of foreigners giving us orders.', court: 'You are welcome here. It is good to talk without a paper on the table.',
    works: 'Baghdad is willing to move, if it does not have to do it alone.', fails: 'Baghdad says that it cannot explain this vote to its people.',
    vy: 'Iraq votes in favour.', vn: 'Iraq votes against.', va: 'Iraq abstains.' },
  PH: { who: 'Ramon Villareal', r: 'Survivor of Bataan. General in the reserve.', t: 'warm',
    hello: 'Come in, come in! It is good to meet you at last.', back: 'Good to see you! Sit down, tell me everything.',
    warm: 'My friend! Manila was delighted with the news.', cold: 'Come in. I am a little disappointed with you, I must say.',
    y: 'The Philippines will vote yes.', u: 'We are close to Washington, but we are also an Asian country. It is not easy.', n: 'We cannot vote for this. I am very sorry.',
    on: { suez: 'We were a colony for a long time. We do not like to see a European fleet off Egypt.', budapest: 'I was a prisoner of war. I know what those young men in Budapest are facing.', algiers: 'We became independent by agreement. I wish the Algerians the same.', nicosia: 'We have no quarrel with anybody in Cyprus. We want it settled peacefully.', damascus: 'My worry is that Washington will call us if this gets worse.', jakarta: 'Indonesia is our neighbour. So are the Americans, in a way. I have to be careful.' },
    like: 'Yes. I have seen one war, and I do not want my children to see another.', hate: 'I would prefer that we did not talk about what we get for it.',
    neg: 'I will telephone Manila tonight.', prom: 'Wonderful. Come to Manila and we will do it properly.', press: 'Now, now. I have taken orders from worse people.', court: 'Then stay for dinner! My wife will be happy to meet you.',
    works: 'Manila is happy to help, and Washington does not object.', fails: 'Manila does not want to go against Washington.',
    vy: 'The Philippines votes in favour.', vn: 'The Philippines votes against.', va: 'The Philippines abstains.' },
};
// What they say of the last thing that happened in your game, the first time you meet after it. {P} is the place.
// burned: a city was lost, calm: a crisis was resolved, passed: a text of yours was adopted, caught: you know what they are planning
const LATELY = {
  US: { burned: 'The news from {P} is very bad. The President wants to know what your office was doing.', calm: 'You got {P} settled. The President asked me to thank you.', passed: 'Your text on {P} went through. I did not think you had the votes.', caught: 'I suppose you know what we are doing. Then let us talk about it.' },
  SU: { burned: 'What happened in {P} is a tragedy. The responsibility is not ours.', calm: 'The situation in {P} is over. We recognise your part in it.', passed: 'The Council adopted your text on {P}. Now we will see who respects it.', caught: 'You are well informed. I will not deny it.' },
  UK: { burned: 'We have had the reports from {P}. It is quite dreadful.', calm: 'I must congratulate you on {P}. London did not expect it.', passed: 'So your text on {P} was adopted. London is studying what it means for us.', caught: 'I gather you have heard about our conversations. I had rather hoped you had not.' },
  FR: { burned: 'I have seen the photographs from {P}. It is terrible. We should have acted sooner.', calm: '{P} is at peace, they tell me. You did well, I admit it.', passed: 'Everybody in Paris is asking me about your text on {P}.', caught: 'So you know. Good, then I do not have to pretend.' },
  CN: { burned: 'We were very sorry to hear about {P}. My government has sent its condolences.', calm: 'I congratulate you on {P}. It gives small delegations some hope.', passed: 'The text on {P} has been adopted. We have sent it to Taipei.', caught: 'You have heard about our contacts. I would like to explain them.' },
  CU: { burned: 'I cannot stop thinking about {P}. All those people.', calm: 'What good news about {P}! I telephoned Havana myself.', passed: 'They adopted your text on {P}! I read it on the radio at home.' },
  PE: { burned: 'What happened in {P} is a failure of this Council, and I include myself.', calm: '{P} was settled by negotiation. It is a good precedent.', passed: 'The text on {P} is now an obligation for all of us. I am satisfied.' },
  BE: { burned: 'Terrible, what happened in {P}. My wife and I could not sleep.', calm: '{P} is quiet again. We are so relieved, you have no idea.', passed: 'Congratulations on your text on {P}. Brussels was very pleased.' },
  YU: { burned: 'The great powers let {P} burn. We will not forget it.', calm: 'I did not believe you could settle {P}. I was wrong.', passed: 'Your text on {P} was adopted. Now make sure that it is carried out.' },
  IR: { burned: 'We prayed for {P}. It is a great misfortune.', calm: 'The news from {P} has given us all great joy.', passed: 'Tehran has read your text on {P} with much interest.' },
  AU: { burned: 'I saw cities like {P} in the war. I hoped I would never see it again.', calm: 'Heard about {P}. Well done, honestly.', passed: 'Your text on {P} got through, then. Good for you.' },
  CO: { burned: 'I have not slept since {P}. We were in a meeting while it happened.', calm: 'You settled {P}! I have told everybody in Bogot\u00e1.', passed: 'They adopted the text on {P}. It is why I wanted to work here.' },
  SE: { burned: 'We need to talk about the survivors in {P}. There are thousands without a roof.', calm: 'The first families are going home to {P}. We are sending seed and tools.', passed: 'The text on {P} is good. Now we need people and lorries.' },
  IQ: { burned: 'You were too late for {P}. In Baghdad they are asking me why.', calm: 'In Baghdad they are surprised about {P}. So am I.', passed: 'Your text on {P} was well received at home. That is not usual.' },
  PH: { burned: 'I lived through something like {P}. They will need help for years.', calm: 'Manila rang the church bells for {P}! It was in all the papers.', passed: 'Your text on {P} went through! I was so pleased to be there.' },
};
const MEMORY = {
  broken: { dry: w => `In ${w} you made us a promise, and you did not keep it. I have to take that into account.`, warm: w => `You promised me something in ${w}. I told my government, and then nothing came.`, hard: w => `In ${w} you gave us your word and broke it. Why should I believe you now?` },
  grudge: { dry: w => `Your text of ${w} condemned my country by name. That has consequences.`, warm: w => `In ${w} you condemned us in front of everybody. It hurt us, I will not hide it.`, hard: w => `In ${w} you condemned my country before the whole world. We have not forgotten.` },
  pressed: { dry: () => 'Last time one of your people threatened us. I hope today will be different.', warm: () => 'You were hard on me last time. I did not like it.', hard: () => 'Your people came here with threats. If you do it again, the meeting is over.' },
  kept: { dry: () => 'You kept your promise. My government has taken note of it.', warm: () => 'You kept your word, and I am grateful. I told them you would.', hard: () => 'You did what you promised. That counts with us.' },
  thanks: { dry: () => 'Your people did good work when we asked for help. Thank you.', warm: () => 'I heard how you helped those people. Thank you, from all of us.', hard: () => 'You helped us when we asked. We do not forget it.' },
  courted: { dry: () => 'I was glad of our last conversation. We should do it more often.', warm: () => 'I enjoyed your last visit very much. Sit down, please.', hard: () => 'Last time you came to listen. So I will listen to you today.' },
  vetoed: { dry: () => 'We vetoed your last text. I hope you understand that it was not personal.', warm: () => 'I had to veto your text. I am sorry it came to that.', hard: () => 'We vetoed your text, and we would do it again.' },
};
// four ways to make the case for a text, crisis by crisis. law: the rules, peace: what could happen next, people: who is suffering, interest: what they get out of it
const ARGS = {
  suez: { law: 'The Charter does not allow anybody to invade Egypt over a canal.', peace: 'Moscow has threatened London and Paris with rockets. We have to stop this now.', people: 'Two hundred thousand people live in Port Said. The fleet is heading there.', interest: 'If war breaks out, no ship and no oil will get through the Canal.' },
  budapest: { law: 'No country may put a government in power with its tanks. That is in the Charter.', peace: 'If the fighting reaches the Austrian border, other armies will be drawn in.', people: 'The hospitals in Budapest have no bandages and no blood.', interest: 'Countries that help Hungary now will have a friend there for a long time.' },
  algiers: { law: 'The Charter gives every people the right to decide its own future. Algeria too.', peace: 'The war is already crossing into Tunisia and Morocco.', people: 'People are arrested at night in Algiers, and their families are told nothing.', interest: 'They have found oil in the Sahara. It is better to be on good terms with the Algerians.' },
  nicosia: { law: 'The people of Cyprus have the right to be consulted about their own island.', peace: 'Greece and Turkey could go to war over this, and both are in NATO.', people: 'Families in Nicosia are leaving their homes because they are afraid of their neighbours.', interest: 'With Cyprus at peace, the ports and the bases can be used. Now they cannot.' },
  damascus: { law: 'Turkey has no right to mass an army on the Syrian border.', peace: 'Washington stands behind Turkey, and Moscow behind Syria. It could become a world war.', people: 'Thousands of villagers have already fled from both sides of the border.', interest: 'The oil pipelines to the Mediterranean go through Syria.' }, jakarta: { law: 'The Dutch promised in 1949 to negotiate over New Guinea, and it has not been done.', peace: 'There are Dutch warships on the way, and Moscow is offering bombers to Jakarta.', people: 'Forty thousand Dutch people have been told to leave the country they were born in.', interest: 'The rubber and the tin of half the world come through those ports.' },
};
// the General Assembly after your speech: what the power that vetoed answers, and who asks for something, group by group
const FLOOR_NO = {
  US: 'The United States has explained its vote, and asks its friends to vote against this text.',
  SU: 'The Soviet Union does not recognise the right of this Assembly to discuss the matter.',
  UK: 'The United Kingdom asks members to consider who would carry out what this text demands.',
  FR: 'France considers that this text goes beyond the powers of the Assembly.',
  CN: 'My delegation asks members to vote against, and to respect the decision of the Council.',
};
const FLOOR_ASK = {
  latin: ['CO', 'Our group is divided. If you can offer us something, I think I can bring the others.'],
  west: ['SE', 'Several of us trade with both sides. A milder wording would make it easier to vote for.'],
  asia: ['IQ', 'We have voted for many texts that changed nothing. What help will come with this one?'],
  africa: ['Ethiopia', 'In 1936 we asked the League of Nations for help, and it did not come. We need a guarantee.'],
  east: ['YU', 'Not all of us follow Moscow. With a more careful wording, some could abstain.'],
};
// a second way to argue the same thing, for the next ambassador
const ARGS2 = {
  suez: { law: 'All of us voted in Korea that borders cannot be changed by force. It is the same here.', peace: 'There are three fleets in the same waters. An accident would be enough to widen the war.', people: 'Thousands of families are leaving Port Said with what they can carry.', interest: 'Half of Europe is getting ready to ration petrol. It will be worse if the Canal shuts.' },
  budapest: { law: 'The government that wanted to leave the Warsaw Pact was the legal one, and it has been removed.', peace: 'There are Soviet divisions a few miles from Austria. Nobody wants a battle there.', people: 'Hundreds of people cross into Austria every night, many of them with small children.', interest: 'Small countries are watching how you vote. They are your customers and your allies.' },
  algiers: { law: 'Four hundred thousand soldiers are fighting there. It is a war, and the Council can discuss it.', peace: 'Every month more young Algerians join the rebels. It is getting harder to negotiate.', people: 'We have the names of children who have lost their schools and their parents.', interest: 'Algeria will be independent one day, and it will remember who helped.' },
  nicosia: { law: 'Three governments claim the island, and none of them has asked the Cypriots.', peace: 'One more bomb in Nicosia, and Ankara may send troops.', people: 'Greeks and Turks who lived in the same street no longer speak to each other.', interest: 'Your ships stop in Cyprus. It is in your interest that the ports are safe.' },
  damascus: { law: 'Fifty thousand soldiers on a border are a threat of force, and the Charter forbids it.', peace: 'Both sides have guarantees from a great power. One shot would oblige them to act.', people: 'The farmers there cannot bring in the harvest. They will have nothing for the winter.', interest: 'Oil prices rise every day that this goes on.' }, jakarta: { law: 'A dispute between two members belongs in this Council, and not in the port of Jakarta.', peace: 'If the two fleets meet, somebody will fire. Neither government could then step back.', people: 'The Papuans have never been asked what they want.', interest: 'Whoever helps Indonesia now will trade with eighty million people.' },
};
// and to the power that is part of the crisis you do not say what you would say to the others
const ARGS_TO = {
  SU: {
    suez: { law: 'You have asked for the Charter to be applied in Egypt. This text does that.', peace: 'You have threatened to use rockets. This text gives you a way to step back.', people: 'The people of Port Said need to know this week that there will be no war.', interest: 'Vote for it, and Egypt will know who supported it.' },
    budapest: { law: 'You signed a peace treaty that recognises Hungary as an independent country.', peace: 'If the fighting goes on, the West will have to respond. Help me to avoid it.', people: 'Your own soldiers are dying in Budapest too. They are very young.', interest: 'You are losing the support of India, Yugoslavia and many Communists in Europe.' },
    damascus: { law: 'You say that Syria is threatened. This text says the same, and asks for a solution.', peace: 'If there is an incident on that border, you will be at war with the United States.', people: 'Your advisers are in those villages. They can tell you how people are living.', interest: 'Defending Syria is expensive. A peaceful border would cost you nothing.' } },
  UK: {
    suez: { law: 'You helped to write the Charter. You know that it forbids what you are preparing.', peace: 'Moscow is threatening you, and Washington will not support you. This is a way out.', people: 'There are large demonstrations in London against this war.', interest: 'You have petrol for six weeks. You need the Canal open more than anybody.' },
    nicosia: { law: 'You accepted independence for India. Cyprus is asking for the same right.', peace: 'You have Greece on one side and Turkey on the other. You cannot hold this alone.', people: 'Your soldiers there are nineteen and twenty years old, and they are being killed.', interest: 'You could keep the bases by agreement, and stop paying for a war.' } },
  FR: {
    suez: { law: 'France signed the Charter. It does not allow a landing in Egypt.', peace: 'Your fleet is advancing, and nobody has said where it will stop.', people: 'French families live in Port Said too, and the fleet is heading there.', interest: 'If you land, Egypt will sink ships in the Canal and nobody will get through.' },
    algiers: { law: 'France wrote the Declaration of the Rights of Man. The Algerians have read it.', peace: 'This war has already brought down two of your governments. Let us help you to end it.', people: 'French and Algerian families are burying their sons every week.', interest: 'You are keeping half a million men there. You cannot pay for that for long.' },
    jakarta: { law: 'This text asks two governments to negotiate. It says nothing about Algeria.', peace: 'You left Indochina three years ago. You know how a war in those islands would end.', people: 'There are French families in Jakarta too, and they are packing.', interest: 'The Dutch will ask you for ships and money if this goes on.' } },
  US: {
    damascus: { law: 'If any other country put fifty thousand men on a border, you would protest.', peace: 'If Turkey attacks, you are bound by treaty to follow. I do not think you want that.', people: 'The people of those villages are not Communists. They are farmers, and they are afraid.', interest: 'Your oil companies depend on that pipeline, and on good relations with the Arabs.' } },
};
// the countries of the Assembly at the end of 1956, group by group. The ids of the Council members are looked up in text.js
const NATIONS = {
  latin: ['Argentina', 'Bolivia', 'Brazil', 'Chile', 'CO', 'Costa Rica', 'CU', 'Dominican Republic', 'Ecuador', 'El Salvador', 'Guatemala', 'Haiti', 'Honduras', 'Mexico', 'Nicaragua', 'Panama', 'Paraguay', 'PE', 'Uruguay', 'Venezuela'],
  west: ['AU', 'Austria', 'BE', 'Canada', 'Denmark', 'Finland', 'FR', 'Greece', 'Iceland', 'Ireland', 'Italy', 'Luxembourg', 'Netherlands', 'New Zealand', 'Norway', 'Portugal', 'South Africa', 'Spain', 'SE', 'UK', 'US'],
  asia: ['Afghanistan', 'Burma', 'Cambodia', 'Ceylon', 'CN', 'Egypt', 'India', 'Indonesia', 'IR', 'IQ', 'Israel', 'Japan', 'Jordan', 'Laos', 'Lebanon', 'Nepal', 'Pakistan', 'PH', 'Saudi Arabia', 'Syria', 'Thailand', 'Turkey', 'Yemen'],
  africa: ['Ethiopia', 'Liberia', 'Libya', 'Morocco', 'Sudan', 'Tunisia'],
  east: ['Albania', 'Bulgaria', 'Byelorussia', 'Czechoslovakia', 'Hungary', 'Poland', 'Romania', 'SU', 'Ukraine', 'YU'],
};
const JOINED = [['africa', 'Ghana', 6], ['asia', 'Malaya', 12]]; // and the month they take their seat
// your people, each one in their own words. {c} is the crisis
const LINES = {
  hammarskjold: { negotiate: 'May I explain what this text is meant to achieve?', promise: 'If you support us now, I give you my word that we will support you later.', press: 'I will have to report to the Council that you refused. I would prefer not to.', court: 'I have not come about the vote. I would like to hear how you see the situation.', wait: 'We can continue another day.' },
  sandvik: { negotiate: 'Let me tell you what the other side has already accepted.', promise: 'Help us with this, and we will help you when you need it.', press: 'You can vote against, but everybody will know that you did.', court: 'I have no papers with me today. I came to listen.', wait: 'I will come back when it suits you better.' },
  iriarte: { negotiate: 'My friend, give me five minutes. I think this is good for both of us.', promise: 'Do this for us, and I will find a way to return the favour.', press: 'It would be a pity if the press learned that you are the only one against.', court: 'No politics today. How is your family?', wait: 'Let us leave it here for now.' },
  lacasse: { negotiate: 'I have been there. I will tell you what I saw.', promise: 'If you help us, we will owe you. I do not forget that.', press: 'There are soldiers waiting for this vote. I will have to tell them who stopped it.', court: 'I was told that we should know each other better. I agree.', wait: 'That is all for today.' },
  haddad: { negotiate: 'I would like to tell you how people are living there.', promise: 'If you support us, I will make sure that aid reaches your country too.', press: 'I will have to explain your vote to those families.', court: 'I did not come to ask for anything. How are things at home?', wait: 'It is late. We can talk another day.' },
  okoro: { negotiate: 'I would like to go through the text with you, clause by clause.', promise: 'We can put our commitment in writing.', press: 'The record of this meeting will be public. Please consider that.', court: 'I would like to know more about how your government sees this.', wait: 'Let us stop here for today.' },
  raman: { negotiate: 'Let me explain what will happen if we do nothing.', promise: 'If you help now, we will send you doctors and supplies when you need them.', press: 'People are dying while your government thinks about it.', court: 'You look tired. How are you?', wait: 'Think it over. I will come back.' },
  byrne: { negotiate: 'I will be straight with you about what this text does.', promise: 'Stand by us on this, and we will stand by you.', press: 'If you vote no, I will be asked why, and I will tell them.', court: 'I just wanted to say hello. We have only met in meetings.', wait: 'All right. Another time.' },
  kowalska: { negotiate: 'I think there has been a misunderstanding about the text. May I explain?', promise: 'If you support us, we will not forget it.', press: 'The other delegations already know that you are hesitating.', court: 'We can speak in your language, if you prefer.', wait: 'I will tell them that you need more time.' },
  varela: { negotiate: 'Let us sit down and look at it like old colleagues.', promise: 'Help me now, and my friends in Latin America will help you.', press: 'I would not like to tell your president that it was you.', court: 'Sit down, the coffee is on its way. How are your children?', wait: 'I will leave it with you. Good night.' },
  fahmy: { negotiate: 'I have drawings here. They explain it better than I can.', promise: 'If you support this, my engineers will be at your service.', press: 'Every week without a vote, another ship goes down.', court: 'I walked here across the bridge. Who built it?', wait: 'Think about the figures. I will come back.' },
  azari: { negotiate: 'May I tell you how the last three wars there began?', promise: 'When your own case comes up, I will find the documents for you.', press: 'Historians will look for this vote. They will find your name.', court: 'I have been reading your poets in the evenings.', wait: 'There is no hurry. We will speak again.' },
  aydin: { negotiate: 'Here is the road, and here are the two positions.', promise: 'If your border needs eyes one day, I will go myself.', press: 'The next shot will come from there, and you will have been warned.', court: 'I am told that you ride. So do I.', wait: 'Good. I will be at the hotel.' },
  tekle: { negotiate: 'I flew over it on Sunday. I can tell you what I saw.', promise: 'When you need a plane, call me. At any hour.', press: 'I have to tell the pilots whether they are going or not.', court: 'I saw your mountains from the air this morning.', wait: 'I have to go before the weather turns.' },
  mensah: { negotiate: 'Let me explain it as I would to my class. It is not difficult.', promise: 'My country will remember its friends.', press: 'I am disappointed. I expected more of you.', court: 'You remind me of a pupil of mine. He is a judge now.', wait: 'Think about it tonight. I will ask you again.' },
  cooper: { negotiate: 'Let me tell you how this sounds outside this building.', promise: 'I will see that your country gets the credit.', press: 'I am on the air at eight. What shall I tell them?', court: 'No microphone today. You have my word.', wait: 'We can talk again tomorrow. I am in the book.' },
  khin: { negotiate: 'I would like to hear your reasons first.', promise: 'I will tell the others that you took the first step.', press: 'I will wait here until you have an answer.', court: 'May I sit with you for a while?', wait: 'I am in no hurry.' },
  morita: { negotiate: 'I have prepared one page with the figures.', promise: 'We can spread your contribution over three years.', press: 'The markets open at nine. They will have heard.', court: 'I have brought you a small gift from Kyoto.', wait: 'I will leave you the page.' },
  rahayu: { negotiate: 'I will tell you what we need. It is water, first of all.', promise: 'We will train your nurses, as many as you send.', press: 'I have to choose who gets the last of the blood. Help me.', court: 'You should rest. You do not look well.', wait: 'I will come again after my shift.' },
  hayes: { negotiate: 'Let me show you what this crisis is costing your country.', promise: 'If you vote with us, I can see that the loan you asked for is discussed.', press: 'Investors are watching this vote. They do not like uncertainty.', court: 'May I invite you to lunch? No business, I promise.', wait: 'Let us talk again next week.' },
};
// more of the same people: each of them has four ways to say each thing, and never repeats one two months running
const MORE = {
  hammarskjold: {
    negotiate: ['I believe that we can find a wording that you can accept.', 'Let me begin with the points on which we already agree.', 'I would like to understand exactly what your objection is.'],
    promise: ['Your government will need this office one day. I will remember this.', 'I can offer you our support on your next proposal.', 'I will speak in favour of your request in the Assembly.'],
    press: ['If this fails, I will have to say publicly which governments opposed it.', 'The world expects an answer from this Council this month.', 'Your silence will be understood as a refusal.'],
    court: ['Would you walk with me? I have been in meetings all day.', 'I would like to know what your government expects of this office.', 'We should speak more often, and not only before a vote.'] },
  sandvik: {
    negotiate: ['Tell me which clause worries you, and we will look at it together.', 'I have spoken with both sides. They are closer than it seems.', 'A small change could make this acceptable to everybody.'],
    promise: ['When you need a mediator, call me and I will come.', 'We know that this is a risk for you, and we will not leave you alone.', 'I will speak for you when your turn comes.'],
    press: ['I will have to tell the others that you were the one who refused.', 'If you say no today, I do not think there will be another chance.', 'Your people will ask you why you did not vote for peace.'],
    court: ['I have an hour free. I thought I would spend it with you.', 'You told me that your daughter was ill. Is she better?', 'I would like to understand your position, even if we do not agree.'] },
  iriarte: {
    negotiate: ['I have spoken with the others. We only need you.', 'Listen, I know your minister. He can accept this.', 'Tell me what you need to say yes, and I will try to get it.'],
    promise: ['There is a seat free on the economic committee. I could mention your name.', 'You vote with us today, and I vote with you in the spring.', 'I will speak to the Latin American group for you.'],
    press: ['Your neighbours have already said yes. You will be alone.', 'The journalists are asking me who is blocking this.', 'If I were you, I would not want to explain this at home.'],
    court: ['I brought you a bottle of wine from home.', 'We have not talked calmly for months. That is a pity.', 'My wife sends you her regards.'] },
  lacasse: {
    negotiate: ['I have a map here. Let me show you where the troops are.', 'I counted the lorries myself. These are the numbers.', 'There are three things you should know before you vote.'],
    promise: ['If you ever need observers, I will come myself.', 'Help us here, and we will help you on your border.', 'You have my word on it.'],
    press: ['I have to write a report, and I will write what happened today.', 'Every week that we wait, more people are killed.', 'I lost men in a place like that because a vote came too late.'],
    court: ['Were you in the war? I was in Italy.', 'I am not much of a diplomat. I would rather talk outside, if you do not mind.', 'I wanted to thank you for seeing me last time.'] },
  haddad: {
    negotiate: ['I have a list of what they need. It is not long.', 'I was at the hospital on Tuesday. May I tell you about it?', 'Before we talk about the text, let me tell you about the people.'],
    promise: ['If something happens in your country, we will be there the next day.', 'We will say publicly that this aid came with your help.', 'I can offer you doctors and medicine for your own hospitals.'],
    press: ['There are lorries waiting at the border. They cannot leave without this vote.', 'I have photographs here. I think you should see them.', 'I will have to tell the hospital that the answer is no.'],
    court: ['My mother baked this. Please, take some.', 'I wanted to see you before I go back there.', 'You asked about my family last time. They are well, thank you.'] },
  okoro: {
    negotiate: ['I have looked at your three objections, and I think I can answer them.', 'Your own country voted for something very similar in 1950.', 'May I explain what this clause means in law?'],
    promise: ['I will write to your government to confirm it.', 'If you bring your own case to the Court, we will help you to prepare it.', 'You will have our legal support when you need it.'],
    press: ['Last year you said the opposite in the Assembly. I have the speech here.', 'You may be asked to explain your vote in public.', 'The Charter obliges you too. I will have to say so.'],
    court: ['I have been reading about the history of your country.', 'I would be glad to visit your Supreme Court one day.', 'May I ask how you came to this work?'] },
  raman: {
    negotiate: ['I know your worries. Let us talk about them one by one.', 'It is easier to stop this now than in six months.', 'This text will not solve everything, but it will save lives.'],
    promise: ['We will send help to your country without conditions.', 'You can always call me, whatever the vote is.', 'We will include your hospitals in the next programme.'],
    press: ['There is cholera in the camps. We do not have another month.', 'You have seen the figures. You know what a no means.', 'I will come back every day until you decide.'],
    court: ['I came to see how you are after this month.', 'Will you have tea with me? We need not talk about work.', 'My grandmother was from a town like yours.'] },
  byrne: {
    negotiate: ['I will not take long. Here is what we need from you.', 'I walked through that town last week. Let me tell you how it is.', 'It is a simple text. Let me tell you what it says.'],
    promise: ['If you help us, I will help you. I mean it.', 'I will ask Dublin to support you as well.', 'You will not have to ask me twice.'],
    press: ['My men are out there. They need this vote.', 'If the answer is no, tell me now and I will report it.', 'I do not have much time, and neither have they.'],
    court: ['Is there coffee? It is raining out there.', 'Do you play cards? We need a fourth on Thursdays.', 'I hear that you grew up on a farm. So did I.'] },
  kowalska: {
    negotiate: ['I was in the room when they discussed it. I can tell you what they meant.', 'I think the problem is one word in the translation.', 'Let us read it together, slowly.'],
    promise: ['If I hear something that concerns you, you will know it first.', 'We will remember who voted with us.', 'I will speak well of you to the others.'],
    press: ['I will have to tell the others what you have just said.', 'I know that your government is not united on this.', 'Everybody is waiting for you. They will not wait much longer.'],
    court: ['I lived in your country for a year, as a student.', 'How do you say good evening in your language?', 'I have two tickets for the concert. Would you like to come?'] },
  varela: {
    negotiate: ['I was a minister. I know what you can say yes to, and what you cannot.', 'I have read your last three speeches. This text says the same.', 'Which word troubles you? We can surely find another.'],
    promise: ['I will come to your national day, and I will not come alone.', 'You will have my vote when you ask for it.', 'I have never forgotten a favour. Ask anybody.'],
    press: ['Six governments have called me about your silence.', 'You can say no. But you will say it in front of everybody.', 'I have defended you all week. I cannot do it any longer.'],
    court: ['I came because I wanted to, and not because I was sent.', 'You still have that painting. I am glad.', 'They tell me you are leaving New York in the spring. Is it true?'] },
  fahmy: {
    negotiate: ['The canal is a hundred and sixty kilometres long. Let me show you what is blocked.', 'It is a practical matter. Let us treat it as one.', 'I will tell you what can be repaired, and how long it takes.'],
    promise: ['You have a port to rebuild. We can help you with it.', 'I will send you two good men for as long as you need them.', 'I give you my word, and I finish what I begin.'],
    press: ['I will have to write down who delayed the work.', 'You need that oil more than we do.', 'The divers are ready. They are waiting only for you.'],
    court: ['I brought you dates from my garden.', 'You studied in Zurich, I believe. So did I.', 'I would like to see the harbour while I am here. Would you come?'] },
  azari: {
    negotiate: ['Both sides quote the same treaty. I have brought the original.', 'You have accepted this principle before, in 1949.', 'I would like to read you one paragraph, no more.'],
    promise: ['I will write to your government, and I will sign it.', 'We will remember this vote, and so will the books.', 'You can count on us in the next session.'],
    press: ['Your government said the contrary eight years ago. I have the text.', 'To say nothing is also a decision, and it will be recorded.', 'I would prefer not to explain your reasons for you.'],
    court: ['There is a manuscript from your country in our library.', 'I wanted to hear you, and not to speak.', 'My students send you their questions. May I ask you one?'] },
  aydin: {
    negotiate: ['I have been on that line. There are four hundred metres between them.', 'Give me ten minutes and a table for the map.', 'This is what the text means for the men on the ground.'],
    promise: ['Vote with us and you will have our reports first.', 'I will not forget it. You can ask my old regiment.', 'You will have observers when you ask for them.'],
    press: ['I have to send my report at six. What shall I write?', 'They are waiting for an order. So am I.', 'I cannot promise you that it will be quiet next week.'],
    court: ['No maps today. Shall we walk?', 'I have brought you tobacco from Izmir.', 'I served with men from your country in Korea.'] },
  tekle: {
    negotiate: ['There is one runway open. We could use it tomorrow.', 'It is simple. We need a place to land and nobody shooting.', 'Let me tell you how many people are waiting there.'],
    promise: ['I will bring your own people out as well.', 'Help us now, and your cargo will never wait.', 'I give you my word, and my word flies on time.'],
    press: ['There are children at the end of that runway.', 'I can wait one day. They cannot.', 'They will ask me at the airport who said no.'],
    court: ['I have an hour before they fill the tanks.', 'I brought coffee from Harar. The real one.', 'Have you ever flown at night over the desert?'] },
  mensah: {
    negotiate: ['You know this lesson already. Your country taught it to mine.', 'I will go slowly, and you can stop me where you like.', 'There are three points. The second is the important one.'],
    promise: ['I will send you our best students.', 'Help us with this, and we will stand up for you.', 'I keep my promises. Children never forgive you if you do not.'],
    press: ['My own people are watching how you vote.', 'I will have to explain this at home, and I do not know how.', 'You know what the right answer is.'],
    court: ['I have knitted you a scarf. It is cold here.', 'Tell me about your mother.', 'I would like to visit a school while I am here.'] },
  cooper: {
    negotiate: ['People will hear about this vote tonight. Let us give them good news.', 'I have spoken with men on both sides. Would you like to hear them?', 'Say it to me in one sentence, and I will tell you if we can write it.'],
    promise: ['If you want to be heard, you know where I am.', 'Vote with us, and you will have ten minutes on the air.', 'I look after the people who help me.'],
    press: ['There are thirty journalists downstairs, and they are asking for you.', 'A no will be on every front page tomorrow.', 'I would rather tell this story with a better ending.'],
    court: ['I heard you play the piano. Is it true?', 'I liked what you said in the Assembly last week.', 'I know a place in Harlem with good music. Come with me.'] },
  khin: {
    negotiate: ['You have said what you do not want. What do you want?', 'The others are not against you. They are worried, as you are.', 'I have changed two words. Please, read it again.'],
    promise: ['When your turn comes, I will sit on your side of the table.', 'We are a small country, but we do not forget.', 'I will carry your message to Delhi myself.'],
    press: ['The others have moved. Only you have not.', 'If we stop now, the next envoy will be a general.', 'I cannot tell them that you did not know.'],
    court: ['I have brought you tea from the Shan hills.', 'You asked me about the monasteries. I have some photographs.', 'I had nothing to ask you today. I am glad to see you.'] },
  morita: {
    negotiate: ['A ceasefire costs less than a week of this.', 'Your trade with the region fell by a third in November.', 'Let us begin with what we can both afford.'],
    promise: ['I will look at your account myself.', 'There will be contracts for the reconstruction. I will think of you.', 'I will see that your payment is lower next year.'],
    press: ['I will have to show the others what you owe.', 'A long crisis will cost you more than anybody here.', 'I would prefer to write a different report.'],
    court: ['I am told that you play chess.', 'I wanted to thank you for your letter.', 'The cherry trees will be in flower soon in Washington.'] },
  rahayu: {
    negotiate: ['I was there for nine nights. May I tell you?', 'Both sides bring us their wounded. They are the same age.', 'If the shooting stops for two days, we can take everybody out.'],
    promise: ['When there is a flood in your country, we will come.', 'I will write to you and tell you what your vote did.', 'You will always find a bed with us, whoever you are.'],
    press: ['I will go back tonight and tell them.', 'There were forty yesterday. Today there are sixty.', 'I do not understand politics. I understand that they are dying.'],
    court: ['My mother sells flowers in Bandung. These are from her.', 'Thank you for the blankets. They arrived.', 'I wanted to see you when nobody was ill.'] },
  hayes: {
    negotiate: ['I have done the figures. Peace is cheaper for you.', 'Your exports have fallen since this began. May I show you?', 'Let us look at what your country would save.'],
    promise: ['I will speak to the World Bank about your request.', 'If you support us, your share of the costs can be reduced.', 'I can help you to find the credit that you need.'],
    press: ['If the crisis goes on, your credit will become more expensive.', 'The countries that pay for this will ask who voted against.', 'The banks are already asking me about your country.'],
    court: ['I have a table for two at one o\u2019clock. Will you join me?', 'No figures today. I would like to know you better.', 'My wife and I would be glad to have you for dinner.'] },
};
for (const a in MORE) for (const t in MORE[a]) LINES[a][t] = [LINES[a][t], ...MORE[a][t]];
// what they say about a line of your text they dislike, and what they would write instead
const SPOKEN = {
  hate: {
    calm: 'You only call for calm. That is not enough.', cease: 'We cannot accept a ceasefire now. It would leave things as they are.', condemn: 'You condemn one side by name. We cannot vote for that.',
    t_none: 'The text does not mention the troops. We think it should.', phased: 'You accept a slow withdrawal. We do not.', now: 'You ask the troops to leave at once. That is not possible.',
    f_none: 'There is nobody to supervise it. How will you make it work?', observers: 'You want to send observers. We do not want them there.', keepers: 'You want to send a United Nations force. We are against it.', takeover: 'You want the United Nations to run the territory. We will not accept that.',
    suez_a: 'You say that the Canal is open to all ships. We cannot agree to that.', suez_b: 'You recognise the Canal as Egyptian. We cannot sign that.', budapest_a: 'You only offer aid for the refugees. That avoids the real question.', budapest_b: 'You ask for an inquiry in Hungary. We are against it.',
    algiers_a: 'You want to send doctors to Algeria. We see that as interference.', algiers_b: 'You recognise the right of the Algerians to decide. We cannot accept that.', nicosia_a: 'You ask for talks between the communities. We do not think that is the way.', nicosia_b: 'You ask for a vote in Cyprus. It would divide the island.', damascus_a: 'You ask for talks across the border. We are not ready for that.', damascus_b: 'You want to stop the arms shipments. We cannot agree.', jakarta_a: 'You want the United Nations at the table. We would leave it to the two of them.', jakarta_b: 'You ask the Papuans to choose. That would never end.',
  },
  want: {
    calm: 'If you only called for calm, we could consider it.', cease: 'Ask for a ceasefire and nothing more, and we could consider it.', condemn: 'We want the text to say who is responsible.',
    t_none: 'If you take out the part about the troops, we can talk.', phased: 'If the troops could leave in stages, we would think about it.', now: 'We want the troops to leave at once, and we want the text to say it.',
    f_none: 'If you do not send anybody, it is easier for us.', observers: 'If you sent only observers, we could accept it.', keepers: 'We would like to see a United Nations force there.', takeover: 'We think that the United Nations should take charge of the territory.',
    suez_a: 'If the text guarantees free passage for all ships, we can support it.', suez_b: 'We want the text to say that the Canal is Egyptian.', budapest_a: 'Add aid for the refugees, and it will be easier for us.', budapest_b: 'We want an inquiry into what happened in Hungary.',
    algiers_a: 'If the text spoke of medical aid, we could vote for it.', algiers_b: 'We want the text to recognise the right of the Algerians to decide.', nicosia_a: 'Ask the two communities to negotiate, and we could support it.', nicosia_b: 'We want the Cypriots to vote on their future.', damascus_a: 'Ask both sides to talk, and we could support it.', damascus_b: 'We want the arms shipments to stop, on both sides.', jakarta_a: 'Ask both governments to talk, and we could support it.', jakarta_b: 'We want the text to say that the Papuans will be asked.',
  },
  ok: 'We have no problem with the wording. The difficulty is elsewhere.',
};
// what your people live through, crisis by crisis
const FIELD = {
  mediate_ok: { suez: x => `${x.A} brings Egyptian and British officers to the same table. They agree on a ceasefire line.`, budapest: x => `${x.A} arranges a truce of one night in Budapest, so that the wounded can be moved.`, algiers: x => `${x.A} carries a message from the rebels to the French command, and returns with an answer.`, nicosia: x => `${x.A} persuades the leaders of both communities to meet in Nicosia.`, damascus: x => `${x.A} arranges a meeting between a Turkish and a Syrian colonel at the border.`, jakarta: x => `${x.A} carries a letter from Jakarta to The Hague, and brings back an answer.` },
  mediate_hold: { suez: x => `Neither side wants to be the first to withdraw from Suez. ${x.A} will have to try again.`, budapest: x => `${x.A} waits all day at the ministry in Budapest, and nobody comes out.`, algiers: x => `${x.A} calls two meetings in Algiers. The French do not come to either.`, nicosia: x => `The two sides in Nicosia cannot agree on where to meet. ${x.A} makes no progress.`, damascus: x => `The officers on the border tell ${x.A} that they have no orders to negotiate.`, jakarta: x => `The minister in Jakarta keeps ${x.A} waiting for three days.` },
  verified: { suez: x => `${x.A} counts the guns on both sides of the Canal and sends the list to New York.`, budapest: x => `${x.A} leaves Budapest with photographs of what has happened.`, algiers: x => `${x.A} gathers names, dates and places from witnesses in Algiers.`, nicosia: x => `${x.A} visits every roadblock on the island and marks them on a map.`, damascus: x => `${x.A} spends two days on the border counting tanks and lorries.`, jakarta: x => `${x.A} counts the seized offices in Jakarta, and the ships waiting in the port.` },
  relief: { suez: x => `Water and flour reach Port Said by boat. ${x.A} arrives with the first load.`, budapest: x => `${x.A} gets eleven lorries of medicine through to Budapest.`, algiers: x => `${x.A} opens a clinic in the Casbah of Algiers. Hundreds of people come on the first day.`, nicosia: x => `${x.A} hands out food in both parts of Nicosia, the same amount in each.`, damascus: x => `${x.A} brings tents and blankets to the villages on the border.`, jakarta: x => `${x.A} finds beds and milk for the families waiting in the port of Jakarta.` },
};

// what they say when their name is called. On a crisis: the first time it comes to a vote. more: the times after that
const CALLED = {
  US: { suez: { y: 'We regret having to vote against our allies. The United States votes yes.', n: 'We agree with the aim, but not with this text. The United States votes no.' }, budapest: { y: 'The United States stands with the people of Hungary, and votes yes.' }, algiers: { a: 'France is our ally. The United States abstains.' }, damascus: { n: 'The text says nothing of Soviet arms in Syria. The United States votes no.', y: 'We want this settled without a war. The United States votes yes.' }, jakarta: { a: 'The United States has friends on both sides of this dispute, and abstains.', y: 'We ask both governments to sit down together. The United States votes yes.' },
    more: { y: ['The United States supports the text, and votes yes.', 'Yes. We ask all parties to respect it.'], n: ['The United States cannot accept this text, and votes no.', 'No. Our reasons have not changed.'], a: ['The United States abstains, and will explain its vote afterwards.', 'We abstain.'] } },
  SU: { suez: { y: 'London and Paris must leave Egypt in peace. The Soviet Union votes in favour.', n: 'The text protects the aggressors. The Soviet Union votes against.' }, budapest: { n: 'The Council has no right to discuss Hungary. The Soviet Union votes against.', a: 'The Soviet Union does not recognise this debate, and abstains.' }, algiers: { y: 'The Algerian people are fighting for their freedom. The Soviet Union votes in favour.' }, damascus: { y: 'Syria has the right to live in peace. The Soviet Union votes in favour.', n: 'The text does not name Turkey. The Soviet Union votes against.' }, jakarta: { y: 'New Guinea must be free of colonial rule. The Soviet Union votes in favour.' },
    more: { y: ['The Soviet Union votes in favour.', 'In favour. We expect the text to be carried out.'], n: ['The Soviet Union votes against, and asks that its reasons be recorded.', 'Against. We said so from the beginning.'], a: ['The Soviet Union abstains.', 'We will not take part in this vote. We abstain.'] } },
  UK: { suez: { n: 'The text ignores the reasons for our action. The United Kingdom votes against.', y: 'Her Majesty\u2019s Government will call its ships home, and votes in favour.', a: 'The United Kingdom cannot support the text, and will not oppose it. We abstain.' }, budapest: { y: 'The United Kingdom condemns what has been done to Hungary, and votes in favour.' }, algiers: { n: 'This is an internal matter of France. The United Kingdom votes against.' }, nicosia: { n: 'Cyprus is under British sovereignty. The United Kingdom votes against.', y: 'The United Kingdom is ready to negotiate on Cyprus, and votes in favour.' }, damascus: { y: 'The United Kingdom wants to see calm on that border, and votes in favour.' }, jakarta: { n: 'The Netherlands is responsible for that territory. The United Kingdom votes against.', y: 'The text leaves the door open to an agreement. The United Kingdom votes in favour.' },
    more: { y: ['The United Kingdom votes in favour.', 'In favour, with some reservations about the wording.'], n: ['The United Kingdom regrets that it must vote against.', 'Against. We have explained our position.'], a: ['The United Kingdom abstains.', 'We have listened to the debate with interest, and we abstain.'] } },
  FR: { suez: { n: 'The text rewards Colonel Nasser. France votes against.', y: 'France will bring its ships and its men home, and votes in favour.', a: 'France does not agree with the text, but will not stop it. We abstain.' }, budapest: { y: 'France salutes the courage of the Hungarians, and votes in favour.' }, algiers: { n: 'Algeria is France. This Council has no say in it. We vote against.', a: 'France takes note of the text, and abstains.', y: 'France is ready to negotiate in Algeria, and votes in favour.' }, nicosia: { y: 'France hopes for an agreement in Cyprus, and votes in favour.' }, jakarta: { n: 'This text would be used against others tomorrow. France votes against.', y: 'France is glad to see two friends negotiate, and votes in favour.' },
    more: { y: ['France votes in favour.', 'In favour. France will do its part.'], n: ['France votes against, as we announced.', 'Against. The text is unjust to my country.'], a: ['France abstains.', 'My government has not been able to decide. France abstains.'] } },
  CN: { suez: { a: 'London and Cairo have both recognised Peking. The Republic of China abstains.', y: 'Egypt has the right to its territory. The Republic of China votes in favour.' }, budapest: { y: 'We too have suffered a Communist army. The Republic of China votes in favour.' }, algiers: { a: 'The Republic of China does not wish to offend France, and abstains.' },
    more: { y: ['The Republic of China votes in favour.', 'In favour. We thank the Secretary-General for his work.'], n: ['The Republic of China votes against, and regrets it.', 'Against, on the instructions of my government.'], a: ['The Republic of China abstains.', 'We are waiting for instructions, and we abstain.'] } },
  CU: { suez: { y: 'The Canal is in Egypt and belongs to Egypt. Cuba votes yes.' }, budapest: { y: 'Cuba is with the students of Budapest. We vote yes!' }, algiers: { y: 'Every people has the right to be free. Cuba votes yes.' }, damascus: { a: 'My government has asked me to abstain.' }, jakarta: { y: 'A flag from Europe has no business in New Guinea. Cuba votes yes.' },
    more: { y: ['Cuba votes yes, with conviction.', 'Yes. The people of Cuba support this text.'], n: ['Cuba votes no. I follow my instructions.', 'I am sorry. Cuba votes no.'], a: ['Cuba abstains.', 'I would have liked to vote for it. Cuba abstains.'] } },
  PE: { suez: { y: 'Egypt may nationalise the company if it pays for it. Peru votes in favour.', a: 'Peru still has legal doubts, and abstains.' }, budapest: { y: 'The intervention in Hungary was illegal. Peru votes in favour.' }, algiers: { a: 'Peru is not certain that the Council is competent in this matter. We abstain.' },
     more: { y: ['The text is in accordance with the Charter. Peru votes in favour.', 'Peru votes in favour.'], n: ['The text goes beyond the powers of the Council. Peru votes against.', 'Peru votes against, and will send its reasons in writing.'], a: ['Peru has reservations about one clause, and abstains.', 'Peru abstains.'] } },
  BE: { suez: { n: 'Belgium will not vote against its allies. We vote no.', y: 'Belgium asks its friends to call the fleet home, and votes in favour.' }, budapest: { y: 'Belgium has opened its doors to the Hungarians. We vote in favour.' }, algiers: { n: 'Belgium considers this an internal matter of France, and votes against.' },
    more: { y: ['Belgium is glad to vote in favour.', 'In favour. We hope that this will help.'], n: ['Belgium is sorry to have to vote against.', 'Against. We would have preferred another text.'], a: ['Belgium would like to see more talks first, and abstains.', 'Belgium abstains.'] } },
  YU: { suez: { y: 'No fleet decides what belongs to Egypt. Yugoslavia votes in favour.' }, budapest: { a: 'Yugoslavia is worried by what is happening in Hungary, and abstains.', y: 'No army has the right to decide for the Hungarians. Yugoslavia votes in favour.', n: 'The text would make things worse. Yugoslavia votes against.' }, algiers: { y: 'We fought for our own freedom. Yugoslavia votes in favour.' },
    more: { y: ['Yugoslavia votes in favour.', 'In favour. We decided this by ourselves.'], n: ['The text serves one bloc. Yugoslavia votes against.', 'Yugoslavia votes against.'], a: ['Yugoslavia does not support either side, and abstains.', 'Yugoslavia abstains.'] } },
  IR: { suez: { y: 'Every country has the right to its own resources. Iran votes in favour.', a: 'Our oil goes through that canal, and London buys it. Iran abstains.' }, budapest: { y: 'Iran knows what a foreign occupation is, and votes in favour.' }, algiers: { y: 'Our Muslim brothers in Algeria deserve to be heard. Iran votes in favour.' },
    more: { y: ['Iran is pleased to vote in favour.', 'In favour, with our thanks to those who wrote the text.'], n: ['With great regret, Iran votes against.', 'Iran is not able to support the text, and votes against.'], a: ['Iran abstains, with respect for both sides.', 'Iran abstains.'] } },
  AU: { suez: { n: 'Australia supports Britain in this, and votes no.', y: 'It is time to stop this. Australia votes yes.' }, budapest: { y: 'The Hungarian athletes are our guests in Melbourne. Australia votes yes.' }, algiers: { n: 'We see this as a matter for France. Australia votes no.' }, nicosia: { n: 'We see this as a matter for Britain. Australia votes no.' }, jakarta: { n: 'We do not want this war next to us, and the text invites it. Australia votes no.', y: 'It keeps the peace on our doorstep. Australia votes yes.' },
    more: { y: ['Australia is happy with the text, and votes yes.', 'Yes.'], n: ['Australia cannot support this, and votes no.', 'No. We think there is a better way.'], a: ['Australia abstains.', 'We are not convinced either way. Australia abstains.'] } },
  CO: { budapest: { y: 'The Council must not stay silent on Hungary. Colombia votes yes.' }, algiers: { y: 'The Charter speaks of all peoples. Colombia votes yes.' }, nicosia: { y: 'Colombia believes in negotiation, and votes yes.' }, damascus: { y: 'We still have time to prevent a war. Colombia votes yes.' }, jakarta: { y: 'Two governments have asked to be heard. Colombia votes yes.' }, suez: { y: 'Colombia votes yes, and offers a battalion for the United Nations force.' },
    more: { y: ['Colombia votes yes.', 'Yes. We will also contribute to carrying it out.'], n: ['Colombia thinks that the text goes against the Charter, and votes no.', 'I am sorry to say that Colombia votes no.'], a: ['Colombia had hoped for a stronger text, and abstains.', 'Colombia abstains.'] } },
  SE: { budapest: { y: 'There are thousands of refugees to look after. Sweden votes yes.' }, algiers: { y: 'We are concerned by the reports of torture. Sweden votes yes.' }, nicosia: { y: 'The Cypriots must be part of the solution. Sweden votes yes.' }, suez: { y: 'Sweden votes yes, and is ready to send soldiers and aid.' }, damascus: { y: 'It is better to act before a war than after it. Sweden votes yes.' }, jakarta: { y: 'The people who live there must be part of this. Sweden votes yes.' },
    more: { y: ['Sweden votes yes, and asks when the work will begin.', 'Sweden votes yes.'], n: ['The text will not help the people concerned. Sweden votes no.', 'Sweden votes no, and is ready to work on another text.'], a: ['Sweden has doubts about how this will be carried out, and abstains.', 'Sweden abstains.'] } },
  IQ: { suez: { y: 'Whoever threatens Egypt threatens every Arab country. Iraq votes yes.' }, budapest: { y: 'Iraq votes yes, and asks for the same attention to Algeria.' }, algiers: { y: 'Iraq stands with the Algerian people, and votes yes.' }, damascus: { a: 'Both countries are our neighbours. Iraq abstains.', y: 'Nobody in the region wants another war. Iraq votes yes.' }, jakarta: { y: 'Bandung spoke with one voice about New Guinea. Iraq votes yes.' }, nicosia: { a: 'We have treaties with Britain and with Turkey. Iraq abstains.' },
    more: { y: ['Iraq votes yes, and expects results.', 'Iraq votes yes.'], n: ['The Arab peoples would not understand this text. Iraq votes no.', 'Iraq votes no.'], a: ['My government is divided on this. Iraq abstains.', 'Iraq abstains.'] } },
  PH: { budapest: { y: 'We know what it is to fight an occupation. The Philippines votes yes.' }, algiers: { y: 'We were a colony ourselves. The Philippines votes yes.' }, nicosia: { y: 'We hope that the Cypriots find a peaceful solution. The Philippines votes yes.' }, damascus: { n: 'The text does not mention Soviet arms. The Philippines votes no.', y: 'We do not want another world war. The Philippines votes yes.' }, jakarta: { y: 'Our neighbours should settle this without ships. The Philippines votes yes.', a: 'We have friends on both sides of that sea. The Philippines abstains.' }, suez: { y: 'That fleet has no business off Egypt. The Philippines votes yes.' },
    more: { y: ['The Philippines is glad to vote yes.', 'Yes. Manila fully supports the text.'], n: ['I am sorry. The Philippines votes no.', 'The Philippines cannot support the text, and votes no.'], a: ['The Philippines needs more time, and abstains.', 'The Philippines abstains.'] } },
};
// r: y, n, v or a. nth: how many times this crisis has come to a vote before; go: a number that changes from vote to vote
// what each one says when the Council votes on your second term
const ABOUT_YOU = {
  US: { y: 'My government does not always like your answers. It trusts them. Yes.', a: 'We have no name to put forward against you, and no reason to insist. The United States abstains.', n: 'Congress asks what it has paid for. We want somebody else. No.' },
  SU: { y: 'The Soviet Union has had many complaints, and you have listened to all of them. In favour.', a: 'We do not share your view of the last year. We will not stand in the way.', n: 'A Secretary-General must belong to everybody. You have not. The Soviet Union votes against.' },
  UK: { y: 'It has been a difficult year for my country, and you were fair to us in it. The United Kingdom votes in favour.', a: 'There are mixed feelings in London. We shall abstain.', n: 'I regret this personally. My instructions are to vote against.' },
  FR: { y: 'France has argued with you more than anybody has. It would rather argue with you than with another. In favour.', a: 'France takes note of the candidacy. It abstains.', n: 'You have made our affairs your own. France votes against.' },
  CN: { y: 'You came to see us when others did not. China votes in favour.', a: 'China has no objection, and no enthusiasm. We abstain.', n: 'My government was not heard this year. China votes against.' },
  AU: { y: 'You said what you would do, and then you did it. Yes from us.', a: 'Canberra cannot make up its mind, so I will sit this one out.', n: 'You let us down, and people at home remember. No.' },
  CU: { y: 'With pleasure! Small countries sleep better with you in that office. In favour.', a: 'I had a speech ready, and Havana cut it. We abstain.', n: 'I like you. My government does not. Against.' },
  CO: { y: 'Our soldiers serve under your flag, and they write good letters home. Colombia votes yes.', a: 'I asked Bogot\u00e1 twice. We abstain.', n: 'We expected more support. Colombia votes no.' },
  SE: { y: 'I know what the camps looked like before you sent help. Sweden votes in favour.', a: 'It would not be proper for Sweden to press its own candidate. We abstain.', n: 'It is hard for me to say this. Sweden votes against.' },
  IQ: { y: 'You spoke to Baghdad as you speak to London. Iraq is in favour.', a: 'My government is waiting to see what others do. Iraq abstains.', n: 'You were not there when the region needed you. Iraq votes against.' },
  PH: { y: 'I have known commanders who never came to the front. You did. The Philippines votes yes.', a: 'Manila has not sent instructions. I must abstain.', n: 'A promise is a promise, Secretary-General. The Philippines votes no.' },
};
const calledOut = (m, r, crisis, nth, go) => { const k = r === 'v' ? 'n' : r, C = CALLED[m] || {}, own = C[crisis] && C[crisis][k]; if (own && !nth) return own; const l = [VOICES[m]['v' + k]].concat((C.more || {})[k] || []); return l[go % l.length]; };

// other ways for the same thing to happen, so that no two months read alike. Which one comes up depends on the month and on who went
const AGAIN = {
  works: {
    US: ['The State Department has asked for a copy of the text and seems interested.', 'Whitlock promises to recommend it to the President.'],
    SU: ['Velichko says that Moscow sees some positive points in the text.', 'Moscow sends new instructions, more favourable than the last ones.'],
    UK: ['London no longer rules out supporting the text.', 'Sir Edmund says that the Cabinet has softened its position.'],
    FR: ['Paris calls the text interesting, and asks for a few days.', 'Vauclair agrees to defend the text before his minister.'],
    CN: ['Taipei thanks you for the visit and will take your arguments into account.', 'Lin says that he will recommend the text to his government.'],
    CU: ['Quesada tells the press that he likes the text.', 'Havana answers that it is on your side.'],
    PE: ['Belmonte finds a precedent that supports the text.', 'Lima accepts the legal arguments.'],
    BE: ['The Baron has spoken with the minister, and the minister agrees.', 'Brussels says that it could vote for the text.'],
    YU: ['Dragovi\u0107 says that Belgrade is now closer to a yes.', 'Belgrade appreciates that you asked for its opinion.'],
    IR: ['Nouri assures you that Tehran looks well on the text.', 'Tehran sends a friendly answer, and that is a good sign.'],
    AU: ['Tolliver says that Canberra finds the text fair.', 'Canberra will not follow London blindly this time.'],
    CO: ['Restrepo convinces his minister by telephone.', 'Bogot\u00e1 is ready to support the text in public.'],
    SE: ['Dahlstr\u00f6m suggests a small correction and supports the text.', 'Stockholm has checked your figures and accepts them.'],
    IQ: ['Al-Rawi says in private that Baghdad may vote with you.', 'Baghdad moves towards your position.'],
    PH: ['Villareal has spoken in favour of the text to other delegations.', 'Manila answers that it agrees with you.'],
  },
  fails: {
    US: ['Whitlock listens to you, but Washington does not change its instructions.', 'Washington agrees with the principles, but not with the text.'],
    SU: ['Velichko repeats the position of Moscow, word for word.', 'Moscow refuses to discuss the text.'],
    UK: ['London will not move before the next meeting of the Cabinet.', 'Sir Edmund thanks you, and promises nothing.'],
    FR: ['Vauclair says that Paris will not negotiate on this.', 'The government in Paris is in crisis, and nobody can answer you.'],
    CN: ['Lin receives you politely, but has no new instructions.', 'Taipei prefers to wait for Washington.'],
    CU: ['Quesada cannot see you, and sends his apologies.', 'Havana has more urgent problems at home.'],
    PE: ['Belmonte still has objections to two of the clauses.', 'Lima asks for more time to study the text.'],
    BE: ['The Baron does not want to upset Paris.', 'Brussels prefers not to commit itself yet.'],
    YU: ['Dragovi\u0107 thinks that the text favours one of the blocs.', 'Belgrade does not trust your proposal.'],
    IR: ['Nouri is very kind, but gives you no answer.', 'Tehran does not want to make an enemy of Moscow.'],
    AU: ['Tolliver says that Canberra is not very interested in this.', 'Canberra will vote with London.'],
    CO: ['Restrepo cannot get an answer from Bogot\u00e1.', 'Bogot\u00e1 thinks that this is not the moment.'],
    SE: ['Dahlstr\u00f6m finds an error in the figures. The meeting ends there.', 'Stockholm wants to know first how the text will be carried out.'],
    IQ: ['Al-Rawi says that he cannot defend this in Baghdad.', 'There are demonstrations in Baghdad, and the government will not take the risk.'],
    PH: ['Villareal has already promised his vote to somebody else.', 'Manila prefers to follow Washington.'],
  },
  field: {
    mediate_ok: {
      suez: [x => `${x.A} keeps both commands in contact by telephone all night. By morning everybody is where they were.`, x => `${x.A} gets Egyptians and French to agree on who collects the tolls while they talk.`],
      budapest: [x => `${x.A} obtains permission to open a bridge in Budapest for food and doctors.`, x => `A Soviet commander agrees to let ${x.A} take the wounded out of the city.`],
      algiers: [x => `${x.A} gets both sides to keep the fighting away from the schools of Algiers.`, x => `${x.A} arranges a secret meeting between a French official and the rebels.`],
      nicosia: [x => `The curfew in Nicosia is lifted for the first time in weeks, thanks to ${x.A}.`, x => `${x.A} gets both communities to repair the water supply together.`],
      damascus: [x => `${x.A} convinces both armies to move back one kilometre from the border.`, x => `Turks and Syrians agree with ${x.A} on a telephone line between the two commands.`], jakarta: [x => `${x.A} gets the Dutch ships unloaded, in return for a date to begin talks.`, x => `The two foreign ministers speak by telephone, with ${x.A} on a third line.`],
    },
    mediate_hold: {
      suez: [x => `Cairo accepts the proposal of ${x.A}, and London rejects it.`, x => `The delegations meet for six hours in Suez without agreement. ${x.A} asks for another meeting.`],
      budapest: [x => `The official who was going to receive ${x.A} in Budapest has been dismissed.`, x => `${x.A} is not given a pass to enter the centre of Budapest.`],
      algiers: [x => `The curfew in Algiers prevents the meeting that ${x.A} had arranged.`, x => `The man that ${x.A} was going to meet in Algiers has been arrested.`],
      nicosia: [x => `The governor and the archbishop refuse to sit at the same table. ${x.A} speaks with each of them alone.`, x => `Neither side accepts the map that ${x.A} proposes for Nicosia.`],
      damascus: [x => `Both armies tell ${x.A} that they are only on manoeuvres.`, x => `The government in Damascus changes, and ${x.A} has to begin again.`], jakarta: [x => `${x.A} is received with tea and flowers in Jakarta, and with no answer.`, x => `The Hague tells ${x.A} that it will not talk while its companies are occupied.`],
    },
    verified: {
      suez: [x => `${x.A} goes along the Canal with the pilots and notes every gun on the bank.`],
      budapest: [x => `${x.A} copies the lists of wounded from the hospitals in Budapest.`],
      algiers: [x => `${x.A} speaks with families in Algiers and writes down what they say.`],
      nicosia: [x => `${x.A} hears witnesses from both communities, and compares what they say.`],
      damascus: [x => `${x.A} photographs the Turkish positions from the Syrian side.`], jakarta: [x => `${x.A} visits the seized plantations outside Jakarta and writes down what has been taken.`],
    },
    relief: {
      suez: [x => `${x.A} gets the water pumps of Port Said working again.`],
      budapest: [x => `${x.A} reaches Budapest with a train of blankets and food.`],
      algiers: [x => `${x.A} hands out milk and medicine in the poorest districts of Algiers.`],
      nicosia: [x => `${x.A} brings flour into Nicosia for the families who have lost their homes.`],
      damascus: [x => `${x.A} vaccinates the children of four villages on the border.`], jakarta: [x => `${x.A} gets four hundred families on board a liner, with doctors and food for the voyage.`],
    },
  },
  news: {
    votes_ok: [x => `${x.A} speaks with eleven delegations. The text on ${TEXT.topic[x.topic]} has new supporters.`, x => `Two delegations tell ${x.A} that they have changed their minds on ${TEXT.topic[x.topic]}.`],
    fail_votes: [x => `${x.A} speaks with six delegations, and none of them wants to commit itself.`, x => `The delegations avoid ${x.A} this month.`],
    raised_ny: [x => `${x.A} goes round the delegations with the list of unpaid dues. Three of them settle: $${x.n} million.`, x => `The foundations of Manhattan hear ${x.A} out, and give $${x.n} million.`, x => `The Fifth Committee, the one that holds the purse, hears ${x.A} and votes $${x.n} million more.`, x => `A concert at Carnegie Hall raises $${x.n} million for the United Nations. ${x.A} organised it.`],
    fail_funds_ny: [x => `${x.A} goes round the delegations with the list of unpaid dues. They will all look into it.`, x => `The Fifth Committee, the one that holds the purse, puts off the request of ${x.A} until the next session.`, x => `The foundations of Manhattan hear ${x.A} out. Their money for this year is already promised.`],
    raised_col: [x => `${x.A} calls the consuls in ${x.P} together, and their governments give $${x.n} million.`, x => `A radio appeal by ${x.A}, from ${x.P}, raises $${x.n} million.`, x => `${x.A} writes to twenty governments from ${x.P}. Four answer, with $${x.n} million.`],
    fail_funds_col: [x => `The consuls in ${x.P} hear ${x.A} out. None of them has leave to promise money.`, x => `The radio appeal by ${x.A} from ${x.P} is badly heard, and no money comes.`],
    raised_red: [x => `The government of ${x.P} gives $${x.n} million after a visit from ${x.A}.`, x => `${x.A} spends three nights in ${x.P} over one figure, and leaves with $${x.n} million.`, x => `The ministry in ${x.P} pays $${x.n} million, and asks ${x.A} to sign for it four times.`],
    raised: [x => `The government of ${x.P} gives $${x.n} million after a visit from ${x.A}.`, x => `${x.A} returns from ${x.P} with $${x.n} million for the United Nations.`, x => `A radio appeal by ${x.A} raises $${x.n} million in ${x.P}.`, x => `${x.A} meets the bankers of ${x.P}, and they give $${x.n} million.`, x => `A dinner in ${x.P} raises $${x.n} million for the United Nations. ${x.A} organised it.`],
    fail_funds: [x => `${x.P} tells ${x.A} that there is no money this year.`, x => `${x.A} asks for funds in ${x.P} and comes back without any.`],
    troops: [x => `${x.P} promises ${x.A} a battalion for the next mission.`, x => `The army of ${x.P} begins to train soldiers for the United Nations.`],
    fail_troops: [x => `The minister of defence in ${x.P} refuses to send soldiers.`, x => `${x.P} offers ${x.A} a few officers, but no troops.`],
    support: [x => `${x.P} promises to return the favour at the next vote.`, x => `${x.A} helps ${x.P} with a request in New York. They will remember it.`],
    fail_support: [x => `${x.P} does not want trouble with the great powers.`, x => `${x.A} is well received in ${x.P}, but gets no promise.`],
    prepared: [x => `${x.A} finds quarters, water and roads for a mission in ${x.C}.`, x => `${x.A} leaves everything ready for the peacekeepers in ${x.C}.`],
    courted: [x => `${x.A} spends the month in ${x.P} and meets half of the government. Relations with ${x.M} improve.`, x => `${x.A} is invited to several private dinners in ${x.P}. ${x.M} is friendlier towards you.`],
    address: [x => `${x.A} speaks before the General Assembly and is applauded by most of the delegations.`],
    talk_harm: [x => `${x.A} offends the government in ${x.P}. Relations with ${x.M} get worse.`, x => `The meeting in ${x.P} ends badly for ${x.A}. Relations with ${x.M} get worse.`],
    traded: [x => `${x.A} closes a deal in ${x.P}: a vote in return for a change in the text.`, x => `${x.P} will vote with you. In return, ${x.A} changes one clause.`, x => `${x.A} returns from ${x.P} with a vote and a different text.`],
    learned: [x => `${x.A} has gained experience and can learn something new.`, x => `The work of these months has made ${x.A} better at the job.`, x => `${x.A} is ready to take on more difficult work.`],
    hurt: [x => `${x.A} is wounded by a stray bullet in ${x.C}, and will need a month to recover.`, x => `The car of ${x.A} hits a mine near ${x.C}. The injuries are not serious, but there will be a month of rest.`],
    fail_answer: [x => `${x.A} cannot get the permits in ${x.P}, and the help does not arrive.`, x => `The authorities in ${x.P} do not let ${x.A} begin.`],
    mission_holds: [x => `The blue helmets keep the peace in ${x.C} for another month.`, x => `A quiet month in ${x.C}, under the eyes of the blue helmets.`],
    truce: [x => `Both sides in ${x.C} accept the resolution and stop firing. Level ${x.level}.`],
    dues: [x => `$${x.n} million comes in from the members, and $${x.up} million goes out on staff and missions.`],
  },
};
// each wording comes out once before any of them comes back; w counts the times that this piece of news has been given, wc the times for this place
const again = (x, l, n = x.w) => { if (n !== undefined) return l[(n + (state.sim.seed || 0) % 7) % l.length]; const g = Object.keys(state.sim.agents), t = x.turn || state.sim.turn; return l[(t + Math.max(0, g.indexOf(x.a)) * 2 + (state.sim.oath || '').length) % l.length]; };
const voiceNews = (x, k) => again(x, [VOICES[x.m][k]].concat(AGAIN[k][x.m] || []), x.wc);
const fieldNews = (x, k) => again(x, [FIELD[k][x.crisis]].concat((AGAIN.field[k] || {})[x.crisis] || []), x.wc)(x);

// the last word of the five powers: what they say of you when it is over
// and what they say when it ends badly
const LOST = {
  war: {
    US: 'We tried to call you all night. It is too late now.', SU: 'I sent your message to Moscow. It arrived after the order had been given.', UK: 'London is being evacuated. I wish we had listened to each other sooner.', FR: 'I am going back to Paris tonight, if there are still flights. Good luck.', CN: 'We are still here, in the building. There is no news from Taipei.',
  },
  ignored: {
    US: 'We are holding the talks in Washington from now on. I am sorry that nobody told you.', SU: 'Moscow will deal directly with Washington. Your office is no longer needed.', UK: 'The Government feels that somebody else should take over. I am sorry.', FR: 'Nobody in Paris asks me any more what the United Nations thinks.', CN: 'There were only four of us at the session on Tuesday.',
  },
  broke: {
    US: 'Congress will not pay any more. I did what I could.', SU: 'You spent more than you had. Moscow will not pay for it.', UK: 'I am told that the staff have not been paid. It is a great pity.', FR: 'We cannot help you with money. We do not have it ourselves.', CN: 'We sent our contribution, but I know that it was very little.',
  },
};
const FAREWELL = {
  US: ['We did not always agree, but you were fair with us. Thank you.', 'You made our work harder than it had to be.'],
  SU: ['You were not on our side, but you were not on theirs either. We respect that.', 'You worked for the West from the first day to the last.'],
  UK: ['It has been a pleasure to work with you, even when we lost.', 'You were rather hard on us. I hope that your successor will be kinder.'],
  FR: ['You always came to listen to us. France thanks you.', 'You did not understand France, and we will not miss you.'],
  CN: ['You always found time for us. My government is grateful.', 'You never asked for our opinion. We are sorry about that.'],
};
AGAIN.news.patrolled = [x => `${x.A} goes out every night with the white jeeps in ${x.C}. In some villages they leave the light on.`, x => `In ${x.C} the patrols go out with the headlights on. It was ${x.A} who asked for it.`];
AGAIN.news.fail_patrol = [x => `In ${x.C} the patrol arrives when it is all over. ${x.A} writes down the time.`];
// more ways to say what is said most often
{ const N = AGAIN.news, more = (k, ...l) => { N[k] = (N[k] || []).concat(l); };
  more('learned', x => `The ministers have begun to ask for ${x.A} by name. There is something new to learn.`, x => `${x.A} has filled a second notebook, and can learn something new.`, x => `${x.A} no longer needs an interpreter in the corridors, and can learn something new.`);
  more('fail_funds', x => `In ${x.P} they show ${x.A} the budget, line by line. There is no line for us.`, x => `The treasury in ${x.P} gives ${x.A} a calendar for the new year. No money.`);
  more('courted', x => `${x.A} sits through a whole concert in ${x.P}, next to the minister. Relations with ${x.M} improve.`, x => `${x.A} loses three games of chess in ${x.P}, the last one on purpose. Relations with ${x.M} improve.`);
  more('prepared', x => `${x.A} measures an airstrip in ${x.C} on foot. It will do for a mission.`);
  more('votes_ok', x => `${x.A} changes one adjective with two delegations. The text on ${TEXT.topic[x.topic]} gains by it.`);
  more('fail_votes', x => `${x.A} waits for two hours outside an office where there is nobody.`);
  more('fail_prepare', x => `The only flat ground that ${x.A} finds in ${x.C} is already mined.`, x => `In ${x.C} they offer ${x.A} a barracks without a roof, and then they withdraw the offer.`);
  more('fail_verify', x => `They show ${x.A} a hospital in ${x.C} that was painted the night before. Nothing can be confirmed.`, x => `The witnesses in ${x.C} have been told not to speak to ${x.A}.`);
  more('fail_relief', x => `The trucks for ${x.C} wait all month for a stamp. ${x.A} has slept in one of them.`, x => `They let ${x.A} into ${x.C}, but not the trucks.`);
  more('withhold', x => `The cheque from ${x.M} has not come. It will not come until relations improve.`, x => `Nothing from ${x.M} this month. The ambassador speaks of a problem at the bank, and then of you.`);
  more('arrears', x => `The $${x.n} million owed by ${x.m === 'rest' ? 'the small countries' : x.M} arrives, with no covering note.`);
  more('address', x => `${x.A} speaks for eleven minutes before the General Assembly. Nobody leaves the room.`);
  more('fail_address', x => `${x.A} speaks to the Assembly at one o’clock. At that hour most of the delegations are at lunch.`);
  more('fail_answer', x => `The boxes are in a customs shed in ${x.P}. ${x.A} has seen them through the window.`); }
// the plans that came to nothing, told in other ways
{ const N = AGAIN.news, first = x => TEXT.plots[x.id][2].replace(/\{M\}/g, x.to ? TEXT.members[x.to] : ''), more = (k, ...l) => { N[k] = (N[k] || []).concat(l); };
  more('plot_stopped', ...[[' A week of dinners did it.', ' There were blue helmets on the road.'], [' Nobody will admit that there was a plan.', ' Nobody drives through a UN camp.'], [' It took one conversation, and it was not a short one.', ' The mission had parked its lorries across the way.']].map(([talk, mission]) => x => first(x) + (x.by === 'mission' ? mission : talk)));
}

// a friend who has just voted against your second term says something else
Object.entries({
  US: 'It was not personal. Washington wants a new name. With us you were always fair.',
  SU: 'Moscow voted against you, and respects you. We do both more often than people think.',
  UK: 'I had instructions, and I raised my hand. I should like you to know that I did not enjoy it.',
  FR: 'Paris said no. I say thank you. They are two different offices.',
  CN: 'My government wanted somebody else. I would have preferred you to stay.',
}).forEach(([m, x]) => { FAREWELL[m][2] = x; });
// the nuclear tests and the crises that come together return every few months: they are not always told the same way
{ const N = AGAIN.news, more = (k, ...l) => { N[k] = (N[k] || []).concat(l); };
  more('arms', () => 'Washington and Moscow test new bombs, and each says that it is answering the other. World tension rises.', () => 'The rain brings down more ash from the nuclear tests. Neither the United States nor the Soviet Union says when it will stop. World tension rises.', () => 'Seismographs across half the world record another nuclear test. World tension rises.');
  more('arms_held', () => 'There are no nuclear tests this month. In New York the United States and the Soviet Union have found a date that suits them both: later.', () => 'Washington and Moscow leave the bombs in store for a few more months. They talked it over at the UN.');
  more('tension', () => 'More than one crisis is a step away from war, and the capitals talk about it. World tension rises.', () => 'Troops are standing ready in more than one place at once. World tension rises.'); }

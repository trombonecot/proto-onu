// PROTOTYPE - NOT FOR PRODUCTION
// Question: enganxa enviar agents, redactar i votar durant 5 torns seguits?
// Date: 2026-12-23
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  ship_size: { value: 11, min: 0, max: 24, step: 0.5 },         // the lights of the merchant ships, in pixels
  ship_speed: { value: 0.55, min: 0, max: 4, step: 0.05 },      // degrees a second; ships are slow
  draw: { value: 2.3, min: 0, max: 4, step: 0.05 },         // seconds the needle swings before you know if a job worked
  month_pass: { value: 2.6, min: 0.5, max: 6, step: 0.1 }, // seconds that the days of a month take to go by
  tip_wait: { value: 0.35, min: 0, max: 2, step: 0.05 },     // seconds before a number explains itself
  map_speed: { value: 0.5, min: 0.2, max: 2.5, step: 0.05 }, // W A S D: how much of the view the map crosses in a second
  // --- start of the game
  turns: { value: 15, min: 6, max: 15, step: 1 },            // months played
  vote_every: { value: 3, min: 1, max: 5, step: 1 },         // the Council meets every so many months; dues and wages come then too
  start_budget: { value: 40, min: 0, max: 150, step: 5 },     // $ million
  start_legitimacy: { value: 6, min: 1, max: 10, step: 1 },   // 0 to 10; at 0 the game is lost
  start_tension: { value: 4, min: 1, max: 9, step: 1 },       // at tension_max the game is lost
  tension_floor: { value: 2, min: 0, max: 5, step: 1 },     // the cold war does not end in fifteen months: world tension never goes below this
  tension_max: { value: 10, min: 6, max: 12, step: 1 },
  start_favours: { value: 0, min: 0, max: 2, step: 1 },       // in Latin America. A favour belongs to a region and is spent there
  // --- money, in $ million, every month. Each payer sends its dues times its relation with you (sim.js, due)
  due_us: { value: 4, min: 0, max: 12, step: 1 },             // monthly dues at a neutral relation
  due_su: { value: 2, min: 0, max: 8, step: 1 },
  due_uk: { value: 2, min: 0, max: 8, step: 1 },
  due_fr: { value: 2, min: 0, max: 8, step: 1 },
  due_cn: { value: 2, min: 0, max: 8, step: 1 },
  due_rest: { value: 3, min: 0, max: 10, step: 1 },           // all the other members, at legitimacy 6
  due_step: { value: 0.5, min: 0, max: 1, step: 0.1 },        // each step of relation adds or takes this share
  withhold_at: { value: -2, min: -3, max: 0, step: 1 },       // relation at which a power stops paying, and starts to owe
  swing: { value: 0.6, min: 0, max: 1, step: 0.05 },          // chance a month that somebody pays late or sends extra
  rel_fade: { value: 4, min: 1, max: 12, step: 1 },           // months without news before a relation moves a step to neutral
  funds_tired: { value: 2, min: 1, max: 4, step: 1 },          // donors get tired: the second envoy who asks in a month brings this many times less, and the third again
  running: { value: 7, min: 0, max: 30, step: 1 },           // staff and offices, every month
  wage: { value: 2, min: 0, max: 5, step: 1 },                // more for each level your people have learned
  broke_months: { value: 3, min: 1, max: 6, step: 1 },        // months in a row without money before the UN closes
  upkeep_share: { value: 0.25, min: 0, max: 1, step: 0.05 },  // a mission costs this share of its price every month
  cost_observers: { value: 10, min: 0, max: 50, step: 5 },
  cost_keepers: { value: 20, min: 0, max: 60, step: 5 },
  cost_takeover: { value: 30, min: 0, max: 80, step: 5 },
  funds: { value: 6, min: 1, max: 30, step: 1 },              // raised by one agent in a month
  cost_relief: { value: 10, min: 0, max: 30, step: 5 },       // a month of relief in a crisis
  promise_aid: { value: 10, min: 0, max: 30, step: 5 },       // the money a promise of aid costs
  need_best: { value: 1, min: 0, max: 3, step: 1 },           // extra from the right person answering a request
  thanks: { value: 1, min: 0, max: 2, step: 1 },              // votes a grateful member adds
  report_justice: { value: 2, min: 0, max: 4, step: 1 },      // justice from the first confirmed report of a crisis
  relief_rights: { value: 1, min: 0, max: 3, step: 1 },       // human rights from a month of relief
  // --- people: the chance that a job works is chance_base plus chance_step for each point of the skill it asks for
  chance_base: { value: 0.34, min: 0, max: 0.9, step: 0.02 },
  chance_step: { value: 0.1, min: 0, max: 0.2, step: 0.01 },
  chance_mediate: { value: 0.3, min: 0, max: 0.6, step: 0.02 },   // taken off when mediating, the hardest job
  chance_high: { value: 0.15, min: 0, max: 0.5, step: 0.05 },      // taken off in a crisis at level 4
  chance_evidence: { value: 0.15, min: 0, max: 0.5, step: 0.05 },  // added to mediation once the reports are confirmed
  chance_foe: { value: 0.15, min: 0, max: 0.5, step: 0.05 },       // taken off in a hostile capital
  chance_friend: { value: 0.1, min: 0, max: 0.5, step: 0.05 },     // added in a friendly one
  chance_ear: { value: 0.16, min: 0, max: 0.4, step: 0.02 },       // the argument they want to hear adds this; the one they hate takes it off
  // --- the long run, and the table
  back_months: { value: 3, min: 1, max: 6, step: 1 },              // after a defeat, how many months earlier you may take the game up again
  night_from: { value: 8, min: 5, max: 12, step: 1 },             // world tension that makes the telephone ring at three in the morning, once in a game
  resign_from: { value: 2, min: 0, max: 5, step: 1 },             // legitimacy that brings the letter of resignation to the desk, once in a game
  missile_tension: { value: 2, min: 0, max: 5, step: 1 },         // world tension that the first missile between continents brings
  missile_at: { value: 11, min: 3, max: 16, step: 1 },            // the month it is tested: August 1957
  last_worth: { value: 1, min: 0, max: 4, step: 1 },              // points of its pillar for each sentence of the last page
  pact_from: { value: 7, min: 2, max: 12, step: 1 },              // the month that asks you which treaty you would write yourself
  pact_need: { value: 5, min: 1, max: 7, step: 1 },               // signatures that bring it into force, out of the seven countries it names
  pact_worth: { value: 12, min: 0, max: 24, step: 1 },            // points of its pillar when it comes into force with no conditions
  pact_cut: { value: 2, min: 0, max: 5, step: 1 },                // points less for each condition that you accepted
  pact_max: { value: 2, min: 0, max: 7, step: 1 },                // conditions that the text can bear
  pact_hard: { value: 0.15, min: 0, max: 0.4, step: 0.05 },        // how much harder it is to get a signature with no conditions
  table_base: { value: 1, min: 1, max: 6, step: 1 },              // patience of each side at the table, plus one for each point of mediation
  table_ask: { value: -1, min: -2, max: 2, step: 1 }, // points each side asks for, on top of the level of the crisis
  table_new: { value: 1, min: 0, max: 3, step: 1 }, // points more while the crisis is recent
  hint_months: { value: 3, min: 0, max: 15, step: 1 }, // months during which a section of the side panel says how it works
  table_ripe: { value: 2, min: 0, max: 6, step: 1 }, // months that a crisis counts as recent
  first_res: { value: 119, min: 1, max: 999, step: 1 }, // number of the first resolution that the Council passes in the game
  first_asm: { value: 997, min: 1, max: 1999, step: 1 }, // number of the first resolution that the General Assembly passes in an emergency session
  vote_call: { value: 2.4, min: 0.5, max: 6, step: 0.1 }, // seconds the president of the Council speaks before the first vote
  table_max: { value: 8, min: 3, max: 12, step: 1 },
  table_secret: { value: 3, min: 0, max: 6, step: 1 },            // more patience where nobody knows that they are talking
  table_rest: { value: 2, min: 1, max: 6, step: 1 },              // months before they sit down again after getting up
  table_money: { value: 10, min: 5, max: 40, step: 5 },           // million dollars offered to one side
  table_blue: { value: 15, min: 5, max: 60, step: 5 },            // UN soldiers to watch over the agreement: one point for everybody
  card_fresh: { value: 6, min: 1, max: 15, step: 1 },          // months that what a capital told you is still worth a card
  table_force: { value: 1, min: 0, max: 3, step: 1 },         // added to every reason: how hard the table is as a whole
  table_far: { value: 2, min: 0, max: 3, step: 1 },           // and more if the wording is the opposite of what they want
  more_cost: { value: 2, min: 0, max: 4, step: 1 },           // the least patience that one more condition takes
  hand_own: { value: 2, min: 1, max: 4, step: 1 },            // cards that an envoy has without any preparation
  hand_max: { value: 8, min: 4, max: 12, step: 1 },           // the best cards that fit in a hand
  reply_top: { value: 3, min: 1, max: 3, step: 1 },           // how hard the answer that a side keeps for you can be
  red_cost: { value: 2, min: 1, max: 4, step: 1 },            // patience lost by proposing what they will never sign
  toll_top: { value: 3, min: 1, max: 6, step: 1 },            // patience that one line can cost to one side, at the most
  firm_from: { value: 3, min: 1, max: 6, step: 1 },           // patience left to the most tired side for the agreement to be a step firmer
  more_top: { value: 2, min: 0, max: 3, step: 1 },            // conditions that can be added once they would sign
  text_floor: { value: 1, min: 0, max: 3, step: 1 },              // a text or a mission calms a crisis down to this level; only an agreement ends it
  solid_max: { value: 4, min: 2, max: 6, step: 1 },               // how solid an agreement can be
  sold_rights: { value: 2, min: 0, max: 5, step: 1 },             // human rights lost when those who are not at the table are sold
  break_after: { value: 5, min: 2, max: 12, step: 1 },            // months that an agreement is left alone after it is signed
  break_chance: { value: 0.2, min: 0, max: 1, step: 0.05 },       // after that, the chance each month that a power goes for one of them
  quiet_break: { value: 0.6, min: 0, max: 1, step: 0.05 },        // the same chance in a month with no crisis open: a quiet world is when somebody tries
  quiet_after: { value: 2, min: 1, max: 12, step: 1 },            // and the months an agreement is left alone, when the world is quiet
  broken_level: { value: 2, min: 1, max: 4, step: 1 },            // the level at which a broken agreement brings the crisis back
  reps: { value: 2, min: 0, max: 5, step: 1 },                    // envoys that may stay as your representatives
  rep_half: { value: 0.5, min: 0, max: 1, step: 0.1 },             // a representative answers the requests of the region at this part of the price
  rep_keeps: { value: 15, min: 0, max: 60, step: 5 },             // and never leaves you with less than these million dollars
  rep_pays: { value: 3, min: 0, max: 10, step: 1 },               // million dollars a month that a region pays when somebody of yours lives there
  rep_firm: { value: 2, min: 1, max: 9, step: 1 },                // every so many months, the weakest agreement of the region gets firmer
  rep_hold: { value: 3, min: 1, max: 4, step: 1 },                // a representative holds the crises of the region up to this level
  toll: { value: 2, min: 0, max: 10, step: 1 },                   // million dollars a month while the canal is closed
  cheque_more: { value: 5, min: 0, max: 20, step: 5 },            // UNICEF answers a request for this much more
  verb_rest: { value: 3, min: 1, max: 9, step: 1 },               // months between two uses of the things UNEF and UN Radio let you do
  amend_from: { value: 6, min: 1, max: 15, step: 1 },             // the month from which a member can ask, before the vote, for one line to be changed
  amend_step: { value: 1, min: 0, max: 3, step: 1 },              // steps that the member who asked comes closer if you say yes, or goes away if you say no
  patrol_power: { value: 3, min: 0, max: 8, step: 1 },            // what a patrol that goes well adds to the mission's strength that month
  echo_from: { value: 2, min: 1, max: 6, step: 1 },               // months before what you signed comes back, at the least
  echo_span: { value: 3, min: 1, max: 6, step: 1 },
  late_post: { value: 3, min: 0, max: 6, step: 1 },               // letters that arrive after the last month, shown at the end
  crit: { value: 0.05, min: 0, max: 0.2, step: 0.01 },             // the first slice of every throw: a great success, always the same size
  crit_money: { value: 5, min: 0, max: 20, step: 1 },              // what a great success brings when raising money
  death_war: { value: 0.3, min: 0, max: 1, step: 0.01 },          // when a job goes badly wrong in a war, the chance that the envoy dies
  death_high: { value: 0.12, min: 0, max: 1, step: 0.01 },         // and in a crisis at level 3 or 4
  death_from: { value: 4, min: 1, max: 15, step: 1 },              // no month before this one
  hire_months: { value: 5, min: 1, max: 15, step: 1 },             // a new envoy brings one point for each of these months gone by
  slip: { value: 0.05, min: 0, max: 0.2, step: 0.01 },             // and the last slice: a serious failure, which does harm
  xp_works: { value: 2, min: 0, max: 5, step: 1 },                 // what a person learns from a job that works
  xp_fails: { value: 1, min: 0, max: 5, step: 1 },
  xp_level: { value: 9, min: 1, max: 20, step: 1 },                // experience for the first new point;
  xp_step: { value: 4, min: 0, max: 10, step: 1 },                 // each next one asks this much more
  skill_max: { value: 5, min: 3, max: 6, step: 1 },
  banker: { value: 4, min: 0, max: 12, step: 1 },                  // extra $ million raised by a banker
  // --- votes
  votes_needed: { value: 7, min: 5, max: 9, step: 1 },        // of 11, the Charter rule until 1965
  office_cost: { value: 10, min: 0, max: 80, step: 5 },      // million dollars to open a UN office in a region
  // --- the arms race: from this month, every time the Council meets there are new nuclear tests
  arms_from: { value: 9, min: 1, max: 15, step: 1 },
  arms_calm: { value: 1, min: -3, max: 3, step: 1 },          // both Washington and Moscow must be at least this friendly to hold them back
  // --- the agencies: one project at a time. What each step of the tree costs and how long it takes, by column
  ag_cost_1: { value: 5, min: 0, max: 60, step: 5 }, ag_cost_2: { value: 10, min: 0, max: 60, step: 5 }, ag_cost_3: { value: 15, min: 0, max: 80, step: 5 }, ag_cost_4: { value: 20, min: 0, max: 100, step: 5 }, // million dollars, paid at the start
  ag_months_1: { value: 1, min: 1, max: 6, step: 1 }, ag_months_2: { value: 2, min: 1, max: 6, step: 1 }, ag_months_3: { value: 2, min: 1, max: 8, step: 1 }, ag_months_4: { value: 3, min: 1, max: 8, step: 1 },
  ag_gain: { value: 1, min: 0, max: 4, step: 1 },             // what the first of each branch adds to its pillar
  ag_every: { value: 3, min: 1, max: 6, step: 1 },            // every how many months
  office_keep: { value: 0, min: 0, max: 10, step: 1 },       // million dollars a month to keep it open
  thrift: { value: 2, min: 0, max: 6, step: 1 }, // millions a month that an economist among your envoys saves
  office_chance: { value: 0.1, min: 0, max: 0.3, step: 0.01 }, // how much better everybody works in that region
  assembly_rest: { value: 8, min: 1, max: 15, step: 1 },      // months before the General Assembly can be called again
  assembly_base: { value: 0.18, min: 0.1, max: 0.8, step: 0.02 },  // chance that a country with no opinion votes yes
  assembly_step: { value: 0.16, min: 0.05, max: 0.3, step: 0.01 }, // more or less for each point its group gives the text
  assembly_speech: { value: 0.14, min: 0, max: 0.3, step: 0.01 },  // more in the groups your speech moves, and where you call in a favour
  floor_pull: { value: 1, min: 0, max: 3, step: 0.5 },        // how far the power that vetoed pulls its own group away when it answers you in the Assembly
  floor_gain: { value: 2, min: 0, max: 4, step: 0.5 },        // how far the group that asks for something comes if you give it
  floor_cost: { value: 10, min: 0, max: 40, step: 5 },        // million dollars, if you promise it help and not a softer text
  assembly_own: { value: 0.14, min: 0, max: 0.4, step: 0.02 },   // how far one country may lean from the rest of its group
  assembly_talks: { value: 2, min: 0, max: 8, step: 1 },       // delegations you can speak to before the Assembly votes; one more for each envoy in New York
  assembly_talks_max: { value: 4, min: 0, max: 10, step: 1 },
  assembly_talk: { value: 0.35, min: 0, max: 0.8, step: 0.05 }, // more chance of a yes from the country you speak to
  assembly_lead: { value: 0.08, min: 0, max: 0.3, step: 0.01 }, // and from its whole group, when it is the one the others follow
  assembly_share: { value: 2 / 3, min: 0.5, max: 0.8, step: 0.01 }, // two thirds
  negotiate: { value: 1, min: 1, max: 3, step: 1 },
  negotiate_best: { value: 2, min: 1, max: 4, step: 1 },      // the same with diplomacy 4 or 5
  promise: { value: 3, min: 1, max: 4, step: 1 },
  press: { value: 2, min: 1, max: 4, step: 1 },
  promise_turns: { value: 6, min: 1, max: 9, step: 1 },       // months to keep a promise
  trade: { value: 3, min: 1, max: 6, step: 1 },               // what a trade between two resolutions is worth on the one you want
  ag_fork: { value: 0, min: 0, max: 1, step: 1 },             // a rule to try: 1, and in each branch the second step is a choice that closes the other
  late_level: { value: 0, min: 0, max: 2, step: 1 },          // a rule to try: how many levels higher the crises of April 1957 and after begin
  late_wait: { value: 0, min: 0, max: 1, step: 1 },           // and how much sooner a crisis left alone gets worse from then on
  press_over: { value: 2, min: 0, max: 4, step: 1 },          // how far pressure can go past that limit
  lobby_cap: { value: 3, min: 1, max: 6, step: 1 },           // the most your agents can add to one member before a vote
  memory: { value: 3, min: 1, max: 5, step: 1 },              // months for each step of a grudge or a good memory
  favours_max: { value: 1, min: 1, max: 3, step: 1 },              // in each region
  favour_reach: { value: -2, min: -6, max: 0, step: 1 },           // how far from yes a country may be and still pay its favour: -2 is three steps
  favour_bill: { value: 20, min: 0, max: 40, step: 5 },          // million dollars a great power asks for, the month after it dropped a veto for you
  favour_price: { value: 2, min: 0, max: 3, step: 1 },             // what a great power's relation loses when it drops a veto for you
  // --- crises and missions (missions roll two dice, plus strength, minus the level)
  hold_below: { value: 5, min: 1, max: 5, step: 1 },          // an envoy who fails still stops a crisis from getting worse below this level (5: always)
  wait_high: { value: 2, min: 1, max: 5, step: 1 },           // months alone before a crisis at level 3 or 4 gets worse
  wait_low: { value: 4, min: 1, max: 8, step: 1 },            // the same at level 1 or 2
  truce: { value: 2, min: 0, max: 4, step: 1 },               // months of quiet after a resolution passes
  str_observers: { value: 1, min: 0, max: 4, step: 1 },
  str_keepers: { value: 3, min: 1, max: 6, step: 1 },
  str_takeover: { value: 4, min: 1, max: 8, step: 1 },
  prepare: { value: 2, min: 0, max: 4, step: 1 },
  prepare_max: { value: 5, min: 2, max: 9, step: 1 },          // what a mission can have ready before it leaves; a second month of preparing adds 1
  troops_max: { value: 3, min: 1, max: 6, step: 1 },           // battalions promised for the next mission, at most
  prepare_soldier: { value: 3, min: 0, max: 5, step: 1 },     // the same by somebody who has been a soldier
  mission_calms: { value: 10, min: 6, max: 12, step: 1 },      // this or more: the level falls by 1
  mission_slips: { value: 3, min: 1, max: 7, step: 1 },       // this or less: the level rises by 1
  push_calms: { value: 2, min: 0, max: 4, step: 1 },          // orders to advance: this much easier to calm things
  push_slips: { value: 4, min: 0, max: 6, step: 1 },          // and this much easier to go wrong
  protect_calms: { value: 2, min: 0, max: 4, step: 1 },       // orders to protect people: this much harder to calm things
  protect_saves: { value: 9, min: 3, max: 12, step: 1 },      // this or more: human rights rise by 1
  mission_help: { value: 1, min: 0, max: 3, step: 1 },        // strength from somebody good in the field working beside it
  mission_help_at: { value: 4, min: 2, max: 6, step: 1 },     // the field work it takes
  mission_max: { value: 6, min: 3, max: 9, step: 1 },         // the most strength a mission can have
  reinforce_share: { value: 0.5, min: 0.1, max: 1, step: 0.1 }, // one more strength costs this share of the price
  leave_legitimacy: { value: 1, min: 0, max: 3, step: 1 },    // lost when a mission leaves a crisis at level 3 or 4
  own_from: { value: 3, min: 2, max: 15, step: 1 },          // from this month your envoys also write to you themselves, after the letter of the month
  own_every: { value: 4, min: 1, max: 15, step: 1 },         // months between two of those letters
  dilemma_chance: { value: 0.6, min: 0, max: 1, step: 0.05 }, // chance of a hard letter in a month that has none
  disaster_legitimacy: { value: 2, min: 0, max: 4, step: 1 },
  war_steps: { value: 2, min: 1, max: 6, step: 1 },          // talks that work before the fighting stops, after a disaster
  stay_justice: { value: 1, min: 0, max: 4, step: 1 },        // what a truce with the troops where they are costs: justice
  stay_legit: { value: 1, min: 0, max: 3, step: 1 },          // and legitimacy
  chance_stop: { value: 0.15, min: 0, max: 0.6, step: 0.05 },  // taken off when asking a great power to stop a war
  chance_war: { value: 0.15, min: 0, max: 0.6, step: 0.05 },   // taken off when negotiating a truce: stopping a war is harder than preventing it
  chance_corridor: { value: 0.15, min: 0, max: 0.6, step: 0.05 },  // added to a truce once a safe corridor is open
  corridor_rights: { value: 1, min: 0, max: 5, step: 1 },    // human rights won with the corridor
  map_idle: { value: 30, min: 10, max: 60, step: 5 },           // pictures of the map per second when nothing moves on it but ships and smoke
  map_dim: { value: 12, min: 4, max: 60, step: 2 },             // the same, when a page lies over it
  map_hidden: { value: 3, min: 1, max: 60, step: 1 },           // the same, when a room hides it
  lesson_wait: { value: 1.4, min: 0, max: 6, step: 0.1 },    // seconds of calm in the first month between one thing done and the next tip
  lesson_idle: { value: 14, min: 0, max: 60, step: 1 },      // seconds without an order before the lesson reminds the player of the envoys that are free
  lesson_rest: { value: 2.6, min: 0, max: 8, step: 0.1 },    // the same when a whole step of the lesson is done, and before the first tip of a month
  signs: { value: 2, min: 0, max: 4, step: 1 },              // months before a crisis begins in which there are signs of it, and an envoy can ease it in advance
  urgent_base: { value: 0.2, min: 0, max: 0.9, step: 0.05 },  // the chance that an emergency session of the Assembly brings a truce one step closer, plus urgent_legit for each point of legitimacy
  urgent_legit: { value: 0.06, min: 0, max: 0.2, step: 0.01 },
  war_points: { value: 1, min: 0, max: 3, step: 1 },         // what an open war costs when the Council meets and nobody is working there: points or tension
  war_money: { value: 8, min: 0, max: 20, step: 1 },         // the same for Suez, in millions: no ship pays its way through a closed canal
  war_peace: { value: 2, min: 0, max: 5, step: 1 },          // peace won with the truce
  disaster_tension: { value: 2, min: 0, max: 4, step: 1 },
  short_trip: { value: 5200, min: 1000, max: 9000, step: 100 }, // km an agent covers and still acts this month
  // --- what the powers are planning: you see it at the start of the month and it happens at the end, unless you stop it
  plot_from: { value: 2, min: 1, max: 6, step: 1 },           // the first month with one
  plot_chance: { value: 0.85, min: 0, max: 1, step: 0.05 },   // chance of one in a month
  plot_two: { value: 6, min: 1, max: 15, step: 1 },           // from this month there may be a second one
  plot_second: { value: 0.35, min: 0, max: 1, step: 0.05 },
  plot_rest: { value: 4, min: 1, max: 12, step: 1 },          // months before the same one can come back
  plot_squeeze: { value: 8, min: 0, max: 30, step: 1 },       // $ million lost
  plot_stopped: { value: 1, min: 0, max: 3, step: 1 },        // common ground for stopping one
  calendar_off: { value: 10, min: 0, max: 12, step: 1 },        // requests of the world that never come, from the second game on
  calendar_most: { value: 3, min: 1, max: 6, step: 1, label: 'Requests from the world open at once, at most' },
  // --- how hard: each value is added once in a harsh game, and taken away once in a calm one
  hard_chance: { value: 0.07, min: 0, max: 0.2, step: 0.01 }, // chance of success of everything you try
  hard_budget: { value: 10, min: 0, max: 40, step: 5 },       // $ million less on the first day
  hard_tension: { value: 1, min: 0, max: 3, step: 1 },
  hard_plots: { value: 0.25, min: 0, max: 0.5, step: 0.05 },  // chance of a plan of the powers
  // --- the oath: what you swear on the first morning
  term_from: { value: 12, min: 6, max: 15, step: 1 },         // the month from which the Council thinks about your second term
  term_points: { value: 10, min: 0, max: 25, step: 1 },       // added to the verdict if it elects you again
  term_high: { value: 8, min: 5, max: 10, step: 1 },          // legitimacy from which it counts in your favour
  term_low: { value: 3, min: 0, max: 6, step: 1 },            // legitimacy at which it counts against you
  oath_points: { value: 8, min: 0, max: 20, step: 1 },        // added to the verdict if you keep it
  oath_peace: { value: 3, min: 1, max: 5, step: 1 },          // crises to resolve, without losing any
  oath_small: { value: 5, min: 1, max: 12, step: 1 },         // requests to answer
  oath_law: { value: 3, min: 1, max: 8, step: 1 },            // adopted texts that send troops home
  oath_favours: { value: 1, min: 0, max: 2, step: 1 },        // what each one gives you from the start
  oath_strength: { value: 1, min: 0, max: 3, step: 1 },
  oath_justice: { value: 1, min: 0, max: 3, step: 1 },
  // --- how high a pillar must be to open the third column of its branch, and the fourth
  step_peace_1: { value: 2, min: 0, max: 30, step: 1 }, step_peace_2: { value: 4, min: 0, max: 30, step: 1 }, step_peace_3: { value: 8, min: 0, max: 30, step: 1 }, step_peace_4: { value: 15, min: 0, max: 30, step: 1 },
  step_rights_1: { value: 2, min: 0, max: 30, step: 1 }, step_rights_2: { value: 4, min: 0, max: 30, step: 1 }, step_rights_3: { value: 6, min: 0, max: 30, step: 1 }, step_rights_4: { value: 11, min: 0, max: 30, step: 1 },
  step_justice_1: { value: 1, min: 0, max: 30, step: 1 }, step_justice_2: { value: 2, min: 0, max: 30, step: 1 }, step_justice_3: { value: 5, min: 0, max: 30, step: 1 }, step_justice_4: { value: 8, min: 0, max: 30, step: 1 },
  step_common_1: { value: 2, min: 0, max: 30, step: 1 }, step_common_2: { value: 4, min: 0, max: 30, step: 1 }, step_common_3: { value: 9, min: 0, max: 30, step: 1 }, step_common_4: { value: 17, min: 0, max: 30, step: 1 },
  oath_start: { value: 2, min: 0, max: 6, step: 1 },           // points in one pillar from the oath, on the first day
  // --- what each agency is worth
  ag_look: { value: 0.08, min: 0, max: 0.3, step: 0.01 },          // more chance to mediate
  ag_ready: { value: 1, min: 0, max: 3, step: 1 },             // strength every new mission starts with
  ag_nerves: { value: 3, min: 2, max: 5, step: 1 },            // crises at level 3 it takes to raise world tension (2 without it)
  ag_cheap: { value: 5, min: 0, max: 20, step: 5 },            // $ million off relief and requests
  ag_witness: { value: 1, min: 0, max: 3, step: 1 },           // human rights for every request for help answered
  ag_wait: { value: 1, min: 0, max: 4, step: 1 },              // months more that a request waits
  ag_cameras: { value: 1, min: 0, max: 3, step: 1 },           // months more before a crisis left alone gets worse
  ag_solved: { value: 2, min: 0, max: 6, step: 1 },            // human rights for every crisis resolved
  ag_rest: { value: 4, min: 1, max: 12, step: 1 },             // months between two General Assemblies
  ag_court: { value: 1, min: 0, max: 4, step: 1 },             // justice for every text adopted
  ag_dues: { value: 3, min: 0, max: 10, step: 1 },             // $ million a month from the small countries
  ag_school: { value: 1, min: 0, max: 4, step: 1 },            // experience from every job
  ag_range: { value: 2500, min: 0, max: 9000, step: 100 },     // km more that an envoy covers and still acts this month
  // --- the verdict: the four pillars added up, plus twice the lowest one
  verdict_2: { value: 60, min: 5, max: 110, step: 1 },         // points for each rating: Necessary
  verdict_3: { value: 118, min: 10, max: 170, step: 1 },       // Indispensable
  verdict_4: { value: 172, min: 15, max: 240, step: 1 },       // A lasting authority
  verdict_war: { value: 2, min: 1, max: 4, step: 1 },          // the best rating with a war still open at the end
  // --- the goals that are kept from one game to the next
  goal_even: { value: 12, min: 5, max: 60, step: 1 },        // the four pillars, at the least
  goal_agencies: { value: 9, min: 1, max: 24, step: 1 },    // agencies at work
  goal_word: { value: 3, min: 1, max: 10, step: 1 },         // promises kept, and none broken
  goal_calm: { value: 2, min: 0, max: 9, step: 1 },          // world tension at the end, at the most
};

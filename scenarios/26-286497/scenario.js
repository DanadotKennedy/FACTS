/* =========================================================================
   FACTS scenario file
   Incident 26-286497 — 2801 Ivory Bluff Trail, residential structure fire
   NIGHT.

   The trap: the front looks clean. The fire is on Charlie (rear, by the
   pool) and only really shows on the 360. Big house, cul-de-sac, no
   hydrants, a 4-minute (one way) fill site, and night tankers that may or
   may not be staffed. If it goes bad, it's an apparatus placement and
   water supply problem.

   FROM DANA (real): incident #, address, call type, night, 4,300 sq ft,
   cul-de-sac, no hydrants, underground electric, pool on Charlie, fire on
   Charlie, FFE1/FFTA6 ~5 min, FFE3/FFTA7 ~7 min, 1,000 gal engines, 300 gal
   aid quints, night tanker staffing is a coin flip, fill site ~4 min one
   way, Dana's own tactics (in debriefNotes), and the photos.

   Everything marked  // GUESS  was filled in: dispatch time, the rest of
   the run card and its ETAs, CAD notes, 360 details, injects, prompts.
   ========================================================================= */
FACTS.scenario({
  incident: '26-286497',
  title: 'Residential Structure Fire (night)',
  department: 'Fairview Fire',                       // GUESS (sector name)

  dispatch: {
    callType: 'Structure Fire Residential',
    determinant: '',
    time: '02:14:00',                                // GUESS (night)
    alarm: 1,
    distance: 'Night',
    primaryTac: 'FD TAC18',                          // GUESS
    altTac: 'FD OPS4'                                // GUESS
  },

  address: {
    street: '2801 Ivory Bluff Trl',
    city: 'Apex, NC',
    cross: 'Treetop View Ln',
    box: '',
    hydrant: false,
    waterNote: 'Non-hydranted'
  },

  /* ETAs for FFE1, FFTA6, FFE3, FFTA7 are Dana's. The rest is a GUESS.
     chance: 0.5 = night staffing coin flip. Each drill run (and each Reset)
     flips it again: staffed tankers roll by themselves 30 s after dispatch;
     unstaffed ones sit at Dispatched until the Scenario Master taps them. */
  runCards: {
    standard: [
      ['FFE1',  'Engine', '05:00', 'Enroute', { firstDue: true }],
      ['FFTA6', 'Tanker',                     '05:00', 'Enroute', { enroute: 30, chance: 0.5 }],
      ['FFE3',  'Engine',         '07:00'],
      ['FFTA7', 'Tanker',                     '07:00', 'Enroute', { enroute: 30, chance: 0.5 }],
      ['FFC1',  'Chief',                    '08:00'],    // GUESS
      ['FFC2',  'Chief',                    '12:00'],    // GUESS
      ['GFL5',  'Ladder',            '08:30'],    // GUESS
      ['CFE6',  'Engine',            '08:00'],    // GUESS
      ['GFTA12',  'Tanker',                     '12:00', 'Enroute', { enroute: 45, chance: 0.5 }],  
      ['FVE2',  'Engine',                     '13:00'],    // GUESS
      ['SCTA2', 'Tanker',                     '13:00', 'Enroute', { enroute: 30, chance: 0.5 }],    // GUESS
      ['HSTA2', 'Tanker',                     '18:00', 'Enroute', { enroute: 45, chance: 0.5 }]     // GUESS
    ],
    // GUESS: FFE1 out of service. FFE3 is first due at 7 min, and the next
    // engine company in is a 300-gallon aid quint.
    reserve: [
      ['FFE3',  '1st Due Engine (1,000 gal)', '07:00', 'Enroute', { firstDue: true }],
      ['FFE1',  'Engine',                     '--:--', 'OOS'],
      ['FFTA6', 'Tanker',                     '05:00', 'Enroute', { enroute: 30, chance: 0.5 }],
      ['FFTA7', 'Tanker',                     '07:00', 'Enroute', { enroute: 30, chance: 0.5 }],
      ['FFC1',  'Chief 1',                    '06:00'],
      ['GFL5',  'Quint (300 gal)',            '10:00'],
      ['CFE6',  'Quint (300 gal)',            '11:00'],
      ['FVE2',  'Engine',                     '12:00'],
      ['SCTA2', 'Tanker',                     '13:00'],
      ['HSTA2', 'Tanker',                     '15:00']
    ]
  },

  premise: {
    summary: 'Large two-story brick-veneer single-family home (~4,300 sq ft) at the end of a cul-de-sac. Side-load two-car garage on Side B. Electric service is underground. In-ground pool on Side C. No hydrants in the subdivision. Look it up yourself: First Due, the county assessor, whatever you use.',
    facts: [
      ['Size', '~4,300 sq ft, 2 stories'],
      ['Water Supply', 'Non-hydranted', 'warn'],
      ['Access', 'Cul-de-sac', 'warn'],
      ['Utilities', 'Underground electric'],
      ['Side C', 'In-ground pool']
    ]
  },

  caution: null,
  priors: [],

  // GUESS
  caller: {
    who: 'Neighbor at 2800 Ivory Bluff Trl',
    says: 'Woke up to the smell of smoke. Sees an orange glow in the trees behind 2801.',
    note: 'Caller does not know if the family is home.'
  },

  // GUESS
  cad: [
    { time: '02:14:00', from: 'AUTODISPATCH', text: 'Neighbor reports smell of smoke and an orange glow in the trees behind 2801 Ivory Bluff Trl.' },
    { time: '02:14:25', from: 'DISPATCH', at: 25, text: 'Caller unsure if occupants are home. Two cars normally in the garage.' },
    { time: '02:14:50', from: 'DISPATCH', at: 50, text: 'Caller now hears popping from the rear of the house.' },
    { time: '02:15:30', from: 'DISPATCH', at: 90, text: '2nd caller from Treetop View Ln reports flames visible above the tree line.' }
  ],

  // GUESS: an extra water-supply change for when it goes bad.
  callChanges: [
    {
      label: 'More tankers',
      cad: 'Additional tankers requested by command.',
      addUnits: [
        ['GFTA7', 'Tanker', '14:00'],
        ['FVTA2', 'Tanker', '16:00']
      ]
    }
  ],

  /* Stage cues match Dana's night photos. */
  stages: {
    turn: {
      title: 'The Turn: approach',
      cue: 'Night, from the cab. Turning onto Ivory Bluff at the Treetop View stop sign. Dark street, one streetlight. Nothing visible.'
    },
    apron: {
      title: 'Cul-de-sac: initial size-up',
      cue: 'Big two-story brick house at the end of the cul-de-sac. The front looks normal: no smoke at the windows. An orange glow and dark smoke are rising from BEHIND the house, right rear.'
    },
    arrival: {
      title: 'Close-Up Arrival: committed',
      cue: 'Side A still looks clean. Heavy dark smoke and fire glow above the roofline from the rear (C/D corner). Side-load garage on the left (Side B).'
    }
  },

  // GUESS: address-specific prompts.
  prompts: {
    mdt: {
      officer: [
        ['Look up the address now (First Due, county assessor, whatever you use). What do you learn?', '~4,300 sq ft, two story, cul-de-sac, no hydrants, pool on C. Plan water and placement before you get there.'],
        ['Non-hydranted, big house, night. What are you asking for before you arrive?', 'Tankers early, a tanker task force or more tankers, a drop site location, and who sets it up. Don\'t wait to see fire to start water supply.']
      ],
      driver: [
        ['You have 1,000 gallons. How long does it last?', 'About 6–7 minutes on one 150–160 gpm line. Less with two lines. Know when the next water shows up.'],
        ['A few blocks out at night. What do you do?', 'Window down: smell it and listen. Look for glow above the trees. Start thinking about where the fire is before you see the house.']
      ]
    },
    turn: {
      driver: [
        ['Cul-de-sac with tankers coming. Where does the engine go?', 'Don\'t block yourself in. Think about rolling past the driveway, leaving the front for the ladder and room for tankers to get in and out.']
      ],
      officer: [
        ['Where will the tankers drop?', 'Pick a drop site that keeps the cul-de-sac clear, such as the Treetop View Ln intersection. Say it on the radio now.']
      ]
    },
    apron: {
      officer: [
        ['The front looks clean but there\'s a glow behind it. What is your report before the 360?', 'Two-story residential, nothing showing from A, glow and smoke from the rear. Command, investigating, 360 in progress. Don\'t commit until you know where the fire is.']
      ],
      firefighter: [
        ['Which line, and how far is the stretch to the rear?', 'It is a big house. Long stretch to C around the house and the pool. Pull enough line, or plan to go in the front to reach the fire room.']
      ]
    },
    arrival: {
      officer: [
        ['After the 360: fire on Charlie. Where does the first line go?', 'Interior from the front to cut off and protect the second floor, or a quick hit from C. Say why. Watch for extension into the attic.']
      ],
      driver: [
        ['Someone says "draft from the pool." Do you?', 'Not by nosing a 24-ton engine down an unknown driveway into a collapse zone. Tankers and a drop site are the plan; the pool is a last resort.']
      ],
      firefighter: [
        ['How do you get to Charlie in the dark?', 'Around the garage side or the far side. Watch the pool, the fence and the slope. Lights, TIC, and stay with your partner.']
      ]
    }
  },

  /* The aerial shows the fire and the pool, so it stays locked until the
     360 is done. The Scenario Master can open it early. */
  aerialLocked: true,
  aerial: [
    ['Street', 'End of the Ivory Bluff Trl cul-de-sac. Treetop View Ln intersection back toward the entrance (possible drop site).'],
    ['Lot', 'Long curved driveway, side-load garage on B, in-ground pool on C, heavy trees on C and D.'],
    ['Water', 'No hydrants. Fill site about 4 minutes one way.']
  ],

  threeSixty: {
    A: 'Two-story brick, front door and windows dark. Light haze at the eaves. Nothing showing.',   // GUESS
    B: 'Side-load two-car garage, doors closed. Trash cans by the garage. No fire on this side.',     // GUESS
    C: 'FIRE: heavy fire from the rear first-floor room by the pool, venting out the windows and up toward the second-floor eaves. In-ground pool with a fence between you and the fire.',
    D: 'Glow and smoke from the C/D corner. Mature trees close to the house. Electric is underground.' // GUESS
  },

  // GUESS
  injects: [
    ['Tanker staffing', 'Dispatch: "No response from FFTA7 on second page." (Use it when a tanker is still at Dispatched.)'],
    ['Occupants', 'Neighbor runs over: "They have two teenagers. I don\'t know if they\'re home."'],
    ['Quint water', 'First aid quint arrives with 300 gallons. Where do you want it?'],
    ['Extension', 'Fire has extended into the attic over the rear rooms. Smoke now pushing from the ridge on Side A.'],
    ['Cul-de-sac jam', 'FFTA6 can\'t turn around: the cul-de-sac is full of apparatus.']
  ],

  /* Scenario Master only (shown in Injects, folded up). From Dana. */
  masterNotes: [
    'Fire is on Charlie by the pool. It is not obvious from the front, and only really shows on the 360.',
    'FFE1 and FFTA6 are about 5 min out; FFE3 and FFTA7 about 7 min (FFE3 is often quicker at night).',
    'Engines carry 1,000 gal. Take one out (Reserve card) and the next engine companies in are aid quints with 300 gal.',
    'Night tankers are a coin flip: the page flips it every run. A tanker sitting at Dispatched is unstaffed; tap it Enroute if someone shows up.',
    'Fill site is about 4 minutes one way, so each tanker round trip is roughly 10–12 minutes with fill and dump.',
    'Underground electric: no overhead wires, but find the meter.',
    'The pool is not a good draft site: unknown driveway, heavy engine, collapse zone.',
    'The aerial shows the fire. It stays locked until the 360 is opened.'
  ],

  /* Shown at the bottom of the debrief. One good answer, not the only one. */
  debriefNotes: {
    title: 'Reference: one way to run it (Dana)',
    items: [
      'Driver rolls past the driveway instead of pulling in.',
      'Tanker drop site at Treetop View Ln.',
      'A staffed tanker right behind the engine goes just ahead of the engine; the ladder gets the front of the house. That puts 3,000 gal just past the house numbers.',
      'No drafting from the pool.',
      'Lots of other ways to do it: the point is to say why.'
    ]
  },

  debrief: {
    officer: [
      'Looked up the address and planned water before arrival',        // GUESS
      'Did a 360 before committing, and found the fire on Charlie',
      'Named a tanker drop site and called for more tankers early'      // GUESS
    ],
    driver: [
      'Did the tank math out loud',                                    // GUESS
      'Spotted so the cul-de-sac stayed open for the ladder and tankers'
    ],
    firefighter: [
      'Line long enough to reach Charlie',                              // GUESS
      'Used lights / TIC and stayed with a partner going around in the dark' // GUESS
    ]
  }
});

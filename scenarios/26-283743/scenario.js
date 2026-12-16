/* =========================================================================
   FACTS scenario file
   Incident 26-283743 — 4927 Chase Hill Wy, residential structure fire
   Tuesday 14:36, stormy day.

   FROM DANA (real): time/day/weather, incident #, address, call type,
   response area, run card order, no caution / no priors, caller report
   and the six dispatch notes.

   Everything marked  // GUESS  was filled in to make the scenario run:
   ETAs, reserve card, building details, 360, injects, stage cues and
   address prompts. Change anything that doesn't match reality.

   Photos (for Gemini) go in this folder: turn.jpg apron.jpg arrival.jpg
   aerial.jpg. See PHOTOS.md here for the shot list.
   ========================================================================= */
FACTS.scenario({
  incident: '26-283743',
  title: 'Residential Structure Fire',
  department: 'Fairview Fire',                       // GUESS (sector name)

  dispatch: {
    callType: 'Structure Fire Residential',
    determinant: '',
    time: '14:36:00',
    alarm: 1,
    distance: 'Tue • Stormy',
    primaryTac: 'FD TAC17',                          // GUESS (copied from 26-024116)
    altTac: 'FD OPS2'                                // GUESS
  },

  address: {
    street: '4927 Chase Hill Wy',
    city: 'Raleigh, NC 27603',
    cross: '',                                       // unknown — add if wanted
    box: 'FV02',
    hydrant: true,                                   // GUESS (city response area)
    waterNote: ''
  },

  /* Run card order is Dana's. ETAs and roles are GUESSES.
     No tankers on this card, so every unit goes enroute on its own. */
  runCards: {
    standard: [
      ['FFE3',   '1st Due Engine', '04:00', 'Enroute', { firstDue: true }],
      ['FFE1',   'Engine',         '06:00'],
      ['FVE2',   'Engine',         '07:00'],
      ['FVL2',   'Ladder',         '08:00'],
      ['FVE1',   'Engine',         '09:00'],
      ['FVR1',   'Rescue',         '09:00'],
      ['FVBAT1', 'Battalion',      '10:00'],
      ['GFL5',   'Ladder',         '12:00']
    ],
    // GUESS: FFE3 out of service, FFE1 moves up to first due.
    reserve: [
      ['FFE1',   '1st Due Engine (Reserve)', '07:00', 'Enroute', { firstDue: true }],
      ['FFE3',   'Engine',                   '--:--', 'OOS'],
      ['FVE2',   'Engine',                   '07:00'],
      ['FVL2',   'Ladder',                   '08:00'],
      ['FVE1',   'Engine',                   '09:00'],
      ['FVR1',   'Rescue',                   '09:00'],
      ['FVBAT1', 'Battalion',                '10:00'],
      ['GFL5',   'Ladder',                   '12:00']
    ]
  },

  // GUESS: typical south-Raleigh subdivision house.
  premise: {
    summary: 'Two-story wood-frame single-family home in a subdivision (built mid-2000s), attached 2-car garage, lightweight engineered floor and roof trusses, vinyl siding. Hydrant at the corner. Power and cable service drop on Side B. (Details are a scenario guess.)',
    facts: [
      ['Construction', 'Type V, lightweight trusses', 'warn'],
      ['Stories', '2, no basement'],
      ['Water Supply', 'Hydranted'],
      ['Weather', 'Thunderstorms, heavy rain', 'warn']
    ]
  },

  caution: null,          // Dana: no caution notes
  priors: [],             // Dana: no prior calls

  caller: {
    who: 'Unknown (call disconnected)',
    says: 'Hears a "sizzling" sound and smells smoke.',
    note: 'No answer on callback. Caller later located waiting in a car in the driveway.'
  },

  /* CAD comments. The first two show at dispatch; the rest trickle in
     ("at" = seconds after the timer starts). Times are GUESSES. */
  cad: [
    { time: '14:36:00', from: 'AUTODISPATCH', text: 'Response Area: FVFD City FV02.' },
    { time: '14:36:00', from: 'AUTODISPATCH', text: 'Caller reports "sizzling" sound and odor of smoke.' },
    { time: '14:36:20', from: 'DISPATCH', at: 15,  text: 'Caller D/C.' },
    { time: '14:36:45', from: 'DISPATCH', at: 35,  text: 'No answer on CB.' },
    { time: '14:37:20', from: 'DISPATCH', at: 60,  text: 'C/B occupant has infant and toddler.' },
    { time: '14:37:45', from: 'DISPATCH', at: 85,  text: 'Cat in house.' },
    { time: '14:38:10', from: 'DISPATCH', at: 110, text: 'No smoke seen, only smell.' },
    { time: '14:38:40', from: 'DISPATCH', at: 140, text: 'Caller waiting in car in driveway.' }
  ],

  // GUESS: lightning-strike / electrical fire in the attic. Cues double as the
  // shot list for Gemini (see PHOTOS.md).
  stages: {
    turn: {
      title: 'The Turn: approach',
      cue: 'Heavy rain, dark sky, wet road. Subdivision street of two-story homes. Nothing visible from the street.'
    },
    apron: {
      title: 'Driveway Apron: initial size-up',
      cue: 'Two-story house, attached garage, car idling in the driveway with a person inside. Nothing showing. Windows intact, no smoke at the eaves.'
    },
    arrival: {
      title: 'Close-Up Arrival: committed',
      cue: 'Thin light-gray smoke wisping from the ridge vent, hard to see in the rain. Scorch mark on the siding by the service drop on Side B.'
    }
  },

  // GUESS: address-specific prompts.
  prompts: {
    mdt: {
      officer: [
        ['"Sizzling," smell of smoke, nothing showing, in a thunderstorm. What are you thinking?', 'Possible lightning strike or electrical fire, likely in the attic or walls. Infant and toddler possibly inside. Not a routine odor investigation.']
      ],
      firefighter: [
        ['What tools do you bring for a "smell of smoke, nothing showing" call with kids inside?', 'TIC, irons, hook, can or line, light. Be ready to search and to open up ceilings.']
      ]
    },
    apron: {
      officer: [
        ['Caller is in the car in the driveway. What do you need from them, fast?', 'Is anyone still inside (infant, toddler, adult)? Where? Where is the smell and the sizzling? Did they see or hear a lightning strike?']
      ],
      driver: [
        ['Where do you spot with FVL2 coming in behind you?', 'Leave the front of the house open for the ladder. Know where the hydrant is in case this turns into a fire.']
      ]
    },
    arrival: {
      officer: [
        ['Smoke from the ridge vent with kids possibly inside. Investigate, or go to work?', 'Upgrade: confirm the fire, call for resources, line in place and primary search. Attic fire over occupied bedrooms on lightweight trusses.']
      ],
      firefighter: [
        ['Fire is likely in the attic. Where does your line go and how do you get to it?', 'Through the front door, up the stairs to the second floor. Open the ceiling or the attic scuttle, with the line charged and ready before you open up.']
      ]
    }
  },

  // GUESS
  aerial: [
    ['Lot & Access', 'Subdivision lot, short driveway off Chase Hill Wy. Front yard access for the ladder. Fenced backyard.'],
    ['Structure', 'Two-story with attached 2-car garage on Side D. Service drop and meter on Side B.'],
    ['Water', 'Hydrant at the corner, roughly 300 ft from the house.']
  ],

  // GUESS
  threeSixty: {
    A: 'Two-story, front door closed, car in the driveway with the caller inside. Nothing showing from Side A.',
    B: 'Electric service drop and meter. Black scorch mark on the siding near the meter. Faint sizzling sound.',
    C: 'Fenced backyard with a gate. Light smoke from the ridge vent, visible from the rear. Second-floor windows intact.',
    D: 'Attached garage, door closed. No smoke or heat showing.'
  },

  // GUESS
  injects: [
    ['Caller info', 'Caller (babysitter) says she took the toddler to the car; the infant is asleep upstairs in the front bedroom.'],
    ['Lightning', 'Neighbor walks up: "Lightning hit that house about 20 minutes ago. Huge bang."'],
    ['Conditions change', 'Second-floor smoke detectors start sounding. Smoke now pushing steadily from the ridge vent.'],
    ['Power', 'Arcing and sparks at the meter base on Side B. Utility company ETA 45 minutes.']
  ],

  /* Call type changes. The Scenario Master fires one from Injects, or add
     at: 180 to have dispatch change it by itself 3:00 into the drill.
     addUnits come in as Dispatched from that moment; cancel takes units
     off (a list, or 'all' = everyone not on scene but your engine).
     Units below are GUESSES: swap in the real assignment. */
  callChanges: [
    {
      label: 'Working Fire',
      callType: 'Structure Fire Residential - Working',
      cad: 'FFE3 confirms fire in the attic, Chase Hill Command. Working fire dispatch.',
      addUnits: [
        ['GFE3',   'Engine (RIT)', '11:00'],
        ['FVE3',   'Engine',       '10:00'],
        ['WCEMS3', 'EMS',          '09:00']
      ]
    },
    {
      label: 'Fire Out',
      callType: 'Structure Fire Residential - Extinguished',
      cad: 'Chase Hill Command reports fire extinguished, attic overhaul in progress.',
      cancel: ['FVE1', 'FVR1', 'GFL5', 'GFE3', 'FVE3']
    }
  ],

  // GUESS
  debrief: {
    officer: [
      'Treated "smell of smoke + sizzling + storm" as a possible fire, not a routine odor call',
      'Got occupant info from the caller in the driveway',
      'Upgraded the call once smoke was found in the attic'
    ],
    driver: [
      'Left the front of the house open for the ladder',
      'Knew where the hydrant was before it was needed'
    ],
    firefighter: [
      'Brought a TIC and tools for opening up',
      'Line was charged before the ceiling was opened'
    ]
  }
});

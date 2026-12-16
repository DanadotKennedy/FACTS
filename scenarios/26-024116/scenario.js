/* =========================================================================
   FACTS scenario file
   Incident 26-024116 — 4116 Mountainbrook Rd, residential garage fire

   This file is DATA ONLY. Edit text freely; keep the commas and quotes.
   Photos live in this same folder:  turn.jpg  apron.jpg  arrival.jpg  aerial.jpg
   (.png or .webp also work; see IMAGE-GUIDE.md)
   ========================================================================= */
FACTS.scenario({
  incident: '26-024116',
  title: 'Residential Structure Fire',
  department: 'Fairview Fire',

  dispatch: {
    callType: 'Structure Fire Residential',
    determinant: 'F3_Charlie',
    time: '19:26:10',
    alarm: 1,
    distance: '~2 min from Station 1',
    primaryTac: 'FD TAC17',
    altTac: 'FD OPS2'
  },

  address: {
    street: '4116 Mountainbrook Rd',
    city: 'Apex, NC 27539',
    cross: 'Mountainbrook Ct / Penny Rd',
    box: 'FF-01R',
    hydrant: false,
    waterNote: 'Non-hydranted area'
  },

  /* Run cards. "standard" is fixed. "reserve" is the default reserve card;
     instructors can change it on screen (saved on that computer).
     firstDue: true marks your company. Tankers are detected from the role.

     When units go enroute (the ETA then counts down on the drill timer):
       - your first-due unit: right away
       - other units: on their own, 15–90 s after dispatch
       - tankers: they stay "Dispatched" until the instructor taps them
     To script a unit, add { enroute: 150 } (seconds after dispatch), or
     { enroute: false } to make any unit wait for the instructor. */
  runCards: {
    standard: [
      ['FFE1',   '1st Due Engine', '02:00', 'Enroute', { firstDue: true }],
      ['FFE3',   'Engine',         '06:00'],
      ['FFFA6',  'Tanker',    '07:00'],
      ['FFTA7',  'Tanker',         '07:00', 'Enroute', { enroute: 150 }],
      ['FFC1',   'Chief 1',        '05:00'],
      ['FFC2',   'Chief 2',        '06:00'],
      ['CFE6',   'Engine',         '08:00'],
      ['CFRES6', 'Rescue',         '09:00'],
      ['CFBAT1', 'Battalion',      '09:00'],
      ['HSBAT1', 'Battalion',      '10:00'],
      ['HSE1',   'Engine',         '10:00'],
      ['HSL14',  'Ladder',         '11:00'],
      ['HSTA2',  'Tanker',         '11:00'],
      ['SCTA2',  'Tanker',         '12:00'],
      ['GFTA7',  'Tanker',         '13:00']
    ],
    reserve: [
      ['FFE3',   '1st Due Engine (Reserve Box)', '06:00', 'Enroute', { firstDue: true }],
      ['FFE1',   'Engine',                       '--:--', 'OOS'],
      ['FFTA7',  'Tanker',                       '08:00'],
      ['FFC2',   'Chief 2',                      '07:00'],
      ['CFE6',   'Engine',                       '09:00'],
      ['HSE1',   'Engine',                       '11:00'],
      ['HSL14',  'Ladder',                       '12:00'],
      ['HSTA2',  'Tanker',                       '13:00'],
      ['SCTA2',  'Tanker',                       '14:00'],
      ['GFTA7',  'Tanker',                       '15:00']
    ]
  },

  premise: {
    summary: 'Single-story wood-frame ranch (~1,800 sq ft), attached 2-car garage on the Alpha/Bravo corner, long concrete driveway (~150 ft setback), heavy tree canopy, non-hydranted rural area (tanker shuttle required).',
    facts: [
      ['Construction', 'Type V wood-frame'],
      ['Setback / Access', '~150 ft concrete drive'],
      ['Water Supply', 'Non-hydranted (tankers)', 'warn'],
      ['Garage', 'Attached, A/B corner']
    ]
  },

  caution: {
    title: 'Premise alert: life safety / mobility',
    text: 'Frequent lift-assist address (1–2x/week). Elderly female resident (~80 lbs), severe mobility impairment. CANNOT self-evacuate. Very cooperative; usually in the living room or bedroom off the main hallway.',
    note: 'Interior door connects the attached garage directly to the kitchen / main living space.'
  },

  priors: [
    ['12/12/2026', 'EMS Lift Assist', 'FFE1', 'Elderly female (~80 lbs) assisted from floor to recliner. No injury.'],
    ['12/08/2026', 'EMS Lift Assist', 'FFE1', 'Assisted back to bed in main hallway bedroom. Very cooperative.'],
    ['12/03/2026', 'EMS Lift Assist', 'FFE1', 'Lift assist in living room. Door unlocked via garage/side entry.'],
    ['11/28/2026', 'EMS Lift Assist', 'FFE1', 'Routine lift assist; resident unable to ambulate independently.']
  ],

  caller: {
    who: 'Neighbor across the street (4115 Mountainbrook Rd)',
    says: 'Light smoke coming from the open 2-car garage; two vehicles in the driveway; unsure if the resident is out.',
    note: 'Callback on file. Caller staying across the street.'
  },

  /* CAD comments. "at" = seconds after the timer starts that it drops in
     automatically. Leave "at" off to show it from the start. */
  cad: [
    { time: '19:26:10', from: 'AUTODISPATCH', text: 'Caller reports smoke from open garage at 4116 Mountainbrook Rd. Two vehicles in driveway, unsure if occupant is out.' },
    { time: '19:26:32', from: 'UPDATE', at: 20, text: 'Neighbor calling back: darker gray smoke now banking down from open garage door, possible orange glow inside. No one seen exiting house.' }
  ],

  /* The three photo slots. "cue" is what the crew sees, in words, for
     when the photo is missing or for radio-only drills. */
  stages: {
    turn: {
      title: 'The Turn: approach',
      cue: 'Heavy tree canopy hides the house from the road. Light gray smoke drifting through the bare trees.'
    },
    apron: {
      title: 'Driveway Apron: initial size-up',
      cue: 'Single-story ranch set back ~150 ft. Moderate gray smoke banking from the open 2-car garage (A/B). Dark SUV parked in front of the bay.'
    },
    arrival: {
      title: 'Close-Up Arrival: committed',
      cue: 'Small visible orange fire deep inside the open garage behind the parked vehicles. Attached living space immediately to the C/D side of the garage.'
    }
  },

  /* Address-specific prompts. These are shown first, before the generic
     prompts in data/positions.js. Each is [question, what a good answer covers]. */
  prompts: {
    mdt: {
      officer: [
        ['What on this MDT changes your first 60 seconds?', 'Caution tab: non-ambulatory resident who cannot self-evacuate. Non-hydranted. Interior garage-to-kitchen door.']
      ],
      driver: [
        ['Your tank is the only water for ~5 minutes. How long does it last?', '750–1,000 gal at 150–185 gpm is about 4–6 minutes. FFTA7 is 7 minutes out on the standard card.']
      ]
    },
    apron: {
      driver: [
        ['Do you nose into the 150 ft drive or stay on Mountainbrook?', 'Staying on the road keeps the drive open for FFTA7 and the tanker shuttle, but needs a longer stretch. Nosing in shortens the stretch but can block the tanker and the vehicles in the drive.']
      ],
      firefighter: [
        ['How much line do you need from the road vs. the apron?', '150 ft setback plus the run to the garage or front door. A 200 ft preconnect from the road is likely short.']
      ]
    },
    arrival: {
      officer: [
        ['Rescue or fast knock? You have 3–4 people.', 'Known non-ambulatory occupant near the hallway. Options: quick knock on the garage to protect in place, or control the interior garage door and search. Say why.']
      ],
      firefighter: [
        ['Where does the first line go: garage door or front door?', 'Front door to protect the interior garage door and the occupant\'s path, vs. an exterior knock through the open bay. Know the risk of pushing fire into the house.']
      ]
    }
  },

  aerial: [
    ['Lot & Access', 'Heavily wooded lot with ~150 ft concrete drive. Narrow tree clearance on Sides B & D limits ground ladder and apparatus access.'],
    ['Structure', 'Single-story ranch, attached 2-car garage on the A/B corner, rear bump-out on Side C. No exposures within radiant heat range.'],
    ['Water / Tanker Staging', 'Non-hydranted road. Keep the driveway clear or set up a nurse tanker / portable dump site on Mountainbrook Rd for FFTA7, HSTA2, SCTA2, GFTA7.']
  ],

  threeSixty: {
    A: '1-story ranch, open 2-car garage on the A/B corner, fire/smoke in the garage, 2 vehicles blocking the bay. Front door unobstructed.',
    B: 'Narrow wooded clearance along the garage exterior wall, no fire or smoke showing, siding intact.',
    C: 'Single-story rear bump-out, closed patio door, NO walkout basement, light haze through the rear window, no fire venting.',
    D: 'Wooded lot, utility meters and propane check clear, main front/side entry access clear.'
  },

  injects: [
    ['Bystander wave-down', 'Neighbor runs to the apron: "She\'s 80 pounds and can\'t walk! Her car is still in the garage!"'],
    ['Water supply', 'No hydrant on Mountainbrook. Tank water only until FFTA7 arrives.'],
    ['Fire extension', 'Heavy dark smoke begins pushing from the attic gable above the garage. Interior door between garage and kitchen is unlocked.'],
    ['Reserve curveball', 'Next-due engine delayed 4 minutes by a train crossing.']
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
      cad: 'FFE1 reports working fire, Mountainbrook Command. Working fire dispatch.',
      addUnits: [
        ['CFE2',   'Engine (RIT)', '10:00'],
        ['WCEMS1', 'EMS',          '08:00'],
        ['CFTA2',  'Tanker',       '12:00']
      ]
    },
    {
      label: 'Fire Out',
      callType: 'Structure Fire Residential - Extinguished',
      cad: 'Mountainbrook Command reports fire under control.',
      cancel: ['CFE6', 'CFRES6', 'CFBAT1', 'HSBAT1', 'HSE1', 'HSL14', 'HSTA2', 'SCTA2', 'GFTA7']
    }
  ],

  /* Debrief items for this address, added to the generic ones. */
  debrief: {
    officer: [
      'Recognized the frequent lift-assist resident from the Caution tab',
      'Named the rescue vs. knockdown decision and the reason'
    ],
    driver: [
      'Left room in the drive for FFTA7 / tanker shuttle'
    ],
    firefighter: [
      'Line length matched the 150 ft setback'
    ]
  }
});

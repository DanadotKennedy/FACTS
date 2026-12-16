/* =========================================================================
   FACTS scenario file
   Incident 26-0107225 — Smoke investigation, Penny Rd & Dime Dr
   (Key = year + Wake County parcel ID.)

   The trap: dispatched as smoke in the area, upgraded by dispatch to an
   Outside Fire. The crew rolls up on a STRUCTURE fire (smoke from the
   bonus room over the garage). The Scenario Master fires the Structure
   Fire change from Injects once the officer calls it.

   FROM DANA (real): incident #, call type, location, response area, both
   run cards, all CAD notes and their times, the Outside Fire change and
   how FFTA6 / FFTA7 / FFB4 respond, and the photos.

   Everything marked  // GUESS  was filled in to make it run: dispatch
   clock time, ETAs, building details, 360, injects, prompts, debrief.
   ========================================================================= */
FACTS.scenario({
  incident: '26-0107225',
  title: 'Smoke Investigation',
  department: 'Fairview Fire',                       // GUESS (sector name)

  dispatch: {
    callType: 'Smoke Investigation',
    determinant: '',
    time: '15:12:00',                                // GUESS (Dana gave relative times only)
    alarm: 1,
    distance: '',
    primaryTac: 'FD TAC17',                          // GUESS
    altTac: 'FD OPS2'                                // GUESS
  },

  address: {
    street: 'Penny Rd & Dime Dr',
    city: 'Raleigh, NC',
    cross: 'Penny Rd / Dime Dr',
    box: 'FFR02',
    hydrant: false,                                  // GUESS (rural response area)
    waterNote: 'Rural: no hydrants'                  // GUESS
  },

  /* Initial card is Dana's: FFE3, SCE1. ETAs are GUESSES. */
  runCards: {
    standard: [
      ['FFE3', '1st Due Engine', '05:00', 'Enroute', { firstDue: true }],
      ['SCE1', 'Engine',         '09:00']
    ],
    // GUESS: FFE3 out of service, SCE1 moves up.
    reserve: [
      ['SCE1', '1st Due Engine (Reserve)', '09:00', 'Enroute', { firstDue: true }],
      ['FFE3', 'Engine',                   '--:--', 'OOS']
    ]
  },

  premise: {
    summary: 'No address on the call: smoke reported in the area of Penny Rd and Dime Dr, toward the lake. Wooded lots, gravel lanes, large homes on the water. No premise information until you find the fire.',
    facts: [
      ['Location', 'Penny Rd & Dime Dr area'],
      ['Water Supply', 'No hydrants (GUESS)', 'warn'],
      ['Access', 'Gravel lanes, wooded (GUESS)']
    ]
  },

  caution: null,
  priors: [],

  caller: {
    who: 'Passing motorist on Penny Rd',
    says: 'Driving down Penny, sees smoke in the area near Dime Dr. Unfamiliar with the area.',
    note: 'Several additional callers, all describing smoke from different directions.'
  },

  /* Dana's CAD notes with Dana's times ("at" = seconds after Start). */
  cad: [
    { time: '15:12:00', from: 'AUTODISPATCH', text: 'Response Area: FFD Rural FFR02' },
    { time: '15:12:00', from: 'AUTODISPATCH', text: 'CALLER DRIVING DOWN PENNY REPORTS SMOKE IN THE AREA NEAR DIME DR' },
    { time: '15:12:10', from: 'DISPATCH', at: 10, text: 'Color of smoke: GREY  Smoke coming from: WOODED AREA  Flames are visible: NO' },
    { time: '15:12:14', from: 'DISPATCH', at: 14, text: 'CALLER UNFAMILIAR WITH AREA' },
    { time: '15:12:21', from: 'DISPATCH', at: 21, text: 'ADDL CALLER SEES SMOKE NORTHWEST OF LAKE WHEELER BRIDGE' },
    { time: '15:12:25', from: 'DISPATCH', at: 25, text: 'CALL D/C DID NOT DESCRIBE THE SMOKE' },
    { time: '15:12:27', from: 'DISPATCH', at: 27, text: 'POSS OUTSIDE FIRE' },
    { time: '15:12:37', from: 'DISPATCH', at: 37, text: 'ADDL CALLER SEES DARK SMOKE SOUTHEAST OF HUNTERS BLUFF, TOWARDS THE LAKE' },
    { time: '15:13:01', from: 'DISPATCH', at: 61, text: 'ADDL CALLER THINKS WOODS IS ON FIRE AREA OF 7300 PENNY RD' },
    { time: '15:13:20', from: 'DISPATCH', at: 80, text: 'CALLER STATES SMELLS LIKE TIRES BURNING DIRECTION OF DELTA BLUFF' }
  ],

  /* Call changes.
     0:37  Dispatch upgrades to Outside Fire, adds FFTA7 (unstaffed, enroute
           6 min later) and FFB4 (unstaffed, may never go: tap it if it does).
     1:07  FFTA6 self-assigns and goes enroute.
     Tap   Structure Fire: the Scenario Master fires this when the officer
           calls it in. Adds the rest of Dana's structure card. Units already
           on the call (FFTA6, FFTA7) are not added twice. Tankers wait for a
           tap, like every card. ETAs are GUESSES. */
  callChanges: [
    {
      label: 'Outside Fire',
      callType: 'Outside Fire',
      at: 37,
      cad: 'Call type updated to OUTSIDE FIRE.',
      addUnits: [
        ['FFTA7', 'Tanker (unstaffed)', '08:00', 'Enroute', { enroute: 360 }],
        ['FFB4',  'Brush (unstaffed)',  '07:00', 'Enroute', { enroute: false }]
      ]
    },
    {
      label: 'FFTA6 self-assigns',
      at: 67,
      cad: 'FFTA6 self-assigned, enroute.',
      addUnits: [
        ['FFTA6', 'Tanker', '07:00', 'Enroute', { enroute: 0 }]
      ]
    },
    {
      label: 'Structure Fire',
      callType: 'Structure Fire Residential',
      cad: 'Call type updated to STRUCTURE FIRE RESIDENTIAL per FFE3.',
      addUnits: [
        ['FFE1',  'Engine',    '07:00'],
        ['FFTA6', 'Tanker',    '07:00', 'Enroute', { enroute: 0 }],
        ['FFC1',  'Chief 1',   '06:00'],
        ['FFC2',  'Chief 2',   '07:00'],
        ['SCTA2', 'Tanker',    '11:00'],
        ['GFL5',  'Ladder',    '12:00'],
        ['GFE2',  'Engine',    '11:00'],
        ['FVE2',  'Engine',    '10:00'],
        ['CFE6',  'Engine',    '10:00'],
        ['FVTA2', 'Tanker',    '13:00'],
        ['GFTA7', 'Tanker',    '14:00'],
        ['HSTA2', 'Tanker',    '15:00']
      ]
    }
  ],

  /* Stage cues match Dana's photos. */
  stages: {
    turn: {
      title: 'The Turn: approach',
      cue: 'Gravel lane through the woods. A heavy dark gray column of smoke rises above the trees ahead. A roofline is just visible through the pines.'
    },
    apron: {
      title: 'Driveway Apron: initial size-up',
      cue: 'Large two-story farmhouse-style home on the lake. Gray-brown smoke pushing from the dormer over the attached two-car garage. SUV in the driveway, garage door closed, nothing showing from the first floor.'
    },
    arrival: {
      title: 'Close-Up Arrival: committed',
      cue: 'Smoke pushing hard from the dormer and roof over the garage (bonus room). Double glass front doors under the porch. Lake visible past Side B.'
    }
  },

  // GUESS: address-specific prompts.
  prompts: {
    mdt: {
      officer: [
        ['Five callers, five directions, no address. How do you find it?', 'Use the CAD notes to triangulate (Lake Wheeler bridge, Hunters Bluff, 7300 Penny, Delta Bluff). Look for the column. Tell incoming units where you are headed.'],
        ['"Smells like tires burning." Does that change anything?', 'Tires or rubber means something man-made burning, not just woods. Think structure, vehicle or outbuilding.']
      ],
      driver: [
        ['Two engines on the card, no hydrants. What is your water plan?', 'Tank only until tankers arrive. FFTA7 is unstaffed and slow. Think about who else to request early.']
      ],
      firefighter: [
        ['Dispatched for an outside fire. What PPE and tools are you grabbing?', 'Brush gear vs. full structure PPE and SCBA. With dark smoke and a tire smell, be ready for structure.']
      ]
    },
    turn: {
      officer: [
        ['Dark column above the trees and a roofline. What do you say on the radio, right now?', 'Give a location if you have one, report a column of dark smoke, request a structure assignment early instead of waiting until you are in the driveway.']
      ]
    },
    apron: {
      officer: [
        ['You were sent for an outside fire. Give your Brief Initial Report.', 'Correct address, two-story residential, smoke from the bonus room over the garage, upgrade to Structure Fire, command, water supply needs.']
      ],
      driver: [
        ['Gravel lane, long driveway. Where do you spot, and where do the tankers go?', 'Leave room for tankers to get in and out. Think about a dump site at the road and whether the lane can take the ladder.']
      ],
      firefighter: [
        ['Fire looks like it is over the garage. What line, and where do you go in?', 'Line length to the front door vs. the garage. The bonus room is usually reached through the house: front door, stairs, interior door.']
      ]
    },
    arrival: {
      officer: [
        ['Car in the driveway. Is anyone home?', 'Assume occupied until proven otherwise. Primary search of the bonus room and the second floor.']
      ],
      driver: [
        ['How long does your tank last, and when does help with water arrive?', 'Tank divided by gpm. FFTA6 self-assigned; FFTA7 is unstaffed; the structure card tankers wait to be staffed.']
      ]
    }
  },

  // GUESS: from Dana's aerial screenshot.
  aerial: [
    ['Location', 'Aerial screenshot marks 7105 Delta Bluff Ln, Raleigh. Several structures on the lot along a gravel lane (Delta Bluff Ln).'],
    ['Access', 'Gravel lane through trees. Tight for a ladder and for tankers turning around.'],
    ['Water', 'No hydrants. Lake nearby: possible draft site if access allows.']
  ],

  // GUESS
  threeSixty: {
    A: 'Two-story farmhouse-style home, porch across the front, double glass doors. SUV in the driveway. Attached 2-car garage on the A/D corner, door closed. Smoke pushing from the dormer over the garage.',
    B: 'Slopes down toward the lake. Walk-out lower level, sliding doors. Light smoke at the second-floor windows.',
    C: 'Rear deck facing the lake. Heavy smoke from the rear of the bonus room over the garage. Windows dark.',
    D: 'Side door into the garage, locked. Heat felt on the door. Smell of burning rubber.'
  },

  // GUESS
  injects: [
    ['Neighbor', 'Neighbor walks up: "He works on cars in that garage. I think he\'s home, that\'s his truck."'],
    ['Wrong location', 'Second-due engine radios: "We\'re at 7300 Penny, nothing here. Where are you?"'],
    ['FFB4', 'FFB4 is still not staffed. Dispatch asks if you still need it.'],
    ['Extension', 'Fire vents through the garage roof. Smoke now banking down across the second floor.']
  ],

  // GUESS
  debrief: {
    officer: [
      'Used the CAD notes to find the fire without an address',
      'Requested a structure assignment early (at the column, not in the driveway)',
      'Gave a BIR with the correct address and changed the call type'
    ],
    driver: [
      'Planned water early: tank time, unstaffed tankers, more tankers requested',
      'Spotted to keep the lane open for tankers'
    ],
    firefighter: [
      'Came off the rig in structure PPE and SCBA, not brush gear',
      'Picked an entry point that reaches the bonus room from inside'
    ]
  }
});

/* =========================================================================
   FACTS scenario file
   Incident 26-297696 — 3709 Grandbridge Dr, Apex. Basement fire.
   (Key = year + Wake County parcel ID.)

   The trap: it starts as a smoke investigation from a driver on NC540, so
   the location is vague. A minute in, dispatch upgrades to a Residential
   Structure Fire at the end of a cul-de-sac where three driveways meet.
   From the street the house reads 2 stories. Around back it's 3: a walkout
   basement on Charlie with the fire in it, a big deck right above it, and
   a solar array on the C-side roof right above the deck. None of the
   solar shows from the street.

   FROM DANA (real): incident #, address, Saturday ~1611, both run cards
   (Smoke Investigation: FFE1, CFE6; Residential Structure Fire: the rest),
   tankers random, FFTA6 enroute by 5 min, FFR1 self-assigns at 7 min,
   the first three CAD notes and the 1612 auto-upgrade, walkout basement,
   C-side deck and solar, ~150' rig to B/C corner plus slope, hose loads,
   water point 1/2 mile, 1,000 gal engines, the shared driveways (arrival
   photo is from 3705's driveway), and the photos.

   Everything marked  // GUESS  was filled in: ETAs, response area,
   LAT/LON, most CAD notes, 360 detail, injects, prompts, debrief.
   ========================================================================= */
FACTS.scenario({
  incident: '26-297696',
  title: 'Residential Structure Fire (basement)',

  dispatch: {
    callType: 'Smoke Investigation',
    determinant: 'Bravo',
    time: '16:11:00',
    day: 'Saturday',
    alarm: 1,
    distance: '',
    primaryTac: 'FD OPS1',
    altTac: 'FD OPS2'                                 // GUESS
  },

  /* What the MDT shows at dispatch: the caller is on the highway. The
     structure fire change at 1612 moves the call to the real address. */
  startAddress: {
    street: 'NC540 NB (smoke to the west)',
    city: 'Apex, NC 27539',
    cross: 'Area of Middle Creek / Grandbridge',      // GUESS
    hydrant: true,
    waterNote: ''
  },

  address: {
    street: '3709 Grandbridge Dr',
    city: 'Apex, NC 27539',
    cross: 'Cul-de-sac (shared driveways with 3705)',
    box: 'FFR08',                                     // GUESS
    hydrant: false,
    waterNote: 'Non-hydranted: water point 1/2 mile'
  },

  /* Smoke Investigation card (Dana's). ETAs are GUESSES. The structure
     fire card comes in by itself at 1612 (callChanges below). */
  runCards: {
    standard: [
      ['FFE1', '1st Due Engine', '06:00', 'Enroute', { firstDue: true }],  // GUESS ETA
      ['CFE6', 'Engine (Cary)',  '07:00']                                   // GUESS ETA
    ],
    // GUESS: FFE1 out of service, FFE3 moves up (longer ride).
    reserve: [
      ['FFE3', '1st Due Engine (Reserve)', '09:00', 'Enroute', { firstDue: true }],
      ['FFE1', 'Engine',                   '--:--', 'OOS'],
      ['CFE6', 'Engine (Cary)',            '07:00']
    ]
  },

  premise: {
    summary: 'Large single-family home at the end of the Grandbridge Dr cul-de-sac. Reads 2 stories from the street; the lot falls away behind it, so there is a walkout basement on Side C (basements are rare around here). Three addresses share the driveway apron at the cul-de-sac. No hydrants. Look it up yourself: First Due, the county assessor, whatever you use.',
    facts: [
      ['Stories', '2 from A / 3 from C (walkout)', 'warn'],
      ['Water Supply', 'Non-hydranted: water point 1/2 mile', 'warn'],
      ['Access', 'Cul-de-sac, shared driveways', 'warn'],
      ['Setback', '~150\' rig to B/C corner, downhill']
    ]
  },

  caution: null,
  priors: [],

  caller: {
    who: 'Driver on NC540 northbound',
    says: 'Sees black smoke off to the left of the highway. Can\'t say what\'s burning or which neighborhood.',
    note: 'Then a call from Middle Creek library (odor of burning). At 1612 several callers from the neighborhood report a house on fire.'
  },

  /* CAD notes, County (Raleigh-Wake) style. "at" = seconds after Start.
     First three are Dana's; the rest are GUESSES. Names/numbers made up. */
  cad: [
    { time: '16:11:00', from: 'AUTODISPATCH', text: 'TAC Channel: FD OPS1*' },
    { time: '16:11:00', from: 'AUTODISPATCH', text: 'Response Area: FFD RURAL FFR08' },                                     // GUESS
    { time: '16:11:00', from: 'AUTODISPATCH', text: '[1] LAT: 35.660914 LON: -78.836127 (NC540 NB)' },                     // GUESS
    { time: '16:11:00', from: 'AUTODISPATCH', text: '[2] CALLER IS ON NC540 NB AND SEES SMOKE TO THE LEFT OF THE HWY' },
    { time: '16:11:00', from: 'AUTODISPATCH', text: '[3] Chief Complaint: 67, CCText: Outside Fire. Dispatch Level: 67B03 (Smoke investigation (outside)). Response Text: Bravo.' },  // GUESS code
    { time: '16:11:12', from: 'DISPATCH', at: 12, text: '> The caller is not on scene (3rd party). > The caller is driving. > It is not known what is burning. > The smoke is BLACK.' },
    { time: '16:11:22', from: 'DISPATCH', at: 22, text: 'ADDL CALLER AT MIDDLE CREEK LIBRARY REPORTS ODOR OF BURNING' },
    { time: '16:11:24', from: 'DISPATCH', at: 24, text: 'LINK: MIDDLE CREEK LIBRARY appends to this incident. Duplicate call appended.' },
    { time: '16:11:36', from: 'DISPATCH', at: 36, text: 'ORIG CALLER HAS PASSED THE AREA, NO LONGER HAS A VISUAL. UNABLE TO GIVE EXIT' },
    { time: '16:11:44', from: 'DISPATCH', at: 44, text: 'resource request for unit CFE6 for this incident has been granted. [TELLUS] Cary linked call #2026-0418833' },
    { time: '16:11:58', from: 'DISPATCH', at: 58, text: 'MULTIPLE CALLERS REPORT A HOUSE ON FIRE, GRANDBRIDGE DR' },
    // 16:12:00 = Structure Fire change (see callChanges)
    { time: '16:12:08', from: 'DISPATCH', at: 68, text: 'Chief Complaint: 69, CCText: Structure Fire.' },
    { time: '16:12:15', from: 'DISPATCH', at: 75, text: '> The caller is on scene (neighbor, 3rd party). > Smoke and flames are visible from the BACK of the house. > It is not known if anyone is inside. > The incident involves a single-family dwelling. > Solar panels: UNKNOWN.' },
    { time: '16:12:24', from: 'DISPATCH', at: 84, text: 'ADDL CALLER REF SAME. REPORTS FIRE AT 3705 GRANDBRIDGE' },
    { time: '16:12:31', from: 'DISPATCH', at: 91, text: 'CALLER ADVS IT IS THE HOUSE AT THE END OF THE CUL DE SAC, SHARES A DRIVEWAY' },
    { time: '16:12:40', from: 'DISPATCH', at: 100, text: 'Multi-Jurisdiction Emergency Services Incident #26-1193307' },
    { time: '16:12:52', from: 'DISPATCH', at: 112, text: 'CALLER STATES FIRE IS IN THE BASEMENT IN THE BACK, DECK IS STARTING TO BURN' },
    { time: '16:13:05', from: 'DISPATCH', at: 125, text: 'LINK: ADDL CALLER NC540 SB @ HOLLY SPRINGS RD REPORTS SMOKE. Duplicate call appended.' },
    { time: '16:13:20', from: 'DISPATCH', at: 140, text: 'resource request for units CFRES6, CFBAT1 for this incident has been granted. [Shared]' },
    { time: '16:13:41', from: 'DISPATCH', at: 161, text: 'NEIGHBOR ADVS OWNERS CAR NOT IN DRIVEWAY. UNK IF ANYONE HOME. POSS DOG' },
    { time: '16:14:10', from: 'DISPATCH', at: 190, text: 'ADDL CALLER REF SAME, REPORTS POPPING NOISES FROM THE BACK' }
  ],

  /* Call changes.
     1:00  (1612) Auto-upgrade to Residential Structure Fire. Moves the MDT
           to 3709 Grandbridge, switches to a TAC channel, adds Dana's
           structure card. FFE1 and CFE6 are already on the call.
           Tankers are random each run (staffing coin flip, random enroute
           time). FFTA6 always goes enroute by 5:00 on the drill clock.
     7:00  FFR1 self-assigns. ETAs are GUESSES. */
  callChanges: [
    {
      label: 'Structure Fire',
      callType: 'Residential Structure Fire',
      determinant: 'Delta',
      at: 60,
      primaryTac: 'FD TAC12',                         // GUESS channel
      address: {
        street: '3709 Grandbridge Dr',
        city: 'Apex, NC 27539',
        cross: 'Cul-de-sac (shared driveways with 3705)',
        box: 'FFR08',
        hydrant: false,
        waterNote: 'Non-hydranted: water point 1/2 mile'
      },
      cad: 'Dispatch Level: 69D06 (Residential single-family dwelling). Response Text: Delta. Change Incident Priority from F4_Bravo to F2_Delta. LOCATION CHANGED TO 3709 GRANDBRIDGE DR. TAC Channel: FD TAC12*',
      addUnits: [
        ['FFE3',   'Engine',          '09:00'],
        ['FFTA6',  'Tanker',          '06:00', 'Enroute', { chance: 0.5, enroute: [20, 200], by: 240 }],  // by 5:00 drill clock
        ['FFTA7',  'Tanker',          '09:00', 'Enroute', { chance: 0.5, enroute: [30, 300] }],
        ['FFC1',   'Chief',           '07:00'],
        ['FFC2',   'Chief',           '12:00'],
        ['SCTA2',  'Tanker',          '14:00', 'Enroute', { chance: 0.5, enroute: [30, 300] }],
        ['SCE1',   'Engine',          '13:00'],
        ['CFRES6', 'Rescue (Cary)',   '08:00'],
        ['CFBAT1', 'Battalion (Cary)','10:00'],
        ['AFE34',  'Engine (Apex)',   '09:00'],
        ['FVTA2',  'Tanker',          '15:00', 'Enroute', { chance: 0.5, enroute: [30, 300] }],
        ['GFTA12', 'Tanker',          '16:00', 'Enroute', { chance: 0.5, enroute: [45, 300] }]
      ]
    },
    {
      label: 'FFR1 self-assigns',
      at: 420,
      cad: 'FFR1 SELF-ASSIGNED, ENROUTE.',
      addUnits: [
        ['FFR1', 'Rescue', '08:00', 'Enroute', { enroute: 0 }]   // GUESS ETA
      ]
    }
  ],

  /* Stage cues match Dana's photos. */
  stages: {
    turn: {
      title: 'The Turn: approach',
      cue: 'Coming down Grandbridge Dr, wooded lots, overcast. A dark column of smoke is rising over the trees ahead and to the right, past the end of the street.'
    },
    apron: {
      title: 'Cul-de-sac: initial size-up',
      cue: 'Entering the cul-de-sac. Heavy black smoke rising from behind the trees on the right. The brick house straight ahead is NOT it. The fire building is hidden behind the trees.'
    },
    arrival: {
      title: 'Close-Up Arrival: committed',
      cue: 'Standing at a mailbox marked 3705, looking down a shared driveway at a large 2-story house with a front porch and a front-load garage on the right. Black smoke and fire at the far left corner (B/C), low, at the basement level. The lot drops off on the left.'
    }
  },

  // GUESS: address-specific prompts.
  prompts: {
    mdt: {
      officer: [
        ['The call says "smoke to the left of NC540." Where do you go?', 'Use the CAD notes: NB on 540, left = west, odor at the Middle Creek library. Head for the area, look for the column, tell dispatch and incoming units what you see.'],
        ['1612: upgraded to a structure fire with an address. What are you asking for now?', 'No hydrants: water supply plan and a tanker drop site. Tankers are not a sure thing on a Saturday. Ask early.']
      ],
      driver: [
        ['No hydrants, water point 1/2 mile away. What is the water plan?', '1,000 gal on board. Tankers shuttle from the water point; pick a drop site that keeps the cul-de-sac open. Which tankers are actually enroute?']
      ],
      firefighter: [
        ['Smoke investigation off a highway. What are you getting ready?', 'Full structure PPE and SCBA. Black smoke and multiple callers: plan for a structure until proven otherwise.']
      ]
    },
    turn: {
      officer: [
        ['Column ahead and to the right. What goes on the radio?', 'On location report from the turn: column of black smoke, approximate location, confirm the address with dispatch.']
      ],
      driver: [
        ['Cul-de-sac ahead. Where will the engine end up?', 'Don\'t pull into the bulb and block everyone. Think about staying on the street side and leaving the cul-de-sac for tankers and the next engine.']
      ]
    },
    apron: {
      officer: [
        ['You can\'t see the fire building from here. What is your report?', 'Smoke showing from behind the trees at the end of the cul-de-sac, confirming the address, command, 360 coming. Don\'t commit to the wrong house.']
      ],
      driver: [
        ['Three driveways meet here. Which one do you commit to?', 'The mailbox you see says 3705. Confirm 3709 before you nose down a shared driveway you may not get back out of.']
      ]
    },
    arrival: {
      officer: [
        ['House reads 2 stories from here. What do you expect around back?', 'Lot drops off on the B side: walkout basement on C. Fire at the basement level means 3 stories on C. Do the 360.'],
        ['After the 360: basement fire, deck above it, solar panels over the deck. Your plan?', 'Attack from the walkout (exterior to interior), then the deck, then check for extension up the wall and into the floor above. Solar: the array stays live in daylight even with the main switch off. Use rapid shutdown if it has one, and keep crews off and out from under it.']
      ],
      driver: [
        ['Mailbox says 3705. Are you at the right house?', 'The view is from 3705\'s driveway looking at 3709. Shared driveway. Make sure the engine is placed for 3709 and can still get out.']
      ],
      firefighter: [
        ['~150\' from the rig to the B/C corner, downhill. 200\' speedlay or 300\' minuteman?', '150\' plus the slope plus the deck and the walkout door eats a 200\' line fast. The 300\' gets you to the walkout and up onto the deck. The 150\' bumper line won\'t reach.'],
        ['Fire is in the basement and the deck is burning above it. What do you hit first?', 'Say why. Knock the deck down on the way in so it can\'t drop on you, then push into the walkout. Then chase extension.']
      ]
    }
  },

  /* The aerial shows the solar array and the deck, so it stays locked
     until the 360. Note: Dana's aerial has house-number labels (3705,
     3713, 3717) and street names. Addresses are public, so that's fine. */
  aerialLocked: true,
  aerial: [
    ['Street', 'Grandbridge Dr ends in a cul-de-sac. 3709 is down a driveway that shares the apron with 3705 (right).'],
    ['Lot', 'House sits back from the bulb in the trees. Large deck on Side C. Solar array on the C-side roof, right above the deck. Lot slopes away behind the house.'],
    ['Water', 'No hydrants. Water point about 1/2 mile.']
  ],

  threeSixty: {
    A: 'Two-story, front porch, front-load 2-car garage on the D side. Front door and first-floor windows: light haze. Nothing showing on A.',       // GUESS
    B: 'Ground falls away: you\'re walking downhill. Basement-level windows on B. Black smoke and fire from the B/C corner at the basement level.',
    C: 'FIRE: three stories on this side. Fire out the walkout basement door and windows, rolling up into the large deck right above it. Deck boards and joists burning at the C/D-ish corner. Solar panels on the roof directly over the deck. Siding starting to go above the deck.',
    D: 'Garage side. Electric meter on D (GUESS). Solar inverter / disconnect next to the meter with a rapid-shutdown label (GUESS). No fire on D.'
  },

  // GUESS
  injects: [
    ['Wrong house', 'Neighbor at the mailbox flags you down: "It\'s not mine, it\'s 3709, down there!" (3705 mailbox in the arrival photo.)'],
    ['Solar', 'Neighbor: "They just put solar panels on the back last year."'],
    ['Deck', 'The deck rail and stairs on Charlie collapse onto the walkout patio.'],
    ['Extension', 'Smoke now pushing from the first-floor windows on C and from the soffit above the deck.'],
    ['Tanker', 'Dispatch: "No response from FFTA7 on the second page." (Use it when a tanker is still at Dispatched.)'],
    ['Dog', 'Neighbor: "They have a dog. It stays in the basement when they\'re out."']
  ],

  /* Scenario Master only (shown in Injects, folded up). From Dana. */
  masterNotes: [
    'Starts as a smoke investigation off NC540: location is vague on purpose. The MDT shows the highway until the 1612 change moves it to 3709 Grandbridge.',
    'Auto-upgrade to Residential Structure Fire at 1:00 (1612). Adds the structure card. Day is set to Saturday.',
    'Tankers are random each run (staffing coin flip and enroute time). FFTA6 always goes enroute by 5:00. A tanker still at Dispatched is unstaffed: tap it if someone shows up.',
    'FFR1 self-assigns at 7:00.',
    'Walkout basement from the slope: 2 stories from A, 3 from C. Basements are rare around here.',
    'Fire is in the basement on C and spreading to the big C-side deck above the walkout. Get the deck involved on the 360 (fire at the deck\'s C/D-ish corner).',
    'About 150\' from the rig to the B/C corner, plus the slope. Hose: 200\' speedlays, 300\' preconnected minuteman, 150\' bumper line (not really in play). Good debrief question.',
    'Solar panels on the C-side roof right above the deck, not visible from the street. Cutting power at the outside main switch does not kill the array in daylight.',
    'Water point is 1/2 mile away. Engines carry 1,000 gal.',
    'Shared driveways: three addresses meet at the cul-de-sac. The arrival photo is from 3705\'s driveway (mailbox says 3705) looking at 3709. Address confusion is the point.',
    'The aerial shows the solar array and deck. It stays locked until the 360.'
  ],

  /* Points Dana wants hit. One good answer, not the only one. */
  debriefNotes: {
    title: 'Points to hit (Dana)',
    items: [
      'Hose: did the line reach? 150\' to the B/C corner plus the slope, then the deck. 200\' vs 300\' and why.',
      'Line choice to get back there, work the deck, and chase extension.',
      'Solar: utility control is not just the main switch. The array is live in daylight.',
      'Which driveway: 3705\'s mailbox, 3709\'s house.',
      'Lots of other ways to run it: the point is to say why.'
    ]
  },

  debrief: {
    officer: [
      'Found the fire from a vague highway caller and confirmed the address',   // GUESS
      'Did a 360 and called it 3 stories on Charlie',
      'Addressed solar and utility control before putting crews under the array'
    ],
    driver: [
      'Committed to the right driveway (3709, not 3705)',
      'Kept the cul-de-sac open and had a water plan for no hydrants'          // GUESS
    ],
    firefighter: [
      'Pulled a line long enough to reach the walkout and the deck',
      'Dealt with the deck and checked for extension above the fire'
    ]
  }
});

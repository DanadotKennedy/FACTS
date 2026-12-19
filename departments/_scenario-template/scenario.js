/* =========================================================================
   FACTS scenario TEMPLATE
   1. Copy this whole _scenario-template folder into the department's folder
      and rename it to the incident number,
      for example departments/fairview/26-0751234/
   2. Fill in the blanks below. Delete any section you don't need.
   3. Add one line for it in that department's department.js.
      Put draft: true on that line while photos are still being edited.
   4. Fill in PHOTOS.md (the edit sheet), then drop the edited photos in the
      folder: turn.jpg  apron.jpg  arrival.jpg  aerial.jpg
   5. Promote: delete draft: true from the department.js line.
   The department name on the MDT comes from department.js; add
   department: '...' here only if this call needs something different.
   ========================================================================= */
FACTS.scenario({
  incident: '26-000000',
  title: 'Residential Structure Fire',
  // department: 'Fairview Fire',   // optional override; normally from department.js

  dispatch: {
    callType: 'Structure Fire Residential',
    determinant: '',
    time: '00:00:00',
    day: '',                   // e.g. 'Tuesday'. Blank = a random day each run
    alarm: 1,
    distance: '~3 min from Station 1',
    primaryTac: 'FD OPS1',
    altTac: 'FD OPS2'
  },

  // Optional: what the MDT shows at dispatch when the caller is vague
  // (e.g. a highway). A call change with address: {...} moves it later.
  // startAddress: { street: 'NC540 NB', city: 'Apex, NC', cross: '' },

  address: {
    street: '123 Example Rd',
    city: 'Apex, NC 27539',
    cross: 'First St / Second St',
    box: '',
    hydrant: true,
    waterNote: ''              // e.g. 'Non-hydranted area'
  },

  // [unit, role, ETA, status, { firstDue: true }]  Status is 'Enroute' or 'OOS'.
  // ETA = travel time. Units go enroute 15–90 s after dispatch; tankers wait for
  // the instructor. Script one with { enroute: 150 } (seconds) or { enroute: false }.
  // { chance: 0.5 } = coin flip each run whether the unit is staffed at all
  // (if not, it sits at Dispatched until the Scenario Master taps it).
  // { enroute: [30, 240] } = random enroute time in that range each run.
  // { by: 300 } = goes enroute by then no matter what (caps chance and enroute).
  runCards: {
    standard: [
      ['FFE1', '1st Due Engine', '03:00', 'Enroute', { firstDue: true }],
      ['FFE3', 'Engine',         '06:00'],
      ['FFC1', 'Chief 1',        '05:00']
    ],
    reserve: [
      ['FFE3', '1st Due Engine (Reserve)', '06:00', 'Enroute', { firstDue: true }],
      ['FFE1', 'Engine',                   '--:--', 'OOS']
    ]
  },

  premise: {
    summary: '',
    facts: [
      ['Construction', ''],
      ['Water Supply', '']
    ]
  },

  caution: null,               // or { title: '', text: '', note: '' }

  priors: [
    // ['MM/DD/YYYY', 'Call type', 'Unit', 'Notes']
  ],

  caller: { who: '', says: '', note: '' },

  cad: [
    { time: '00:00:00', from: 'AUTODISPATCH', text: '' }
    // { time: '00:00:30', from: 'UPDATE', at: 20, text: '' }   <- drops in at 20 s
  ],

  stages: {
    turn:    { title: 'The Turn: approach',              cue: '' },
    apron:   { title: 'Driveway Apron: initial size-up', cue: '' },
    arrival: { title: 'Close-Up Arrival: committed',     cue: '' }
  },

  // Optional address-specific prompts: [question, what a good answer covers]
  prompts: {
    // apron: { driver: [['Where are you spotting?', '...']] }
  },

  aerial: [
    // ['Lot & Access', '...']
  ],

  threeSixty: { A: '', B: '', C: '', D: '' },

  injects: [
    // ['Short name', 'What the instructor reads out']
  ],

  // Optional call type changes, by dispatch or by tap. Each one can change
  // callType / determinant / alarm, add units and cancel units.
  //   at: seconds into the drill to fire by itself (leave off = tap in Injects)
  //   cancel: ['UNIT1', 'UNIT2']  or  'all' (everyone not on scene but your engine)
  //   address: { street: '...', ... }   move the call (from startAddress)
  //   primaryTac: 'FD TAC12'            switch channel on an upgrade
  callChanges: [
    // { label: 'Confirmed fire', callType: 'Structure Fire Commercial', at: 90,
    //   cad: '2nd caller reports smoke showing.',
    //   addUnits: [['FFE3', 'Engine', '06:00'], ['FFL1', 'Ladder', '08:00']] },
    // { label: 'Entrapment', callType: 'MVC Entrapment', determinant: 'Delta', at: 60,
    //   addUnits: [['FFR1', 'Rescue', '07:00']] },
    // { label: 'Fire Out', callType: 'Structure Fire - Extinguished', cancel: 'all' }
  ],

  // Optional: keep the aerial hidden until the 360 is opened (when it shows the fire).
  aerialLocked: false,

  // Optional: aim the "Measure in Google Earth" button (aerial window).
  // Leave it out and Earth just searches the address.
  // heading 0 = looking north, 180 = south; tilt 0 = straight down;
  // range = meters from the ground. Or paste a full Earth link as a string.
  // earth: { lat: 35.0, lon: -78.0, heading: 0, tilt: 45, range: 250 },

  // Optional: notes only the Scenario Master sees (folded up in Injects).
  masterNotes: [],

  // Optional: a reference answer shown at the bottom of the debrief.
  // debriefNotes: { title: 'Reference: one way to run it', items: [] },

  debrief: { officer: [], driver: [], firefighter: [] }
});

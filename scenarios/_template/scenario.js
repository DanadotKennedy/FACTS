/* =========================================================================
   FACTS scenario TEMPLATE
   1. Copy this whole _template folder and rename it to the incident number
      (for example 26-031502).
   2. Fill in the blanks below. Delete any section you don't need.
   3. Add one line for it in scenarios/index.js.
   4. Drop the photos in the folder: turn.jpg  apron.jpg  arrival.jpg  aerial.jpg
   ========================================================================= */
FACTS.scenario({
  incident: '26-000000',
  title: 'Residential Structure Fire',
  department: 'Fairview Fire',

  dispatch: {
    callType: 'Structure Fire Residential',
    determinant: '',
    time: '00:00:00',
    alarm: 1,
    distance: '~3 min from Station 1',
    primaryTac: 'FD OPS1',
    altTac: 'FD OPS2'
  },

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

  // Optional mid-incident upgrades (call type change + more units).
  // Fired from Injects with one tap, or by itself at "at" seconds.
  upgrades: [
    // { label: 'Working Fire', callType: 'Structure Fire Residential - Working',
    //   cad: 'Working fire dispatch.', at: 180,
    //   addUnits: [['CFE2', 'Engine (RIT)', '10:00'], ['EMS1', 'EMS', '08:00']] }
  ],

  debrief: { officer: [], driver: [], firefighter: [] }
});

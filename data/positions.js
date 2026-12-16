/* =========================================================================
   FACTS position prompts: generic, used for EVERY scenario.
   Address-specific prompts go in each scenario.js under "prompts".

   Each prompt is [question, what a good answer covers].
   Stages: mdt (dispatch / enroute), turn, apron, arrival.
   ========================================================================= */
FACTS.positions({
  officer: {
    label: 'Officer',
    short: 'OFC',
    prompts: {
      mdt: [
        ['What are you reading on the MDT, and what is your plan enroute?', 'Caution and priors, run card, water supply, crew assignments before arrival.'],
        ['What assignments are you giving your crew right now?', 'Driver: spot and water. Firefighter: likely line and tools. Who does the 360?']
      ],
      turn: [
        ['What do you see, and what does it tell you?', 'Smoke color, volume, location. Is it this address? What changes from dispatch?'],
        ['Anything to radio before you get there?', 'Short update to incoming units if conditions differ from dispatch, or a water supply request.']
      ],
      apron: [
        ['Give your Brief Initial Report.', 'Unit on scene, building, conditions, initial action, command, and any needs (water, more help).'],
        ['Investigate, offensive, or defensive?', 'Pick one and give the reason.']
      ],
      arrival: [
        ['What is your 360 going to confirm?', 'Fire location and extension, basement, occupants, access, hazards. Report back changes.'],
        ['What are the next-due units doing?', 'Clear, specific assignments: water supply, backup line, search, RIT.']
      ]
    },
    debrief: [
      'Brief Initial Report given and command established',
      'Strategy picked (investigate / offensive / defensive) with a reason',
      '360 completed or assigned, findings reported',
      'Crew and next-due units given clear assignments'
    ]
  },

  driver: {
    label: 'Driver',
    short: 'DRV',
    prompts: {
      mdt: [
        ['What is your route, and what is the water situation?', 'Route and approach direction. Hydrant or tank only. Where is the nearest water?'],
        ['What are you watching for on the way in?', 'Address numbers, smoke, approach side, overhead wires and trees.']
      ],
      turn: [
        ['Where are you spotting the engine?', 'Reason for the spot: collapse zone, room for the ladder/tanker, line length, pump panel view.'],
        ['Are you catching a hydrant or going in on tank?', 'Say which, and who is told.']
      ],
      apron: [
        ['Final spot: show it on the picture.', 'Leaves the front for the ladder? Out of the collapse zone? Out of the smoke?'],
        ['Pump: what pressure for the line being pulled?', 'Correct pressure for that line and length.']
      ],
      arrival: [
        ['How long does your tank last at this flow?', 'Tank gallons divided by gpm. When to call for water supply.'],
        ['What do you do after the line is charged?', 'Watch the tank, set up water supply, throw a ladder, tools to the door, watch conditions.']
      ]
    },
    debrief: [
      'Spotted the engine with a reason (access, collapse zone, line length)',
      'Water supply plan stated (hydrant, tank time, tanker)',
      'Line charged at a reasonable pressure'
    ]
  },

  firefighter: {
    label: 'Firefighter',
    short: 'FF',
    prompts: {
      mdt: [
        ['What gear and tools are you taking off the rig?', 'Full PPE and SCBA, irons, hook, light, radio.'],
        ['What is your job on arrival?', 'Nozzle, door, search, or the 360. Know it before you step off.']
      ],
      turn: [
        ['What line are you stretching, and how long?', 'Preconnect choice, length to reach the seat of the fire plus a margin.'],
        ['Where is your entry point?', 'Front door, garage, side door. Why?']
      ],
      apron: [
        ['Walk us through your stretch.', 'Where the line lays out, where you flake, kinks, obstacles (cars, trees, steps).'],
        ['What are you looking at on the way to the door?', 'Smoke, heat, windows, the door itself, other ways in or out.']
      ],
      arrival: [
        ['At the door: what are you checking before you go in?', 'Door control, smoke and heat at the door, line bled and ready, crew together.'],
        ['Fire is in the garage: where do you point the nozzle first?', 'Protect the occupant path and the interior door, or knock it from outside. Know the risk.']
      ]
    },
    debrief: [
      'Picked a line with enough length for the stretch',
      'Named an entry point and a reason',
      'Door control and size-up at the door'
    ]
  }
});

/* =========================================================================
   fGOATS script for 26-297696, 3709 Grandbridge Dr. Basement fire.
   Address, run card and names come from scenario.js next to this file.

   DRAFT BY CLAUDE. From Dana: walkout basement, big deck above it, solar
   over the deck, hose loads, attack from C then the deck then extension.
   The rest (inside layout, times, radio lines, what leads to what) is a
   GUESS for Dana to fix.

   How it works
     stages  what the fire is doing. The fire is always in exactly one.
     angles  where the crew can look from. "looks" says which picture to use
             at each stage: a drawing ({...}), or the name of another stage
             to reuse its picture. Add "photos" to swap in a real photo:
             photos: { arrival: 'arrival.jpg' }
     events  what the Scenario Master can tap.
             to:   { stage it happens in: stage it leads to }
             in:   [stages it makes sense in] when the fire doesn't change
             say:  radio line for the crew's screen
             note: for the Scenario Master only
             cut:  jump the crew's screen to this angle
             auto: seconds on the clock when it happens by itself
                   (the Scenario Master can change or turn off any of these)
   ========================================================================= */
FACTS.tactics({
  incident: '26-297696',
  start: { stage: 'arrival', angle: 'A' },

  stages: {
    arrival: {
      label: 'As you arrive',
      tone: 'fire',
      note: 'Basement room on C is burning and venting out the walkout door. The deck above is catching.',
      ask: {
        Officer: 'What is your first line doing, and where is it going in?',
        Driver: 'What do you have on board, and how long does it last?',
        Firefighter: 'Which line are you pulling? Does it reach the walkout?'
      }
    },
    growing: {
      label: 'Fire has grown',
      tone: 'fire',
      note: 'Fire room fully involved. Deck burning end to end, siding going above it.',
      ask: {
        Officer: 'What changed? Does your plan still hold?',
        Driver: 'Where is your second water source right now?',
        Firefighter: 'Deck is burning over the door you want. What gets water first?'
      }
    },
    flowpath: {
      label: 'Running up the stairs',
      tone: 'bad',
      note: 'Air is going in low at the walkout, and heat and smoke are coming up the stairs and out the front door. Anyone on those stairs is in the exhaust.',
      ask: {
        Officer: 'Where is the air going in, and where is it coming out?',
        Driver: 'What do you see from the street that the crew inside can\'t?',
        Firefighter: 'You are at the front door. What do you do with it?'
      }
    },
    extended: {
      label: 'Into the floors above',
      tone: 'bad',
      note: 'Fire has run up the C wall into the first floor and the soffit, under the solar panels.',
      ask: {
        Officer: 'Where do you need the second line, and who is taking it?',
        Driver: 'Two lines flowing. How long until you are out of water?',
        Firefighter: 'How do you get ahead of fire in the C wall?'
      }
    },
    knocked: {
      label: 'Basement knocked down',
      tone: 'good',
      note: 'Main body is dark. Nobody has checked above it yet.',
      ask: {
        Officer: 'Where do you look for extension first?',
        Driver: 'What do you want for water before they open up?',
        Firefighter: 'What are you checking before you walk on the floor above?'
      }
    },
    upstairs: {
      label: 'Basement knocked, fire above',
      tone: 'bad',
      note: 'Basement is dark, but fire is still in the first floor on C and the soffit.',
      ask: {
        Officer: 'Which way does the next line go in?',
        Driver: 'What is your water supply doing for a longer fight?',
        Firefighter: 'What is that floor sitting on right now?'
      }
    },
    control: {
      label: 'Under control',
      tone: 'good',
      note: 'Fire is out. Overhaul, hot spots, utilities. The solar panels still make power in daylight.',
      ask: {
        Officer: 'What still worries you about this building?',
        Driver: 'What do you need to be ready for the next call?',
        Firefighter: 'Where are you opening up, and what are you staying out from under?'
      }
    }
  },

  /* Drawings: fire / deck / wall / smoke run 0 to 3; steam: true.
     overlay = drawn smoke and fire on top of a real photo. */
  angles: [
    { id: 'A', label: 'Side A', sub: 'From the street', scene: 'photo', base: 'arrival.jpg', size: [1920, 1171],
      looks: {
        arrival: {}, growing: { more: 1 }, flowpath: { more: 1, door: true },
        extended: { more: 2 }, knocked: { steam: true }, upstairs: 'extended', control: 'knocked'
      } },
    { id: 'B', label: 'Side B', sub: 'Downhill side', scene: 'sideB',
      looks: {
        arrival: { fire: 1, deck: 1, smoke: 2 }, growing: { fire: 2, deck: 2, smoke: 3 }, flowpath: 'growing',
        extended: { fire: 3, deck: 3, wall: 2, smoke: 3 }, knocked: { smoke: 1, steam: true },
        upstairs: { wall: 2, smoke: 2, steam: true }, control: 'knocked'
      } },
    { id: 'C', label: 'Side C', sub: 'Walkout and deck', scene: 'sideC',
      looks: {
        arrival: { fire: 1, deck: 1, smoke: 2 }, growing: { fire: 2, deck: 2, smoke: 3 }, flowpath: { fire: 1, deck: 2, smoke: 2 },
        extended: { fire: 3, deck: 3, wall: 3, smoke: 3 }, knocked: { smoke: 1, steam: true, burned: true },
        upstairs: { wall: 2, smoke: 2, steam: true, burned: true }, control: { burned: true }
      } },
    { id: 'D', label: 'Side D', sub: 'Garage and meter', scene: 'sideD',
      looks: {
        arrival: { smoke: 1 }, growing: { smoke: 2 }, flowpath: 'growing', extended: { smoke: 3 },
        knocked: { smoke: 1, steam: true }, upstairs: 'growing', control: 'knocked'
      } },
    { id: 'door', label: 'Front door', sub: 'Looking in', scene: 'door', inside: true,
      looks: {
        arrival: { smoke: 1 }, growing: { smoke: 2 }, flowpath: { smoke: 3, fire: 2 }, extended: { smoke: 3, fire: 1 },
        knocked: { smoke: 1, steam: true }, upstairs: 'extended', control: { }
      } },
    { id: 'adjacent', label: 'Adjacent room', sub: 'Basement hall', scene: 'adjacent', inside: true,
      looks: {
        arrival: { fire: 1, smoke: 2 }, growing: { fire: 2, smoke: 3 }, flowpath: { fire: 3, smoke: 3 },
        extended: 'growing', knocked: { smoke: 1, steam: true }, upstairs: 'knocked', control: { }
      } },
    { id: 'fire', label: 'Fire room', sub: 'Basement, side C', scene: 'fireRoom', inside: true,
      looks: {
        arrival: { fire: 2, smoke: 2 }, growing: { fire: 3, smoke: 3 }, flowpath: 'growing', extended: 'growing',
        knocked: { smoke: 1, steam: true, burned: true }, upstairs: 'knocked', control: { burned: true }
      } }
  ],

  events: [
    // --- What the crew does ------------------------------------------------
    { id: 'walkout', group: 'crew', label: 'Water on it from Side C',
      to: { arrival: 'knocked', growing: 'knocked', flowpath: 'knocked', extended: 'upstairs' }, cut: 'C',
      say: 'Attack to Command: water on the fire from Charlie. Deck is knocked, pushing in the walkout.',
      note: 'Use the 200\'/300\' question first: did they pull enough to get here?' },
    { id: 'above', group: 'crew', label: 'Line to first floor, opening up on C',
      to: { knocked: 'control', upstairs: 'control' }, cut: 'C',
      say: 'Interior to Command: walls and ceiling open on the first floor, Charlie side. Fire is out up here.',
      note: 'The win. Ask who checked the soffit and how they stayed clear of the panels.' },
    { id: 'closedoor', group: 'crew', label: 'Front door pulled closed',
      to: { flowpath: 'growing' }, cut: 'door',
      say: 'Front door is controlled.',
      note: 'Buys time. It does not put the fire out.' },
    { id: 'dooropen', group: 'crew', label: 'Front door left open, no water yet',
      to: { arrival: 'flowpath', growing: 'flowpath' }, cut: 'door',
      say: 'Interior to Command: heavy smoke and heat, zero visibility at the front door.',
      note: 'Walkout is the low inlet, front door is the high exhaust. The stairs are the chimney.' },
    { id: 'stairs', group: 'crew', label: 'Line goes down the inside stairs',
      to: { arrival: 'flowpath', growing: 'flowpath' }, cut: 'adjacent',
      say: 'Attack to Command: high heat on the stairs. We\'re backing out.',
      note: 'Good stop for a talk: why go down on top of it when there is a door at grade?' },
    { id: 'vent', group: 'crew', label: 'First-floor windows taken too early',
      to: { arrival: 'extended', growing: 'extended' }, cut: 'C',
      say: 'Command, you\'ve got fire out the first-floor windows on Charlie now.',
      note: 'Vented before water. The fire already had air at the walkout and now has somewhere to go.' },
    { id: 'short', group: 'crew', label: '200\' line comes up short',
      in: ['arrival', 'growing', 'flowpath', 'extended'],
      say: 'Attack to Engine: we\'re short! Need another section to make the walkout.',
      note: 'The fire keeps burning while they fix it. About 150\' to the B/C corner before the slope and the deck.' },

    // --- What the fire does ------------------------------------------------
    { id: 'grow1', group: 'fire', label: 'No water yet: fire grows',
      to: { arrival: 'growing' }, auto: 150,
      say: 'Dispatch: additional callers reporting flames through the deck.' },
    { id: 'grow2', group: 'fire', label: 'Still no water: into the floors above',
      to: { growing: 'extended', flowpath: 'extended' }, auto: 300,
      say: 'Chief to Command: fire on the first floor, Charlie side, and into the soffit.' },
    { id: 'rekindle', group: 'fire', label: 'Nobody checked above: it shows up',
      to: { knocked: 'upstairs' }, cut: 'C',
      say: 'Command, smoke is pushing from the soffit on Charlie again.' },

    // --- Curveballs (radio only, picture stays) -----------------------------
    { id: 'dog', group: 'curve', label: 'Dog in the basement',
      say: 'Neighbor: "Their dog stays in the basement when they\'re out!"' },
    { id: 'deckdrop', group: 'curve', label: 'Deck stairs fall',
      in: ['growing', 'flowpath', 'extended', 'upstairs', 'knocked'],
      say: 'All units: deck stairs just came down on Charlie. Stay out from under it.' },
    { id: 'solar', group: 'curve', label: 'Main switch off, panels still live',
      say: 'Chief to Command: power is off at the outside main, but there\'s a solar array on the Charlie roof. Treat it as live.' },
    { id: 'tank', group: 'curve', label: 'Engine at a quarter tank',
      in: ['arrival', 'growing', 'flowpath', 'extended', 'upstairs', 'knocked'],
      say: 'Engine to Command: quarter tank. I need that tanker.' },
    { id: 'floor', group: 'curve', label: 'Soft floor above the fire',
      in: ['growing', 'flowpath', 'extended', 'upstairs', 'knocked'],
      say: 'Interior to Command: the kitchen floor is soft. We\'re backing out to the front hall.' }
  ],

  debrief: [
    'Where did the first water go in, and why there?',
    'Did the first line reach? What would you pull next time?',
    'Who had the front door?',
    'When did somebody check above the fire?',
    'How did you handle the solar panels?'
  ]
});

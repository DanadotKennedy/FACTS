/* =========================================================================
   Fairview Fire: scenario pack.
   This is THE place to add a scenario for Fairview: one line below, plus a
   folder next to this file named by the incident number.

   draft: true  = hidden from the dropdown (still opens with ?drafts in the
                  link, or by a direct ?inc= link). Delete the flag to promote.
   tactics: true = has a tactics.js too, so FACTS shows a "Continue in
                  fGOATS" button for it.
   ========================================================================= */
FACTS.department({
  name: 'Fairview Fire',          // shows on the MDT (a scenario can override with department: '...')

  scenarios: [
    { incident: '26-024116',  address: '4116 Mountainbrook Rd', title: 'Residential Garage Fire' },
    { incident: '26-283743',  address: '4927 Chase Hill Wy',    title: 'Residential Structure Fire' },
    { incident: '26-0107225', address: 'Penny Rd & Dime Dr',    title: 'Smoke Investigation' },
    { incident: '26-286497',  address: '2801 Ivory Bluff Trl',  title: 'Residential Structure Fire (night)' },
    { incident: '26-297696',  address: '3709 Grandbridge Dr',   title: 'Residential Structure Fire (basement)', tactics: true }
    // { incident: '26-0000000', address: '123 Example Rd', title: 'Basement Fire', draft: true },
  ]
});

/* =========================================================================
   FACTS departments. One line per department that has a scenario pack.
   Each department lives in its own folder: departments/<id>/
     department.js          the department's name + its scenario list
     <incident number>/     one folder per scenario (scenario.js + photos)
   The folder is self-contained, so a department can be locked on its own
   later without touching the engine or the other departments.
   ========================================================================= */
FACTS.departments([
  { id: 'fairview', name: 'Fairview Fire' }
]);

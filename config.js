/* Sandy Flats Arcade settings. Leave endpoint empty to run without saving results. */
window.SFA_CONFIG = {
  endpoint: 'https://script.google.com/macros/s/AKfycbxmNUeGXKCfKceH62J86BwgEJ3rm8KE3GNC-DkaGKFAVG_cF8mWivktQW5Umpvs3UmdfA/exec',
  auth: 'code',                 // students sign in with the code Mr. Crowell emailed them ('google' or 'both' bring back Google sign-in)
  clientId: '851228870233-dr1f8g7506dr873ij27ehb4o84is17tv.apps.googleusercontent.com',
  domain: 'aisr.org',
  teacherPin: 'hd0396f8c',       // teacher mode PIN, stored scrambled (ask Claude to change it)
  firebase: null                // Equation Showdown: paste the firebaseConfig object from the Firebase console here (it isn't secret; showdown/database.rules.json protects the data)
};

/* Sandy Flats Arcade settings. Leave endpoint empty to run without saving results. */
window.SFA_CONFIG = {
  endpoint: 'https://script.google.com/macros/s/AKfycbxmNUeGXKCfKceH62J86BwgEJ3rm8KE3GNC-DkaGKFAVG_cF8mWivktQW5Umpvs3UmdfA/exec',
  auth: 'code',                 // students sign in with the code Mr. Crowell emailed them ('google' or 'both' bring back Google sign-in)
  clientId: '851228870233-dr1f8g7506dr873ij27ehb4o84is17tv.apps.googleusercontent.com',
  domain: 'aisr.org',
  teacherPin: 'h81e9a47',       // teacher mode PIN, stored scrambled (ask Claude to change it)
  fighters3d: 'on',             // the 3D fighters: 'on' for everyone, 'link' only for pages opened with ?3d=1
  world: 'link',                // the 3D island: 'on' for everyone, with a door on the home page; 'link' only for pages opened with ?try
  // Equation Showdown's Firebase project (public web config, not a secret: showdown/database.rules.json protects the data)
  firebase: {
    apiKey: 'AIzaSyBgBMbbo8-djjHvMSCamXjZ1hiN9bij7TE',
    authDomain: 'sandy-flats-showdown.firebaseapp.com',
    databaseURL: 'https://sandy-flats-showdown-default-rtdb.europe-west1.firebasedatabase.app',
    projectId: 'sandy-flats-showdown',
    storageBucket: 'sandy-flats-showdown.firebasestorage.app',
    messagingSenderId: '971265621402',
    appId: '1:971265621402:web:962bcdb979e5ab5e1c4e23'
  }
};

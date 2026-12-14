// The game logic with the algebra engine plugged in, for the tests.
var ALG = require('./alg.js'), L = require('../logic.js');
L.use(ALG);
module.exports = { L: L, ALG: ALG };

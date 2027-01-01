const { createDefaultPreset } = require("ts-jest");

const tsJestTransformCfg = createDefaultPreset().transform;

/** @type {import("jest").Config} **/
module.exports = {
  testEnvironment: "node",
  // Le suite di accettazione condividono il DB di test (virgilio_test):
  // i file di test vanno eseguiti in sequenza per evitare che il
  // deleteMany di una suite azzeri i dati di un'altra in corso.
  maxWorkers: 1,
  transform: {
    ...tsJestTransformCfg,
  },
};
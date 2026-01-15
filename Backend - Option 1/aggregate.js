export function aggregateData(features) {
  const statePopulation = {};

  for (const feature of features) {
    const state = feature.attributes.STATE_NAME;
    const population = feature.attributes.POPULATION || 0;

    if (!statePopulation[state]) {
      statePopulation[state] = 0;
    }
    statePopulation[state] += population;
  }
  return statePopulation;
}

import { fetchData } from "./data.js";
import { aggregateData } from "./aggregate.js";

(async () => {
  try {
    const features = await fetchData();
    const aggregated = aggregateData(features);

    console.log("Първи 5 щата с населението им:");
    Object.entries(aggregated)
      .slice(0, 5)
      .forEach(([state, pop]) => {
        console.log(`${state}: ${pop}`);
      });
  } catch (err) {
    console.error("Грешка:", err);
  }
})();

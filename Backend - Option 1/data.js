import fetch from "node-fetch";

const DATA_URL =
  "https://services.arcgis.com/P3ePLMYs2RVChkJx/ArcGIS/rest/services/USA_Census_Counties/FeatureServer/0/query" +
  "?where=1%3D1" +
  "&outFields=population,state_name" +
  "&returnGeometry=false" +
  "&f=json";

export async function fetchData() {
  const response = await fetch(DATA_URL);

  if(!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  const data = await response.json();

  return data.features;
}

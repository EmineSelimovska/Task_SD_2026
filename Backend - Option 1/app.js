import express from 'express';
import { fetchData } from './data.js';
import { aggregateData } from './aggregate.js';
import cron from 'node-cron';

const app = express();
const PORT = process.env.PORT || 3000;

let aggregatedData = {};

async function updateAggregateData() {
    try{
        const features = await fetchData();
        aggregatedData = aggregateData(features);
        console.log('Aggregate data updated successfully');
    }catch(error){
        console.error('Error updating aggregate data:', error);
    }
}

updateAggregateData(); 

cron.schedule("0 * * * *", () => {
    console.log('Running update data task...');
    updateAggregateData();
});

app.get('/', (req, res) => {
  res.send('Backend is running!');
});

app.get('/states', async (req, res) => {
 res.json(aggregatedData);
});

app.get('/states/:stateName', async (req, res) => {
    const state = req.params.stateName;
    const population = aggregatedData[state];

    if (!population) {
      return res.status(404).json({ error: "State not found" });
    } 

    res.json({ state, population });
})


app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

export default app;
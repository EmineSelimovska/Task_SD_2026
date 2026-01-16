import express from 'express';
import { fetchData } from './data.js';
import { aggregateData } from './aggregate.js';
import cron from 'node-cron';
import swaggerUi from "swagger-ui-express";
import swaggerJsdoc from "swagger-jsdoc";

const app = express();
const PORT = process.env.PORT || 3000;

let aggregatedData = {};

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "USA Census API",
      version: "1.0.0",
      description: "REST API за населението на щатите в САЩ",
    },
  },
  apis: ["./app.js"], 
};

const swaggerSpecs = swaggerJsdoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpecs));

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

/**
 * @swagger
 * /states:
 *   get:
 *     summary: Връща населението на всички щати
 *     responses:
 *       200:
 *         description: Успешно извличане на данните
 *         content:
 *           application/json:
 *             example:
 *               Alabama: 5098606
 *               Alaska: 732320
 *               California: 39877642
 */

app.get('/states', async (req, res) => {
 res.json(aggregatedData);
});

/**
 * @swagger
 * /states/{stateName}:
 *   get:
 *     summary: Връща населението на конкретен щат
 *     parameters:
 *       - in: path
 *         name: stateName
 *         required: true
 *         schema:
 *           type: string
 *         description: Име на щата
 *     responses:
 *       200:
 *         description: Успешно извличане на данните за щата
 *         content:
 *           application/json:
 *             example:
 *               state: California
 *               population: 39877642
 *       404:
 *         description: Щатът не е намерен
 */

app.get('/states/:stateName', async (req, res) => {
    const state = req.params.stateName;
    const population = aggregatedData[state];

    if (!population) {
      return res.status(404).json({ error: "State not found" });
    } 

    res.json({ state, population });
})

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Swagger docs available on http://localhost:${PORT}/api-docs`);
});

export default app;
const express = require('express');
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const cors = require('cors');

const app = express();
const port = 3000;
let latestData = {};

app.use(cors()); // Allow cross-origin requests from your HTML file

// This assumes your Arduino is on a specific port. You may need to change this.
const serialPort = new SerialPort({ path: 'COM3', baudRate: 9600 }); // Change 'COM3' to your Arduino's serial port

const parser = serialPort.pipe(new ReadlineParser({ delimiter: '\n' }));

parser.on('data', data => {
  try {
    const jsonString = data.trim();
    if (jsonString.startsWith('{') && jsonString.endsWith('}')) {
      latestData = JSON.parse(jsonString);
      console.log('New data from Arduino:', latestData);
    }
  } catch (err) {
    console.error('Could not parse serial data:', err);
  }
});

app.get('/api/temperature', (req, res) => {
  res.json(latestData);
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
  console.log('Connect your Arduino and open the web page.');
});
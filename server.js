const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.json());

const dataPath = path.join(__dirname, 'data.json');

function readData() {
  try {
    const file = fs.readFileSync(dataPath, 'utf8');
    return JSON.parse(file);
  } catch {
    return { objects: [] };
  }
}

function writeData(data) {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
}

app.get('/', (req, res) => res.send('Server is running'));

app.get('/hello', (req, res) => res.json({ message: 'Hello from server!' }));

app.get('/objects', (req, res) => {
  const data = readData();
  res.json(data.objects);
});

app.post('/objects', (req, res) => {
  const data = readData();
  const newObject = { id: Date.now(), name: req.body.name };
  data.objects.push(newObject);
  writeData(data);
  res.status(201).json(newObject);
});

app.put('/objects/:id', (req, res) => {
  const data = readData();
  const id = Number(req.params.id);
  const obj = data.objects.find(o => o.id === id);
  if (!obj) return res.status(404).json({ error: 'Object not found' });
  obj.name = req.body.name;
  writeData(data);
  res.json(obj);
});

app.delete('/objects/:id', (req, res) => {
  const data = readData();
  const id = Number(req.params.id);
  const index = data.objects.findIndex(o => o.id === id);
  if (index === -1) return res.status(404).json({ error: 'Object not found' });
  data.objects.splice(index, 1);
  writeData(data);
  res.json({ success: true });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

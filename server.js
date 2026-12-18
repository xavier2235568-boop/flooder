const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/flood', async (req, res) => {
  const { pin, prefix, count } = req.body;

  if (!pin || !prefix) {
    return res.status(400).json({ error: 'Missing pin or prefix' });
  }

  const amount = Math.min(Math.max(parseInt(count) || 10, 1), 40);
  const results = [];

  for (let i = 1; i <= amount; i++) {
    const name = `${prefix}${i}${Math.random().toString(36).slice(2, 4)}`;

    try {
      await axios.put('https://fb.blooket.com/c/firebase/join', {
        id: String(pin),
        name: name
      }, {
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
        },
        timeout: 8000
      });
      results.push({ name, status: 'joined' });
    } catch (err) {
      results.push({
        name,
        status: 'failed',
        reason: err.response?.status || err.message
      });
    }

    await new Promise(r => setTimeout(r, 140));
  }

  res.json({ done: true, results });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Running on port ${PORT}`));

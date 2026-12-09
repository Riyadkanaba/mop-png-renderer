const express = require('express');
const { Resvg } = require('@resvg/resvg-js');

const app = express();
app.use(express.json({ limit: '10mb' }));

app.get('/', (req, res) => {
  res.send('MOP PNG Renderer is running');
});

app.post('/render', async (req, res) => {
  try {
    const { svg, width } = req.body || {};
    if (!svg) return res.status(400).send('Missing svg');

    const resvg = new Resvg(svg, {
      fitTo: width ? { mode: 'width', value: Number(width) } : { mode: 'original' }
    });
    const pngData = resvg.render();
    const pngBuffer = pngData.asPng();

    res.set('Content-Type', 'image/png');
    res.send(pngBuffer);
  } catch (err) {
    console.error(err);
    res.status(500).send(String(err.message || err));
  }
});

const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => console.log(`Listening on ${PORT}`));
}

module.exports = app;

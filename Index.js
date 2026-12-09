const express = require('express');
const { Resvg } = require('@resvg/resvg-js');

const app = express();
app.use(express.json({ limit: '10mb' }));

app.get('/', (req, res) => {
  res.send('MOP PNG Renderer is running');
});

app.post('/render', async (req, res) => {
  try {
    const { svg, bgUrl, width, height } = req.body || {};
    if (!svg) return res.status(400).send('Missing svg');

    let finalSvg = svg;

    if (bgUrl && !svg.includes('data:image/')) {
      const bgRes = await fetch(bgUrl);
      if (bgRes.ok) {
        const buf = Buffer.from(await bgRes.arrayBuffer());
        const mime = (bgRes.headers.get('content-type') || 'image/png').split(';')[0];
        const dataUri = `data:${mime};base64,${buf.toString('base64')}`;
        const inner = svg.replace(/<\/?svg[^>]*>/g, '');
        const w = Number(width) || 1024;
        const h = Number(height) || 1536;
        finalSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
          <rect x="0" y="0" width="${w}" height="${h}" fill="#07070A" />
          <image href="${dataUri}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" />
          ${inner}
        </svg>`;
      }
    }

    const resvg = new Resvg(finalSvg, {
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

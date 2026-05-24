import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = 4000;

// Serve mock SaaS app static files
app.use(express.static(path.join(__dirname)));

app.listen(PORT, () => {
    console.log(`[MockSaaS] Dummy SaaS running → http://localhost:${PORT}`);
});

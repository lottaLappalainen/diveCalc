import path from 'path';

const __dirname = path.resolve();
export default function getLivePage(req, res) {
    res.sendFile(path.join(__dirname, 'views', 'live.html'));
}
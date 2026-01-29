import path from 'path';

const __dirname = path.resolve();

function getControlPage(req, res) {
    res.sendFile(path.join(__dirname, 'views', 'control.html'));
}

export default getControlPage;
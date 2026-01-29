import path from 'path';
import { getJudgeDataBySeat } from '../Services/judgePortal.service.js';

const __dirname = path.resolve();

export function getJudgeLoginPage(req, res) {
    res.sendFile(path.join(__dirname, 'views', 'judge.html'));
}

export async function postLogin(req, res) {
    const seat = parseInt(req.body.seat);
    const judgeData = await getJudgeDataBySeat(seat);

    if (judgeData) {
        res.redirect(`/ready.html?id=${judgeData.id}&name=${encodeURIComponent(judgeData.name)}&seat=${judgeData.seatNumber}`);
    } else {
        res.status(401).send(`<h1>Login Failed</h1><p>Seat ${seat} is currently unassigned or invalid.</p><a href="/">Try Again</a>`);
    }
}

export function getReadyPage(req, res) {
    res.sendFile(path.join(__dirname, 'public', 'ready.html'));
}


export function postDashboard(req, res) {
    const { judge_id, name, seat } = req.body;
    res.redirect(`/dashboard.html?id=${judge_id}&name=${encodeURIComponent(name)}&seat=${seat}`);
}

export function getDashboardPage(req, res) {
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
}


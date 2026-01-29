import express from 'express';
import {
    getDashboardPage,
    getJudgeLoginPage,
    getReadyPage,
    postDashboard,
    postLogin
} from '../controller/judgePortal.controller.js';

export const judgePortalRouter = express.Router();

judgePortalRouter.get('/', getJudgeLoginPage);
judgePortalRouter.post('/login', postLogin);
judgePortalRouter.get('/ready.html', getReadyPage);
judgePortalRouter.post('/dashboard', postDashboard);
judgePortalRouter.get('/dashboard.html', getDashboardPage);



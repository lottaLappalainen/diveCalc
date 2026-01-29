import express from 'express';

import getControlPage from '../controller/ControlPage.controller.js';

const tempScoreControlRoute = express.Router();


tempScoreControlRoute.get('/', getControlPage);

export default tempScoreControlRoute;
import express from 'express';
import getLivePage from '../controller/LiveResultPage.controller.js';

const externalLiveResultRoute = express.Router();

externalLiveResultRoute.get('/', getLivePage);

export default externalLiveResultRoute;

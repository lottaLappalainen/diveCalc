import { Router } from 'express';
import { getImportParticipantHtml, getRegistrationHtml, importDiversController, registerDiverController, upload } from '../controller/register_and_import.controller.js';

const registrationAndExportRoute = Router();


registrationAndExportRoute.get('/register-page', getRegistrationHtml)

// // will be removed later. this is implemented in main portal
registrationAndExportRoute.get('/import-page', getImportParticipantHtml)

registrationAndExportRoute.post('/register', registerDiverController);
registrationAndExportRoute.post('/import', upload.single('diversFile'), importDiversController);

export default registrationAndExportRoute;
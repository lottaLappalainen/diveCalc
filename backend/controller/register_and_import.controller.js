import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { importDiversFromCSVService, registerDiverService } from '../Services/register_and_import.service.js';

const __dirname = path.resolve();

const UPLOADS_DIR = './uploads';

if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR);
}
export const upload = multer({ dest: 'uploads/' });

export function registerDiverController(req, res) {
    try {
        const newDiver = req.body;

        if (!newDiver.name || !newDiver.teamName || !newDiver.competitionId || !newDiver.eventId || !newDiver.diveCode) {
            return res.status(400).send({
                message: 'Missing required fields for single registration (Name, Team, Competition, Event, or Dive Code).'
            });
        }

        const registeredDiver = registerDiverService(newDiver);

        res.status(201).send({
            message: `${registeredDiver.name} registered successfully (saved to Registration CSV).`,
            diver: registeredDiver
        });
    } catch (error) {
        console.error('Controller Error - Register Diver:', error);
        res.status(500).send({ message: 'An internal error occurred during registration.' });
    }
}

export async function importDiversController(req, res) {
    if (!req.file) {
        return res.status(400).send({ message: 'No file uploaded for import.' });
    }

    if (req.file.mimetype !== 'text/csv' && req.file.mimetype !== 'application/vnd.ms-excel') {
        // Clean up temp file immediately if validation fails
        try { fs.unlinkSync(req.file.path); } catch (e) {}
        return res.status(400).send({ message: 'Invalid file type. Please upload a CSV file.' });
    }

    try {
        const importedCount = await importDiversFromCSVService(req.file.path);

        res.send({
            message: `${importedCount} valid divers successfully imported (saved to in-memory DB).`,
            totalRecords: importedCount
        });

    } catch (error) {
        console.error('Controller Error - Bulk Import:', error);
        res.status(500).send({ message: 'Error processing CSV file.', error: error.message });

    } finally {
        try {
            fs.unlinkSync(req.file.path);
        } catch (cleanupError) {
            console.error('Error cleaning up temp file:', cleanupError);
        }
    }
}

export function getRegistrationHtml(req, res) {

    res.sendFile(path.join(__dirname, "views", "registration.html"));

}

// will be removed later. this is implemented in main portal
export function getImportParticipantHtml(req, res) {

    res.sendFile(path.join(__dirname, "views", "import.html"));

}



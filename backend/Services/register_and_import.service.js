import csv from 'csv-parser';
import fs from 'fs';


const DATA_DIR = './data';

if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR);
}

const REGISTRATION_CSV_FILE = './data/registrations.csv';

const CSV_HEADERS = [ 'ParticipantName', 'TeamName', 'CompetitionId', 'EventId', 'DiveCode' ];

const inMemDB = [];


function objectToCsvLine(diverData) {
    const fields = [
        diverData.name,
        diverData.teamName,
        diverData.competitionId,
        diverData.eventId,
        diverData.diveCode
    ];

    return fields.map(field => `"${String(field).replace(/"/g, '""')}"`).join(',');
}


function appendRecordsToCsv(file, newRecords) {
    if (newRecords.length === 0) {
        return 0;
    }

    const fileExists = fs.existsSync(file);
    let dataToWrite = '';

    if (!fileExists) {
        dataToWrite += CSV_HEADERS.join(',') + '\n';
    }

    newRecords.forEach(record => {
        dataToWrite += objectToCsvLine(record) + '\n';
    });

    fs.appendFileSync(file, dataToWrite, 'utf8');

    return newRecords.length;
}

export function registerDiverService(diverData) {
    appendRecordsToCsv(REGISTRATION_CSV_FILE, [ diverData ]);
    return diverData;
}

export function importDiversFromCSVService(file) {

    return new Promise((resolve, reject) => {

        const importedDivers = [];

        fs.createReadStream(file)
            .pipe(csv({
                mapHeaders: ({ header }) => header.trim().toLowerCase().replace(/\s/g, '_')
            }))
            .on('data', (row) => {
                if (row.participantname && row.teamname && row.competitionid && row.eventid && row.divecode) {
                    importedDivers.push({
                        name: row.participantname,
                        teamName: row.teamname,
                        competitionId: row.competitionid,
                        eventId: row.eventid,
                        diveCode: row.divecode,
                    });
                } else {
                    console.warn('Skipped invalid row during import:', row);
                }
            })
            .on('end', () => {
                inMemDB.push(...importedDivers);

                console.log(`Current total divers in memory: ${inMemDB.length}`);

                console.log(inMemDB);

                resolve(importedDivers.length);
            })
            .on('error', (err) => {
                reject(err);
            });
    });
}
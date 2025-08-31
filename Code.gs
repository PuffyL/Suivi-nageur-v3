/**
 * Google Apps Script Web App backend (PWA version) – adds 'team' (U14 / U15)
 */

const CONFIG = {
  SHEET_NAME: 'Données',
  COACH_EMAIL: '', // ex: 'coach@club.fr'
};

function getSheet_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(CONFIG.SHEET_NAME);
    sh.appendRow([
      'Timestamp', 'Nom', 'Équipe', 'Date', 'Type séance', 'Durée (min)',
      'RPE', 'Charge', 'Sommeil (h)', 'Fatigue (0-5)', 'Courbatures (0-5)',
      'Stress (0-5)', 'Humeur (0-5)', 'Score bien-être (%)', 'Douleurs', 'Commentaires'
    ]);
  }
  return sh;
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const sh = getSheet_();
    const ts = new Date();
    const row = [
      ts,
      data.athleteName || '',
      data.team || '',
      data.date || '',
      data.sessionType || '',
      Number(data.durationMin || 0),
      Number(data.rpe || 0),
      Number(data.sessionLoad || 0),
      Number(data.sleepHours || 0),
      Number(data.fatigue || 0),
      Number(data.soreness || 0),
      Number(data.stress || 0),
      Number(data.mood || 0),
      Number(data.wellnessScore || 0),
      data.painNotes || '',
      data.comments || ''
    ];
    sh.appendRow(row);

    if ((CONFIG.COACH_EMAIL || data.coachEmail) && data.athleteName) {
      const recip = data.coachEmail || CONFIG.COACH_EMAIL;
      const subj = `Suivi Nageur – ${data.team || ''} – ${data.athleteName} – ${data.date}`;
      const body = `Nom: ${data.athleteName}
Équipe: ${data.team}
Date: ${data.date}
Type: ${data.sessionType}
Durée: ${data.durationMin} min
RPE: ${data.rpe}
Charge: ${data.sessionLoad}
Sommeil: ${data.sleepHours} h
Fatigue: ${data.fatigue} /5
Courbatures: ${data.soreness} /5
Stress: ${data.stress} /5
Humeur: ${data.mood} /5
Score bien-être: ${data.wellnessScore}%
Douleurs: ${data.painNotes}
Commentaires: ${data.comments}`;
      MailApp.sendEmail(recip, subj, body);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok' }))
  .setMimeType(ContentService.MimeType.JSON);
}

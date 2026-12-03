/*
 * Attach to: the COLLECTION → Scripts → Pre-request.
 *
 * Preferred setup: attach to the collection, not to each request, so every
 * request in the collection sees the same generated variables.
 *
 * It creates a unique, collision-resistant test window (the year 2100+ and a
 * random day), so repeated runs never collide with each other or with data you
 * created by hand. All later scripts read these variables; nothing is hardcoded.
 */

const pad = (value) => String(value).padStart(2, '0');
const DEFAULT_BASE_URL = 'http://localhost:3000';

const baseUrl = pm.collectionVariables.get('baseUrl') || DEFAULT_BASE_URL;
pm.collectionVariables.set('baseUrl', baseUrl);

const alreadyPrepared =
  pm.collectionVariables.get('runId') && pm.collectionVariables.get('testDate');

// Postman runs collection-level pre-request scripts before *every* request, so
// variables are generated once per run. The teardown script clears them at the
// end, which makes the next run start with a fresh date window.
if (!alreadyPrepared) {
  const runId = `pm-${Date.now().toString(36)}`;

  // Any year from 2100 to 2179, any month, day 1..20 so that "next day" stays
  // inside the same month and the MONTH assertions stay meaningful.
  const year = 2100 + Math.floor(Math.random() * 80);
  const month = 1 + Math.floor(Math.random() * 12);
  const day = 1 + Math.floor(Math.random() * 20);

  const testDate = `${year}-${pad(month)}-${pad(day)}`;

  pm.collectionVariables.set('runId', runId);
  pm.collectionVariables.set('testDate', testDate);
  pm.collectionVariables.set('testDateNext', `${year}-${pad(month)}-${pad(day + 1)}`);
  pm.collectionVariables.set('testMonth', `${year}-${pad(month)}`);

  // Event A: 09:00-10:00, Event B: 09:30-10:30 → deliberate 30 minute overlap.
  pm.collectionVariables.set('timeAStart', '09:00');
  pm.collectionVariables.set('timeAEnd', '10:00');
  pm.collectionVariables.set('timeBStart', '09:30');
  pm.collectionVariables.set('timeBEnd', '10:30');

  pm.collectionVariables.set('titleA', `Team standup ${runId}`);
  pm.collectionVariables.set('titleB', `Design review ${runId}`);
  pm.collectionVariables.set('titleBEdited', `Design review ${runId} v2`);

  // Fresh run → drop ids from the previous run so stale ids can never be used.
  pm.collectionVariables.unset('eventAId');
  pm.collectionVariables.unset('eventBId');
}

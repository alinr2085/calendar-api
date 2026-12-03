/*
 * Attach to: GET {{baseUrl}}/events/search?q={{runId}} — Tests.
 *
 * SEARCH is a case-insensitive substring match over title and description.
 * The run id appears in every title created by this run, so it doubles as a
 * unique needle that filters out manually created events.
 */

const json = pm.response.json();
const runId = pm.collectionVariables.get('runId');
const idA = pm.collectionVariables.get('eventAId');
const idB = pm.collectionVariables.get('eventBId');

pm.test('status is 200 OK', () => pm.response.to.have.status(200));

pm.test('search echoes the query and counts match', () => {
  pm.expect(json.query).to.eql(runId);
  pm.expect(json.count).to.eql(json.events.length);
});

pm.test('every hit really contains the keyword', () => {
  json.events.forEach((event) => {
    const haystack = `${event.title || ''} ${event.description || ''}`.toLowerCase();
    pm.expect(haystack).to.include(runId.toLowerCase());
  });
});

pm.test('hits include both seeded events', () => {
  const ids = json.events.map((event) => event.id);
  pm.expect(ids).to.include(idA);
  pm.expect(ids).to.include(idB);
});

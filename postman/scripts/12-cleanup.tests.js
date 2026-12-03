/*
 * Attach to: DELETE {{baseUrl}}/events?date={{testDate}}&startTime={{timeBStart}}
 * — "Cleanup: remove event B" → Tests.
 *
 * Keeps the test database tidy: every run removes what it created, so repeated
 * runs stay independent.
 */

const body = pm.response.json();

pm.test('status is 200 OK', () => pm.response.to.have.status(200));

pm.test('the overlapping partner is removed', () => {
  pm.expect(body.deleted).to.eql(1);
});

// Clear the generated run state so the next collection run starts a fresh
// date window instead of reusing this one.
[
  'runId',
  'testDate',
  'testDateNext',
  'testMonth',
  'titleA',
  'titleB',
  'titleBEdited',
  'eventAId',
  'eventBId',
  'validationResults',
].forEach((key) => pm.collectionVariables.unset(key));

/*
 * Attach to: PATCH {{baseUrl}}/events/{{eventBId}} — Tests.
 *
 * EDIT only touches the title; date and times must stay exactly as they were.
 */

const body = pm.response.json();
const expectedTitle = pm.collectionVariables.get('titleBEdited');

pm.test('status is 200 OK', () => pm.response.to.have.status(200));

pm.test('title is updated', () => {
  pm.expect(body.title).to.eql(expectedTitle);
});

pm.test('date and times are untouched', () => {
  pm.expect(body.date).to.eql(pm.collectionVariables.get('testDate'));
  pm.expect(body.startTime).to.eql(pm.collectionVariables.get('timeBStart'));
  pm.expect(body.endTime).to.eql(pm.collectionVariables.get('timeBEnd'));
});

pm.test('id is stable across the edit', () => {
  pm.expect(body.id).to.eql(pm.collectionVariables.get('eventBId'));
});

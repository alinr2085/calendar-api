/*
 * Attach to: POST {{baseUrl}}/events — "Add overlapping event B" → Tests.
 *
 * Second half of the overlap pair (09:30-10:30). Its id is used by the
 * CONFLICTS, EDIT and CLEANUP requests.
 */

const body = pm.response.json();

pm.test('status is 201 Created', () => {
  pm.response.to.have.status(201);
});

pm.test('overlap partner is stored with its own id', () => {
  pm.expect(body.id).to.match(
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
  );
  pm.expect(body.id).to.not.eql(pm.collectionVariables.get('eventAId'));
});

pm.test('times are persisted unchanged (no timezone shifting)', () => {
  pm.expect(body.startTime).to.eql(pm.collectionVariables.get('timeBStart'));
  pm.expect(body.endTime).to.eql(pm.collectionVariables.get('timeBEnd'));
  pm.expect(body.date).to.eql(pm.collectionVariables.get('testDate'));
});

pm.collectionVariables.set('eventBId', body.id);

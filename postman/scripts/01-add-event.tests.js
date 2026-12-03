/*
 * Attach to: POST {{baseUrl}}/events — "Add event A" → Scripts → Tests.
 *
 * Creates the first half of the overlap pair (09:00-10:00) and remembers its id
 * for the later LIST / WEEK / MONTH / SEARCH / CONFLICTS / DELETE requests.
 */

const body = pm.response.json();

pm.test('status is 201 Created', () => {
  pm.response.to.have.status(201);
});

pm.test('server echoes the submitted fields', () => {
  pm.expect(body.title).to.eql(pm.collectionVariables.get('titleA'));
  pm.expect(body.date).to.eql(pm.collectionVariables.get('testDate'));
  pm.expect(body.startTime).to.eql(pm.collectionVariables.get('timeAStart'));
  pm.expect(body.endTime).to.eql(pm.collectionVariables.get('timeAEnd'));
});

pm.test('id is a UUID', () => {
  pm.expect(body.id).to.match(
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
  );
});

pm.test('createdAt is a parseable timestamp', () => {
  pm.expect(new Date(body.createdAt).toString()).to.not.eql('Invalid Date');
});

pm.test('response is JSON', () => {
  pm.response.to.have.header('Content-Type');
  pm.expect(pm.response.headers.get('Content-Type')).to.include('application/json');
});

pm.collectionVariables.set('eventAId', body.id);

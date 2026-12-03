/*
 * Attach to: GET {{baseUrl}}/events/day?date={{testDate}} — Tests.
 *
 * Contract check: envelope shape, both events present, ordering by startTime.
 */

const json = pm.response.json();
const date = pm.collectionVariables.get('testDate');
const idA = pm.collectionVariables.get('eventAId');
const idB = pm.collectionVariables.get('eventBId');

pm.test('status is 200 OK', () => pm.response.to.have.status(200));

pm.test('envelope has date, count and events', () => {
  pm.expect(json).to.have.all.keys('date', 'count', 'events');
  pm.expect(json.date).to.eql(date);
  pm.expect(json.count).to.eql(json.events.length);
});

pm.test('the day only contains events for that date', () => {
  json.events.forEach((event) => pm.expect(event.date).to.eql(date));
});

pm.test('both seeded events are returned', () => {
  const ids = json.events.map((event) => event.id);
  pm.expect(ids).to.include(idA);
  pm.expect(ids).to.include(idB);
});

pm.test('events are ordered by startTime', () => {
  const starts = json.events.map((event) => event.startTime);
  const ascending = [...starts].sort();
  pm.expect(starts).to.eql(ascending);
});

pm.test('first event of the day is the 09:00 one', () => {
  pm.expect(json.events[0].startTime).to.eql(pm.collectionVariables.get('timeAStart'));
});

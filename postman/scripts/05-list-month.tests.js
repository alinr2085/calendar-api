/*
 * Attach to: GET {{baseUrl}}/events/month?month={{testMonth}} — Tests.
 *
 * The month endpoint must return every event inside the calendar month and
 * nothing outside it, including leap-year boundaries.
 */

const json = pm.response.json();
const month = pm.collectionVariables.get('testMonth');
const idB = pm.collectionVariables.get('eventBId');

pm.test('status is 200 OK', () => pm.response.to.have.status(200));

pm.test('response is scoped to the requested month', () => {
  pm.expect(json.month).to.eql(month);
  pm.expect(json.count).to.eql(json.events.length);
  json.events.forEach((event) => {
    pm.expect(event.date.startsWith(month), `${event.date} is outside ${month}`).to.eql(true);
  });
});

pm.test('seeded events appear in their month', () => {
  const ids = json.events.map((event) => event.id);
  pm.expect(ids).to.include(idB);
});

pm.test('events are ordered by date, then startTime', () => {
  const keys = json.events.map((event) => `${event.date}T${event.startTime}`);
  pm.expect(keys).to.eql([...keys].sort());
});

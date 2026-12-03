/*
 * Attach to: GET {{baseUrl}}/events/week?date={{testDate}} — Tests.
 *
 * WEEK must return the given date plus the following six days (7-day window),
 * sorted by date then startTime.
 */

const json = pm.response.json();
const start = pm.collectionVariables.get('testDate');
const idA = pm.collectionVariables.get('eventAId');
const idB = pm.collectionVariables.get('eventBId');

const addDays = (date, days) => {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
};
const end = addDays(start, 6);

pm.test('status is 200 OK', () => pm.response.to.have.status(200));

pm.test('window echoes its start date', () => {
  pm.expect(json.date).to.eql(start);
  pm.expect(json.count).to.eql(json.events.length);
});

pm.test(`every event falls inside ${start} .. ${end}`, () => {
  json.events.forEach((event) => {
    pm.expect(event.date >= start, `${event.date} is before the window`).to.eql(true);
    pm.expect(event.date <= end, `${event.date} is after the window`).to.eql(true);
  });
});

pm.test('both seeded events are inside the window', () => {
  const ids = json.events.map((event) => event.id);
  pm.expect(ids).to.include(idA);
  pm.expect(ids).to.include(idB);
});

pm.test('events are ordered by date, then startTime', () => {
  const keys = json.events.map((event) => `${event.date}T${event.startTime}`);
  pm.expect(keys).to.eql([...keys].sort());
});

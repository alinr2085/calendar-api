/*
 * Attach to: GET {{baseUrl}}/events/conflicts?date={{testDate}} — Tests.
 *
 * Event A (09:00-10:00) and event B (09:30-10:30) overlap by 30 minutes, so the
 * day must report exactly one pair covering both ids.
 */

const json = pm.response.json();
const idA = pm.collectionVariables.get('eventAId');
const idB = pm.collectionVariables.get('eventBId');

pm.test('status is 200 OK', () => pm.response.to.have.status(200));

pm.test('envelope exposes date, pairs and events', () => {
  pm.expect(json).to.have.all.keys('date', 'pairs', 'events');
  pm.expect(json.date).to.eql(pm.collectionVariables.get('testDate'));
});

pm.test('the seeded overlap is reported as a pair', () => {
  const pair = json.pairs.find((item) => {
    const ids = [item.first.id, item.second.id];
    return ids.includes(idA) && ids.includes(idB);
  });
  pm.expect(pair, 'expected a pair containing both seeded events').to.not.be.undefined;
});

pm.test('the pair is ordered by start time', () => {
  json.pairs.forEach((pair) => {
    pm.expect(pair.first.startTime <= pair.second.startTime).to.eql(true);
  });
});

pm.test('conflicting events are listed once each', () => {
  const ids = json.events.map((event) => event.id);
  pm.expect(new Set(ids).size).to.eql(ids.length);
  pm.expect(ids).to.include(idA);
  pm.expect(ids).to.include(idB);
});

/*
 * Attach to: DELETE {{baseUrl}}/events?date={{testDate}}&startTime={{timeAStart}} — Tests.
 *
 * REMOVE targets a slot (date + start time) rather than an id.
 */

const body = pm.response.json();

pm.test('status is 200 OK', () => pm.response.to.have.status(200));

pm.test('exactly one event was deleted', () => {
  pm.expect(body).to.have.key('deleted');
  pm.expect(body.deleted).to.eql(1);
});

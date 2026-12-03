/*
 * Attach to: DELETE ... (second call, same slot) — "Remove same slot again" → Tests.
 *
 * Deleting a slot that no longer exists must answer 404, not 200 or 500.
 */

const body = pm.response.json();

pm.test('status is 404 Not Found', () => pm.response.to.have.status(404));

pm.test('error body follows the NestJS shape', () => {
  pm.expect(body.statusCode).to.eql(404);
  pm.expect(body.error).to.eql('Not Found');
});

pm.test('message names the date and start time', () => {
  pm.expect(body.message).to.include(pm.collectionVariables.get('timeAStart'));
  pm.expect(body.message).to.include(pm.collectionVariables.get('testDate'));
});

/*
 * Attach to: GET {{baseUrl}}/health — "Validation matrix" → Tests.
 *
 * Reads the answers collected by 11-validation.pre-request.js and asserts every
 * negative case returns the documented status plus a message naming the field.
 */

const raw = pm.collectionVariables.get('validationResults');

pm.test('the validation sweep produced a result for every case', () => {
  pm.expect(raw, 'pre-request script did not store results').to.be.a('string');
  pm.expect(JSON.parse(raw)).to.have.length(7);
});

if (raw) {
  JSON.parse(raw).forEach((result) => {
    pm.test(`${result.name} → ${result.expectStatus}`, () => {
      pm.expect(result.error).to.be.null;
      pm.expect(result.status).to.eql(result.expectStatus);
      pm.expect((result.body || '').toLowerCase()).to.include(result.expectText.toLowerCase());
    });
  });
}

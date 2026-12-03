/*
 * Attach to: GET {{baseUrl}}/health — "Validation matrix" → Pre-request.
 *
 * Sends every invalid payload directly (pm.sendRequest) before the main
 * request runs, and stores the answers in a collection variable. The matching
 * Tests script only asserts on the stored results, so the run stays
 * deterministic and no extra requests clutter the collection.
 *
 * Postman waits for all pm.sendRequest callbacks of a pre-request script before
 * it sends the main request.
 */

const baseUrl = pm.collectionVariables.get('baseUrl');
const date = pm.collectionVariables.get('testDate');
const runId = pm.collectionVariables.get('runId');

const cases = [
  {
    name: 'impossible calendar date',
    method: 'POST',
    url: `${baseUrl}/events`,
    body: { title: 'bad date', date: '2100-02-30', startTime: '09:00', endTime: '10:00' },
    expectStatus: 400,
    expectText: 'date',
  },
  {
    name: 'title longer than 100 characters',
    method: 'POST',
    url: `${baseUrl}/events`,
    body: { title: 'x'.repeat(101), date, startTime: '09:00', endTime: '10:00' },
    expectStatus: 400,
    expectText: 'title',
  },
  {
    name: 'start time after end time',
    method: 'POST',
    url: `${baseUrl}/events`,
    body: { title: 'backwards', date, startTime: '10:00', endTime: '09:00' },
    expectStatus: 400,
    expectText: 'startTime',
  },
  {
    name: 'missing required title',
    method: 'POST',
    url: `${baseUrl}/events`,
    body: { description: 'no title', date, startTime: '09:00', endTime: '10:00' },
    expectStatus: 400,
    expectText: 'title',
  },
  {
    name: 'impossible month',
    method: 'GET',
    url: `${baseUrl}/events/month?month=2100-13`,
    expectStatus: 400,
    expectText: 'month',
  },
  {
    name: 'search without q',
    method: 'GET',
    url: `${baseUrl}/events/search`,
    expectStatus: 400,
    expectText: 'q',
  },
  {
    name: 'search is case-insensitive (200)',
    method: 'GET',
    url: `${baseUrl}/events/search?q=${encodeURIComponent(runId.toUpperCase())}`,
    expectStatus: 200,
    expectText: runId.toLowerCase(),
  },
];

const results = [];
let pending = cases.length;

cases.forEach((testCase) => {
  const options = {
    url: testCase.url,
    method: testCase.method,
    header: [{ key: 'Content-Type', value: 'application/json' }],
  };
  if (testCase.body) {
    options.body = { mode: 'raw', raw: JSON.stringify(testCase.body) };
  }

  pm.sendRequest(options, (error, response) => {
    results.push({
      name: testCase.name,
      expectStatus: testCase.expectStatus,
      expectText: testCase.expectText,
      error: error ? String(error) : null,
      status: response ? response.code : null,
      body: response ? response.text() : null,
    });

    pending -= 1;
    if (pending === 0) {
      pm.collectionVariables.set('validationResults', JSON.stringify(results));
    }
  });
});

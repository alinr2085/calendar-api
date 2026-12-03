import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';

describe('Calendar API (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;

  const api = (): request.SuperTest<request.Test> =>
    request(app.getHttpServer()) as unknown as request.SuperTest<request.Test>;

  const post = (body: Record<string, unknown>) => api().post('/events').send(body);

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();
    dataSource = app.get(DataSource);
  });

  beforeEach(async () => {
    await dataSource.query('TRUNCATE TABLE events');
  });

  afterAll(async () => {
    await app.close();
  });

  const seed = async (): Promise<Record<string, { id: string }>> => {
    const created: Record<string, { id: string }> = {};
    const bodies: Array<[string, Record<string, unknown>]> = [
      ['standup', { title: 'Team standup', description: 'daily sync', date: '2026-12-01', startTime: '09:00', endTime: '10:00' }],
      ['design', { title: 'Design review', description: 'ui walkthrough', date: '2026-12-01', startTime: '09:30', endTime: '10:30' }],
      ['lunch', { title: 'Lunch', date: '2026-12-01', startTime: '12:00', endTime: '13:00' }],
      ['retro', { title: 'Sprint retro', date: '2026-12-05', startTime: '15:00', endTime: '16:00' }],
      ['next-year', { title: 'New year kickoff', date: '2027-01-05', startTime: '10:00', endTime: '11:00' }],
    ];
    for (const [key, body] of bodies) {
      const response = await post(body).expect(201);
      created[key] = response.body;
    }
    return created;
  };

  it('creates events and returns them in date/time order', async () => {
    const events = await seed();
    const response = await api().get('/events/day').query({ date: '2026-12-01' }).expect(200);

    expect(response.body.count).toBe(3);
    expect(response.body.events.map((event: { title: string }) => event.title)).toEqual([
      'Team standup',
      'Design review',
      'Lunch',
    ]);
    expect(response.body.events[0].id).toBe(events.standup.id);
  });

  it('lists a week starting at the given date', async () => {
    await seed();
    const response = await api().get('/events/week').query({ date: '2026-12-01' }).expect(200);

    expect(response.body.count).toBe(4);
    expect(response.body.events.at(-1).title).toBe('Sprint retro');
  });

  it('can start the week mid-range and still span seven days', async () => {
    await seed();
    const response = await api().get('/events/week').query({ date: '2026-11-30' }).expect(200);
    expect(response.body.events.map((event: { title: string }) => event.title)).toEqual([
      'Team standup',
      'Design review',
      'Lunch',
      'Sprint retro',
    ]);
  });

  it('lists a month without bleeding into the next month', async () => {
    await seed();
    const response = await api().get('/events/month').query({ month: '2026-12' }).expect(200);

    expect(response.body.count).toBe(4);
    expect(response.body.events.some((event: { date: string }) => event.date === '2027-01-05')).toBe(
      false,
    );
  });

  it('searches title and description case-insensitively', async () => {
    await seed();
    const byTitle = await api().get('/events/search').query({ q: 'DESIGN' }).expect(200);
    expect(byTitle.body.count).toBe(1);

    const byDescription = await api().get('/events/search').query({ q: 'walkthrough' }).expect(200);
    expect(byDescription.body.events[0].title).toBe('Design review');
  });

  it('reports overlapping pairs for a day', async () => {
    const events = await seed();
    const response = await api().get('/events/conflicts').query({ date: '2026-12-01' }).expect(200);

    expect(response.body.pairs).toHaveLength(1);
    expect(response.body.pairs[0].first.id).toBe(events.standup.id);
    expect(response.body.pairs[0].second.id).toBe(events.design.id);
    expect(response.body.events).toHaveLength(2);
  });

  it('edits only the title', async () => {
    const events = await seed();
    const response = await api()
      .patch(`/events/${events.design.id}`)
      .send({ title: 'Design review v2' })
      .expect(200);

    expect(response.body.title).toBe('Design review v2');
    expect(response.body.startTime).toBe('09:30');
  });

  it('deletes by date and start time', async () => {
    await seed();
    await api()
      .delete('/events')
      .query({ date: '2026-12-01', startTime: '12:00' })
      .expect(200);

    const response = await api().get('/events/day').query({ date: '2026-12-01' }).expect(200);
    expect(response.body.count).toBe(2);
  });

  it('returns 404 when deleting a slot that does not exist', async () => {
    await seed();
    await api().delete('/events').query({ date: '2026-12-02', startTime: '09:00' }).expect(404);
  });

  it('validates payloads', async () => {
    await post({ title: 'Bad date', date: '2026-02-30', startTime: '09:00', endTime: '10:00' }).expect(400);
    await post({ title: 'x'.repeat(101), date: '2026-12-01', startTime: '09:00', endTime: '10:00' }).expect(400);
    await post({ title: 'Backwards', date: '2026-12-01', startTime: '10:00', endTime: '09:00' }).expect(400);
    await api().get('/events/month').query({ month: '2026-13' }).expect(400);
  });

  it('exposes a health probe', async () => {
    await api().get('/health').expect(200).expect({ status: 'ok' });
  });
});

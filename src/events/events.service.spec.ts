import { BadRequestException, ConflictException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { CreateEventDto } from './dto/create-event.dto';
import { Event } from './event.entity';
import { MAX_EVENTS, EventsService } from './events.service';

function buildRepository(count: number): jest.Mocked<Repository<Event>> {
  return {
    count: jest.fn().mockResolvedValue(count),
    create: jest.fn((input: Partial<Event>) => input as Event),
    save: jest.fn(async (input: Event) => ({ ...input, id: 'generated' }) as Event),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  } as unknown as jest.Mocked<Repository<Event>>;
}

const dto: CreateEventDto = {
  title: 'Standup',
  description: 'daily sync',
  date: '2026-12-01',
  startTime: '09:00',
  endTime: '09:30',
};

describe('EventsService', () => {
  it('rejects an inverted time range', async () => {
    const service = new EventsService(buildRepository(0));
    await expect(service.create({ ...dto, endTime: '08:00' })).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('stops at the 10,000 event ceiling', async () => {
    const service = new EventsService(buildRepository(MAX_EVENTS));
    await expect(service.create(dto)).rejects.toBeInstanceOf(ConflictException);
  });

  it('persists a valid event below the ceiling', async () => {
    const repository = buildRepository(MAX_EVENTS - 1);
    const service = new EventsService(repository);
    const saved = await service.create(dto);
    expect(saved.id).toBe('generated');
    expect(repository.save).toHaveBeenCalledTimes(1);
  });
});

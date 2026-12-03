import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, ILike, Repository } from 'typeorm';
import { addDays, monthBounds } from '../common/date.util';
import { conflictingIds, findConflicts } from './conflict.util';
import { CreateEventDto } from './dto/create-event.dto';
import { Event } from './event.entity';

export const MAX_EVENTS = 10_000;

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(Event)
    private readonly events: Repository<Event>,
  ) {}

  async create(dto: CreateEventDto): Promise<Event> {
    this.assertRange(dto.startTime, dto.endTime);

    const total = await this.events.count();
    if (total >= MAX_EVENTS) {
      throw new ConflictException(`Event limit of ${MAX_EVENTS} reached`);
    }

    const event = this.events.create({
      title: dto.title,
      description: dto.description ?? null,
      date: dto.date,
      startTime: dto.startTime,
      endTime: dto.endTime,
    });
    return this.events.save(event);
  }

  async removeByDateTime(date: string, startTime: string): Promise<{ deleted: number }> {
    const matches = await this.events.find({
      where: { date, startTime },
      order: { createdAt: 'ASC' },
    });
    if (matches.length === 0) {
      throw new NotFoundException(`No event starts at ${startTime} on ${date}`);
    }
    await this.events.remove(matches);
    return { deleted: matches.length };
  }

  async updateTitle(id: string, title: string): Promise<Event> {
    const event = await this.events.findOne({ where: { id } });
    if (!event) {
      throw new NotFoundException(`Event ${id} not found`);
    }
    event.title = title;
    return this.events.save(event);
  }

  async findOne(id: string): Promise<Event> {
    const event = await this.events.findOne({ where: { id } });
    if (!event) {
      throw new NotFoundException(`Event ${id} not found`);
    }
    return event;
  }

  listDay(date: string): Promise<Event[]> {
    return this.events.find({
      where: { date },
      order: { date: 'ASC', startTime: 'ASC', endTime: 'ASC' },
    });
  }

  listWeek(date: string): Promise<Event[]> {
    return this.events.find({
      where: { date: Between(date, addDays(date, 6)) },
      order: { date: 'ASC', startTime: 'ASC', endTime: 'ASC' },
    });
  }

  listMonth(month: string): Promise<Event[]> {
    const { first, last } = monthBounds(month);
    return this.events.find({
      where: { date: Between(first, last) },
      order: { date: 'ASC', startTime: 'ASC', endTime: 'ASC' },
    });
  }

  search(keyword: string): Promise<Event[]> {
    const escaped = keyword.replace(/[\\%_]/g, '\\$&');
    return this.events.find({
      where: [
        { title: ILike(`%${escaped}%`) },
        { description: ILike(`%${escaped}%`) },
      ],
      order: { date: 'ASC', startTime: 'ASC', endTime: 'ASC' },
    });
  }

  async conflictsOn(date: string): Promise<{
    date: string;
    pairs: Array<{ first: Event; second: Event }>;
    events: Event[];
  }> {
    const dayEvents = await this.listDay(date);
    const found = findConflicts(dayEvents);
    const pairs = found.map(([first, second]) => ({ first, second }));
    const ids = conflictingIds(found);
    return {
      date,
      pairs,
      events: dayEvents.filter((event) => ids.has(event.id)),
    };
  }

  private assertRange(startTime: string, endTime: string): void {
    if (startTime >= endTime) {
      throw new BadRequestException('startTime must be earlier than endTime');
    }
  }
}

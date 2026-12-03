import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  DayQueryDto,
  MonthQueryDto,
  RemoveEventQueryDto,
  SearchQueryDto,
  WeekQueryDto,
} from './dto/event-query.dto';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { Event } from './event.entity';
import { EventsService } from './events.service';

@Controller('events')
export class EventsController {
  constructor(private readonly events: EventsService) {}

  /** ADD — create an event. */
  @Post()
  create(@Body() dto: CreateEventDto): Promise<Event> {
    return this.events.create(dto);
  }

  /** REMOVE — delete by date + start time. */
  @Delete()
  remove(@Query() query: RemoveEventQueryDto): Promise<{ deleted: number }> {
    return this.events.removeByDateTime(query.date, query.startTime);
  }

  /** EDIT — change an event's title. */
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateEventDto,
  ): Promise<Event> {
    return this.events.updateTitle(id, dto.title);
  }

  /** LIST — events of a single day. */
  @Get('day')
  listDay(@Query() query: DayQueryDto): Promise<{ date: string; count: number; events: Event[] }> {
    return this.wrapDay(query.date);
  }

  /** WEEK — events of the given day plus the following six days. */
  @Get('week')
  listWeek(@Query() query: WeekQueryDto): Promise<{ date: string; count: number; events: Event[] }> {
    return this.wrapDay(query.date, this.events.listWeek(query.date));
  }

  /** MONTH — events of a calendar month. */
  @Get('month')
  async listMonth(
    @Query() query: MonthQueryDto,
  ): Promise<{ month: string; count: number; events: Event[] }> {
    const events = await this.events.listMonth(query.month);
    return { month: query.month, count: events.length, events };
  }

  /** SEARCH — keyword lookup in title and description. */
  @Get('search')
  async search(
    @Query() query: SearchQueryDto,
  ): Promise<{ query: string; count: number; events: Event[] }> {
    const events = await this.events.search(query.q);
    return { query: query.q, count: events.length, events };
  }

  /** CONFLICTS — overlapping events on a single day. */
  @Get('conflicts')
  conflicts(@Query() query: DayQueryDto) {
    return this.events.conflictsOn(query.date);
  }

  /** Single event (useful for clients that only hold the id). */
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Event> {
    return this.events.findOne(id);
  }

  private async wrapDay(date: string, pending?: Promise<Event[]>) {
    const events = await (pending ?? this.events.listDay(date));
    return { date, count: events.length, events };
  }
}

import { IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { IsCalendarDate, IsCalendarMonth } from '../../common/is-calendar-date.validator';
import { TIME_PATTERN } from '../../common/date.util';

export class DayQueryDto {
  @IsCalendarDate()
  date: string;
}

export class WeekQueryDto {
  @IsCalendarDate()
  date: string;
}

export class MonthQueryDto {
  @IsCalendarMonth()
  month: string;
}

export class SearchQueryDto {
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  q: string;
}

export class RemoveEventQueryDto {
  @IsCalendarDate()
  date: string;

  @Matches(TIME_PATTERN, { message: 'startTime must be HH:mm (24h)' })
  startTime: string;
}

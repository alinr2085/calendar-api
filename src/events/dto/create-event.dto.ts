import { IsOptional, IsString, Length, Matches, MaxLength } from 'class-validator';
import { IsCalendarDate } from '../../common/is-calendar-date.validator';
import { TIME_PATTERN } from '../../common/date.util';

export class CreateEventDto {
  @IsString()
  @Length(1, 100, { message: 'title must be between 1 and 100 characters' })
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsCalendarDate()
  date: string;

  @Matches(TIME_PATTERN, { message: 'startTime must be HH:mm (24h)' })
  startTime: string;

  @Matches(TIME_PATTERN, { message: 'endTime must be HH:mm (24h)' })
  endTime: string;
}

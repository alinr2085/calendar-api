import { IsString, Length } from 'class-validator';

export class UpdateEventDto {
  @IsString()
  @Length(1, 100, { message: 'title must be between 1 and 100 characters' })
  title: string;
}

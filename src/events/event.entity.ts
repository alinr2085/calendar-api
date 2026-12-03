import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

/**
 * A calendar event.
 *
 * Dates are stored as ISO calendar dates (`YYYY-MM-DD`) and times as
 * zero-padded 24h `HH:mm` strings. Both formats sort lexicographically, which
 * lets PostgreSQL answer day/week/month range queries from a single composite
 * index without any casting.
 */
@Entity('events')
@Index('idx_events_date_start', ['date', 'startTime'])
@Index('idx_events_date_end', ['date', 'endTime'])
export class Event {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'date' })
  date: string;

  @Column({ type: 'varchar', length: 5 })
  startTime: string;

  @Column({ type: 'varchar', length: 5 })
  endTime: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}

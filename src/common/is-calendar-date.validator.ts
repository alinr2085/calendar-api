import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';
import { DATE_PATTERN, MONTH_PATTERN, isRealDate } from './date.util';

export function IsCalendarDate(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string): void {
    registerDecorator({
      name: 'isCalendarDate',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown): boolean {
          return typeof value === 'string' && isRealDate(value);
        },
        defaultMessage(args: ValidationArguments): string {
          return `${args.property} must be a real Gregorian date in YYYY-MM-DD format`;
        },
      },
    });
  };
}

export function IsCalendarMonth(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string): void {
    registerDecorator({
      name: 'isCalendarMonth',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown): boolean {
          if (typeof value !== 'string' || !MONTH_PATTERN.test(value)) return false;
          return isRealDate(`${value}-01`);
        },
        defaultMessage(args: ValidationArguments): string {
          return `${args.property} must be a month in YYYY-MM format`;
        },
      },
    });
  };
}

export { DATE_PATTERN };

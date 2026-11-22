import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

export function convertToUTC(dateInput: string | Date, zone: string) {
  // Pega a data no fuso horário local informado e converte estritamente para UTC
  return dayjs.tz(dateInput, zone).utc().toDate();
}
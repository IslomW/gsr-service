import { BadRequestException, Injectable } from '@nestjs/common'

import { differenceInDays, isAfter, isValid, parseISO } from 'date-fns'

@Injectable()
export class StatisticsValidationService {
  /**
   * Validate and parse date parameters
   */
  validateAndParseDates(
    startDate?: Date,
    endDate?: Date,
  ): { startDate?: Date; endDate?: Date } {
    let parsed_start_date: Date | undefined
    let parsed_end_date: Date | undefined

    // Validate and parse start date
    if (startDate) {
      parsed_start_date = this.parseDate(startDate.toString())
      if (!parsed_start_date) {
        throw new BadRequestException(
          'Invalid startDate format. Use YYYY-MM-DD, YYYY-MM-DDTHH:mm:ss, or ISO string format',
        )
      }
    }

    // Validate and parse end date
    if (endDate) {
      parsed_end_date = this.parseDate(endDate.toString())
      if (!parsed_end_date) {
        throw new BadRequestException(
          'Invalid endDate format. Use YYYY-MM-DD, YYYY-MM-DDTHH:mm:ss, or ISO string format',
        )
      }
    }

    // Validate date range
    if (parsed_start_date && parsed_end_date) {
      this.validateDateRange(parsed_start_date, parsed_end_date)
    }

    return { startDate: parsed_start_date, endDate: parsed_end_date }
  }

  /**
   * Parse date string to Date object
   */
  private parseDate(dateString: string): Date | null {
    try {
      // Try parsing as ISO string first
      let date = parseISO(dateString)

      // If not valid, try parsing as simple date format
      if (!isValid(date)) {
        date = new Date(dateString)
      }

      return isValid(date) ? date : null
    } catch (error) {
      return null
    }
  }

  /**
   * Validate date range
   */
  private validateDateRange(startDate: Date, endDate: Date): void {
    const now = new Date()

    // Check if start date is after end date
    if (isAfter(startDate, endDate)) {
      throw new BadRequestException('Start date cannot be after end date')
    }

    // Check if dates are in the future
    if (isAfter(startDate, now)) {
      throw new BadRequestException('Start date cannot be in the future')
    }

    if (isAfter(endDate, now)) {
      throw new BadRequestException('End date cannot be in the future')
    }

    // Check if date range is too large (more than 2 years)
    const days_difference = differenceInDays(endDate, startDate)
    if (days_difference > 730) {
      // 2 years
      throw new BadRequestException('Date range cannot exceed 2 years')
    }
  }

  /**
   * Get default date ranges for different periods
   */
  getDefaultDateRanges() {
    const now = new Date()
    const start_of_today = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    )
    const start_of_week = new Date(now)
    start_of_week.setDate(now.getDate() - now.getDay())
    start_of_week.setHours(0, 0, 0, 0)
    const start_of_month = new Date(now.getFullYear(), now.getMonth(), 1)
    const start_of_year = new Date(now.getFullYear(), 0, 1)
    const start_of_last_month = new Date(
      now.getFullYear(),
      now.getMonth() - 1,
      1,
    )
    const end_of_last_month = new Date(now.getFullYear(), now.getMonth(), 0)

    return {
      today: { startDate: start_of_today, endDate: now },
      thisWeek: { startDate: start_of_week, endDate: now },
      thisMonth: { startDate: start_of_month, endDate: now },
      thisYear: { startDate: start_of_year, endDate: now },
      lastMonth: { startDate: start_of_last_month, endDate: end_of_last_month },
      last30Days: {
        startDate: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
        endDate: now,
      },
      last90Days: {
        startDate: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000),
        endDate: now,
      },
      lastYear: {
        startDate: new Date(now.getFullYear() - 1, 0, 1),
        endDate: new Date(now.getFullYear() - 1, 11, 31),
      },
    }
  }
}

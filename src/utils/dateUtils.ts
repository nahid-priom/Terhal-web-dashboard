/**
 * Format a date to local ISO string (YYYY-MM-DD) without timezone offset
 * This ensures dates are represented correctly in local time
 */
export function formatDateToLocalISOString(date: Date): string {
  // Get the date in local timezone without any UTC conversion
  // Use local date methods to extract year, month, and day
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  
  // Return the formatted date string
  return `${year}-${month}-${day}`;
}

/**
 * Get a date string that matches exactly what the user sees in their browser,
 * accounting for timezone differences.
 * 
 * This function ensures the date string matches exactly what the user sees
 * in their timezone, addressing the issue where dates can appear off by one day
 * due to timezone conversions.
 */
export function getTimezoneConsistentDateString(date: Date): string {
  // Create a new date that matches what the user sees in browser
  const localDate = new Date(date.toLocaleDateString());
  
  // Format using the existing function
  return formatDateToLocalISOString(localDate);
}

/**
 * Get the current month's date range as local ISO strings
 */
export function getCurrentMonthDates() {
  const now = new Date();
  const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
  const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  
  return {
    startDate: formatDateToLocalISOString(startDate),
    endDate: formatDateToLocalISOString(endDate)
  };
} 

/**
 * Format duration in hours, minutes and seconds format
 * @param duration - Duration in seconds (number) or a string that can be parsed to seconds
 * @param translations - Optional translation object with time units
 * @returns Formatted string like "2h 30m and 15s", "1h 30m", "45m and 30s", or "30s"
 */
export function formatDurationToMinutesSeconds(
  duration: string | number, 
  translations?: { seconds?: string; minutes?: string; hours?: string; and?: string }
): string {
  let totalSeconds: number;
  
  // Handle different input types
  if (typeof duration === 'string') {
    // Try to parse as number first
    const parsed = parseFloat(duration);
    if (!isNaN(parsed)) {
      totalSeconds = parsed;
    } else {
      // If it's already in a formatted string, return as is
      return duration;
    }
  } else {
    totalSeconds = duration;
  }
  
  // Calculate hours, minutes and seconds
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);
  
  // Use translations if provided, otherwise use default English
  const secondsUnit = translations?.seconds || 's';
  const minutesUnit = translations?.minutes || 'm';
  const hoursUnit = translations?.hours || 'h';
  const andText = translations?.and || 'and';
  
  // Format the output based on what units are present
  const parts: string[] = [];
  
  if (hours > 0) {
    parts.push(`${hours}${hoursUnit}`);
  }
  
  if (minutes > 0) {
    parts.push(`${minutes}${minutesUnit}`);
  }
  
  if (seconds > 0) {
    parts.push(`${seconds}${secondsUnit}`);
  }
  
  // If no parts, return 0 seconds
  if (parts.length === 0) {
    return `0${secondsUnit}`;
  }
  
  // Join parts with appropriate separators
  if (parts.length === 1) {
    return parts[0] || '';
  } else if (parts.length === 2) {
    return `${parts[0]} ${andText} ${parts[1]}`;
  } else {
    // For 3 parts: "2h 30m and 15s"
    return `${parts[0]} ${parts[1]} ${andText} ${parts[2]}`;
  }
} 
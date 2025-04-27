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
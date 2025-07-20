// JWT utility functions for token validation and decoding

export interface DecodedJWT {
  exp?: number;
  iat?: number;
  sub?: string;
  [key: string]: any;
}

/**
 * Decode a JWT token and return its payload
 * @param token - The JWT token to decode
 * @returns Decoded JWT payload or null if invalid
 */
export const decodeJWT = (token: string): DecodedJWT | null => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3 || !parts[1]) {
      throw new Error('Invalid JWT format');
    }
    
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding JWT token:', error);
    return null;
  }
};

/**
 * Check if a JWT token is expired
 * @param token - The JWT token to check
 * @returns true if expired, false if valid
 */
export const isTokenExpired = (token: string): boolean => {
  const decoded = decodeJWT(token);
  if (!decoded || !decoded.exp) {
    return true; // Consider invalid tokens as expired
  }
  
  const currentTime = Math.floor(Date.now() / 1000); // Current time in seconds
  return decoded.exp < currentTime;
};

/**
 * Get the remaining time until token expiration
 * @param token - The JWT token to check
 * @returns Number of seconds until expiration, or 0 if expired/invalid
 */
export const getTokenTimeRemaining = (token: string): number => {
  const decoded = decodeJWT(token);
  if (!decoded || !decoded.exp) {
    return 0;
  }
  
  const currentTime = Math.floor(Date.now() / 1000);
  const timeRemaining = decoded.exp - currentTime;
  return Math.max(0, timeRemaining);
};

/**
 * Check if token will expire within a specified time frame
 * @param token - The JWT token to check
 * @param minutesFromNow - Number of minutes to check ahead
 * @returns true if token expires within the specified time frame
 */
export const willTokenExpireSoon = (token: string, minutesFromNow: number = 5): boolean => {
  const timeRemaining = getTokenTimeRemaining(token);
  return timeRemaining <= (minutesFromNow * 60);
}; 
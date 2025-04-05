/**
 * Interface representing the dashboard statistics data
 */
export interface DashboardStatistics {
  /**
   * Number of active requests
   */
  activeRequests: number;
  
  /**
   * Number of request responses
   */
  requestResponses: number;
  
  /**
   * Number of direct offers
   */
  directOffers: number;
} 
import html2canvas from 'html2canvas';

export interface ChartImageData {
  id: string;
  dataUrl: string;
  width: number;
  height: number;
}

/**
 * Converts a chart element to a base64 image
 * @param elementId - The ID of the chart element to capture
 * @param options - Configuration options for image capture
 * @returns Promise with image data
 */
export const chartToImage = async (
  elementId: string, 
  options: {
    scale?: number;
    width?: number;
    height?: number;
    backgroundColor?: string;
  } = {}
): Promise<ChartImageData | null> => {
  try {
    const element = document.getElementById(elementId);
    if (!element) {
      console.warn(`Element with ID ${elementId} not found`);
      return null;
    }

    // Wait a bit for charts to fully render
    await new Promise(resolve => setTimeout(resolve, 500));

    const canvas = await html2canvas(element, {
      scale: options.scale ?? 2,
      backgroundColor: options.backgroundColor || '#ffffff',
      useCORS: true,
      allowTaint: true,
      logging: false,
      width: options.width || element.offsetWidth,
      height: options.height || element.offsetHeight,
    } as Parameters<typeof html2canvas>[1] & { scale?: number });

    const dataUrl = canvas.toDataURL('image/png', 1.0);
    
    return {
      id: elementId,
      dataUrl,
      width: canvas.width,
      height: canvas.height
    };
  } catch (error) {
    console.error(`Error capturing chart ${elementId}:`, error);
    return null;
  }
};

/**
 * Captures multiple charts as images
 * @param chartIds - Array of chart element IDs to capture
 * @param options - Configuration options for image capture
 * @returns Promise with array of image data
 */
export const captureChartsAsImages = async (
  chartIds: string[],
  options: {
    scale?: number;
    backgroundColor?: string;
  } = {}
): Promise<ChartImageData[]> => {
  const images: ChartImageData[] = [];
  
  for (const chartId of chartIds) {
    // Special handling for tab section to reduce padding
    const captureOptions = chartId === 'tab-section-chart' 
      ? { 
          ...options, 
          scale: options.scale || 2,
          backgroundColor: options.backgroundColor || '#ffffff'
        }
      : options;
      
    const imageData = await chartToImage(chartId, captureOptions);
    if (imageData) {
      images.push(imageData);
    }
  }
  
  return images;
};

/**
 * Wait for charts to finish rendering before capturing
 * @param timeout - Maximum time to wait in milliseconds
 */
export const waitForChartsToRender = (timeout: number = 2000): Promise<void> => {
  return new Promise((resolve) => {
    // Wait for any ongoing animations or data loading
    const checkInterval = setInterval(() => {
      // const charts = document.querySelectorAll('[data-chart-ready="true"]');
      const allChartsReady = document.querySelectorAll('[data-testid*="chart"], .recharts-wrapper, canvas').length > 0;
      
      if (allChartsReady) {
        clearInterval(checkInterval);
        // Additional delay to ensure everything is rendered
        setTimeout(resolve, 500);
      }
    }, 100);
    
    // Fallback timeout
    setTimeout(() => {
      clearInterval(checkInterval);
      resolve();
    }, timeout);
  });
};

"use client";

import { useCallback } from 'react';

// Dynamically import html2pdf to avoid SSR issues
const loadHtml2Pdf = async () => {
  try {
    const html2pdf = (await import('html2pdf.js')).default;
    return html2pdf;
  } catch (error) {
    console.error('Failed to load html2pdf.js:', error);
    throw new Error('PDF export library not available. Please check your internet connection and try again.');
  }
};

interface UsePdfExportOptions {
  filename?: string;
  title?: string;
  format?: 'a4' | 'a3';
  orientation?: 'portrait' | 'landscape';
  margin?: number;
  quality?: number;
}

// Fallback method using browser print
const fallbackPrintMethod = async (elementId: string): Promise<{success: boolean, message: string}> => {
  try {
    const element = document.getElementById(elementId);
    if (!element) {
      throw new Error(`Element with id "${elementId}" not found`);
    }

    // Create a new window for printing
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      throw new Error('Could not open print window');
    }

    // Clone the element
    const clonedElement = element.cloneNode(true) as HTMLElement;
    
    // Create simplified HTML for printing
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Dashboard Report</title>
          <meta charset="utf-8">
          <style>
            body { 
              margin: 20px; 
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
              background: white;
              color: black;
            }
            .grid { 
              display: grid !important; 
              gap: 1.5rem !important; 
            }
            .grid-cols-1 { grid-template-columns: repeat(1, minmax(0, 1fr)) !important; }
            .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
            .grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)) !important; }
            .lg\\:grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
            .lg\\:grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)) !important; }
            .lg\\:col-span-2 { grid-column: span 2 / span 2 !important; }
            .grid > * { page-break-inside: avoid; }
            .space-y-8 > :not([hidden]) ~ :not([hidden]) { margin-top: 2rem !important; }
            .space-y-6 > :not([hidden]) ~ :not([hidden]) { margin-top: 1.5rem !important; }
            .p-6 { padding: 1.5rem !important; }
            .p-4 { padding: 1rem !important; }
            .rounded-lg { border-radius: 0.5rem !important; }
            .bg-white { background: white !important; border: 1px solid #e5e7eb !important; }
            .no-print { display: none !important; }
            * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            @page { margin: 0.5in; size: A3; }
          </style>
        </head>
        <body>
          ${clonedElement.outerHTML}
          <script>
            window.onload = function() {
              setTimeout(() => {
                window.print();
                window.onafterprint = () => window.close();
              }, 500);
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();

    return { success: true, message: 'Print dialog opened. Use your browser\'s print function to save as PDF.' };
  } catch (error) {
    console.error('Fallback print method failed:', error);
    return { 
      success: false, 
      message: 'Both PDF export methods failed. Please try again or contact support.' 
    };
  }
};

export const usePdfExport = () => {
  const exportToPdf = useCallback(async (
    elementId: string, 
    options: UsePdfExportOptions = {}
  ) => {
    try {
      const element = document.getElementById(elementId);
      if (!element) {
        throw new Error(`Element with id "${elementId}" not found`);
      }

      // Clone the element to avoid modifying the original
      const clonedElement = element.cloneNode(true) as HTMLElement;
      
      // Remove any elements that shouldn't be printed
      const elementsToRemove = clonedElement.querySelectorAll('.no-print');
      elementsToRemove.forEach(el => el.remove());

      // Add PDF-specific styling to preserve UI
      const tempContainer = document.createElement('div');
      tempContainer.style.position = 'absolute';
      tempContainer.style.left = '-9999px';
      tempContainer.style.top = '0';
      tempContainer.style.width = '800px';
      tempContainer.style.background = 'white';
      tempContainer.style.padding = '20px';
      
      // Add the PDF export container class to preserve layout
      clonedElement.classList.add('pdf-export-container');
      
      // Basic element preparation
      const gridElements = clonedElement.querySelectorAll('.grid');
      gridElements.forEach(grid => {
        (grid as HTMLElement).style.display = 'grid';
      });
      
      tempContainer.appendChild(clonedElement);
      
      // Append to body temporarily
      document.body.appendChild(tempContainer);

      // Wait for content to render
      await new Promise(resolve => setTimeout(resolve, 500));

      // Configure html2pdf options to preserve styling
      const pdfOptions = {
        margin: options.margin || 0.5,
        filename: options.filename || `dashboard-report-${new Date().toISOString().split('T')[0]}.pdf`,
        image: { 
          type: 'jpeg', 
          quality: options.quality || 0.98 
        },
        html2canvas: { 
          scale: 2,
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#ffffff',
          scrollX: 0,
          scrollY: 0,
          width: tempContainer.scrollWidth,
          height: tempContainer.scrollHeight,
          windowWidth: 1200,
          windowHeight: 800,
          logging: true,
          onclone: (clonedDoc: Document) => {
            // Simple style injection to preserve basic layout
            const style = clonedDoc.createElement('style');
            style.textContent = `
              * { 
                box-sizing: border-box !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              .grid { 
                display: grid !important; 
                gap: 1rem !important; 
              }
              .grid-cols-1 { grid-template-columns: 1fr !important; }
              .grid-cols-2 { grid-template-columns: 1fr 1fr !important; }
              .grid-cols-3 { grid-template-columns: 1fr 1fr 1fr !important; }
              .lg\\:grid-cols-2 { grid-template-columns: 1fr 1fr !important; }
              .lg\\:grid-cols-3 { grid-template-columns: 1fr 1fr 1fr !important; }
              .lg\\:col-span-2 { grid-column: span 2 !important; }
              .space-y-8 > * + * { margin-top: 2rem !important; }
              .space-y-6 > * + * { margin-top: 1.5rem !important; }
              .p-6 { padding: 1.5rem !important; }
              .p-4 { padding: 1rem !important; }
              .bg-white { background: white !important; }
              .rounded-lg { border-radius: 0.5rem !important; }
              .shadow-lg, .shadow-md, .shadow-sm { 
                box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1) !important; 
              }
              canvas, svg { 
                max-width: 100% !important; 
                height: auto !important; 
              }
            `;
            clonedDoc.head.appendChild(style);
          }
        },
        jsPDF: { 
          unit: 'in', 
          format: options.format || 'a3', 
          orientation: options.orientation || 'portrait',
          compress: true
        }
      };

      try {
        // Debug: Log the element content
        console.log('PDF Content:', clonedElement.innerHTML.substring(0, 500));
        console.log('PDF Options:', pdfOptions);
        
        // Load html2pdf dynamically and generate PDF
        const html2pdf = await loadHtml2Pdf();
        await html2pdf()
          .set(pdfOptions)
          .from(clonedElement)
          .save();

        // Clean up
        document.body.removeChild(tempContainer);

        return { success: true, message: 'PDF exported successfully' };
      } catch (pdfError) {
        // Clean up
        document.body.removeChild(tempContainer);
        
        // Fallback to browser print
        console.warn('html2pdf failed, falling back to browser print:', pdfError);
        return await fallbackPrintMethod(elementId);
      }
    } catch (error) {
      console.error('Error exporting PDF:', error);
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'Failed to export PDF' 
      };
    }
  }, []);

  return { exportToPdf };
};
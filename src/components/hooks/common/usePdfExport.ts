"use client";

import React from 'react';
import { useCallback, useState } from 'react';
import { pdf } from '@react-pdf/renderer';
import { saveAs } from 'file-saver';

interface UsePdfExportOptions {
  filename?: string;
  title?: string;
  format?: 'a4' | 'a3';
  orientation?: 'portrait' | 'landscape';
  margin?: number;
  quality?: number;
  locale?: string;
}

interface ChartImageData {
  id: string;
  dataUrl: string;
  width: number;
  height: number;
}

interface DashboardData {
  activeRequests: number;
  requestResponses: number;
  directOffers: number;
  offersCount: number;
  requestsCount: number;
  chartData?: {
    completedResponses?: any;
    offersStatus?: any;
    activeUsers?: any;
    agencyResponseTime?: any;
  };
  chartImages?: ChartImageData[];
}

export const usePdfExport = () => {
  const [isExporting, setIsExporting] = useState(false);

  const exportToPdf = useCallback(async (
    _elementId: string, 
    options: UsePdfExportOptions = {},
    dashboardData?: DashboardData
  ) => {
    setIsExporting(true);
    
    try {
      // Dynamically import the PDF component to avoid JSX in .ts file
      const { DashboardPDF } = await import('../../pdf/DashboardPDF');
      
      // Create PDF document using @react-pdf/renderer
      const blob = await pdf(
        React.createElement(DashboardPDF, {
          data: dashboardData,
          locale: options.locale || 'en',
          title: options.title || 'Terhal Dashboard Report',
          chartData: dashboardData?.chartData,
          chartImages: dashboardData?.chartImages || []
        })
      ).toBlob();

      // Generate filename with timestamp
      const timestamp = new Date().toISOString().split('T')[0];
      const filename = options.filename || `dashboard-report-${timestamp}.pdf`;

      // Download the PDF
      saveAs(blob, filename);

      return { 
        success: true, 
        message: 'PDF exported successfully' 
      };
    } catch (error) {
      console.error('Error exporting PDF:', error);
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'Failed to export PDF' 
      };
    } finally {
      setIsExporting(false);
    }
  }, []);

  return { exportToPdf, isExporting };
};
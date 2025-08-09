import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font, Image } from '@react-pdf/renderer';

// Import translation files
import enTranslations from '@/locales/en/common.json';
import arTranslations from '@/locales/ar/common.json';

// Register fonts for Arabic and English support
Font.register({
    family: 'Arabic',
    src: '/fonts/ar/GE_SS_Two_Medium.woff',
});

Font.register({
    family: 'English',
    src: '/fonts/en/GOTHAM-MEDIUM.woff',
});

interface ChartImageData {
    id: string;
    dataUrl: string;
    width: number;
    height: number;
}

interface DashboardPDFProps {
    data?: any;
    locale?: string;
    title?: string;
    chartData?: any;
    chartImages?: ChartImageData[];
}

const styles = StyleSheet.create({
    page: {
        padding: 20,
        fontSize: 10,
        fontFamily: 'English',
        backgroundColor: '#f8fafc',
    },
    title: {
        fontSize: 20,
        marginBottom: 20,
        textAlign: 'left',
        fontWeight: 'bold',
        color: '#1f2937',
    },
    pageTitle: {
        fontSize: 18,
        marginBottom: 15,
        textAlign: 'center',
        fontWeight: 'bold',
        color: '#374151',
    },
    section: {
        marginBottom: 15,
        padding: 0,
        backgroundColor: 'transparent',
    },
    sectionTitle: {
        fontSize: 16,
        marginBottom: 12,
        fontWeight: 'bold',
        color: '#374151',
        borderBottom: '2px solid #e5e7eb',
        paddingBottom: 8,
    },
    metricsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
        gap: 15,
    },
    metricCard: {
        width: '33.33%',
        padding: 20,
        backgroundColor: '#ffffff',
        borderRadius: 8,
        border: '1px solid #e5e7eb',
        alignItems: 'center',
    },
    metricTitle: {
        fontSize: 12,
        color: '#6b7280',
        marginBottom: 8,
        textAlign: 'center',
    },
    metricValue: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#1f2937',
        textAlign: 'center',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 6,
        borderBottom: '1px solid #f1f5f9',
    },
    label: {
        fontWeight: 'bold',
        color: '#475569',
        fontSize: 11,
    },
    value: {
        textAlign: 'right',
        color: '#1e293b',
        fontSize: 11,
        fontWeight: 'medium',
    },
    chartSection: {
        marginBottom: 20,
    },
    chartTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#374151',
    },
    chartData: {
        border: '1px solid #e5e7eb',
        borderRadius: 6,
        overflow: 'hidden',
    },
    chartRow: {
        flexDirection: 'row',
        borderBottom: '1px solid #f3f4f6',
        paddingVertical: 8,
        paddingHorizontal: 12,
    },
    chartHeader: {
        backgroundColor: '#f8fafc',
        fontWeight: 'bold',
        color: '#374151',
        fontSize: 11,
    },
    chartCell: {
        flex: 1,
        textAlign: 'center',
        fontSize: 10,
    },
    chartCellLeft: {
        flex: 1,
        textAlign: 'left',
        fontSize: 10,
    },
    pieChartSection: {
        marginBottom: 20,
    },
    pieChartData: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 12,
    },
    pieChartItem: {
        alignItems: 'center',
        padding: 12,
        border: '1px solid #e5e7eb',
        borderRadius: 6,
        backgroundColor: '#f8fafc',
        minWidth: 80,
    },
    pieChartValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    pieChartLabel: {
        fontSize: 10,
        color: '#64748b',
        marginTop: 4,
        textAlign: 'center',
    },
    footer: {
        marginTop: 30,
        paddingTop: 15,
        borderTop: '2px solid #e5e7eb',
        textAlign: 'center',
        color: '#64748b',
        fontSize: 9,
    },
    twoColumnLayout: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 15,
    },
    column: {
        width: '48%',
    },
    pageNumber: {
        position: 'absolute',
        bottom: 20,
        right: 20,
        fontSize: 9,
        color: '#64748b',
    },

    chartImage: {
        maxWidth: '100%',
        maxHeight: 300,
        objectFit: 'contain',
        marginVertical: 10,
    },
    chartImageLarge: {
        maxWidth: '100%',
        maxHeight: 400,
        objectFit: 'contain',
        marginVertical: 5,
    },
    chartImageCompact: {
        maxWidth: '100%',
        maxHeight: 350,
        objectFit: 'contain',
        marginVertical: 0,
    },
    chartContainer: {
        marginBottom: 20,
        padding: 10,
        backgroundColor: '#ffffff',
        borderRadius: 8,
        border: '1px solid #e5e7eb',
    },
    chartContainerLarge: {
        marginBottom: 20,
        padding: 10,
        backgroundColor: '#ffffff',
        borderRadius: 8,
        border: '1px solid #e5e7eb',
        width: '100%',
    },
    chartContainerCompact: {
        marginBottom: 20,
        padding: 5,
        backgroundColor: '#ffffff',
        borderRadius: 8,
        border: '1px solid #e5e7eb',
    },
    dashboardRow: {
        flexDirection: 'row',
        marginBottom: 20,
        gap: 15,
    },
    dashboardColumn: {
        flex: 1,
    },
    dashboardColumnTwoThirds: {
        width: '66.66%',
    },
    dashboardColumnOneThird: {
        width: '33.33%',
    },
});

export const DashboardPDF: React.FC<DashboardPDFProps> = ({
    data,
    locale = 'en',
    chartImages = []
}) => {
    const isRTL = locale === 'ar';
    const fontFamily = isRTL ? 'Arabic' : 'English';

    // Helper function to get translations
    const getTranslation = (key: string): string => {
        const translations = locale === 'ar' ? arTranslations : enTranslations;
        const keys = key.split('.');
        let result: any = translations;

        for (const k of keys) {
            result = result?.[k];
            if (result === undefined) {
                return key; // Return key if translation not found
            }
        }

        return result || key;
    };

    // Helper function to find chart image by ID
    const getChartImage = (chartId: string) => {
        return chartImages.find(img => img.id === chartId);
    };

    return (
        <Document>
            {/* Main Dashboard Page */}
            <Page size="A3" orientation="landscape" style={[styles.page, { fontFamily }]}>

                {/* Top Row - Key Metrics Cards */}
                <View style={styles.metricsGrid}>
                    <View style={styles.metricCard}>
                        <Text style={styles.metricTitle}>{getTranslation('translations.pages.dashboard.active_requests')}</Text>
                        <Text style={styles.metricValue}>{data?.activeRequests || 0}</Text>
                    </View>
                    <View style={styles.metricCard}>
                        <Text style={styles.metricTitle}>{getTranslation('translations.pages.dashboard.total_responses')}</Text>
                        <Text style={styles.metricValue}>{data?.requestResponses || 0}</Text>
                    </View>
                    <View style={styles.metricCard}>
                        <Text style={styles.metricTitle}>{getTranslation('translations.pages.dashboard.all_offers')}</Text>
                        <Text style={styles.metricValue}>{data?.directOffers || 0}</Text>
                    </View>
                </View>

                {/* Second Row - Completed Responses & Top Offers */}
                <View style={styles.dashboardRow}>
                    <View style={styles.dashboardColumnTwoThirds}>
                        {getChartImage('completed-responses-chart') && (
                            <View style={styles.chartContainer}>
                                <Image
                                    style={styles.chartImageLarge}
                                    src={getChartImage('completed-responses-chart')!.dataUrl}
                                />
                            </View>
                        )}
                    </View>
                    <View style={styles.dashboardColumnOneThird}>
                        {getChartImage('top-offers-chart') && (
                            <View style={styles.chartContainer}>
                                <Image
                                    style={styles.chartImageLarge}
                                    src={getChartImage('top-offers-chart')!.dataUrl}
                                />
                            </View>
                        )}
                    </View>
                </View>

                {/* Third Row - Offers/Requests Tabs & Offers Status */}
                <View style={styles.dashboardRow}>
                    <View style={styles.dashboardColumnTwoThirds}>
                        {getChartImage('tab-section-chart') && (
                            <View style={styles.chartContainerCompact}>
                                <Image
                                    style={styles.chartImageCompact}
                                    src={getChartImage('tab-section-chart')!.dataUrl}
                                />
                            </View>
                        )}
                    </View>
                    <View style={styles.dashboardColumnOneThird}>
                        {getChartImage('offers-status-chart') && (
                            <View style={styles.chartContainer}>
                                <Image
                                    style={styles.chartImageLarge}
                                    src={getChartImage('offers-status-chart')!.dataUrl}
                                />
                            </View>
                        )}
                    </View>
                </View>

                {/* Fourth Row - Number of Offers */}
                {getChartImage('offers-count-chart') && (
                    <View style={styles.chartContainerLarge}>
                        <Image
                            style={styles.chartImageLarge}
                            src={getChartImage('offers-count-chart')!.dataUrl}
                        />
                    </View>
                )}
            </Page>

            {/* Page 2: Additional Charts */}
            <Page size="A3" orientation="landscape" style={[styles.page, { fontFamily }]}>
                {/* Active Users Chart */}
                {getChartImage('active-users-chart') && (
                    <View style={styles.chartContainerLarge}>
                        <Image
                            style={styles.chartImageLarge}
                            src={getChartImage('active-users-chart')!.dataUrl}
                        />
                    </View>
                )}

                {/* Agency Response Time Chart */}
                {getChartImage('agency-response-time-chart') && (
                    <View style={styles.chartContainerLarge}>
                        <Image
                            style={styles.chartImageLarge}
                            src={getChartImage('agency-response-time-chart')!.dataUrl}
                        />
                    </View>
                )}

                {/* User Login Activity Chart */}
                {getChartImage('user-login-time-chart') && (
                    <View style={styles.chartContainerLarge}>
                        <Image
                            style={styles.chartImageLarge}
                            src={getChartImage('user-login-time-chart')!.dataUrl}
                        />
                    </View>
                )}
            </Page>

            {/* Page 3: Search Analytics */}
            <Page size="A3" orientation="landscape" style={[styles.page, { fontFamily }]}>
                {/* Bottom Row - Top Searched Cities and Dates */}
                <View style={styles.dashboardRow}>
                    <View style={styles.dashboardColumn}>
                        {getChartImage('top-searched-cities-chart') && (
                            <View style={styles.chartContainer}>
                                <Image
                                    style={styles.chartImageLarge}
                                    src={getChartImage('top-searched-cities-chart')!.dataUrl}
                                />
                            </View>
                        )}
                    </View>
                    <View style={styles.dashboardColumn}>
                        {getChartImage('top-searched-dates-chart') && (
                            <View style={styles.chartContainer}>
                                <Image
                                    style={styles.chartImageLarge}
                                    src={getChartImage('top-searched-dates-chart')!.dataUrl}
                                />
                            </View>
                        )}
                    </View>
                </View>
            </Page>
        </Document>
    );
};

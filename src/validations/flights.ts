import * as yup from 'yup';

const layoverSchema = yup.object({
    airlineId: yup.string().required('Airline is required'),
    airportId: yup.string().notRequired(),
    fromCode: yup.string().required('From is required'),
    toCode: yup.string().required('To is required'),
    startDate: yup.date().typeError('Start date is required').required('Start date is required'),
    startTime: yup.string().required('Departure time is required'),
    endDate: yup.date().typeError('Arrival date is required').required('Arrival date is required'),
    endTime: yup.string().required('Arrival time is required'),
    departureDate: yup.date().nullable().notRequired(),
    departureTime: yup.string().notRequired(),
    segmentFlightNumber: yup.string().notRequired(),
    terminal: yup.string().notRequired(),
});

const flightSchema = yup.object({
    isTransit: yup.boolean(),
    airlineId: yup.string().required('Airline is required'),
    airportId: yup.string().notRequired(),
    flightNumber: yup
        .string()
        .required('Flight number is required')
        .transform((val) => val?.toUpperCase?.() ?? val)
        .matches(
            /^[A-Z0-9]+(-[A-Z0-9]+)?$/,
            'Format must be like: H4YZ or H4YZ-X8N2 (letters and numbers only)'
        ),
    fromCode: yup.string().required('From is required'),
    toCode: yup.string().required('To is required'),
    startDate: yup.date().typeError('Start date is required').required('Start date is required'),
    startTime: yup.string().required('Departure time is required'),
    endDate: yup.date().typeError('End date is required').required('End date is required'),
    endTime: yup.string().required('Arrival time is required'),
    class: yup.string().required('Class is required'),
    luggage_count: yup
        .number()
        .typeError('Must be a number')
        .min(0, 'Must be at least 0')
        .required('Luggage is required'),
    pieces: yup
        .number()
        .typeError('Must be a number')
        .min(0, 'Cannot be negative')
        .required('Pieces is required'),
    carry_on: yup
        .number()
        .typeError('Must be a number')
        .min(0, 'Cannot be negative')
        .required('Carry on is required'),
    layovers: yup.array().when('isTransit', {
        is: true,
        then: (schema) => schema.of(layoverSchema).min(1, 'At least one layover is required'),
        otherwise: (schema) => schema.notRequired(),
    }),
});

export { flightSchema, layoverSchema }
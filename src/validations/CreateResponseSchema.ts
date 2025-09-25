import * as Yup from 'yup';

const CreateResponseSchema = (v: any) =>
  Yup.object().shape({
    name: Yup.string().optional(),
    toCode: Yup.string().optional(),
    status: Yup.string().optional(),
    from: Yup.string().optional(),
    to: Yup.string().optional(),
    fromCode: Yup.string().optional(),
    description: Yup.string().optional(),
    startDate: Yup.date()
      .nullable()
      .notRequired(),
    agency: Yup.string().optional(),
    endDate: Yup.date()
      .nullable()
      .notRequired(),
    // legacy single category; new API uses categories[] on create/update
    category: Yup.string().optional(),
    categories: Yup.array().of(Yup.string()).optional(),
    offerType: Yup.string().optional(),
    expireDuration: Yup.number()
      .transform(value => (Number.isNaN(value) ? undefined : value))
      .required(v('validationMessages.expirationTimeIsRequired'))
      .min(10, v('validationMessages.expirationTimeMustBeAtLeast10Minutes'))
      .max(1440, v('validationMessages.expirationTimeMustBeAtMost1440Minutes')),
    totalPrice: Yup.number()
      .transform(value => (Number.isNaN(value) ? undefined : value))
      .required('Total price is required'),
    price: Yup.object().shape({
      adult: Yup.number()
        .transform(value => (Number.isNaN(value) ? undefined : value))
        .optional(),
      children: Yup.number()
        .transform(value => (Number.isNaN(value) ? undefined : value))
        .optional(),
      infant: Yup.number()
        .transform(value => (Number.isNaN(value) ? undefined : value))
        .optional(),
    }),
    servicesIncluded: Yup.object().shape({
      hotel: Yup.object().shape({
        data: Yup.string().when('$offerType', {
          is: (offerType: string) => offerType === 'hotelOnly' || offerType === 'fullPackage',
          then: (schema) => schema.required('Hotel is required'),
          otherwise: (schema) => schema.optional(),
        }),
        room: Yup.object().optional(),
      }),
      flights: Yup.array().of(
        Yup.object().shape({
          id: Yup.string().optional(),
          flightId: Yup.string().optional(),
          flightNumber: Yup.string().optional(),
          class: Yup.string().optional(),
          // Preserve aggregated luggage (kg) and pieces at flight level
          luggage: Yup.number().optional(),
          pieces: Yup.number().optional(),
          carryOnIncluded: Yup.boolean().optional(),
          baggageIncluded: Yup.boolean().optional(),
          nonExchangeable: Yup.boolean().optional(),
          nonRefundable: Yup.boolean().optional(),
          flightType: Yup.string().optional(),
          segments: Yup.array().of(
            Yup.object().shape({
              segmentNumber: Yup.number().optional(),
              flightNumber: Yup.string().optional(),
              airline: Yup.string().optional(),
              luggageKG: Yup.number().optional(),
              from: Yup.object().shape({
                city: Yup.string().optional(),
                date: Yup.string().optional(),
                hour: Yup.string().optional(),
              }),
              to: Yup.object().shape({
                city: Yup.string().optional(),
                date: Yup.string().optional(),
                hour: Yup.string().optional(),
              }),
              durationMinutes: Yup.number().optional(),
              class: Yup.string().optional(),
            }),
          ),
        }),
      ).test({
        name: 'flight-validation',
        test: function(flights) {
          const { offerType, roundTrip } = this.parent.$requestInfo || {};
          
          // Skip validation if offer type is hotelOnly
          if (offerType === 'hotelOnly') {
            return true;
          }
          
          // For flight-only and full-package, at least one flight is required
          if (offerType === 'flightOnly' || offerType === 'fullPackage') {
            // Check if at least one flight exists (departure)
            if (!flights || flights.length === 0 || !flights[0]) {
              return this.createError({
                path: `${this.path}[0]`,
                message: 'Departure flight is required',
              });
            }
            
            // If roundTrip is true, validate the return flight
            if (roundTrip && (!flights[1])) {
              return this.createError({
                path: `${this.path}[1]`,
                message: 'Return flight is required',
              });
            }
          }
          
          return true;
        }
      }),
    }).test({
      name: 'services-validation',
      test: function(services) {
        const { offerType } = this.parent.$requestInfo || {};
        
        if (!services) {
          return this.createError({
            path: this.path,
            message: 'Services are required',
          });
        }
        
        // If hotel only, hotel data must be provided
        if (offerType === 'hotelOnly' && (!services.hotel || !services.hotel.data)) {
          return this.createError({
            path: `${this.path}.hotel.data`,
            message: 'Hotel is required for hotel-only packages',
          });
        }
        
        // If flight only, at least one flight must be provided
        if (offerType === 'flightOnly' && (!services.flights || services.flights.length === 0)) {
          return this.createError({
            path: `${this.path}.flights[0]`,
            message: 'At least one flight is required for flight-only packages',
          });
        }
        
        // If full package, both hotel and at least one flight must be provided
        if (offerType === 'fullPackage') {
          if (!services.hotel || !services.hotel.data) {
            return this.createError({
              path: `${this.path}.hotel.data`,
              message: 'Hotel is required for full package',
            });
          }
          
          if (!services.flights || services.flights.length === 0) {
            return this.createError({
              path: `${this.path}.flights[0]`,
              message: 'At least one flight is required for full package',
            });
          }
        }
        
        return true;
      }
    }),
  });

export default CreateResponseSchema;

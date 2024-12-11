'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Form } from '@/components/common/form';
import Stepper from '@/components/common/stepper';
import RequestCard from '@/components/requests/RequestCard';
import CreateResponseSchema from '@/validations/CreateResponseSchema';

export default function CreateResponse({ locale }: { locale: string }) {
  const steps = ['Hotel', 'Airplane', 'Note', 'Price'];
  const [currentStep, setCurrentStep] = useState(0);

  console.log(locale);
  const form = useForm({
    resolver: yupResolver(CreateResponseSchema()),
  });

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const onSubmit = (data: any) => {
    console.log('Form Submitted:', data);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return <StepHotel form={form} />;
      case 1:
        return <StepAirplane form={form} />;
      case 2:
        return <StepNote form={form} />;
      case 3:
        return <StepPrice form={form} />;
      default:
        return null;
    }
  };

  return (
    <Form {...form}>
      <form
        className="w-full space-y-8"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <div className="w-2/4">
          <div className="mb-4 rounded-xl bg-[#F9FAFB] px-2.5 pb-2 pt-4">
            <Stepper steps={steps} currentStep={currentStep} />
          </div>

          <RequestCard />

          <div className="mt-6">{renderStepContent()}</div>

          <div className="my-9 flex justify-end gap-4">
            <button
              disabled={currentStep === 0}
              className={`min-w-[111px] rounded-xl border border-[#D0D5DD] px-4 py-2.5 text-base font-medium text-[#344054] ${
                currentStep === 0 ? 'text-gray-500' : ''
              }`}
              onClick={handleBack}
              type="button"
            >
              Back
            </button>
            {currentStep < steps.length - 1
              ? (
                  <button
                    className="rounded-xl bg-[#5E9EA6] px-4 py-2.5 text-base font-medium text-white"
                    onClick={handleNext}
                    type="button"
                  >
                    Next step
                  </button>
                )
              : (
                  <button
                    className="rounded-xl bg-[#5E9EA6] px-4 py-2.5 text-base font-medium text-white"
                    type="submit"
                  >
                    Submit
                  </button>
                )}
          </div>
        </div>
      </form>
    </Form>
  );
}

// Step Components
const StepHotel = ({ form }: { form: any }) => {
  console.log(form);

  return (
    <div>
      <div className="mb-3 w-full">
        {/* <SelectOption name="city" label="City" form={form} /> */}
      </div>
    </div>
  );
};

const StepAirplane = ({ form }: { form: any }) => {
  console.log(form);

  return (
    <div>
      <h2 className="mb-4 text-xl font-semibold">airline Notes</h2>
    </div>
  );
};

const StepNote = ({ form }: { form: any }) => {
  console.log(form);
  return (
    <div>
      <h2 className="mb-4 text-xl font-semibold">Additional Notes</h2>

    </div>
  );
};

const StepPrice = ({ form }: { form: any }) => {
  console.log(form);

  return (
    <div>
      <h2 className="mb-4 text-xl font-semibold">Price Details</h2>

    </div>
  );
};

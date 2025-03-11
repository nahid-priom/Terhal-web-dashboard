import React from 'react';

import { Tick } from '@/components/icons';

interface StepperProps {
  steps: string[];
  currentStep: number;
}

const Stepper: React.FC<StepperProps> = ({ steps, currentStep }) => {
  return (
    <div className="flex w-full flex-col items-center">
      {/* Stepper Bar */}
      <div className="flex w-full  items-center">
        {steps.map((step, index) => {
          const isCompleted = index < currentStep;
          const isActive = index === currentStep;
          const isInactive = index > currentStep;

          return (
            <div key={index} className={`flex  flex-col items-start ${index < steps.length - 1 ? 'w-full' : 'w-fit'}`}>
              {/* Circle and Line */}
              <div className="flex h-12 w-full items-center">
                {/* Step Circle with Nested Divs */}
                <div
                  className={`flex items-center justify-center ${
                    isActive ? 'size-12' : isInactive ? 'size-6' : 'size-8'
                  }`}
                >
                  {/* Active Step */}
                  {isActive && (
                    <div className="flex size-9 items-center justify-center rounded-full bg-[#5E9EA6] p-1">
                      <div className="flex size-full items-center justify-center rounded-full border-2 border-white bg-[#5E9EA6]">
                        <div className="size-2 min-h-2 min-w-2 rounded-full bg-white" />
                      </div>
                    </div>
                  )}

                  {/* Inactive Step */}
                  {isInactive && (
                    <div className="flex size-6 min-w-6 items-center justify-center rounded-full border-2 border-[#E4E7EC] bg-white">
                      <div className="size-2 rounded-full bg-[#D0D5DD]"></div>
                    </div>
                  )}

                  {/* Completed Step */}
                  {!isActive && !isInactive && (
                    <div className="flex size-6 items-center justify-center rounded-full bg-[#497D83] text-white">
                      <Tick />
                    </div>
                  )}
                </div>

                {/* Connecting Line */}
                {index < steps.length - 1 && (
                  <div
                    className={`h-[2px] flex-1 ${
                      isCompleted ? 'bg-[#5E9EA6]' : 'bg-[#D0D5DD]'
                    }`}
                  >
                  </div>
                )}
              </div>

              {/* Step Label */}
              <span
                className={`mt-2 text-center text-sm font-medium ${
                  currentStep >= index ? 'text-[#497D83]' : 'text-[#667085]'
                }`}
              >
                {step}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Stepper;

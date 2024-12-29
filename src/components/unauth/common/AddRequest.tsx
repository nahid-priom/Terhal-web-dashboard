'use client';

import Link from 'next/link';
import React, { useState } from 'react';

import { Button } from '@/components/common/button';
import { FloatingInput } from '@/components/common/floatingInput';
import { AddRequest, Buliding, Edit2, FromTo, Star, Ticket, TicketHotel } from '@/components/icons';

export default function AddRequests({ locale }: { locale: string }) {
  // const t = useTranslations('About');

  console.log(locale);
  const [stepper, setStepper] = useState<boolean>(true);
  const [mode, setMode] = useState({
    level: 1,
    title: 'destination',
    progress: 'w-1/5',
  });
  const handleChangeMode = (newLevel: number, newTitle: string, newProgress: string) => {
    setMode({
      level: newLevel,
      title: newTitle,
      progress: newProgress,
    });
  };

  const ModePreview: React.FC<{ mode: number }> = ({ mode }) => {
    if (mode === 1) {
      return (
        <div className="flex h-[calc(100vh-250px)] flex-col justify-between">
          <div>
            <div className="mb-8 mt-6 text-2xl font-normal text-[#353535]">
              Where do you want to travel?
            </div>

            <FloatingInput label="From" className="mb-4 bg-[#F6F6F6]" />
            <FloatingInput label="Where" className="bg-[#F6F6F6]" />

            <div className="my-8 h-px w-full bg-[#F6F6F6]"></div>

            <div className="flex items-center justify-between rounded-xl border border-[#E7E7E7] bg-[#F6F6F6] p-4">
              <div className="text-base font-normal text-[#353535]">
                Book a round-trip?
              </div>
            </div>
          </div>

          <div>
            <Button

              type="submit"
              className=" h-14 w-full rounded-[12px] bg-7cb-500 text-[16px] font-[600] text-white"
              onClick={() => handleChangeMode(2, 'book', 'w-2/5')}
            >
              Next
            </Button>
          </div>
        </div>
      );
    }
    else if (mode === 2) {
      return (
        <div className="flex h-[calc(100vh-250px)] flex-col justify-between">
          <div>
            <div className="mb-8 mt-6 text-2xl font-normal text-[#353535]">
              What do you want to book?
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="flex items-center gap-2 rounded-full bg-[#F6F6F6] py-2 pl-2 pr-4">
                <div
                  className="flex size-[34px] items-center justify-center rounded-full border border-white bg-[#F2F9F9] p-1"
                >
                  <Ticket />
                </div>
                <div className="text-base font-normal text-[#5D5D5D]">
                  Ticket only
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-full bg-[#F6F6F6] py-2 pl-2 pr-4">
                <div
                  className="flex size-[34px] items-center justify-center rounded-full border border-white bg-[#F2F9F9] p-1"
                >
                  <Buliding />
                </div>
                <div className="text-base font-normal text-[#5D5D5D]">
                  hotel only
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-full bg-[#F6F6F6] py-2 pl-2 pr-4">
                <div
                  className="flex size-[34px] items-center justify-center rounded-full border border-white bg-[#F2F9F9] p-1"
                >
                  <TicketHotel />
                </div>
                <div className="text-base font-normal text-[#5D5D5D]">
                  Ticket & hotel
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-full bg-[#F6F6F6] py-2 pl-2 pr-4">
                <div
                  className="flex size-[34px] items-center justify-center rounded-full border border-white bg-[#F2F9F9] p-1"
                >
                  <Star />
                </div>
                <div className="text-base font-normal text-[#5D5D5D]">
                  Full package
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button

              type="submit"
              className=" h-14 w-full rounded-[12px] border-[#E7E7E7] bg-[#F6F6F6] text-[16px] font-[600] text-[#5D5D5D]"
              onClick={() => handleChangeMode(1, 'destination', 'w-1/5')}
            >
              Previous
            </Button>

            <Button

              type="submit"
              className=" h-14 w-full rounded-[12px] bg-7cb-500 text-[16px] font-[600] text-white"
              onClick={() => handleChangeMode(3, 'When', 'w-3/5')}
            >
              Next
            </Button>
          </div>
        </div>
      );
    }
    else if (mode === 3) {
      return (
        <div className="flex h-[calc(100vh-250px)] flex-col justify-between">
          <div>
            <div className="mb-8 mt-6 text-2xl font-normal text-[#353535]">
              Do you have a specific date?
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="flex items-center gap-2 rounded-full bg-[#F6F6F6] px-5 py-3">
                <div className="text-base font-normal text-[#5D5D5D]">
                  Not yet
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-full bg-[#F6F6F6] px-5 py-3">
                <div className="text-base font-normal text-[#5D5D5D]">
                  Select date
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button

              type="submit"
              className=" h-14 w-full rounded-[12px] border-[#E7E7E7] bg-[#F6F6F6] text-[16px] font-[600] text-[#5D5D5D]"
              onClick={() => handleChangeMode(2, 'book', 'w-2/5')}
            >
              Previous
            </Button>

            <Button

              type="submit"
              className=" h-14 w-full rounded-[12px] bg-7cb-500 text-[16px] font-[600] text-white"
              onClick={() => handleChangeMode(4, 'Travelers', 'w-4/5')}
            >
              Next
            </Button>
          </div>
        </div>
      );
    }
    else if (mode === 4) {
      return (
        <div className="flex h-[calc(100vh-250px)] flex-col justify-between">
          <div>
            <div className="mb-8 mt-6 text-2xl font-normal text-[#353535]">
              Number of travelers
            </div>

            <div
              className="rounded-2xl border border-[#F6F6F6] bg-white px-4 shadow-[-3px_6px_12px_0px_rgba(0,0,0,0.05)]"
            >
              <div className="flex items-center justify-between border-b border-[#F6F6F6] py-4">
                <div>
                  <div className="text-lg font-medium text-[#3D3D3D]">Adults</div>
                  <div className="text-sm font-light text-[#5D5D5D]">Over 12 years</div>
                </div>
                <div className="flex items-center ">
                  <div
                    className="flex size-[36px] items-center justify-center rounded-full border border-[#E7E7E7] bg-[#F6F6F6] text-[#5D5D5D]"
                  >
                    +
                  </div>
                  <div className="w-6 text-center text-sm font-medium text-[#5D5D5D]">1</div>
                  <div
                    className="flex size-[36px] items-center justify-center rounded-full border border-[#E7E7E7] bg-[#F6F6F6] text-[#5D5D5D]"
                  >
                    -
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between border-b border-[#F6F6F6] py-4">
                <div>
                  <div className="text-lg font-medium text-[#3D3D3D]">Children </div>
                  <div className="text-sm font-light text-[#5D5D5D]">Up to 12 years</div>
                </div>
                <div className="flex items-center ">
                  <div
                    className="flex size-[36px] items-center justify-center rounded-full border border-[#E7E7E7] bg-[#F6F6F6] text-[#5D5D5D]"
                  >
                    +
                  </div>
                  <div className="w-6 text-center text-sm font-medium text-[#5D5D5D]">0</div>
                  <div
                    className="flex size-[36px] items-center justify-center rounded-full border border-[#E7E7E7] bg-[#F6F6F6] text-[#5D5D5D]"
                  >
                    -
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between py-4">
                <div>
                  <div className="text-lg font-medium text-[#3D3D3D]">Infants </div>
                  <div className="text-sm font-light text-[#5D5D5D]">Up to 2 years</div>
                </div>
                <div className="flex items-center ">
                  <div
                    className="flex size-[36px] items-center justify-center rounded-full border border-[#E7E7E7] bg-[#F6F6F6] text-[#5D5D5D]"
                  >
                    +
                  </div>
                  <div className="w-6 text-center text-sm font-medium text-[#5D5D5D]">0</div>
                  <div
                    className="flex size-[36px] items-center justify-center rounded-full border border-[#E7E7E7] bg-[#F6F6F6] text-[#5D5D5D]"
                  >
                    -
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button

              type="submit"
              className=" h-14 w-full rounded-[12px] border-[#E7E7E7] bg-[#F6F6F6] text-[16px] font-[600] text-[#5D5D5D]"
              onClick={() => handleChangeMode(3, 'when', 'w-3/5')}
            >
              Previous
            </Button>

            <Button

              type="submit"
              className=" h-14 w-full rounded-[12px] bg-7cb-500 text-[16px] font-[600] text-white"
              onClick={() => handleChangeMode(5, 'Preferences', 'w-4/5')}
            >
              Next
            </Button>
          </div>
        </div>
      );
    }
    else if (mode === 5) {
      return (
        <div className="flex h-[calc(100vh-250px)] flex-col justify-between">
          <div>
            <div className="mb-8 mt-6 text-2xl font-normal text-[#353535]">
              Do you have any special requests or preferences?
            </div>

            <textarea
              className="w-full rounded-xl border border-[#E7E7E7] bg-[#F6F6F6] p-4 text-base font-normal text-[#5D5D5D]"
              rows={6}
              placeholder={'e.g., dietary restrictions, accessibility needs, preferred activities, or specific destinations you\'d like to visit'}
            >
            </textarea>

            <div className=" text-sm font-normal text-[#888888]">
              If you have personal notes, make a note so that the agencies can see
            </div>
          </div>

          <div className="flex gap-3">
            <Button

              type="submit"
              className=" h-14 w-full rounded-[12px] border-[#E7E7E7] bg-[#F6F6F6] text-[16px] font-[600] text-[#5D5D5D]"
              onClick={() => handleChangeMode(4, 'Travelers', 'w-4/5')}
            >
              Previous
            </Button>

            <Button

              type="submit"
              className=" h-14 w-full rounded-[12px] bg-7cb-500 text-[16px] font-[600] text-white"
              onClick={() => handleChangeMode(6, '', '')}
            >
              Next
            </Button>
          </div>
        </div>
      );
    }
    else if (mode === 6) {
      return (
        <div className="flex h-[calc(100vh-250px)] flex-col justify-between">
          <div>
            <div className="mb-8 mt-6 text-2xl font-normal text-[#353535]">
              Review Your Details
            </div>

            <div className="rounded-xl border border-[#E7E7E7] bg-[#F6F6F6] px-4">
              <div className="flex items-center justify-between border-b border-[#E7E7E7] py-4">
                <div className="flex items-start">
                  <div className="">
                    <div className="text-sm font-normal text-[#888888]">From</div>
                    <div className="text-base font-normal  text-[#353535]">Kuwait</div>
                  </div>
                  <div className="px-3 lg:px-6">
                    <FromTo />
                  </div>
                  <div>
                    <div className="text-sm font-normal text-[#888888]">To</div>
                    <div className="text-base font-normal  text-[#353535]">Istanbul</div>
                  </div>
                </div>
                <div>
                  <Edit2 />
                </div>
              </div>
              <div className="flex items-center justify-between border-b border-[#E7E7E7] py-4">
                <div>
                  <div className="text-sm font-normal text-[#888888]">Trip Type</div>
                  <div className="text-base font-normal  text-[#353535]">Round-trip</div>
                </div>
                <div>
                  <Edit2 />
                </div>
              </div>
              <div className="flex items-center justify-between border-b border-[#E7E7E7] py-4">
                <div>
                  <div className="text-sm font-normal text-[#888888]">Booking type</div>
                  <div className="text-base font-normal  text-[#353535]">Full package</div>
                </div>
                <div>
                  <Edit2 />
                </div>
              </div>

              <div className="flex items-center justify-between border-b border-[#E7E7E7] py-4">
                <div>
                  <div className="text-sm font-normal text-[#888888]">Number of travelers</div>
                  <div className="text-base font-normal  text-[#353535]">2 adult, 1 children</div>
                </div>
                <div>
                  <Edit2 />
                </div>
              </div>

              <div className="flex items-center justify-between border-b border-[#E7E7E7] py-4">
                <div>
                  <div className="text-sm font-normal text-[#888888]">Travel date</div>
                  <div className="text-base font-normal  text-[#353535]">1 aug, 2024 | 30 aug, 2024</div>
                </div>
                <div>
                  <Edit2 />
                </div>
              </div>

              <div className="flex items-start justify-between  py-4">
                <div>
                  <div className="text-sm font-normal text-[#888888]">Note from you</div>
                  <div className="text-base font-normal  text-[#353535]">
                    Lorem ipsum dolor .Lorem ipsum dolor sit amet consectetur...
                  </div>
                </div>
                <div>
                  <Edit2 />
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button

              type="submit"
              className=" h-14 w-full rounded-[12px] border-[#E7E7E7] bg-[#F6F6F6] text-[16px] font-[600] text-[#5D5D5D]"
              onClick={() => handleChangeMode(5, 'Preferences', 'w-4/5')}
            >
              Previous
            </Button>

            <Button

              type="submit"
              className=" h-14 w-full rounded-[12px] bg-7cb-500 text-[16px] font-[600] text-white"
              onClick={() => setStepper(false)}
            >
              Send
            </Button>
          </div>
        </div>
      );
    }
    else {
      return <div></div>;
    }
  };

  return (
    <>
      {stepper === true
        ? (
            <div>
              <div className="bg-[#F6F6F6]">
                <div className="flex justify-end p-4">
                  <div
                    className="flex w-fit items-center justify-between gap-2 rounded-full border border-[#5F9AA5] bg-[#F2F9F9] py-1 pl-4 pr-1 drop-shadow-[0px_0px_0px_4px_rgba(95,154,165,0.2)]"
                  >
                    <div className="text-sm font-medium text-[#353535]">
                      Online Agencies
                    </div>

                    <div className="flex size-8 items-center justify-center rounded-full border border-[#F2F9F9] bg-[#DDEDF0] text-xxs font-medium text-[#5F9AA5]">
                      20 +
                    </div>
                  </div>
                </div>

                <div className="rounded-t-xl bg-white px-4 pb-4 pt-6">
                  <div>
                    {mode?.title && (
                      <div className="mb-2 text-sm font-normal uppercase text-[#5F9AA5]">
                        {mode.title}
                      </div>
                    )}
                    {mode?.progress && (
                      <div className="h-1.5 w-[160px] rounded-full bg-[#E7E7E7]">
                        <div
                          className={`h-full rounded-full bg-[#5F9AA5] ${mode.progress}`}
                        >
                        </div>
                      </div>
                    )}
                  </div>

                  <ModePreview mode={mode?.level} />
                </div>
              </div>
            </div>
          )
        : (
            <div className="flex h-[calc(100vh-100px)] flex-col justify-between bg-white p-4">
              <div>
                <div className="mx-auto my-8 w-fit">
                  <AddRequest />
                </div>
                <div className="text-center text-4xl font-normal text-[#353535]">
                  Your request has been successfully submitted!
                </div>
                <div className="text-center text-sm text-[#888888]">
                  Thank you for submitting your request. The available travel agencies will review your requirements
                  and send suitable offers soon.
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <Button
                  type="submit"
                  className=" h-14 w-full rounded-[12px] bg-7cb-500 text-[16px] font-[600] text-white"
                >
                  View Request
                </Button>

                <Link
                  href="/"
                >
                  <div
                    className=" flex h-14 w-full items-center justify-center rounded-[12px] border-[#E7E7E7] bg-[#F6F6F6] text-[16px] font-[600] text-[#5D5D5D]"
                  >
                    Go Home
                  </div>
                </Link>
              </div>
            </div>
          )}
    </>
  );
};

'use client';

import {Left, Share} from "@/components/icons";
import {useRouter} from "next/navigation";
export default function HotelDetail({hotelId}: { hotelId: string }) {
    console.log('hotelId', hotelId);
    const router = useRouter();
    const images = [
        'https://picsum.photos/200/300', // Replace with your image URLs
        'https://picsum.photos/200/300',
        'https://picsum.photos/200/300',
        'https://picsum.photos/200/300',
        'https://picsum.photos/200/300',
        'https://picsum.photos/200/300',
        'https://picsum.photos/200/300',
        'https://picsum.photos/200/300',
        'https://picsum.photos/200/300',
    ];
    const DEFAULT_IMAGE = '/images/mock-map.png';

    return (
        <div>
            <div className=" relative">
                <div
                    className="absolute z-[-2]   h-[250px] w-full  bg-cover bg-center before:absolute before:inset-0 before:z-[-1] before:bg-black/50 before:content-[''] lg:h-[300px]"
                    style={{backgroundImage: `url('https://picsum.photos/200/300')`}}
                >
                    <div className="z-10 flex h-full items-start justify-between p-5">
                        <div
                            className="flex size-11 items-center justify-center rounded-full border-2 border-[rgba(255,255,255,0.2)] bg-[rgba(0,0,0,0.4)] p-2 backdrop-blur-[20px]">
                            <div className="text-white rtl:rotate-180" onClick={() => router.back()}>
                                <Left/>
                            </div>
                        </div>
                        <div
                            className="flex size-11 items-center justify-center rounded-full border-2 border-[rgba(255,255,255,0.2)] bg-[rgba(0,0,0,0.4)] p-2 backdrop-blur-[20px]">
                            <div className="text-white">
                                <Share/>
                            </div>
                        </div>
                    </div>
                </div>

                <div
                    className="absolute bg-[#F6F6F6] border-[#E7E7E7] left-4 right-4 top-[225px] max-w-full rounded-full mx-4 p-2 lg:top-[275px]"
                    style={{background: '#fff'}}>
                    <div className="relative">
                        <div className={'flex items-center gap-2'}>
                            <div className={'h-[48px] w-[48px] bg-white rounded-full'}>
                                <img src={'https://picsum.photos/200/300'} className={'w-full h-full rounded-full'}/>
                            </div>
                            <div>
                                <div className={'text-base text-[#353535] font-medium'}>Hilton Hotel</div>
                                <div></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className={'px-4 pt-[360px]'}>
                <div className={'text-lg font-medium text-[#3D3D3D] mb-5'}>What includes</div>

                <div className={'flex gap-2 mb-8'}>
                    <div className={'border flex items-center border-[#E7E7E7] bg-[#F6F6F6] px-3 py-2 rounded-full gap-2'}>
                        <div className={'w-4 h-4'}></div>
                        <div className={'text-sm font-normal text-[#3D3D3D]'}>test</div>
                    </div>
                    <div className={'border flex items-center border-[#E7E7E7] bg-[#F6F6F6] px-3 py-2 rounded-full gap-2'}>
                        <div className={'w-4 h-4'}></div>
                        <div className={'text-sm font-normal text-[#3D3D3D]'}>Free parking on premises</div>
                    </div>
                </div>

               <div className={'flex items-center justify-between mb-5'}>
                   <div className={'text-lg font-medium text-[#3D3D3D] '}>Images of hotel</div>

                   <div className={'text-[#5F9AA5] font-medium text-sm gap-2'}>
                       See all images
                   </div>
               </div>

                <div className="grid grid-cols-6 gap-4 mb-3">
                    {images.map((src, index) => (
                        <div key={index} className="relative w-full h-60">
                            <img
                                src={src}
                                alt={`Image ${index + 1}`}
                                className="object-cover rounded-lg w-full h-full"
                            />
                        </div>
                    ))}
                </div>

                <div className={'text-lg font-medium text-[#3D3D3D] mb-5'}>Where is your hotel?</div>


                <div className={'rounded-2xl mb-5'}>
                    <img src={DEFAULT_IMAGE} className={'w-full h-72 rounded-2xl object-cover'}/>
                </div>

                <div className={'flex items-center justify-between mb-5'}>
                    <div className={'text-lg font-medium text-[#3D3D3D] '}>Reviews <span className={'text-sm font-normal'}>(2,334)</span></div>

                    <div className={'text-[#5F9AA5] font-medium text-sm gap-2'}>
                        See all review
                    </div>
                </div>

                <div className="grid grid-cols-4 gap-4 mb-3">

                <div className={'border border-[#E7E7E7] bg-[#F6F6F6] rounded-2xl p-4'}>
                    <div className={'flex justify-between items-start mb-4'}>
                        <div className={'flex items-center'}>
                            <div className={'w-[38px] h-[38px] rounded-full'}></div>
                            <div>
                                <div className={'text-sm font-medium text-[#353535]'}>Ahlam Mohammed</div>
                                <div>***</div>
                            </div>
                        </div>
                        <div className={'text-[#5D5D5D] font-normal text-sm'}>
                            1 day ago
                        </div>
                    </div>
                    <div className={'text-sm font-normal text-[#3D3D3D]'}>
                        Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard...
                    </div>
                </div>
                </div>
            </div>

        </div>
    );
}

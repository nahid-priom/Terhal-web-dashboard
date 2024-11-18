import {Left, Share} from "@/components/icons";

export default function AgencyDetail(){
    return(
        <div className={' relative'}>
            <div className="absolute z-[-2]   h-[250px] w-full bg-red-600 bg-cover bg-center before:absolute before:inset-0 before:bg-black/50 before:content-[''] before:z-[-1]"
                 style={{ backgroundImage: "url('https://picsum.photos/200')" }}>

                <div className={'flex justify-between items-center h-full z-10 p-5'}>
                    <div className={'w-11 h-11 flex items-center justify-center border-[rgba(255,255,255,0.2)] rounded-full p-2 bg-[rgba(0,0,0,0.4)] border-2 backdrop-blur-[20px]'}>
                        <div className={'text-white'}>
                            <Left/>
                        </div>
                    </div>
                    <div className={'w-11 h-11 flex items-center justify-center border-[rgba(255,255,255,0.2)] rounded-full p-2 bg-[rgba(0,0,0,0.4)] border-2 backdrop-blur-[20px]'}>
                        <div className={'text-white'}>
                            <Share/>
                        </div>
                    </div>
                </div>
            </div>
            <div className={'rounded-t-2xl p-5 absolute top-[225px]'} style={{background:'#fff'}}>
                <div className={'relative'}>
                    <div className={'flex flex-col lg:flex-row gap-3'}>
                        <div className={'w-20 min-w-20 h-20 rounded-full shadow-[-3px_6px_12px_0px_rgba(0,0,0,0.05)]'}>
                            <img className={'h-full w-full rounded-full'} src={'https://picsum.photos/200'}/>
                        </div>

                        <div>
                            <div className={'text-2xl font-semibold'}>Silkway travel Agency</div>
                            <div className={'text-base font-normal'}>
                                Lorem ipsum dolor sit consectetur.Lorem ipsum dolor sit amet consectetur...
                                Lorem ipsum dolor sit consectetur.Lorem ipsum dolor sit amet consectetur...
                                Lorem ipsum dolor sit consectetur.Lorem ipsum dolor sit amet consectetur...
                                Lorem ipsum dolor sit consectetur.Lorem ipsum dolor sit amet consectetur...
                            </div>
                        </div>
                    </div>

                    <div className={'bg-[rgba(246,246,246,1)] h-px w-full my-4'}></div>
                    <div className={'flex gap-3 my-4'}>
                        <div className={'flex items-center gap-2 p-2 bg-[#5a9aa5] rounded-3xl'}>
                            <div className={'w-10 min-w-10 h-10 rounded-full bg-white'}></div>
                            <div className={'text-lg text-white me-2'}>All</div>
                        </div>

                        <div className={'flex items-center gap-2 p-2 bg-[#f6f6f6] rounded-3xl'}>
                            <div className={'w-10 min-w-10 h-10 rounded-full bg-white'}></div>
                            <div className={'text-lg text-[5d5d5d] me-2'}>Beach</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
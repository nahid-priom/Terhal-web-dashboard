import React from 'react'
import { Dialog, DialogContent, DialogPortal } from '@/components/common/dialog';
import Image from 'next/image';

function ImagePreview({ selectedMedia, closeModal }: { selectedMedia?: string | null, closeModal: () => void }) {
    return (
        <Dialog open={!!selectedMedia} onOpenChange={closeModal}>
            <DialogPortal>
                <DialogContent className="w-[90%] h-[90%] bg-white">
                    {selectedMedia && (
                        <div className="flex items-center justify-center overflow-auto">
                            <Image
                                src={selectedMedia}
                                alt="Selected Media"
                                fill
                                unoptimized
                                className="object-contain !relative"
                            />

                        </div>
                    )}
                </DialogContent>
            </DialogPortal>
        </Dialog>
    )
}

export default ImagePreview
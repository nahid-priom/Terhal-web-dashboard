declare module 'react-image-crop' {
  import type { FC, ReactNode } from 'react';

  export interface Crop {
    unit?: 'px' | '%';
    x: number;
    y: number;
    width: number;
    height: number;
  }

  export interface PixelCrop {
    x: number;
    y: number;
    width: number;
    height: number;
  }

  export interface ReactCropProps {
    crop?: Crop | null;
    onChange?: (crop: Crop) => void;
    onComplete?: (crop: PixelCrop) => void;
    children?: ReactNode;
    [key: string]: unknown;
  }

  const ReactCrop: FC<ReactCropProps>;
  export default ReactCrop;
}

import { PixelCrop } from "react-image-crop";

const CROP_STYLES = `
  .ReactCrop { position: relative; display: inline-block; cursor: crosshair; overflow: hidden; }
  .ReactCrop:focus { outline: none; }
  .ReactCrop--disabled,.ReactCrop--read-only { cursor: inherit; }
  .ReactCrop__child-wrapper { max-height: inherit; }
  .ReactCrop__child-wrapper > img,.ReactCrop__child-wrapper > video { display: block; max-width: 100%; }
  .ReactCrop--circular-crop .ReactCrop__crop-selection { border-radius: 50%; }
  .ReactCrop--invisible-crop .ReactCrop__crop-selection { display: none; }
  .ReactCrop__crop-selection { position: absolute; top: 0; left: 0; transform: translate3d(0,0,0); box-sizing: border-box; cursor: move; box-shadow: 0 0 0 9999em rgba(0,0,0,.5); touch-action: none; border: 1px solid; border-image-source: url("data:image/gif;base64,R0lGODlhCgAKAJECAAAAAP///ygrKf///yH/C05FVFNDQVBFMi4wAwEAAAAh/wtYTVAgRGF0YVhNUDw/eHBhY2tldCBiZWdpbj0i77u/IiBpZD0iVzVNME1wQ2VoaUh6cmVTek5UY3prYzlkIj8+IDx4OnhtcG1ldGEgeG1sbnM6eD0iYWRvYmU6bnM6bWV0YS8iIHg6eG1wdGs9IkFkb2JlIFhNUCBDb3JlIDUuMy1jMDExIDY2LjE0NTY2MSwgMjAxMi8wMi8wNi0xNDo1NjoyNyAgICAgICAgIj4gPHJkZjpSREYgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIj4gPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9IiIgeG1sbnM6eG1wTU09Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9tbS8iIHhtbG5zOnN0UmVmPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvc1R5cGUvUmVzb3VyY2VSZWYjIiB4bWxuczp4bXA9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC8iIHhtcE1NOkRvY3VtZW50SUQ9InhtcC5kaWQ6OEI5RDc5MTBDMkUyMTFFM0I0MDZGQzNDNzA3NzcyRjkiIHhtcE1NOkluc3RhbmNlSUQ9InhtcC5paWQ6OEI5RDc5MEZDMkUyMTFFM0I0MDZGQzNDNzA3NzcyRjkiIHhtcDpDcmVhdG9yVG9vbD0iQWRvYmUgUGhvdG9zaG9wIENTNiAoTWFjaW50b3NoKSI+IDx4bXBNTTpEZXJpdmVkRnJvbSBzdFJlZjppbnN0YW5jZUlEPSJ4bXAuZGlkOjAyODAxMTc0MDcyMDY4MTE4MDgzQzNDMjA5MzREQ0ZDIiBzdFJlZjpkb2N1bWVudElEPSJ4bXAuZGlkOjAyODAxMTc0MDcyMDY4MTE4MDgzQzNDMjA5MzREQ0ZDIi8+IDwvcmRmOkRlc2NyaXB0aW9uPiA8L3JkZjpSREY+IDwveDp4bXBtZXRhPiA8P3hwYWNrZXQgZW5kPSJyIj8+Af/+/fz7+vn49/b19PPy8fDv7u3s6+rp6Ofm5eTj4uHg397d3Nva2djX1tXU09LR0M/OzczLysnIx8bFxMPCwcC/vr28u7q5uLe2tbSzsrGwr66trKuqqainpqWko6KhoJ+enZybmpmYl5aVlJOSkZCPjo2Mi4qJiIeGhYSDgoGAf359fHt6eXh3dnV0c3JxcG9ubWxramloZ2ZlZGNiYWBfXl1cW1pZWFdWVVRTUlFQT05NTEtKSUhHRkVEQ0JBQD8+PTw7Ojk4NzY1NDMyMTAvLi0sKyopKCcmJSQjIiEgHx4dHBsaGRgXFhUUExIREA8ODQwLCgkIBwYFBAMCAQAAIfkEBQoAAgAsAAAAAAoACgAAAhWEERkn7W3ei7KlagMWF/dKgYeyGAEADs="); border-image-slice: 1; border-image-repeat: repeat; }
  .ReactCrop__crop-selection:focus { outline: none; }
  .ReactCrop__drag-handle { position: absolute; width: 10px; height: 10px; background-color: rgba(0,0,0,.2); border: 1px solid rgba(255,255,255,.7); box-sizing: border-box; outline: 1px solid transparent; }
  .ReactCrop .ord-nw{top:-5px;left:-5px;cursor:nw-resize;} .ReactCrop .ord-n{top:-5px;left:calc(50% - 5px);cursor:n-resize;} .ReactCrop .ord-ne{top:-5px;right:-5px;cursor:ne-resize;} .ReactCrop .ord-e{top:calc(50% - 5px);right:-5px;cursor:e-resize;} .ReactCrop .ord-se{bottom:-5px;right:-5px;cursor:se-resize;} .ReactCrop .ord-s{bottom:-5px;left:calc(50% - 5px);cursor:s-resize;} .ReactCrop .ord-sw{bottom:-5px;left:-5px;cursor:sw-resize;} .ReactCrop .ord-w{top:calc(50% - 5px);left:-5px;cursor:w-resize;}
  .ReactCrop__drag-bar{position:absolute;} .ReactCrop__drag-bar.ord-n{top:-4px;left:0;width:100%;height:14px;cursor:n-resize;} .ReactCrop__drag-bar.ord-e{right:-4px;top:0;width:14px;height:100%;cursor:e-resize;} .ReactCrop__drag-bar.ord-s{bottom:-4px;left:0;width:100%;height:14px;cursor:s-resize;} .ReactCrop__drag-bar.ord-w{left:-4px;top:0;width:14px;height:100%;cursor:w-resize;}
  .ReactCrop--new-crop .ReactCrop__drag-bar,.ReactCrop--new-crop .ReactCrop__drag-handle,.ReactCrop--fixed-aspect .ReactCrop__drag-bar{display:none;}
  .ReactCrop--fixed-aspect .ReactCrop__drag-handle.ord-n,.ReactCrop--fixed-aspect .ReactCrop__drag-handle.ord-e,.ReactCrop--fixed-aspect .ReactCrop__drag-handle.ord-s,.ReactCrop--fixed-aspect .ReactCrop__drag-handle.ord-w{display:none;}
  @media (pointer:coarse){.ReactCrop__drag-handle{width:24px;height:24px;} .ReactCrop .ord-nw{top:-12px;left:-12px} .ReactCrop .ord-n{top:-12px;left:calc(50% - 12px)} .ReactCrop .ord-ne{top:-12px;right:-12px} .ReactCrop .ord-e{top:calc(50% - 12px);right:-12px} .ReactCrop .ord-se{bottom:-12px;right:-12px} .ReactCrop .ord-s{bottom:-12px;left:calc(50% - 12px)} .ReactCrop .ord-sw{bottom:-12px;left:-12px} .ReactCrop .ord-w{top:calc(50% - 12px);left:-12px}}
`;

const PRESETS: Preset[] = [
    { name: 'Normal', filter: { brightness: 100, contrast: 100, saturation: 100, grayscale: 0, sepia: 0, blur: 0 } },
    { name: 'Vivid', filter: { brightness: 110, contrast: 120, saturation: 150, grayscale: 0, sepia: 0, blur: 0 } },
    { name: 'Matte', filter: { brightness: 105, contrast: 90, saturation: 80, grayscale: 0, sepia: 0, blur: 0 } },
    { name: 'Noir', filter: { brightness: 95, contrast: 130, saturation: 0, grayscale: 100, sepia: 0, blur: 0 } },
    { name: 'Sepia', filter: { brightness: 100, contrast: 100, saturation: 50, grayscale: 0, sepia: 80, blur: 0 } },
    { name: 'Dreamy', filter: { brightness: 110, contrast: 85, saturation: 90, grayscale: 0, sepia: 20, blur: 1 } },
    { name: 'Cold', filter: { brightness: 100, contrast: 105, saturation: 110, grayscale: 0, sepia: 0, blur: 0 } },
    { name: 'Faded', filter: { brightness: 115, contrast: 80, saturation: 70, grayscale: 10, sepia: 10, blur: 0 } },
];

const DEFAULT_PRESET: Preset = PRESETS[0] ?? {
    name: 'Normal',
    filter: { brightness: 100, contrast: 100, saturation: 100, grayscale: 0, sepia: 0, blur: 0 },
};

function buildFilterString(f: FilterState) {
    return `brightness(${f.brightness}%) contrast(${f.contrast}%) saturate(${f.saturation}%) grayscale(${f.grayscale}%) sepia(${f.sepia}%) blur(${f.blur}px)`;
}

async function getCroppedBlob(
    image: HTMLImageElement,
    pixelCrop: PixelCrop | null,
    filter: FilterState
): Promise<Blob | null> {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    const srcX = pixelCrop ? pixelCrop.x * scaleX : 0;
    const srcY = pixelCrop ? pixelCrop.y * scaleY : 0;
    const srcWidth = pixelCrop ? pixelCrop.width * scaleX : image.naturalWidth;
    const srcHeight = pixelCrop ? pixelCrop.height * scaleY : image.naturalHeight;

    canvas.width = srcWidth;
    canvas.height = srcHeight;

    ctx.filter = buildFilterString(filter);
    ctx.drawImage(image, srcX, srcY, srcWidth, srcHeight, 0, 0, srcWidth, srcHeight);

    return new Promise(res => canvas.toBlob(res, 'image/jpeg', 0.95));
}

export { CROP_STYLES, DEFAULT_PRESET, buildFilterString, PRESETS, getCroppedBlob }
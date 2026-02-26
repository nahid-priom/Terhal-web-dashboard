import { Spinner } from '@/components/common/loading';
import { buildFilterString, CROP_STYLES, DEFAULT_PRESET, getCroppedBlob, PRESETS } from '@/utils/imageUploadUtils';
import { useCallback, useEffect, useRef, useState } from 'react';
import ReactCrop, { type Crop, type PixelCrop } from 'react-image-crop';

function InjectCropStyles() {
    return <style dangerouslySetInnerHTML={{ __html: CROP_STYLES }} />;
}

function Slider({ label, value, min, max, unit = '%', onChange }: {
    label: string; value: number; min: number; max: number; unit?: string;
    onChange: (v: number) => void;
}) {
    return (
        <div className="flex items-center gap-2">
            <span className="w-20 flex-shrink-0 text-xs text-gray-500">{label}</span>
            <input type="range" min={min} max={max} value={value}
                onChange={e => onChange(Number(e.target.value))}
                className="flex-1 bg-white accent-[#288da0] cursor-pointer"
            />
            <span className="w-10 text-right text-xs text-gray-600">{value}{unit}</span>
        </div>
    );
}

function CropModal({ file, onDone, onCancel }: CropModalProps) {
    const originalSrc: string = typeof file === 'string' ? file : file?.filePath;

    const [localSrc, setLocalSrc] = useState<string | null>(null);

    useEffect(() => {
        let objectUrl: string | null = null;
        const proxyUrl = `${window.location.origin}/api/image-proxy?url=${encodeURIComponent(originalSrc)}`;

        fetch(proxyUrl)
            .then(res => {
                if (!res.ok) throw new Error('fetch failed');
                return res.blob();
            })
            .then(blob => {
                objectUrl = URL.createObjectURL(blob);
                setLocalSrc(objectUrl);
            })
            .catch(() => {
                setLocalSrc(originalSrc);
            });

        return () => {
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [originalSrc]);

    const [crop, setCrop] = useState<Crop>();
    const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
    const [filter, setFilter] = useState<FilterState>(DEFAULT_PRESET.filter);
    const [activePreset, setActivePreset] = useState<string>(DEFAULT_PRESET.name);
    const [processing, setProcessing] = useState(false);
    const imgRef = useRef<HTMLImageElement>(null);

    function applyPreset(preset: Preset) {
        setFilter({ ...preset.filter });
        setActivePreset(preset.name);
    }

    function updateFilter(key: keyof FilterState, val: number) {
        setFilter(f => ({ ...f, [key]: val }));
        setActivePreset('Custom');
    }

    const handleDone = useCallback(async () => {
        if (!imgRef.current) return;
        setProcessing(true);

        // null = no crop drawn → export full image
        const cropArg = completedCrop?.width && completedCrop?.height ? completedCrop : null;
        const blob = await getCroppedBlob(imgRef.current, cropArg, filter);

        setProcessing(false);
        if (!blob) return;

        // Preserve original filename so the parent's upload logic works the same way
        const originalName: string =
            typeof file === 'string'
                ? 'edited.jpg'
                : (file?.file?.name ?? file?.name ?? 'edited.jpg');

        const editedFile = new File([blob], originalName, { type: 'image/jpeg' });
        onDone(editedFile, file);
    }, [completedCrop, filter, file, onDone]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <InjectCropStyles />
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">

                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                    <h2 className="font-semibold text-gray-800 text-sm">Edit Image</h2>
                    <button type="button" onClick={onCancel} className="text-gray-400 hover:text-gray-600 text-lg leading-none">✕</button>
                </div>

                <div className="p-5 flex flex-col md:flex-row gap-5">
                    <div className="flex-1 bg-gray-50 rounded-xl flex items-center justify-center p-3 min-h-[260px]">
                        {!localSrc ? (
                            <Spinner />
                        ) : (
                            <ReactCrop crop={crop} onChange={(c: Crop) => setCrop(c)} onComplete={(c: PixelCrop) => setCompletedCrop(c)}>
                                <img
                                    ref={imgRef}
                                    src={localSrc}
                                    alt="crop"
                                    style={{ filter: buildFilterString(filter), maxWidth: '100%', maxHeight: '55vh' }}
                                />
                            </ReactCrop>
                        )}
                    </div>

                    <div className="w-full md:w-64 flex flex-col gap-3">
                        <p className="text-[10px] uppercase tracking-widest text-gray-400 font-medium">Presets</p>
                        <div className="grid grid-cols-4 gap-1">
                            {PRESETS.map(p => (
                                <button type="button" key={p.name} onClick={() => applyPreset(p)}
                                    className={`rounded-lg py-1 px-1 text-[11px] border transition-all ${activePreset === p.name
                                        ? 'bg-primary-400 border-primary-400 text-white'
                                        : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                                        }`}>
                                    {p.name}
                                </button>
                            ))}
                        </div>

                        <p className="text-[10px] uppercase tracking-widest text-gray-400 font-medium mt-1">Adjustments</p>
                        <div className="flex flex-col gap-2">
                            <Slider label="Brightness" value={filter.brightness} min={50} max={200} onChange={v => updateFilter('brightness', v)} />
                            <Slider label="Contrast" value={filter.contrast} min={50} max={200} onChange={v => updateFilter('contrast', v)} />
                            <Slider label="Saturation" value={filter.saturation} min={0} max={200} onChange={v => updateFilter('saturation', v)} />
                            <Slider label="Grayscale" value={filter.grayscale} min={0} max={100} onChange={v => updateFilter('grayscale', v)} />
                            <Slider label="Sepia" value={filter.sepia} min={0} max={100} onChange={v => updateFilter('sepia', v)} />
                            <Slider label="Blur" value={filter.blur} min={0} max={10} unit="px" onChange={v => updateFilter('blur', v)} />
                        </div>

                        <button type="button" onClick={() => applyPreset(DEFAULT_PRESET)}
                            className="text-xs text-gray-400 border border-gray-200 rounded-lg py-1.5 hover:border-gray-400 hover:text-gray-600 transition-all mt-1">
                            ↺ Reset
                        </button>
                    </div>
                </div>

                <div className="flex justify-end gap-3 px-5 py-4 border-t border-gray-100">
                    <button type="button" onClick={onCancel}
                        className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-all">
                        Cancel
                    </button>
                    <button type="button" onClick={handleDone} disabled={processing}
                        className="px-5 py-2 text-sm rounded-lg bg-primary-400 text-white hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2">
                        {processing && <Spinner />}
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
}

export default CropModal;
'use client';

import React, { ReactNode, useEffect, useMemo, useState } from 'react';
import Swal from 'sweetalert2';

import { useAppContent, useUpdateTerms } from '@/hooks/useUpdateTerms';
import { Edit, Trash } from 'lucide-react';

// --------------------
// Types
// --------------------

type Section = {
    heading?: string;
    content?: string;
    boldWords?: string[];
    list?: string[];
    subsections?: Section[];
};

type TermsContent = {
    title: string;
    sections: Section[];
};

type TermsItem = {
    type: 'terms_and_conditions';
    contentEn: TermsContent;
    contentAr: TermsContent;
};

// --------------------
// Component
// --------------------

export default function Page() {


    const { data, isLoading } = useAppContent();
    const { mutateAsync: updateTerms, isPending } = useUpdateTerms();

    const [terms, setTerms] = useState<TermsItem | null>(null);

    // modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newSection, setNewSection] = useState({
        headingEn: '',
        contentEn: '',
        headingAr: '',
        contentAr: '',
    });

    // editing state
    const [editing, setEditing] = useState<{
        sectionIndex: number;
        subIndex?: number;
    } | null>(null);

    const contentKey = 'contentEn';

    // --------------------
    // Init
    // --------------------

    useEffect(() => {
        if (!data) return;
        const item = data.find((d: any) => d.type === 'terms_and_conditions');
        if (item) setTerms(item as TermsItem);
    }, [data]);

    const content = useMemo(() => {
        if (!terms) return null;
        return terms[contentKey];
    }, [terms, contentKey]);

    // --------------------
    // Scroll lock for modal
    // --------------------

    useEffect(() => {
        document.body.style.overflow = isModalOpen ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [isModalOpen]);

    // --------------------
    // Update helpers
    // --------------------

    const updateSectionField = (
        sectionIndex: number,
        field: 'heading' | 'content',
        value: string
    ) => {
        if (!terms) return;

        const updateLang = (c: TermsContent): TermsContent => ({
            ...c,
            sections: c.sections.map((sec, i) =>
                i === sectionIndex ? { ...sec, [field]: value } : sec
            ),
        });

        setTerms({
            ...terms,
            contentEn: updateLang(terms.contentEn),
            contentAr: updateLang(terms.contentAr),
        });
    };

    const updateSubsectionField = (
        sectionIndex: number,
        subIndex: number,
        field: 'heading' | 'content',
        value: string
    ) => {
        if (!terms) return;

        const updateLang = (c: TermsContent): TermsContent => ({
            ...c,
            sections: c.sections.map((sec, i) =>
                i === sectionIndex
                    ? {
                        ...sec,
                        subsections: sec.subsections?.map((sub, si) =>
                            si === subIndex ? { ...sub, [field]: value } : sub
                        ),
                    }
                    : sec
            ),
        });

        setTerms({
            ...terms,
            contentEn: updateLang(terms.contentEn),
            contentAr: updateLang(terms.contentAr),
        });
    };

    // --------------------
    // Delete
    // --------------------

    const confirmDelete = async () => {
        const res = await Swal.fire({
            title: 'This action will be irreversible',
            icon: 'warning',
            showCancelButton: true,
            text: 'Are you sure?',
        });
        return res.isConfirmed;
    };

    const deleteSection = async (sectionIndex: number) => {
        if (!terms || !(await confirmDelete())) return;

        const updated: TermsItem = {
            ...terms,
            contentEn: {
                ...terms.contentEn,
                sections: terms.contentEn.sections.filter((_, i) => i !== sectionIndex),
            },
            contentAr: {
                ...terms.contentAr,
                sections: terms.contentAr.sections.filter((_, i) => i !== sectionIndex),
            },
        };

        setTerms(updated);
        await updateTerms(updated as any);
    };

    const deleteSubsection = async (sectionIndex: number, subIndex: number) => {
        if (!terms || !(await confirmDelete())) return;

        const updateLang = (c: TermsContent): TermsContent => ({
            ...c,
            sections: c.sections.map((sec, i) =>
                i === sectionIndex
                    ? {
                        ...sec,
                        subsections: sec.subsections?.filter((_, si) => si !== subIndex),
                    }
                    : sec
            ),
        });

        const updated: TermsItem = {
            ...terms,
            contentEn: updateLang(terms.contentEn),
            contentAr: updateLang(terms.contentAr),
        };

        setTerms(updated);
        await updateTerms(updated as any);
    };

    // --------------------
    // Add section
    // --------------------

    const addSection = async () => {
        if (!terms) return;

        const en: Section = { heading: newSection.headingEn, content: newSection.contentEn, subsections: [] };
        const ar: Section = { heading: newSection.headingAr, content: newSection.contentAr, subsections: [] };

        const updated: TermsItem = {
            ...terms,
            contentEn: { ...terms.contentEn, sections: [...terms.contentEn.sections, en] },
            contentAr: { ...terms.contentAr, sections: [...terms.contentAr.sections, ar] },
        };

        setTerms(updated);
        await updateTerms(updated as any);

        setIsModalOpen(false);
        setNewSection({ headingEn: '', contentEn: '', headingAr: '', contentAr: '' });
    };

    // --------------------
    // Render helpers
    // --------------------

    const renderTextWithBold = (text = '', boldWords: string[] = []) => {
        if (!boldWords.length) return <p className="break-words">{text}</p>;

        let parts: (string | ReactNode)[] = [text];

        boldWords.forEach((word) => {
            parts = parts.flatMap((part) =>
                typeof part === 'string'
                    ? part.split(new RegExp(`(${word})`, 'gi')).map((p, i) =>
                        p.toLowerCase() === word.toLowerCase() ? <strong key={i}>{p}</strong> : p
                    ) as (string | ReactNode)[]
                    : [part]
            );
        });

        return <p className="break-words">{parts}</p>;
    };

    // --------------------
    // Render
    // --------------------

    if (isLoading) return <div>Loading...</div>;
    if (!content) return <div>No terms found</div>;

    return (
        <div className="w-[90%] mx-auto p-6 space-y-6 mb-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">{content.title}</h1>
                <button onClick={() => setIsModalOpen(true)} className="px-3 py-1 bg-primary-400 text-white rounded">
                    Add section
                </button>
            </div>

            {content.sections.map((section, si) => (
                <div key={si} className="border rounded-lg p-4 space-y-3">
                    {editing?.sectionIndex === si && editing.subIndex === undefined ? (
                        <>
                            <input
                                className="w-full border p-2"
                                value={section.heading || ''}
                                onChange={(e) => updateSectionField(si, 'heading', e.target.value)}
                            />
                            <textarea
                                className="w-full border p-2"
                                value={section.content || ''}
                                onChange={(e) => updateSectionField(si, 'content', e.target.value)}
                            />
                            <button
                                className="text-primary-400 text-sm"
                                onClick={async () => {
                                    setEditing(null);
                                    await updateTerms(terms as any);
                                }}
                            >
                                Save
                            </button>
                        </>
                    ) : (
                        <>
                            <div className="flex justify-between">
                                <h2 className="font-semibold">{section.heading}</h2>
                                <div className="flex gap-2">
                                    <button className="text-primary-400 text-sm" onClick={() => setEditing({ sectionIndex: si })}>
                                        <Edit />
                                    </button>
                                    <button className="text-red-600 text-sm" onClick={() => deleteSection(si)}>
                                        <Trash />
                                    </button>
                                </div>
                            </div>
                            {renderTextWithBold(section.content, section.boldWords)}
                        </>
                    )}

                    {section.subsections?.map((sub, subi) => (
                        <div key={subi} className="ml-4 border-l pl-4 space-y-1">
                            {editing?.sectionIndex === si && editing.subIndex === subi ? (
                                <>
                                    <input
                                        className="w-full border p-2"
                                        value={sub.heading || ''}
                                        onChange={(e) => updateSubsectionField(si, subi, 'heading', e.target.value)}
                                    />
                                    <textarea
                                        className="w-full border p-2"
                                        value={sub.content || ''}
                                        onChange={(e) => updateSubsectionField(si, subi, 'content', e.target.value)}
                                    />
                                    <button
                                        className="text-primary-400 text-xs"
                                        onClick={async () => {
                                            setEditing(null);
                                            await updateTerms(terms as any);
                                        }}
                                    >
                                        Save
                                    </button>
                                </>
                            ) : (
                                <>
                                    <div className="flex justify-between">
                                        <h3 className="font-medium">{sub.heading}</h3>
                                        <div className="flex gap-2">
                                            <button
                                                className="text-primary-400 text-xs"
                                                onClick={() => setEditing({ sectionIndex: si, subIndex: subi })}
                                            >
                                                <Edit />
                                            </button>
                                            <button className="text-red-500 text-xs" onClick={() => deleteSubsection(si, subi)}>
                                                <Trash />
                                            </button>
                                        </div>
                                    </div>
                                    <p className="break-words">{sub.content}</p>
                                </>
                            )}
                        </div>
                    ))}
                </div>
            ))}

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md space-y-3">
                        <h2 className="font-semibold">Add new section</h2>

                        <input className="border p-2 w-full" placeholder="Heading EN" value={newSection.headingEn}
                            onChange={(e) => setNewSection({ ...newSection, headingEn: e.target.value })} />
                        <textarea className="border p-2 w-full" placeholder="Content EN" value={newSection.contentEn}
                            onChange={(e) => setNewSection({ ...newSection, contentEn: e.target.value })} />

                        <input className="border p-2 w-full" placeholder="Heading AR" value={newSection.headingAr}
                            onChange={(e) => setNewSection({ ...newSection, headingAr: e.target.value })} />
                        <textarea className="border p-2 w-full" placeholder="Content AR" value={newSection.contentAr}
                            onChange={(e) => setNewSection({ ...newSection, contentAr: e.target.value })} />

                        <div className="flex justify-end gap-2">
                            <button className="border px-3 py-1" onClick={() => setIsModalOpen(false)}>Cancel</button>
                            <button className="bg-primary-400 text-white px-3 py-1" onClick={addSection}>Add</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

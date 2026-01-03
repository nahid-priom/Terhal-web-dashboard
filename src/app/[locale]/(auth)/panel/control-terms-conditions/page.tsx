'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/common/card';
import { Input } from '@/components/common/input';
import { Button } from '@/components/common/button';
import { FloatingTextArea } from '@/components/common/floatingTextArea';


// Data shape compatible with your Terms structure
export type TermSection = {
    heading: string;
    content?: string;
    boldWords?: string[];
    list?: string[];
    subsections?: {
        heading: string;
        content: string;
        list?: string[];
    }[];
};

export default function TermsAdminPage() {
    const [title, setTitle] = useState('TERHAL TERMS OF SERVICE');
    const [sections, setSections] = useState<TermSection[]>([]);

    const addSection = () => {
        setSections(prev => [
            ...prev,
            { heading: '', content: '', subsections: [] },
        ]);
    };

    const updateSection = (index: number, key: keyof TermSection, value: any) => {
        const updated = [...sections];
        // @ts-ignore
        updated[index][key] = value;
        setSections(updated);
    };

    const deleteSection = (index: number) => {
        setSections(prev => prev.filter((_, i) => i !== index));
    };

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <h1 className="text-2xl font-semibold">Terms & Conditions (EN)</h1>

            <Card className="rounded-2xl">
                <CardContent className="p-6 space-y-4">
                    <Input
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        placeholder="Main title"
                    />
                </CardContent>
            </Card>

            {sections.map((section, index) => (
                <Card key={index} className="rounded-2xl">
                    <CardContent className="p-6 space-y-4">
                        <div className="flex justify-between items-center">
                            <h2 className="font-medium">Section {index + 1}</h2>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => deleteSection(index)}
                            >
                                <Trash2 size={18} />
                            </Button>
                        </div>

                        <Input
                            placeholder="Section heading"
                            value={section.heading}
                            onChange={e => updateSection(index, 'heading', e.target.value)}
                        />

                        <FloatingTextArea
                            placeholder="Section content (optional)"
                            rows={4}
                            value={section.content}
                            onChange={e => updateSection(index, 'content', e.target.value)}
                        />
                    </CardContent>
                </Card>
            ))}

            <Button onClick={addSection} className="flex gap-2">
                <Plus size={16} /> Add Section
            </Button>

            {/* Final payload example */}
            <pre className="bg-muted p-4 rounded-xl text-sm overflow-auto">
                {JSON.stringify({
                    en: {
                        title,
                        sections,
                    },
                }, null, 2)}
            </pre>
        </div>
    );
}

'use client';

import React from 'react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogPortal,
  DialogTitle,
} from '@/components/common/dialog';

interface EmployeeDialogProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  isOpen: boolean; // Controlled state for dialog visibility
  onClose: () => void; // Callback to close the dialog
}

export default function EmployeeDialog({
  title,
  description,
  children,
  isOpen,
  onClose,
}: EmployeeDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={isOpen => !isOpen && onClose()}>
      <DialogPortal>
        <DialogContent className="fixed left-1/2 top-1/2 w-[90%] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white p-6 shadow-lg">
          <DialogTitle className="text-xl font-medium">{title}</DialogTitle>
          {description && (
            <DialogDescription className="mt-1 text-sm text-gray-600">
              {description}
            </DialogDescription>
          )}
          <div className="mt-4">{children}</div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
}

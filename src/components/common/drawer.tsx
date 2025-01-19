import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import React from 'react';

interface DrawerProps {
  position?: 'top' | 'bottom' | 'left' | 'right';
  isOpen: boolean;
  onClose: (open: boolean) => void;
  children: ReactNode;
}

const Drawer: React.FC<DrawerProps> = ({
  position = 'right',
  isOpen = false,
  onClose,
  children,
}) => {
  const positionClasses: Record<'top' | 'bottom' | 'left' | 'right', string> = {
    top: 'top-0 left-0 right-0 h-[300px]',
    bottom: 'bottom-0 left-0 right-0 h-[300px]',
    left: 'top-0 left-0 bottom-0 w-full lg:w-2/3 xl:w-1/2 2xl:w-2/6',
    right: 'top-0 right-0 bottom-0 w-full lg:w-2/3 xl:w-1/2 2xl:w-2/6',
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 transition-opacity" />
        <Dialog.Content
          className={`fixed z-50 h-screen bg-white shadow-lg transition-transform ${
            positionClasses[position]
          } data-[state=open]:translate-x-0 ${
            position === 'right'
              ? 'translate-x-full'
              : position === 'left'
                ? '-translate-x-full'
                : position === 'top'
                  ? '-translate-y-full'
                  : 'translate-y-full'
          }`}
        >
          <Dialog.Close className="absolute top-4 ltr:right-4 rtl:left-4">
            <X />
          </Dialog.Close>
          <div className="p-4">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default Drawer;

import React from 'react';
import ReactDOM from 'react-dom';
import ConfirmDialog from '@/components/ui/ConfirmDialog';

interface ConfirmOptions {
  message: string;
  confirmText?: string;
  cancelText?: string;
}

export function confirm(options: ConfirmOptions): Promise<boolean> {
  return new Promise<boolean>((resolve) => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    
    function cleanup() {
      ReactDOM.unmountComponentAtNode(container);
      container.remove();
    }

    function handleConfirm() {
      cleanup();
      resolve(true);
    }

    function handleCancel() {
      cleanup();
      resolve(false);
    }

    ReactDOM.render(
      <ConfirmDialog
        isOpen={true}
        onClose={handleCancel}
        onConfirm={handleConfirm}
        message={options.message}
      />,
      container
    );
  });
}
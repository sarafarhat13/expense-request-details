import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  ModusWcButton,
  ModusWcModal,
  ModusWcSwitch,
  ModusWcTextInput,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react';

/**
 * Props for {@link VendorCodeOverrideModal}.
 */
export interface VendorCodeOverrideModalProps {
  /** Controls whether the modal is open. */
  isOpen: boolean;
  /** Called whenever the modal requests to close (Cancel, close icon, backdrop, Esc). */
  onClose: () => void;
  /** The system-default vendor/employee code shown read-only initially. */
  defaultValue: string;
  /** Called when the user saves. Receives the effective code to apply. */
  onSave: (value: string) => void;
  /** Modal heading. Defaults to "Vendor Code Override". */
  title?: string;
}

/**
 * VendorCodeOverrideModal
 *
 * A reusable "break-glass" dialog that surfaces the system-default vendor/employee
 * code during expense submission and lets the user override it when the default is
 * incorrect for a specific scenario.
 *
 * Goal (Jun 25th UX meeting): increase financial transparency and reduce AP
 * administrative friction by making the defaulted code visible while keeping a
 * controlled mechanism to change it.
 *
 * Built entirely with Modus Web Components (React wrappers).
 */
const VendorCodeOverrideModal: React.FC<VendorCodeOverrideModalProps> = ({
  isOpen,
  onClose,
  defaultValue,
  onSave,
  title = 'Vendor Code Override',
}) => {
  // Local, controlled state for the override behavior.
  const [isOverrideEnabled, setIsOverrideEnabled] = useState(false);
  const [overrideValue, setOverrideValue] = useState(defaultValue);

  // The Modus modal renders a native <dialog> with this id; we drive it
  // imperatively via the native showModal()/close() methods.
  const reactId = useId();
  const modalId = `vendor-code-override-modal-${reactId.replace(/[:]/g, '')}`;

  // Guards against feeding the native dialog "close" event back into onClose
  // while we are the ones programmatically closing it.
  const isProgrammaticClose = useRef(false);

  const getDialog = useCallback(
    () => document.getElementById(modalId) as HTMLDialogElement | null,
    [modalId]
  );

  // Reset local state to a clean starting point each time the modal opens.
  const resetState = useCallback(() => {
    setIsOverrideEnabled(false);
    setOverrideValue(defaultValue);
  }, [defaultValue]);

  // Open/close the underlying native dialog in response to the isOpen prop.
  useEffect(() => {
    const dialog = getDialog();
    if (!dialog) return;

    if (isOpen) {
      resetState();
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      isProgrammaticClose.current = true;
      dialog.close();
    }
  }, [isOpen, getDialog, resetState]);

  // Bridge the native dialog "close" event (close icon, backdrop, Esc key)
  // back to the parent via onClose so React state stays in sync.
  useEffect(() => {
    const dialog = getDialog();
    if (!dialog) return;

    const handleNativeClose = () => {
      if (isProgrammaticClose.current) {
        isProgrammaticClose.current = false;
        return;
      }
      onClose();
    };

    dialog.addEventListener('close', handleNativeClose);
    return () => dialog.removeEventListener('close', handleNativeClose);
  }, [getDialog, onClose]);

  // Toggle the override switch.
  const handleSwitchChange = (e: CustomEvent) => {
    const enabled = (e.detail?.target as HTMLInputElement)?.checked ?? false;
    setIsOverrideEnabled(enabled);
    // When turning override off, snap the editable value back to the default.
    if (!enabled) setOverrideValue(defaultValue);
  };

  // Track edits to the override input.
  const handleInputChange = (e: CustomEvent) => {
    const value = (e.detail?.target as HTMLInputElement)?.value ?? '';
    setOverrideValue(value);
  };

  // Persist: send the override value when enabled, otherwise the default.
  const handleSave = () => {
    const effectiveValue = isOverrideEnabled
      ? overrideValue.trim()
      : defaultValue;
    onSave(effectiveValue);
    onClose();
  };

  // Discard local edits and close.
  const handleCancel = () => {
    resetState();
    onClose();
  };

  const isSaveDisabled = isOverrideEnabled && overrideValue.trim().length === 0;

  return (
    <ModusWcModal
      aria-label={title}
      modalId={modalId}
      backdrop="static"
      position="center"
      showClose={true}>
      {/* Header */}
      <ModusWcTypography slot="header" hierarchy="h2" size="lg" weight="semibold">
        {title}
      </ModusWcTypography>

      {/* Content */}
      <div
        slot="content"
        style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <ModusWcTypography hierarchy="p" size="sm">
          Review the code the system is applying to this expense. Enable an
          override only if the default is incorrect for this specific scenario.
        </ModusWcTypography>

        {/* Read-only default value */}
        <ModusWcTextInput
          label="Default Vendor Code"
          value={defaultValue}
          readOnly={true}
          bordered={true}
          aria-label="Default Vendor Code"
        />

        {/* Enable Override toggle */}
        <ModusWcSwitch
          label="Enable Override"
          value={isOverrideEnabled}
          onInputChange={handleSwitchChange}
          aria-label="Enable Override"
        />

        {/* Override input, active only when the toggle is on */}
        <ModusWcTextInput
          label="Override Vendor Code"
          value={isOverrideEnabled ? overrideValue : ''}
          placeholder="Enter Override Code"
          disabled={!isOverrideEnabled}
          onInputChange={handleInputChange}
          aria-label="Override Vendor Code"
          feedback={
            isSaveDisabled
              ? { level: 'error', message: 'An Override Code Is Required.' }
              : undefined
          }
        />
      </div>

      {/* Footer actions */}
      <div
        slot="footer"
        style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
        <ModusWcButton
          color="secondary"
          variant="outlined"
          onButtonClick={handleCancel}>
          Cancel
        </ModusWcButton>
        <ModusWcButton
          color="primary"
          variant="filled"
          disabled={isSaveDisabled}
          onButtonClick={handleSave}>
          Save
        </ModusWcButton>
      </div>
    </ModusWcModal>
  );
};

export default VendorCodeOverrideModal;

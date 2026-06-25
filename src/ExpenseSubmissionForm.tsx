import React, { useState } from 'react';
import {
  ModusWcButton,
  ModusWcCard,
  ModusWcTextInput,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react';
import VendorCodeOverrideModal from './components/VendorCodeOverrideModal';

/**
 * Example parent: a trimmed-down Expense Submission form that demonstrates how
 * to wire up the VendorCodeOverrideModal.
 *
 * The form owns the vendor code value. The modal is a controlled child:
 *  - `isOpen`      -> driven by local state
 *  - `onClose`     -> flips that state back to false
 *  - `defaultValue`-> the system-default code currently on the expense
 *  - `onSave`      -> receives the (possibly overridden) code to apply
 */
const SYSTEM_DEFAULT_VENDOR_CODE = 'VEND-1254';

const ExpenseSubmissionForm: React.FC = () => {
  const [vendorCode, setVendorCode] = useState(SYSTEM_DEFAULT_VENDOR_CODE);
  const [isOverrideModalOpen, setIsOverrideModalOpen] = useState(false);

  const handleSaveOverride = (newCode: string) => {
    setVendorCode(newCode);
  };

  const isOverridden = vendorCode !== SYSTEM_DEFAULT_VENDOR_CODE;

  return (
    <div
      style={{
        maxWidth: '640px',
        margin: '0 auto',
        padding: '2rem 1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
      }}>
      <ModusWcTypography hierarchy="h1" size="2xl" weight="bold">
        Expense Request Details
      </ModusWcTypography>

      <ModusWcCard>
        <div
          slot="content"
          style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <ModusWcTextInput
            label="Title/Description"
            placeholder="Placeholder"
            value=""
            aria-label="Title/Description"
          />

          <ModusWcTextInput
            label="Total"
            type="text"
            value="$ 200"
            aria-label="Total"
          />

          {/* Vendor code field with the "break-glass" override entry point */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: '0.75rem',
            }}>
            <div style={{ flex: 1 }}>
              <ModusWcTextInput
                label="Vendor Code"
                value={vendorCode}
                readOnly={true}
                aria-label="Vendor Code"
                feedback={
                  isOverridden
                    ? { level: 'warning', message: 'Override Applied.' }
                    : { level: 'info', message: 'System Default.' }
                }
              />
            </div>
            <ModusWcButton
              color="secondary"
              variant="outlined"
              onButtonClick={() => setIsOverrideModalOpen(true)}>
              Override
            </ModusWcButton>
          </div>

          <ModusWcButton color="primary" variant="filled">
            Submit Expense
          </ModusWcButton>
        </div>
      </ModusWcCard>

      <VendorCodeOverrideModal
        isOpen={isOverrideModalOpen}
        onClose={() => setIsOverrideModalOpen(false)}
        defaultValue={SYSTEM_DEFAULT_VENDOR_CODE}
        onSave={handleSaveOverride}
        title="Vendor Code Override"
      />
    </div>
  );
};

export default ExpenseSubmissionForm;

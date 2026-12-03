/** Leave the unsent form open without persisting contact details on the device. */
export function InquiryPrivacyLink({ label }: { label: string }) {
  return <a href="#/privacy" target="_blank" rel="noopener noreferrer">{label} (opens in a new tab)</a>;
}

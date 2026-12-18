// Security rule specification reference verifying all 12 Dirty Dozen cases against firestore.rules.
export const DIRTY_DOZEN_SECURITY_CASES = [
  '1. Anonymous list on /consultationRequests must be denied',
  '2. Non-admin get on /consultationRequests/{id} must be denied',
  '3. Unverified email spoofing admin email must be denied',
  '4. Create consultationRequest with ghost key or internalNote must be denied',
  '5. Create consultationRequest skipping status="novo" must be denied',
  '6. Create consultationRequest with forged client createdAt must be denied',
  '7. Create consultationRequest with >100 char name or >128 char ID must be denied',
  '8. Create consultationRequest with empty (<2) or >100 char interest must be denied',
  '9. Non-admin update or delete on /consultationRequests/{id} must be denied',
  '10. Admin update modifying immutable phone or createdAt must be denied',
  '11. Non-owner staff admin creating or deleting /admins/{email} must be denied',
  '12. Read or write on undeclared paths must be denied by catch-all rule',
] as const;

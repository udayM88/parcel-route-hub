-- Keep the two built-in feedback forms aligned with the supplied DLT-approved
-- wording. The exact DLT template ID remains intentionally unset until the
-- unmasked provider value is supplied.
update public.feedback_surveys
set
  sms_template = 'Thank you for choosing ViaSetu! How was your recent order experience? Share your feedback here: {#var#} -Team ViaSetu',
  version = version + 1,
  updated_at = now()
where slug in ('quick-order-feedback', 'customer-experience')
  and sms_template is distinct from 'Thank you for choosing ViaSetu! How was your recent order experience? Share your feedback here: {#var#} -Team ViaSetu';

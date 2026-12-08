-- Allow feedback links for legacy orders whose booking user is no longer present
-- in auth.users, and for super-admin initiated recipients entered manually.
-- Raw manual phone numbers remain transient; only a masked value is retained here.
alter table public.feedback_invitations
  alter column booking_id drop not null,
  alter column user_id drop not null,
  add column recipient_name text,
  add column recipient_masked text;

alter table public.feedback_invitations
  add constraint feedback_invitations_recipient_name_check
    check (
      recipient_name is null
      or length(btrim(recipient_name)) between 1 and 120
    ),
  add constraint feedback_invitations_recipient_masked_check
    check (
      recipient_masked is null
      or length(recipient_masked) between 3 and 40
    ),
  add constraint feedback_invitations_context_check
    check (
      booking_id is not null
      or (
        booking_id is null
        and user_id is null
        and recipient_name is not null
        and recipient_masked is not null
      )
    );

alter table public.feedback_deliveries
  alter column booking_id drop not null,
  alter column user_id drop not null;

alter table public.feedback_responses
  drop constraint if exists feedback_responses_context_check;

alter table public.feedback_responses
  add constraint feedback_responses_context_check
  check (
    invitation_id is not null
    or (
      invitation_id is null
      and booking_id is null
      and source = 'shared'
    )
  );

grant select (recipient_name)
  on table public.feedback_invitations to authenticated;

comment on table public.feedback_invitations is
  'Single-use feedback invitations for saved orders or manually entered recipients. Only token hashes and masked manual contacts are stored.';
comment on column public.feedback_invitations.user_id is
  'Optional auth user snapshot. booking_id is authoritative for order-linked invitations.';
comment on column public.feedback_invitations.recipient_name is
  'Display name for a manually entered recipient; null for order-linked invitations.';
comment on column public.feedback_invitations.recipient_masked is
  'Masked contact for a manually entered recipient. The raw phone is never stored in this table.';
comment on constraint feedback_responses_context_check on public.feedback_responses is
  'Invited responses require an invitation; manual invitations may have no booking. Shared responses retain neither reference.';

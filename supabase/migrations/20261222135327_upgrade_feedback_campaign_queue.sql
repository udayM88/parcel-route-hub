-- Durable, auditable feedback campaign queue.
-- Raw phone numbers and email addresses deliberately remain outside this table.

alter table public.feedback_campaigns
  drop constraint if exists feedback_campaigns_requested_count_check,
  drop constraint if exists feedback_campaigns_status_check;

alter table public.feedback_campaigns
  alter column requested_count type integer using requested_count::integer,
  alter column sent_count type integer using sent_count::integer,
  alter column failed_count type integer using failed_count::integer,
  alter column skipped_count type integer using skipped_count::integer,
  alter column status set default 'queued';

alter table public.feedback_campaigns
  add column batch_size smallint not null default 25,
  add column processing_started_at timestamptz,
  add column updated_at timestamptz not null default now(),
  add constraint feedback_campaigns_requested_count_check
    check (requested_count between 1 and 1000),
  add constraint feedback_campaigns_batch_size_check
    check (batch_size between 1 and 25),
  add constraint feedback_campaigns_status_check
    check (status in ('queued', 'sending', 'completed', 'partial', 'failed', 'cancelled'));

alter table public.feedback_invitations
  add column opened_at timestamptz,
  add column last_opened_at timestamptz,
  add column open_count integer not null default 0
    check (open_count >= 0);

alter table public.feedback_deliveries
  add column provider_request_id text,
  add column provider_status text not null default 'pending',
  add column provider_status_description text,
  add column status_checked_at timestamptz,
  add column delivered_at timestamptz,
  add constraint feedback_deliveries_provider_status_check
    check (provider_status in ('pending', 'accepted', 'delivered', 'failed', 'unknown'));

update public.feedback_deliveries
set provider_status = case
  when status = 'sent' then 'accepted'
  when status = 'failed' then 'failed'
  else 'pending'
end;

create table public.feedback_campaign_recipients (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.feedback_campaigns(id) on delete restrict,
  survey_id uuid not null references public.feedback_surveys(id) on delete restrict,
  booking_id uuid not null references public.bookings(id) on delete restrict,
  invitation_id uuid references public.feedback_invitations(id) on delete restrict,
  recipient_name text not null check (length(btrim(recipient_name)) between 1 and 120),
  recipient_masked text not null check (length(recipient_masked) between 3 and 160),
  order_reference text not null check (length(order_reference) between 1 and 40),
  channels text[] not null check (
    cardinality(channels) between 1 and 2
    and channels <@ array['sms', 'email']::text[]
  ),
  status text not null default 'pending'
    check (status in ('pending', 'processing', 'sent', 'partial', 'failed', 'skipped')),
  attempt_count smallint not null default 0 check (attempt_count between 0 and 10),
  last_error text,
  available_at timestamptz not null default now(),
  locked_at timestamptz,
  started_at timestamptz,
  processed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (campaign_id, booking_id)
);

create index feedback_campaign_recipients_claim_idx
  on public.feedback_campaign_recipients (campaign_id, status, available_at, created_at)
  where status in ('pending', 'processing');
create index feedback_campaign_recipients_invitation_idx
  on public.feedback_campaign_recipients (invitation_id)
  where invitation_id is not null;
create index feedback_deliveries_campaign_provider_idx
  on public.feedback_deliveries (campaign_id, channel, provider_status, created_at desc)
  where campaign_id is not null;
create index feedback_invitations_opened_idx
  on public.feedback_invitations (survey_id, opened_at desc)
  where opened_at is not null;

alter table public.feedback_campaign_recipients enable row level security;

create policy "Admins can read feedback campaign recipients"
  on public.feedback_campaign_recipients for select to authenticated
  using ((select public.is_admin((select auth.uid()))));

revoke all on table public.feedback_campaign_recipients from anon, authenticated;
grant select on table public.feedback_campaign_recipients to authenticated;
grant select (opened_at, last_opened_at, open_count)
  on table public.feedback_invitations to authenticated;
grant select (
  provider_request_id,
  provider_status,
  provider_status_description,
  status_checked_at,
  delivered_at
) on table public.feedback_deliveries to authenticated;

create or replace function public.claim_feedback_campaign_batch(
  p_campaign_id uuid,
  p_batch_size integer default 25
)
returns setof public.feedback_campaign_recipients
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_batch_size < 1 or p_batch_size > 25 then
    raise exception 'invalid_feedback_campaign_batch_size';
  end if;

  -- A worker that disappeared before completing its update can be retried.
  update public.feedback_campaign_recipients
  set status = 'pending',
      locked_at = null,
      available_at = now(),
      updated_at = now(),
      last_error = coalesce(last_error, 'Recovered after an interrupted worker')
  where campaign_id = p_campaign_id
    and status = 'processing'
    and locked_at < now() - interval '15 minutes'
    and attempt_count < 10;

  return query
  with candidates as (
    select id
    from public.feedback_campaign_recipients
    where campaign_id = p_campaign_id
      and status = 'pending'
      and available_at <= now()
      and attempt_count < 10
    order by created_at, id
    for update skip locked
    limit p_batch_size
  )
  update public.feedback_campaign_recipients as recipient
  set status = 'processing',
      locked_at = now(),
      started_at = coalesce(recipient.started_at, now()),
      attempt_count = recipient.attempt_count + 1,
      updated_at = now()
  from candidates
  where recipient.id = candidates.id
  returning recipient.*;
end;
$$;

create or replace function public.refresh_feedback_campaign_counts(
  p_campaign_id uuid
)
returns public.feedback_campaigns
language plpgsql
security definer
set search_path = ''
as $$
declare
  result public.feedback_campaigns;
begin
  with totals as (
    select
      count(*)::integer as queued_total,
      count(*) filter (where status in ('pending', 'processing'))::integer as active,
      count(*) filter (where status in ('sent', 'partial'))::integer as successful,
      count(*) filter (where status = 'failed')::integer as failed,
      count(*) filter (where status = 'skipped')::integer as skipped
    from public.feedback_campaign_recipients
    where campaign_id = p_campaign_id
  )
  update public.feedback_campaigns as campaign
  set sent_count = totals.successful,
      failed_count = totals.failed,
      skipped_count = greatest(campaign.requested_count - totals.queued_total, 0) + totals.skipped,
      status = case
        when totals.active > 0 then 'sending'
        when totals.successful > 0 and totals.failed = 0
          and greatest(campaign.requested_count - totals.queued_total, 0) + totals.skipped = 0
          then 'completed'
        when totals.successful > 0 then 'partial'
        else 'failed'
      end,
      processing_started_at = coalesce(campaign.processing_started_at, now()),
      completed_at = case when totals.active = 0 then coalesce(campaign.completed_at, now()) else null end,
      updated_at = now()
  from totals
  where campaign.id = p_campaign_id
  returning campaign.* into result;

  return result;
end;
$$;

create or replace function public.record_feedback_invitation_open(
  p_invitation_id uuid
)
returns table (opened_at timestamptz, last_opened_at timestamptz, open_count integer)
language sql
security definer
set search_path = ''
as $$
  update public.feedback_invitations
  set opened_at = coalesce(feedback_invitations.opened_at, now()),
      last_opened_at = now(),
      open_count = feedback_invitations.open_count + 1
  where id = p_invitation_id
  returning feedback_invitations.opened_at,
            feedback_invitations.last_opened_at,
            feedback_invitations.open_count;
$$;

revoke all on function public.claim_feedback_campaign_batch(uuid, integer) from public, anon, authenticated;
revoke all on function public.refresh_feedback_campaign_counts(uuid) from public, anon, authenticated;
revoke all on function public.record_feedback_invitation_open(uuid) from public, anon, authenticated;
grant execute on function public.claim_feedback_campaign_batch(uuid, integer) to service_role;
grant execute on function public.refresh_feedback_campaign_counts(uuid) to service_role;
grant execute on function public.record_feedback_invitation_open(uuid) to service_role;

comment on table public.feedback_campaign_recipients is
  'Durable campaign work queue and recipient-level reporting snapshots. Raw contact values are never stored here.';
comment on function public.claim_feedback_campaign_batch(uuid, integer) is
  'Atomically claims at most 25 recipients with SKIP LOCKED for safe campaign workers.';
comment on column public.feedback_deliveries.provider_status is
  'Provider lifecycle separate from local acceptance: pending, accepted, delivered, failed, or unknown.';

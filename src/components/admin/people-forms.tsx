"use client";

import { saveCreator } from "@/app/admin/creators/actions";
import { savePartner } from "@/app/admin/partners/actions";
import { saveProfile } from "@/app/admin/users/profile-actions";
import { ContactFields } from "@/components/admin/contact-fields";
import { DateInput, named, Select, TextArea, TextInput } from "@/components/admin/inputs";
import { RecordForm } from "@/components/admin/record-form";
import type { Person } from "@/lib/server/studio/clients";
import { type Kind, KINDS, LIMITS as CLIENT, type Stage } from "@/lib/studio/clients";
import { AVAILABILITIES, type Availability, CREATOR_STATUSES, type CreatorStatus, PARTNER_STATUSES, PEOPLE_LIMITS as LIMITS } from "@/lib/studio/people";

const wide = "sm:col-span-2";

type Partner = { id: string; version: number; name: string; kind: Kind; stage: Stage; website: string | null; country: string | null; summary: string | null; ownerId: string | null; profile: { category: string | null; location: string | null; services: string | null; startedOn: string | null } };

export function PartnerForm({ partner, owners, defaultOwner = "" }: { partner?: Partner; owners: Person[]; defaultOwner?: string }) {
  return (
    <RecordForm name={partner ? "Edit partner" : "Add partner"} action={savePartner} id={partner?.id} version={partner?.version} submit={partner ? "Save changes" : "Add partner"} cancelHref={partner ? `/admin/partners/${partner.id}` : "/admin/partners"}>
      {(errors) => (
        <>
          <TextInput name="name" label="Name" required max={CLIENT.name} value={partner?.name} error={errors.name} className={wide} />
          <Select name="kind" label="Type" required options={KINDS} value={partner?.kind ?? "COMPANY"} error={errors.kind} />
          <Select name="stage" label="Status" required options={PARTNER_STATUSES} value={partner?.stage ?? "LEAD"} error={errors.stage} />
          <TextInput name="category" label="Category" hint="For example, audio studio or legal." max={LIMITS.short} value={partner?.profile.category} error={errors.category} />
          <Select name="ownerId" label="Looked after by" options={named(owners)} none="Nobody" value={partner ? partner.ownerId : defaultOwner} error={errors.ownerId} />
          <TextInput name="website" label="Website" inputMode="url" max={CLIENT.website} value={partner?.website} error={errors.website} />
          <DateInput name="startedOn" label="Working together since" value={partner?.profile.startedOn} error={errors.startedOn} />
          <TextInput name="location" label="City or region" max={LIMITS.short} value={partner?.profile.location} error={errors.location} />
          <TextInput name="country" label="Country" max={CLIENT.country} value={partner?.country} error={errors.country} />
          <TextArea name="services" label="Services and areas of collaboration" max={LIMITS.text} value={partner?.profile.services} error={errors.services} className={wide} />
          <TextArea name="summary" label="Summary" hint="For the team only. Dated notes can be added on their page." max={CLIENT.summary} value={partner?.summary} error={errors.summary} className={wide} />
          {!partner && (
            <fieldset className={wide}>
              <legend className="text-display-sm">Main contact</legend>
              <p className="mt-2 text-fg-muted">Optional. If you fill in any of it, a name is needed. You can add more people later.</p>
              <ContactFields prefix="contact." errors={errors} nameOptional />
            </fieldset>
          )}
        </>
      )}
    </RecordForm>
  );
}

type Creator = { id: string; version: number; name: string; specialty: string; status: CreatorStatus; availability: Availability | null; email: string | null; phone: string | null; country: string | null; links: string[]; skills: string | null; notes: string | null };

export function CreatorForm({ creator }: { creator?: Creator }) {
  return (
    <RecordForm name={creator ? "Edit creator" : "Add creator"} action={saveCreator} id={creator?.id} version={creator?.version} submit={creator ? "Save changes" : "Add creator"} cancelHref={creator ? `/admin/creators/${creator.id}` : "/admin/creators"}>
      {(errors) => (
        <>
          <TextInput name="name" label="Name" required max={LIMITS.name} value={creator?.name} error={errors.name} />
          <TextInput name="specialty" label="Specialty" required hint="For example, photographer." max={LIMITS.short} value={creator?.specialty} error={errors.specialty} />
          <Select name="status" label="Status" required options={CREATOR_STATUSES} value={creator?.status ?? "PROSPECT"} error={errors.status} />
          <Select name="availability" label="Availability" options={AVAILABILITIES} none="Not known" value={creator?.availability} error={errors.availability} />
          <TextInput name="email" label="Email" type="email" max={LIMITS.email} value={creator?.email} error={errors.email} />
          <TextInput name="phone" label="Phone" type="tel" max={LIMITS.phone} value={creator?.phone} error={errors.phone} />
          <TextInput name="country" label="Country" max={LIMITS.short} value={creator?.country} error={errors.country} className={wide} />
          <TextArea name="links" label="Portfolio and social links" hint={`One on each line, up to ${LIMITS.links}.`} max={LIMITS.linkText} value={creator?.links.join("\n")} error={errors.links} className={wide} />
          <TextArea name="skills" label="Skills and services" max={LIMITS.text} value={creator?.skills} error={errors.skills} className={wide} />
          <TextArea name="notes" label="Internal notes" hint="Shown only to people who can manage creators." max={LIMITS.notes} value={creator?.notes} error={errors.notes} className={wide} />
        </>
      )}
    </RecordForm>
  );
}

type Profile = { version: number; department: string | null; jobTitle: string | null; responsibilities: string | null; phone: string | null; joinedOn: string | null; about: string | null; notes: string | null };

export function TeamProfileForm({ id, profile }: { id: string; profile: Profile }) {
  return (
    <RecordForm name="Edit work details" action={saveProfile} id={id} version={profile.version} submit="Save changes" cancelHref={`/admin/users/${id}`}>
      {(errors) => (
        <>
          <TextInput name="jobTitle" label="Job title" max={LIMITS.short} value={profile.jobTitle} error={errors.jobTitle} />
          <TextInput name="department" label="Department or area" max={LIMITS.short} value={profile.department} error={errors.department} />
          <TextInput name="phone" label="Work phone" type="tel" max={LIMITS.phone} value={profile.phone} error={errors.phone} />
          <DateInput name="joinedOn" label="Joined on" value={profile.joinedOn} error={errors.joinedOn} />
          <TextArea name="responsibilities" label="Responsibilities" max={LIMITS.text} value={profile.responsibilities} error={errors.responsibilities} className={wide} />
          <TextArea name="about" label="About" hint="Everyone who can see the Team page can read this." max={LIMITS.text} value={profile.about} error={errors.about} className={wide} />
          <TextArea name="notes" label="Internal notes" hint="Shown only to people who can manage accounts." max={LIMITS.notes} value={profile.notes} error={errors.notes} className={wide} />
        </>
      )}
    </RecordForm>
  );
}

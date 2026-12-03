import { fieldProjects, fieldTypes } from '../fixtures/field';
import { consentIssues, MAX_PHOTOS, MAX_PHOTO_BYTES } from './capture';
import type { LocalRecord } from './storage';

/** Capture completeness only. Identity, real references and authorization are server gates. */
export function captureIssues(record: LocalRecord, today: string): string[] {
  const issues: string[] = [];
  const data = record.data;
  if (record.training ? !data.project.trim() : !(fieldProjects as readonly string[]).includes(data.project)) issues.push('Choose a practice project or business.');
  if (!['Education', 'Basic human needs', 'Job creation'].includes(data.pillar)) issues.push('Choose a pillar.');
  if (!(fieldTypes as readonly string[]).includes(data.entryType)) issues.push('Choose a supported entry type.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date) || Number.isNaN(Date.parse(data.date)) || new Date(data.date).toISOString().slice(0, 10) !== data.date) issues.push('Enter a valid observation date.');
  function metric(value: string, label: string, required: boolean, integer = false) {
    if (!value.trim()) { if (required) issues.push(`Enter ${label}.`); return; }
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed < 0 || (integer && !Number.isSafeInteger(parsed))) issues.push(`Enter ${label} as a nonnegative ${integer ? 'whole number' : 'number'}.`);
  }
  if (data.entryType === 'people served') metric(data.peopleServed, 'people served', true, true);
  if (data.entryType === 'visit') metric(data.hours, 'visit hours', false);
  if (data.entryType === 'business metrics') {
    metric(data.employees, 'employees', true, true); metric(data.hours, 'hours', true); metric(data.monthlyRevenue, 'monthly revenue', true);
    if (!['SBD', 'USD'].includes(data.currency)) issues.push('Choose the revenue currency.');
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(data.reportingPeriod)) issues.push('Choose a valid reporting month.');
  }
  const location = record.location;
  if (!location || location.status !== 'captured' || !Number.isFinite(location.latitude) || Math.abs(location.latitude) > 90 || !Number.isFinite(location.longitude) || Math.abs(location.longitude) > 180 || !Number.isFinite(location.accuracy) || location.accuracy < 0 || Number.isNaN(Date.parse(location.capturedAt))) issues.push('Capture a valid GPS location; unresolved drafts can still be saved.');
  const photos = record.photos ?? [];
  if (photos.length > MAX_PHOTOS || new Set(photos.map(photo => photo.id)).size !== photos.length || photos.some(photo => !(photo.blob instanceof Blob) || photo.blob.type !== 'image/jpeg' || photo.blob.size === 0 || photo.blob.size > MAX_PHOTO_BYTES || !Number.isInteger(photo.width) || !Number.isInteger(photo.height) || photo.width < 1 || photo.height < 1 || Math.max(photo.width, photo.height) > 1280)) issues.push('One or more photos need to be reattached and compressed.');
  if (data.entryType === 'story' || photos.length) issues.push(...consentIssues(data.consents, record.consentEvidence ?? [], record.peopleComplete ?? false, today));
  if (record.conflictOf) issues.push('Both edit versions are preserved. Staff conflict resolution is required before delivery.');
  return issues;
}

import type { Field } from 'payload';

// Small helpers so collection/global definitions stay readable.
// Labels are in Ukrainian because the agency works in the Ukrainian admin UI.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Opts = Record<string, any>;

export const text = (name: string, label: string, opts: Opts = {}): Field =>
  ({ name, label, type: 'text', localized: true, ...opts }) as Field;

export const area = (name: string, label: string, opts: Opts = {}): Field =>
  ({ name, label, type: 'textarea', localized: true, ...opts }) as Field;

export const image = (name: string, label: string, description?: string): Field => ({
  name,
  label,
  type: 'upload',
  relationTo: 'media',
  admin: description ? { description } : undefined,
});

/** A repeatable list of "title + text" items, e.g. steps or values. */
export const items = (name: string, label: string, opts: { min?: number; max?: number; description?: string } = {}): Field => ({
  name,
  label,
  type: 'array',
  localized: true,
  minRows: opts.min,
  maxRows: opts.max,
  admin: { description: opts.description, initCollapsed: true },
  labels: { singular: 'Пункт', plural: 'Пункти' },
  fields: [
    { name: 'title', label: 'Заголовок', type: 'text', required: true },
    { name: 'text', label: 'Текст', type: 'textarea' },
  ],
});

export const order: Field = {
  name: 'order',
  label: 'Порядок',
  type: 'number',
  defaultValue: 0,
  admin: { position: 'sidebar', description: 'Менше число — вище в списку' },
};

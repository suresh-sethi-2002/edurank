"use client";

import { useActionState, useState, type ReactNode } from "react";
import { maxFooterGroups, maxPageSections, maxSiteLinks, type SiteContent, type SiteLink } from "@/lib/site-content";
import type { SiteContentState } from "./actions";

type SaveAction = (state: SiteContentState, formData: FormData) => Promise<SiteContentState>;
type EditorProps<T> = { initial: T; action: SaveAction };

function swap<T>(items: T[], index: number, direction: -1 | 1) {
  const result = [...items];
  const next = index + direction;
  [result[index], result[next]] = [result[next], result[index]];
  return result;
}

function replace<T>(items: T[], index: number, value: T) {
  return items.map((item, position) => position === index ? value : item);
}

function RowActions({ index, count, name, move, remove }: {
  index: number; count: number; name: string; move: (direction: -1 | 1) => void; remove: () => void;
}) {
  return <div className="site-editor-row-actions">
    <button type="button" className="btn btn-outline" aria-label={`Move ${name} up`} disabled={index === 0} onClick={() => move(-1)}>Up</button>
    <button type="button" className="btn btn-outline" aria-label={`Move ${name} down`} disabled={index === count - 1} onClick={() => move(1)}>Down</button>
    <button type="button" className="btn site-editor-remove" aria-label={`Remove ${name}`} onClick={remove}>Remove</button>
  </div>;
}

function Field({ label, value, change, maxLength = 120, placeholder, required = false, multiline = false }: {
  label: string; value: string; change: (value: string) => void; maxLength?: number;
  placeholder?: string; required?: boolean; multiline?: boolean;
}) {
  return <label className="form-field"><span>{label}</span>
    {multiline ? <textarea className="form-textarea" rows={5} value={value} maxLength={maxLength} placeholder={placeholder}
      required={required} onChange={(event) => change(event.target.value)} />
      : <input className="form-input" value={value} maxLength={maxLength} placeholder={placeholder}
        required={required} onChange={(event) => change(event.target.value)} />}
  </label>;
}

function LinksEditor({ links, change }: { links: SiteLink[]; change: (links: SiteLink[]) => void }) {
  return <div className="site-editor-list">
    {links.map((link, index) => <div className="site-editor-link-row" key={index}>
      <Field label={`Link ${index + 1} text`} value={link.label} required change={(label) => change(replace(links, index, { ...link, label }))} />
      <Field label={`Link ${index + 1} destination`} value={link.href} maxLength={2048} placeholder="/about or https://…" required
        change={(href) => change(replace(links, index, { ...link, href }))} />
      <RowActions index={index} count={links.length} name={`link ${index + 1}`} move={(direction) => change(swap(links, index, direction))}
        remove={() => change(links.filter((_, position) => position !== index))} />
    </div>)}
    <button type="button" className="btn btn-outline site-editor-add" disabled={links.length >= maxSiteLinks}
      onClick={() => change([...links, { label: "", href: "" }])}>Add link</button>
  </div>;
}

function BrandEditor({ brand, change }: { brand: SiteContent["header"]["brand"]; change: (brand: SiteContent["header"]["brand"]) => void }) {
  return <fieldset className="site-editor-panel">
    <legend>Brand</legend>
    <div className="site-editor-columns">
      <Field label="Brand name" value={brand.name} required change={(name) => change({ ...brand, name })} />
      <Field label="Brand link" value={brand.href} maxLength={2048} required change={(href) => change({ ...brand, href })} />
      <Field label="Logo URL (optional)" value={brand.logoUrl} maxLength={2048} placeholder="/uploads/logo.png or https://…"
        change={(logoUrl) => change({ ...brand, logoUrl })} />
    </div>
    <p className="muted">Clear the logo URL to show the brand name as text.</p>
  </fieldset>;
}

function EditorForm({ action, value, children }: { action: SaveAction; value: SiteContent[keyof SiteContent]; children: ReactNode }) {
  const [state, submit, pending] = useActionState(action, null);

  return <form action={submit} className="site-editor">
    <input type="hidden" name="content" value={JSON.stringify(value)} />
    <fieldset className="site-editor-fields" disabled={pending}>
      {children}
      {state && <p role="alert" className="auth-error">{state.error}</p>}
      <button type="submit" className="btn btn-primary site-editor-add">{pending ? "Saving…" : "Save changes"}</button>
    </fieldset>
  </form>;
}

export function HeaderEditor({ initial, action }: EditorProps<SiteContent["header"]>) {
  const [value, setValue] = useState(initial);
  return <EditorForm action={action} value={value}>
    <BrandEditor brand={value.brand} change={(brand) => setValue({ ...value, brand })} />
    <fieldset className="site-editor-panel">
      <legend>Header menu links</legend>
      <LinksEditor links={value.links} change={(links) => setValue({ ...value, links })} />
    </fieldset>
  </EditorForm>;
}

export function FooterEditor({ initial, action }: EditorProps<SiteContent["footer"]>) {
  const [value, setValue] = useState(initial);
  return <EditorForm action={action} value={value}>
    <BrandEditor brand={value.brand} change={(brand) => setValue({ ...value, brand })} />
    <fieldset className="site-editor-panel">
      <legend>Footer text and credit</legend>
      <div className="site-editor-columns">
        <Field label="Description" value={value.description} maxLength={500} change={(description) => setValue({ ...value, description })} />
        <Field label="Copyright text" value={value.copyright} maxLength={300} change={(copyright) => setValue({ ...value, copyright })} />
        <Field label="Bottom text" value={value.bottomText} maxLength={300} change={(bottomText) => setValue({ ...value, bottomText })} />
        <Field label="Credit name" value={value.creditText} change={(creditText) => setValue({ ...value, creditText })} />
        <Field label="Credit link (optional)" value={value.creditHref} maxLength={2048} change={(creditHref) => setValue({ ...value, creditHref })} />
      </div>
    </fieldset>
    {value.groups.map((group, index) => <fieldset className="site-editor-panel" key={index}>
      <legend>Footer column {index + 1}</legend>
      <Field label="Column heading" value={group.heading} required
        change={(heading) => setValue({ ...value, groups: replace(value.groups, index, { ...group, heading }) })} />
      <RowActions index={index} count={value.groups.length} name={`column ${index + 1}`}
        move={(direction) => setValue({ ...value, groups: swap(value.groups, index, direction) })}
        remove={() => setValue({ ...value, groups: value.groups.filter((_, position) => position !== index) })} />
      <LinksEditor links={group.links} change={(links) => setValue({ ...value, groups: replace(value.groups, index, { ...group, links }) })} />
    </fieldset>)}
    <button type="button" className="btn btn-outline site-editor-add" disabled={value.groups.length >= maxFooterGroups}
      onClick={() => setValue({ ...value, groups: [...value.groups, { heading: "", links: [] }] })}>Add footer column</button>
  </EditorForm>;
}

export function PageEditor({ initial, action }: EditorProps<SiteContent["about"] | SiteContent["terms"]>) {
  const [value, setValue] = useState(initial);
  return <EditorForm action={action} value={value}>
    <Field label="Page title" value={value.title} required change={(title) => setValue({ ...value, title })} />
    {value.sections.map((section, index) => <fieldset className="site-editor-panel" key={index}>
      <legend>Content section {index + 1}</legend>
      <Field label="Heading (optional)" value={section.heading}
        change={(heading) => setValue({ ...value, sections: replace(value.sections, index, { ...section, heading }) })} />
      <Field label="Section text" value={section.body} maxLength={5000} multiline
        change={(body) => setValue({ ...value, sections: replace(value.sections, index, { ...section, body }) })} />
      <RowActions index={index} count={value.sections.length} name={`section ${index + 1}`}
        move={(direction) => setValue({ ...value, sections: swap(value.sections, index, direction) })}
        remove={() => setValue({ ...value, sections: value.sections.filter((_, position) => position !== index) })} />
    </fieldset>)}
    <button type="button" className="btn btn-outline site-editor-add" disabled={value.sections.length >= maxPageSections}
      onClick={() => setValue({ ...value, sections: [...value.sections, { heading: "", body: "" }] })}>Add content section</button>
    {"advertisingTerms" in value && <fieldset className="site-editor-panel">
      <legend>Advertising terms</legend>
      <Field label="Advertising terms text" value={value.advertisingTerms} multiline maxLength={5000}
        change={(advertisingTerms) => setValue({ ...value, advertisingTerms })} />
    </fieldset>}
    <fieldset className="site-editor-panel">
      <legend>Page links</legend>
      <LinksEditor links={value.links} change={(links) => setValue({ ...value, links })} />
    </fieldset>
  </EditorForm>;
}

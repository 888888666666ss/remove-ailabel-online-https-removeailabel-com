// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.
//
// The site's to write and extend: the starter ships it empty.

/** Every string the site's code uses, in the primary language. */
const primary = {
  "damaged": "The image data is damaged and may not display. The GPS check still works, but it won’t repair the image.",
  "source": "Source",
  "twins": "Matching landscapes with a pin only on the first",
  "guideQuestions": "Sharing photos on iPhone",
  "faq": "Photo GPS questions",
  "needed": "Choose a JPEG to remove GPS",
  "photo": "Choose one JPEG photo",
  "choose": "Choose JPEG",
  "drop": "or drop one photo here",
  "run": "Remove EXIF GPS",
  "check": "Check unchanged copy",
  "gps": "EXIF GPS",
  "found": "Found",
  "missing": "Not detected",
  "unchanged": "Unchanged copy",
  "none": "No EXIF GPS detected in",
  "noChange": "No GPS detected. The copy is unchanged.",
  "bad": "Could not read this JPEG safely. Choose a complete JPEG with standard EXIF data.",
  "single": "Choose just one JPEG at a time.",
  "load": "The JPEG reader could not load. Check your connection and try again.",
  "unsafe": "The copy could not be verified. Try again or choose another photo.",
  "cancel": "Cancel",
  "again": "Choose another JPEG",
  "read": "Reading original",
  "work": "Re-reading the copy",
  "done": "Copy: EXIF GPS not detected",
  "save": "Download JPEG copy",
  "remove": "Removed",
  "directory": "GPS directory",
  "maker": "Camera maker",
  "original": "Original",
  "copy": "Copy",
  "orient": "Orientation",
  "model": "Camera",
  "date": "Capture time",
  "pixels": "Dimensions",
  "same": "Retained",
  "untested": "Unchecked: XMP location data and clues in the picture itself.",
  "sample": "Sample JPEG with example coordinates",
  "sampleAlt": "A lakeside cabin below mountains",
  "try": "Try this sample",
  "feedback": "Send feedback",
  "skip": "Skip to content",
  "credit": "Made with ShipSite.ai",
  "brand": "Remove Ailabel Online",
  "ready": "GPS found in",
  "retry": "Try again",
  "file": "photo-cleaned.jpg",
  // toolStart: "Start",
  // toolErrorTooLarge: "This file is over {limit}. Trim it or pick a smaller one.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
export const contactWords={email:'Reply email',message:'Message',submit:'Send message',sending:'Sending…',done:'Your message was saved for the site owner.',failed:'Your message was not saved. Check your connection and try again.',hint:'Leave out photos and coordinates.',tool:'Remove GPS from a photo'};

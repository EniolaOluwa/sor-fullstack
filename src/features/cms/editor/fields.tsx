"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import type { WebsiteMediaItem } from "@/lib/website/media";
import type { JsonSchema } from "@/lib/website/json-schema";
import MediaPicker from "./MediaPicker";
import styles from "./fields.module.css";

type Path = (string | number)[];

export function pathKeyOf(path: Path): string {
  return path.map(String).join(".");
}

export function updateAtPath<T>(
  root: T,
  path: Path,
  value: unknown,
): T {
  if (path.length === 0) return value as T;
  const [head, ...rest] = path;
  if (typeof head === "number") {
    const current = Array.isArray(root) ? [...root] : [];
    current[head] = updateAtPath(current[head], rest, value);
    return current as unknown as T;
  }
  const current =
    root && typeof root === "object" && !Array.isArray(root)
      ? { ...(root as Record<string, unknown>) }
      : {};
  current[head] = updateAtPath(current[head], rest, value);
  return current as unknown as T;
}

/* -------------------------------------------------------------------------- */
/* Schema helpers                                                              */
/* -------------------------------------------------------------------------- */

export function unwrapSchema(schema: JsonSchema): {
  core: JsonSchema;
  nullable: boolean;
} {
  if (schema.anyOf) {
    const nonNull = schema.anyOf.find((part) => part.type !== "null");
    if (nonNull) return { core: nonNull, nullable: true };
  }
  if (Array.isArray(schema.type) && schema.type.includes("null")) {
    const type = schema.type.find((part) => part !== "null");
    return { core: { ...schema, type }, nullable: true };
  }
  return { core: schema, nullable: false };
}

function schemaType(schema: JsonSchema): string | null {
  if (schema.enum) return "string";
  if (schema.properties) return "object";
  if (typeof schema.type === "string") return schema.type;
  if (Array.isArray(schema.type)) {
    return schema.type.find((part) => part !== "null") ?? null;
  }
  return null;
}

function isImageSchema(schema: JsonSchema): boolean {
  const keys = Object.keys(schema.properties ?? {});
  return (
    keys.includes("src") &&
    keys.includes("alt") &&
    keys.every((key) => ["src", "alt", "publicId"].includes(key))
  );
}

function emptyFromSchema(schema: JsonSchema): unknown {
  const { core, nullable } = unwrapSchema(schema);
  if (nullable) return null;
  if (isImageSchema(core)) return { src: "", alt: "" };

  const type = schemaType(core);
  if (type === "object") {
    const output: Record<string, unknown> = {};
    for (const [key, property] of Object.entries(core.properties ?? {})) {
      if (key === "publicId") continue;
      output[key] = emptyFromSchema(property);
    }
    return output;
  }
  if (type === "array") return [];
  if (type === "boolean") return false;
  if (type === "number") {
    return typeof core.default === "number" ? core.default : 0;
  }
  if (type === "string") {
    if (core.enum && core.enum.length > 0) return core.enum[0];
    return "";
  }
  return null;
}

/* -------------------------------------------------------------------------- */
/* Labels                                                                      */
/* -------------------------------------------------------------------------- */

const LABEL_OVERRIDES: Record<string, string> = {
  eyebrow: "Eyebrow label",
  titleLead: "Title (bold line)",
  titleTail: "Title (light line)",
  headingLead: "Headline (bold)",
  headingTail: "Headline (light)",
  headingEmphasis: "Emphasised word",
  subline: "Subheadline",
  body: "Body copy",
  blurb: "Footer blurb",
  lead: "Lead paragraph",
  alt: "Alt text",
  src: "Image URL",
  publicId: "Cloudinary ID",
  href: "Link URL",
  image: "Image",
  imagePosition: "Image crop position",
  mainImage: "Main image",
  communityImage: "Small overlay image",
  youtubeId: "YouTube video ID",
  watchUrl: "Watch link",
  poster: "Poster image",
  cta: "Call to action",
  primaryCta: "Primary button",
  secondary: "Secondary action",
  primary: "Primary action",
  review: "Footer review link",
  contentReady: "Allow search engines to index this site",
  meta: "Page metadata",
  title: "Title",
  description: "Description",
  serviceTimes: "Service times",
  addressLines: "Address lines",
  socials: "Social links",
  explore: "Footer links",
  gallery: "Gallery images",
  spotlights: "Ministries",
  paragraphs: "Paragraphs",
  faq: "FAQ",
  dclm: "Deeper Life section",
};

function humanize(key: string): string {
  if (LABEL_OVERRIDES[key]) return LABEL_OVERRIDES[key];
  const words = key
    .replace(/_/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function lastString(path: Path): string {
  for (let index = path.length - 1; index >= 0; index -= 1) {
    if (typeof path[index] === "string") return path[index] as string;
  }
  return "";
}

function fieldLabel(path: Path): string {
  const full = pathKeyOf(path);
  if (full === "meta.title" || full.endsWith(".meta.title")) {
    return "Page title";
  }
  if (full === "meta.description" || full.endsWith(".meta.description")) {
    return "Meta description";
  }
  return humanize(lastString(path));
}

const LONG_TEXT_KEYS = new Set([
  "body",
  "subline",
  "answer",
  "lead",
  "blurb",
  "privacy",
  "successMessage",
  "duplicateMessage",
  "text",
  "description",
  "quote",
]);

const LONG_ARRAY_KEYS = new Set(["paragraphs"]);

const ITEM_WORD_BY_KEY: Record<string, string> = {
  gallery: "Image",
  links: "Link",
  cards: "Ministry card",
  paragraphs: "Paragraph",
  socials: "Social link",
  details: "Detail",
  points: "Point",
  serviceTimes: "Service time",
  addressLines: "Address line",
};

function itemWordFor(path: Path): string {
  const key = lastString(path);
  if (key === "items") {
    const parent = path.length >= 2 ? String(path[path.length - 2]) : "";
    if (parent === "expect") return "Step";
    if (parent === "values") return "Value";
    if (parent === "recurring") return "Gathering";
    if (parent === "upcoming") return "Event";
    if (parent === "archive") return "Message";
    return "Item";
  }
  return ITEM_WORD_BY_KEY[key] ?? "Item";
}

function isWideField(schema: JsonSchema, path: Path): boolean {
  const { core } = unwrapSchema(schema);
  const type = schemaType(core);
  if (type === "object" || type === "array" || type === "boolean") return true;
  if (type === "string" && LONG_TEXT_KEYS.has(lastString(path))) return true;
  return false;
}

/* -------------------------------------------------------------------------- */
/* Image field                                                                 */
/* -------------------------------------------------------------------------- */

type ImageValue = { src: string; alt: string; publicId?: string };

type ImageFieldProps = {
  value: ImageValue;
  onChange: (value: ImageValue) => void;
  path: Path;
  errors: Record<string, string>;
  label: string;
  hideLabel?: boolean;
  disabled?: boolean;
};

function ImageField({
  value,
  onChange,
  path,
  errors,
  label,
  hideLabel = false,
  disabled,
}: ImageFieldProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const srcKey = pathKeyOf([...path, "src"]);
  const altKey = pathKeyOf([...path, "alt"]);
  const srcError = errors[srcKey];
  const altError = errors[altKey];
  const image = { src: value.src ?? "", alt: value.alt ?? "", publicId: value.publicId };
  const canPreview =
    image.src.startsWith("https://res.cloudinary.com/") ||
    image.src.startsWith("/");

  const handleSelect = (media: WebsiteMediaItem) => {
    onChange({
      ...image,
      src: media.secureUrl,
      alt: image.alt || media.alt,
      publicId: media.publicId,
    });
  };

  return (
    <div className={styles.imageField}>
      {!hideLabel ? <p className={styles.label}>{label}</p> : null}

      <div className={styles.imageLayout}>
        <div className={styles.imagePreviewBox}>
          {canPreview && image.src ? (
            <Image
              src={image.src}
              alt={image.alt || "Selected image"}
              width={320}
              height={200}
              sizes="(max-width: 720px) 100vw, 320px"
              className={styles.imagePreview}
            />
          ) : (
            <span className={styles.imageEmpty}>No image selected</span>
          )}
        </div>

        <div className={styles.imageControls}>
          <div className={styles.imageActions}>
            <button
              type="button"
              className={styles.addButton}
              onClick={() => setPickerOpen(true)}
              disabled={disabled}
            >
              {image.src ? "Replace image" : "Choose / upload image"}
            </button>
            {image.publicId ? (
              <span className={styles.imageId}>{image.publicId}</span>
            ) : null}
          </div>

          <label className={styles.field}>
            <span className={styles.label}>Alt text</span>
            <input
              type="text"
              className={styles.input}
              value={image.alt}
              disabled={disabled}
              aria-invalid={altError ? true : undefined}
              onChange={(event) =>
                onChange({ ...image, alt: event.target.value })
              }
            />
            {altError ? (
              <span className={styles.errorText} role="alert">
                {altError}
              </span>
            ) : (
              <span className={styles.hint}>
                Describe the image for screen readers.
              </span>
            )}
          </label>

          <details className={styles.advanced}>
            <summary>Image URL (advanced)</summary>
            <label className={styles.field}>
              <span className={styles.hint}>
                Cloudinary URLs are set by the picker. You can also paste an
                existing res.cloudinary.com URL.
              </span>
              <input
                type="text"
                className={styles.input}
                value={image.src}
                disabled={disabled}
                aria-invalid={srcError ? true : undefined}
                onChange={(event) =>
                  onChange({
                    ...image,
                    src: event.target.value,
                    publicId: undefined,
                  })
                }
              />
              {srcError ? (
                <span className={styles.errorText} role="alert">
                  {srcError}
                </span>
              ) : null}
            </label>
          </details>
        </div>
      </div>

      {pickerOpen ? (
        <MediaPicker
          onClose={() => setPickerOpen(false)}
          onSelect={handleSelect}
        />
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Field renderer                                                              */
/* -------------------------------------------------------------------------- */

type FieldProps = {
  schema: JsonSchema;
  value: unknown;
  onChange: (value: unknown) => void;
  path: Path;
  errors: Record<string, string>;
  disabled?: boolean;
  hint?: string;
};

export function Field({
  schema,
  value,
  onChange,
  path,
  errors,
  disabled,
  hint,
}: FieldProps) {
  const { core, nullable } = unwrapSchema(schema);
  const type = schemaType(core);
  const label = fieldLabel(path);
  const pathKey = pathKeyOf(path);
  const error = errors[pathKey];
  const key = lastString(path);
  const wide = isWideField(schema, path);

  /* Nullable strings use an empty input to represent null. */
  if (type === "string" && !core.enum) {
    const multiline = LONG_TEXT_KEYS.has(key);
    const rawValue = value === null || value === undefined ? "" : String(value);
    const inputId = `cms-${pathKey.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
    const describedBy = error
      ? `${inputId}-error`
      : hint
        ? `${inputId}-hint`
        : undefined;

    return (
      <div className={`${styles.fieldWrap} ${wide ? styles.wide : ""}`}>
        <label className={styles.field} htmlFor={inputId}>
          <span className={styles.label}>{label}</span>
          {multiline ? (
            <textarea
              id={inputId}
              className={styles.textarea}
              value={rawValue}
              rows={4}
              disabled={disabled}
              aria-invalid={error ? true : undefined}
              aria-describedby={describedBy}
              onChange={(event) => {
                const next = event.target.value;
                onChange(nullable && next === "" ? null : next);
              }}
            />
          ) : (
            <input
              id={inputId}
              type="text"
              className={styles.input}
              value={rawValue}
              disabled={disabled}
              aria-invalid={error ? true : undefined}
              aria-describedby={describedBy}
              onChange={(event) => {
                const next = event.target.value;
                onChange(nullable && next === "" ? null : next);
              }}
            />
          )}
          {hint && !error ? (
            <span id={`${inputId}-hint`} className={styles.hint}>
              {hint}
            </span>
          ) : null}
          {error ? (
            <span id={`${inputId}-error`} className={styles.errorText} role="alert">
              {error}
            </span>
          ) : null}
        </label>
      </div>
    );
  }

  /* Nullable object/array — not set until the editor adds it. */
  if (nullable && (value === null || value === undefined)) {
    return (
      <div className={`${styles.fieldWrap} ${styles.wide}`}>
        <div className={styles.nullableEmpty}>
          <div>
            <span className={styles.label}>{label}</span>
            <span className={styles.hint}>Not set</span>
          </div>
          <button
            type="button"
            className={styles.addButton}
            disabled={disabled}
            onClick={() => onChange(emptyFromSchema(core))}
          >
            + Add {label.toLowerCase()}
          </button>
        </div>
      </div>
    );
  }

  const presentValue = value === undefined ? emptyFromSchema(core) : value;
  let content: ReactNode;

  if (type === "object" && isImageSchema(core)) {
    const image: ImageValue =
      presentValue && typeof presentValue === "object"
        ? (presentValue as ImageValue)
        : { src: "", alt: "" };
    content = (
      <ImageField
        value={image}
        onChange={(next) => onChange(next)}
        path={path}
        errors={errors}
        label={label}
        hideLabel={nullable}
        disabled={disabled}
      />
    );
  } else if (type === "object") {
    content = (
      <fieldset className={styles.objectGroup}>
        {!nullable ? <legend className={styles.legend}>{label}</legend> : null}
        <ObjectFields
          schema={core}
          value={presentValue}
          path={path}
          onChange={onChange}
          errors={errors}
          disabled={disabled}
        />
        {error ? (
          <span className={styles.errorText} role="alert">
            {error}
          </span>
        ) : null}
      </fieldset>
    );
  } else if (type === "array") {
    content = (
      <ArrayField
        schema={core}
        value={presentValue}
        path={path}
        onChange={onChange}
        errors={errors}
        disabled={disabled}
      />
    );
  } else if (type === "boolean") {
    content = (
      <label className={styles.checkboxRow}>
        <input
          type="checkbox"
          className={styles.checkbox}
          checked={Boolean(presentValue)}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span className={styles.checkboxText}>
          <span className={styles.label}>{label}</span>
          {hint ? <span className={styles.hint}>{hint}</span> : null}
        </span>
      </label>
    );
  } else if (type === "string" && core.enum) {
    content = (
      <label className={styles.field}>
        <span className={styles.label}>{label}</span>
        <select
          className={styles.select}
          value={String(presentValue ?? "")}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
        >
          {core.enum.map((option) => (
            <option key={option} value={option}>
              {humanize(option)}
            </option>
          ))}
        </select>
      </label>
    );
  } else if (type === "number") {
    content = (
      <label className={styles.field}>
        <span className={styles.label}>{label}</span>
        <input
          type="number"
          className={styles.input}
          value={Number(presentValue ?? 0)}
          disabled={disabled}
          onChange={(event) => onChange(Number(event.target.value))}
        />
      </label>
    );
  } else {
    content = (
      <label className={styles.field}>
        <span className={styles.label}>{label}</span>
        <input
          type="text"
          className={styles.input}
          value={String(presentValue ?? "")}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
    );
  }

  if (nullable) {
    return (
      <div className={`${styles.fieldWrap} ${styles.wide}`}>
        <div className={styles.nullableBox}>
          <div className={styles.nullableHead}>
            <span className={styles.label}>{label}</span>
            <button
              type="button"
              className={styles.removeButton}
              disabled={disabled}
              onClick={() => onChange(null)}
            >
              Remove
            </button>
          </div>
          {content}
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.fieldWrap} ${wide ? styles.wide : ""}`}>
      {content}
      {hint && type !== "boolean" ? (
        <span className={styles.hint}>{hint}</span>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Object & array renderers                                                    */
/* -------------------------------------------------------------------------- */

type ObjectFieldsProps = {
  schema: JsonSchema;
  value: unknown;
  path: Path;
  onChange: (value: unknown) => void;
  errors: Record<string, string>;
  disabled?: boolean;
};

export function ObjectFields({
  schema,
  value,
  path,
  onChange,
  errors,
  disabled,
}: ObjectFieldsProps) {
  const properties = schema.properties ?? {};
  const object =
    value && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};

  return (
    <div className={styles.fieldsGrid}>
      {Object.entries(properties).map(([key, propertySchema]) => {
        if (key === "publicId") return null;
        return (
          <Field
            key={key}
            schema={propertySchema}
            value={object[key]}
            path={[...path, key]}
            onChange={(next) => onChange({ ...object, [key]: next })}
            errors={errors}
            disabled={disabled}
          />
        );
      })}
    </div>
  );
}

function arrayItemTitle(item: unknown, index: number, word: string): string {
  if (item && typeof item === "object" && !Array.isArray(item)) {
    const record = item as Record<string, unknown>;
    for (const key of ["title", "question", "label", "name", "tag"]) {
      const candidate = record[key];
      if (typeof candidate === "string" && candidate.trim() !== "") {
        const firstLine = candidate.trim().split("\n")[0];
        return firstLine.length > 64
          ? `${firstLine.slice(0, 61)}…`
          : firstLine;
      }
    }
  }
  return `${word} ${index + 1}`;
}

type ArrayFieldProps = {
  schema: JsonSchema;
  value: unknown;
  path: Path;
  onChange: (value: unknown) => void;
  errors: Record<string, string>;
  disabled?: boolean;
};

function ArrayField({
  schema,
  value,
  path,
  onChange,
  errors,
  disabled,
}: ArrayFieldProps) {
  const items = Array.isArray(value) ? value : [];
  const { core: itemSchema } = unwrapSchema(schema.items ?? {});
  const itemType = schemaType(itemSchema);
  const itemIsImage = itemType === "object" && isImageSchema(itemSchema);
  const itemIsObject = itemType === "object" && !itemIsImage;
  const arrayError = errors[pathKeyOf(path)];
  const key = lastString(path);
  const word = itemWordFor(path);
  const minItems = schema.minItems ?? 0;
  const maxItems = schema.maxItems;
  const canAdd = maxItems === undefined || items.length < maxItems;
  const canRemove = items.length > minItems;
  const multilineItem = LONG_ARRAY_KEYS.has(key);

  const changeItem = (index: number, next: unknown) => {
    const copy = [...items];
    copy[index] = next;
    onChange(copy);
  };

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    onChange(copy);
  };

  return (
    <div className={styles.arrayWrap}>
      <div className={styles.arrayHead}>
        <span className={styles.label}>{fieldLabel(path)}</span>
        <span className={styles.arrayCount}>
          {items.length} item{items.length === 1 ? "" : "s"}
          {minItems > 0 && minItems === maxItems
            ? ` · exactly ${minItems} required`
            : minItems > 0
              ? ` · at least ${minItems}`
              : ""}
        </span>
      </div>

      {arrayError ? (
        <p className={styles.errorText} role="alert">
          {arrayError}
        </p>
      ) : null}

      {items.length > 0 ? (
        <div className={styles.arrayList}>
          {items.map((item, index) => {
            const itemPathKey = pathKeyOf([...path, index]);
            const itemError = errors[itemPathKey];
            return (
              <div key={index} className={styles.arrayItem}>
                <div className={styles.arrayItemHead}>
                  <span className={styles.arrayItemTitle}>
                    {arrayItemTitle(item, index, word)}
                  </span>
                  <div className={styles.arrayItemActions}>
                    <button
                      type="button"
                      className={styles.iconButton}
                      aria-label={`Move ${word.toLowerCase()} ${index + 1} up`}
                      disabled={disabled || index === 0}
                      onClick={() => move(index, -1)}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className={styles.iconButton}
                      aria-label={`Move ${word.toLowerCase()} ${index + 1} down`}
                      disabled={disabled || index === items.length - 1}
                      onClick={() => move(index, 1)}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className={styles.iconButton}
                      disabled={disabled || !canRemove}
                      onClick={() =>
                        onChange(items.filter((_, itemIndex) => itemIndex !== index))
                      }
                    >
                      Remove
                    </button>
                  </div>
                </div>

                {itemIsImage ? (
                  <ImageField
                    value={
                      item && typeof item === "object"
                        ? (item as ImageValue)
                        : { src: "", alt: "" }
                    }
                    onChange={(next) => changeItem(index, next)}
                    path={[...path, index]}
                    errors={errors}
                    label={`${word} ${index + 1}`}
                    hideLabel
                    disabled={disabled}
                  />
                ) : itemIsObject ? (
                  <ObjectFields
                    schema={itemSchema}
                    value={item}
                    path={[...path, index]}
                    onChange={(next) => changeItem(index, next)}
                    errors={errors}
                    disabled={disabled}
                  />
                ) : itemType === "string" && multilineItem ? (
                  <textarea
                    className={styles.textarea}
                    rows={4}
                    value={String(item ?? "")}
                    disabled={disabled}
                    aria-label={`${word} ${index + 1}`}
                    aria-invalid={itemError ? true : undefined}
                    onChange={(event) => changeItem(index, event.target.value)}
                  />
                ) : (
                  <input
                    type={itemType === "number" ? "number" : "text"}
                    className={styles.input}
                    value={String(item ?? "")}
                    disabled={disabled}
                    aria-label={`${word} ${index + 1}`}
                    aria-invalid={itemError ? true : undefined}
                    onChange={(event) =>
                      changeItem(
                        index,
                        itemType === "number"
                          ? Number(event.target.value)
                          : event.target.value,
                      )
                    }
                  />
                )}

                {itemError ? (
                  <p className={styles.errorText} role="alert">
                    {itemError}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : (
        <p className={styles.hint}>Nothing here yet.</p>
      )}

      {canAdd ? (
        <button
          type="button"
          className={styles.addButton}
          disabled={disabled}
          onClick={() => onChange([...items, emptyFromSchema(itemSchema)])}
        >
          + Add {word.toLowerCase()}
        </button>
      ) : null}
    </div>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { PageHeader, Field, Loading, ErrorBox } from "@/components/admin/ui";
import ImageUpload from "@/components/admin/ImageUpload";
import { useToast } from "@/components/admin/Providers";
import { normalizePhone } from "@/lib/validation";

const KEYS = [
  "academy_name",
  "tagline",
  "logo_url",
  "description",
  "hero_title",
  "hero_subtitle",
  "hero_image_url",
  "about_text",
  "vision",
  "mission",
  "methodology",
  "expertise_areas",
  "why_choose_text",
  "faculty_name",
  "faculty_title",
  "faculty_photo_url",
  "faculty_background",
  "faculty_expertise",
  "faculty_bio",
  "contact_email",
  "whatsapp_number",
  "phone_number",
  "country_info",
  "address",
  "social_facebook",
  "social_instagram",
  "social_youtube",
  "social_linkedin",
  "social_x",
  "footer_text",
  "privacy_policy",
  "terms_conditions",
];

const URL_KEYS = [
  "social_facebook",
  "social_instagram",
  "social_youtube",
  "social_linkedin",
  "social_x",
];

const TABS = [
  { id: "general", label: "General" },
  { id: "home", label: "Home & About" },
  { id: "faculty", label: "Faculty" },
  { id: "contact", label: "Contact & Social" },
  { id: "footer", label: "Footer & Legal" },
];

export default function SettingsManager() {
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState("general");

  const load = useCallback(async () => {
    setError("");
    const { data, error: err } = await createClient()
      .from("website_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    if (err) return setError(err.message);
    setForm(Object.fromEntries(KEYS.map((k) => [k, data?.[k] ?? ""])));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  async function save(e) {
    e.preventDefault();
    const errs = {};
    if (!form.academy_name.trim())
      errs.academy_name = "The academy name cannot be empty.";
    if (
      form.contact_email.trim() &&
      !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.contact_email.trim())
    )
      errs.contact_email = "Enter a valid email address.";
    const wa = form.whatsapp_number.trim()
      ? normalizePhone(form.whatsapp_number)
      : "";
    if (wa && !/^\+[0-9]{7,15}$/.test(wa))
      errs.whatsapp_number = "Use international format, e.g. +971501234567.";
    for (const k of URL_KEYS) {
      if (form[k].trim() && !/^https?:\/\//i.test(form[k].trim()))
        errs[k] = "Must start with https://";
    }
    if (Object.keys(errs).length) {
      setErrors(errs);
      toast("Please fix the highlighted fields.", "error");
      const tabOf = (k) =>
        ["academy_name", "tagline", "logo_url", "description"].includes(k)
          ? "general"
          : ["contact_email", "whatsapp_number", ...URL_KEYS].includes(k)
            ? "contact"
            : tab;
      setTab(tabOf(Object.keys(errs)[0]));
      return;
    }

    setSaving(true);
    const payload = Object.fromEntries(
      KEYS.map((k) => [
        k,
        typeof form[k] === "string" ? form[k].trim() || null : form[k],
      ]),
    );
    payload.whatsapp_number = wa || null;
    payload.academy_name = form.academy_name.trim();
    payload.id = 1;
    const { error: err } = await createClient()
      .from("website_settings")
      .upsert(payload, { onConflict: "id" });
    setSaving(false);
    if (err) return toast(err.message, "error");
    toast("Settings saved. The website has been updated.");
  }

  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!form) return <Loading variant="form" />;

  const text = (k, label, props = {}) => (
    <Field label={label} error={errors[k]} hint={props.hint} wide={props.wide}>
      <input
        className="input"
        value={form[k]}
        onChange={(e) => set(k, e.target.value)}
        placeholder={props.placeholder}
      />
    </Field>
  );
  const area = (k, label, rows = 4, hint) => (
    <Field label={label} wide hint={hint}>
      <textarea
        className="input"
        rows={rows}
        value={form[k]}
        onChange={(e) => set(k, e.target.value)}
      />
    </Field>
  );

  return (
    <>
      <PageHeader
        title="Website Settings"
        subtitle="Edit the text, images and contact details shown on the public website. Empty fields use sensible defaults."
      >
        <button
          type="submit"
          form="settings-form"
          className="btn btn-primary"
          disabled={saving}
        >
          <Save size={17} /> {saving ? "Saving…" : "Save settings"}
        </button>
      </PageHeader>

      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={tab === t.id ? "on" : ""}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <form id="settings-form" onSubmit={save} noValidate className="panel">
        {tab === "general" && (
          <div className="form-grid">
            {text("academy_name", "Academy name *", {
              hint: "Shown in the header, footer and browser tab.",
            })}
            {text("tagline", "Tagline")}
            <Field
              label="Logo"
              wide
              hint="Square image works best. Leave empty to use the default flask icon."
            >
              <ImageUpload
                value={form.logo_url}
                onChange={(v) => set("logo_url", v)}
                folder="branding"
                label="logo"
              />
            </Field>
            {area(
              "description",
              "Website description (used by search engines)",
              3,
            )}
          </div>
        )}

        {tab === "home" && (
          <div className="form-grid">
            {text("hero_title", "Home page headline", { wide: true })}
            {area("hero_subtitle", "Home page supporting text", 3)}
            <Field
              label="Home page hero image"
              wide
              hint="Optional. If empty, a molecule graphic is shown."
            >
              <ImageUpload
                value={form.hero_image_url}
                onChange={(v) => set("hero_image_url", v)}
                folder="branding"
                label="image"
              />
            </Field>
            {area(
              "about_text",
              "About the academy",
              6,
              "Separate paragraphs with a blank line.",
            )}
            {area("vision", "Vision", 3)}
            {area("mission", "Mission", 3)}
            {area(
              "methodology",
              "Teaching methodology",
              5,
              "One step per line.",
            )}
            {area(
              "expertise_areas",
              "Academic expertise",
              4,
              "One item per line.",
            )}
            {area(
              "why_choose_text",
              "Why choose us (About page)",
              4,
              "One reason per line. Leave empty for the default list.",
            )}
          </div>
        )}

        {tab === "faculty" && (
          <div className="form-grid">
            {text("faculty_name", "Name")}
            {text("faculty_title", "Professional title")}
            <Field label="Photograph" wide>
              <ImageUpload
                value={form.faculty_photo_url}
                onChange={(v) => set("faculty_photo_url", v)}
                folder="faculty"
                label="photo"
              />
            </Field>
            {area("faculty_bio", "Short biography", 5)}
            {area(
              "faculty_background",
              "Academic background",
              4,
              "Add real qualifications only.",
            )}
            {area(
              "faculty_expertise",
              "Teaching expertise",
              4,
              "One item per line.",
            )}
          </div>
        )}

        {tab === "contact" && (
          <div className="form-grid">
            {text("contact_email", "Contact email")}
            {text("whatsapp_number", "WhatsApp number", {
              placeholder: "+971501234567",
              hint: "With country code.",
            })}
            {text("phone_number", "Phone number (optional)")}
            {text("country_info", "Country information", {
              placeholder: "Serving students in Dubai, UAE, India and more",
            })}
            {area("address", "Address (optional)", 2)}
            {text("social_facebook", "Facebook URL", {
              placeholder: "https://facebook.com/…",
            })}
            {text("social_instagram", "Instagram URL", {
              placeholder: "https://instagram.com/…",
            })}
            {text("social_youtube", "YouTube URL", {
              placeholder: "https://youtube.com/…",
            })}
            {text("social_linkedin", "LinkedIn URL", {
              placeholder: "https://linkedin.com/…",
            })}
            {text("social_x", "X (Twitter) URL", {
              placeholder: "https://x.com/…",
            })}
          </div>
        )}

        {tab === "footer" && (
          <div className="form-grid">
            {area("footer_text", "Footer description", 3)}
            {area(
              "privacy_policy",
              "Privacy Policy",
              10,
              "Separate paragraphs with a blank line. Please have this reviewed for your jurisdiction.",
            )}
            {area(
              "terms_conditions",
              "Terms and Conditions",
              10,
              "Separate paragraphs with a blank line. Please have this reviewed for your jurisdiction.",
            )}
          </div>
        )}

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={17} /> {saving ? "Saving…" : "Save settings"}
          </button>
        </div>
      </form>
    </>
  );
}

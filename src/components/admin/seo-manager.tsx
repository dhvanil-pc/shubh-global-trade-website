"use client";

import { Pencil } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { GooglePreview, LetterCount } from "@/components/admin/google-preview";
import { Notice, type NoticeContent } from "@/components/admin/notice";
import { Panel } from "@/components/admin/panel";
import { useUnsavedWarning } from "@/components/admin/use-save-item";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { absoluteUrl } from "@/config/routes";
import { savePageSeo } from "@/lib/admin/settings-actions";
import { rulesFrom } from "@/lib/form-rules";
import type { PageSeoValues } from "@/schemas/site";
import type { PageSeo } from "@/types/site";

const rules = rulesFrom(() => import("@/schemas/site").then((module) => module.pageSeoSchema));

export interface NamedPage extends PageSeo {
  name: string;
}

/** The fixed pages with their words in Google. One is open for editing at a time. */
export function SeoManager({ pages }: { pages: NamedPage[] }) {
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [notice, setNotice] = useState<NoticeContent | null>(null);
  return (
    <div className="space-y-3 md:space-y-5">
      {pages.map((page) => {
        const isOpen = openPath === page.path;
        return (
          <Panel
            key={page.path}
            title={page.name}
            action={
              !isOpen && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="px-4"
                  aria-label={`Edit ${page.name}`}
                  // One form at a time, so typed words are never lost by opening another.
                  disabled={openPath !== null}
                  onClick={() => setOpenPath(page.path)}
                >
                  <Pencil aria-hidden />
                  Edit
                </Button>
              )
            }
          >
            {isOpen ? (
              <PageForm
                page={page}
                onClose={(text) => {
                  setOpenPath(null);
                  if (text) setNotice({ ok: true, text });
                }}
              />
            ) : (
              <GooglePreview address={absoluteUrl(page.path)} title={page.title} text={page.description} />
            )}
          </Panel>
        );
      })}
      <Notice notice={notice} onClose={() => setNotice(null)} />
    </div>
  );
}

function PageForm({ page, onClose }: { page: NamedPage; onClose: (done?: string) => void }) {
  const [problem, setProblem] = useState<string | null>(null);
  const { register, control, handleSubmit, formState } = useForm<PageSeoValues>({
    resolver: rules,
    defaultValues: { title: page.title, description: page.description },
  });
  const { errors, isSubmitting, isDirty } = formState;
  const [title, description] = useWatch({ control, name: ["title", "description"] });
  useUnsavedWarning(isDirty && !isSubmitting);

  async function save(values: PageSeoValues) {
    setProblem(null);
    const result = await savePageSeo(page.path, values).catch(() => null);
    if (result?.ok) onClose(`${page.name} is saved.`);
    else setProblem(result?.message ?? "The change was not saved. Check your connection and try again.");
  }

  return (
    <form method="post" noValidate onSubmit={handleSubmit(save)} className="space-y-5">
      <Field
        id="page-title"
        label="Title in Google"
        hint="What the page offers and the place, in a few words."
        error={errors.title?.message}
      >
        {(field) => (
          <>
            <Input {...field} {...register("title")} />
            <LetterCount length={title.length} max={70} />
          </>
        )}
      </Field>
      <Field
        id="page-description"
        label="Text in Google"
        hint="One or two sentences that make people want to open the page."
        error={errors.description?.message}
      >
        {(field) => (
          <>
            <Textarea {...field} rows={3} className="min-h-24" {...register("description")} />
            <LetterCount length={description.length} max={170} />
          </>
        )}
      </Field>
      <div className="border-y border-line py-4">
        <p className="mb-2 text-slate">How it can look in Google</p>
        <GooglePreview address={absoluteUrl(page.path)} title={title} text={description} />
      </div>
      {problem && <Alert variant="destructive">{problem}</Alert>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" isBusy={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save changes"}
        </Button>
        <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => onClose()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

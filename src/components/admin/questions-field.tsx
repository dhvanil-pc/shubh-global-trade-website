"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { useRemoved } from "@/components/admin/use-removed";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

/** As in the rules of the forms (src/schemas/catalog.ts). */
const MAX_QUESTIONS = 10;

interface Question {
  question: string;
  answer: string;
}

interface QuestionsFieldProps {
  /** An example of a question, without "Example:". */
  example: string;
  /** Buttons that move a question up and down. */
  canMove?: boolean;
}

/** Questions and answers on the page of this one product or blog post. The form keeps them under "faqs". */
export function QuestionsField({ example, canMove }: QuestionsFieldProps) {
  const { control, register, formState, getValues } = useFormContext<{ faqs: Question[] }>();
  const { fields, append, insert, remove, move } = useFieldArray({ control, name: "faqs" });
  const [removed, setRemoved] = useRemoved<{ item: Question; index: number }>();

  return (
    <div className="space-y-4">
      <ul className="space-y-5 empty:hidden">
        {fields.map((field, index) => {
          const error = formState.errors.faqs?.[index];
          const number = index + 1;
          return (
            <li key={field.id} className="space-y-3 border-b border-line pb-5">
              <Field
                id={`own-question-${index}`}
                label={`Question ${number}`}
                error={error?.question?.message}
                isRequired
              >
                {(own) => (
                  <Input
                    {...own}
                    placeholder={`Example: ${example}`}
                    {...register(`faqs.${index}.question`)}
                  />
                )}
              </Field>
              <Field
                id={`own-answer-${index}`}
                label={`Answer ${number}`}
                hint={
                  index === 0
                    ? "Start with the short answer, then an empty line, then the details."
                    : undefined
                }
                error={error?.answer?.message}
                isRequired
              >
                {(own) => <Textarea {...own} rows={3} {...register(`faqs.${index}.answer`)} />}
              </Field>
              <div className="flex flex-wrap items-center gap-2">
                {canMove && fields.length > 1 && (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label={`Move question ${number} up`}
                      disabled={index === 0}
                      onClick={() => move(index, index - 1)}
                    >
                      <ArrowUp aria-hidden />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label={`Move question ${number} down`}
                      disabled={index === fields.length - 1}
                      onClick={() => move(index, index + 1)}
                    >
                      <ArrowDown aria-hidden />
                    </Button>
                  </>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-error hover:text-error"
                  onClick={() => {
                    // The words as they are in the boxes now, not as they were when the form opened.
                    setRemoved({ item: { ...getValues(`faqs.${index}`) }, index });
                    remove(index);
                  }}
                >
                  <Trash2 aria-hidden />
                  Remove question {number}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
      {removed && fields.length < MAX_QUESTIONS && (
        <p role="status" className="flex flex-wrap items-center gap-x-3 text-slate">
          The question was removed.
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              insert(removed.index, removed.item);
              setRemoved(null);
            }}
          >
            Undo
          </Button>
        </p>
      )}
      {fields.length < MAX_QUESTIONS && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => append({ question: "", answer: "" })}
        >
          <Plus aria-hidden />
          Add a question
        </Button>
      )}
    </div>
  );
}

"use client";

import { Trash2 } from "lucide-react";
import { placeIcon, PLACES } from "@/components/catalog/places";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { NativeSelect } from "@/components/ui/native-select";

interface PlacesFieldProps {
  value: string[];
  error?: string;
  onChange: (places: string[]) => void;
}

/** Pick places from the ready-made list, one after another. */
export function PlacesField({ value, error, onChange }: PlacesFieldProps) {
  return (
    <div className="space-y-4">
      <Field
        id="applications"
        label="Add a place"
        hint="Choose one after another. They appear below."
        error={error}
      >
        {(control) => (
          <NativeSelect
            {...control}
            value=""
            onChange={(event) => event.target.value && onChange([...value, event.target.value])}
          >
            <option value="">Choose from the list</option>
            {/* A chosen place leaves the list, so the list holds only what can still be added. */}
            {PLACES.filter(([name]) => !value.includes(name)).map(([name]) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </NativeSelect>
        )}
      </Field>
      {value.length > 0 && (
        <ul aria-label="Chosen places" className="border-t-2 border-navy">
          {value.map((name) => {
            const Icon = placeIcon(name);
            return (
              <li key={name} className="flex items-center gap-3 border-b border-line py-1">
                <Icon aria-hidden className="size-5 shrink-0 stroke-[1.75] text-blue" />
                <span className="min-w-0 grow">{name}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-error hover:text-error"
                  aria-label={`Remove ${name}`}
                  onClick={() => onChange(value.filter((place) => place !== name))}
                >
                  <Trash2 aria-hidden />
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

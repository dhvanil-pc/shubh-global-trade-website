"use client";

import { X } from "lucide-react";
import { placeIcon, PLACES } from "@/components/catalog/places";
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
    <div className="space-y-3">
      <Field
        id="applications"
        label="Where it is used"
        hint="Choose one after another. Each place shows with a small picture."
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
        <ul aria-label="Chosen places" className="flex flex-wrap gap-2">
          {value.map((name) => {
            const Icon = placeIcon(name);
            return (
              <li
                key={name}
                className="flex items-center gap-2 rounded-control border border-line bg-canvas pl-3 leading-tight"
              >
                <Icon aria-hidden className="size-4.5 shrink-0 stroke-[1.75] text-blue" />
                <span className="min-w-0">{name}</span>
                <button
                  type="button"
                  className="grid size-11 shrink-0 place-items-center rounded-control text-slate transition-colors duration-150 hover:bg-error-soft hover:text-error lg:size-9"
                  aria-label={`Remove ${name}`}
                  onClick={() => onChange(value.filter((place) => place !== name))}
                >
                  <X aria-hidden className="size-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

"use client";

import { TriangleAlert } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export interface Suggestion {
  /** The name of the box on the form. */
  label: string;
  text: string;
  /** What the box holds now. */
  before: string;
  /** Numbers and promises in the text that the owner did not give. */
  check: string[];
  /** The values by field, as the form takes them. */
  values: Record<string, unknown>;
}

interface AiReviewProps {
  suggestions: Suggestion[];
  leftOut: string[];
  onUse: (chosen: Suggestion[]) => void;
  onAgain: () => void;
  onDiscard: () => void;
}

/**
 * The new texts, before any of them goes into the form. Ticked at first: texts for empty boxes in which nothing
 * looks invented. Everything else waits for the owner, so nothing is replaced by accident.
 */
export function AiReview({ suggestions, leftOut, onUse, onAgain, onDiscard }: AiReviewProps) {
  const [chosen, setChosen] = useState(
    () => new Set(suggestions.filter(({ before, check }) => !before && check.length === 0)),
  );

  function toggle(suggestion: Suggestion) {
    const next = new Set(chosen);
    if (!next.delete(suggestion)) next.add(suggestion);
    setChosen(next);
  }

  return (
    <fieldset>
      <legend className="font-semibold text-navy">Choose what to use</legend>
      <p className="mt-0.5 text-sm text-slate">
        Nothing goes into the form until you press the button below.
      </p>
      <ul className="mt-3 divide-y divide-line rounded-control border border-line bg-white">
        {suggestions.map((suggestion) => (
          <li key={suggestion.label}>
            <label className="flex min-h-11 cursor-pointer gap-3 p-3 transition-colors duration-150 hover:bg-canvas has-checked:bg-mist">
              <input
                type="checkbox"
                aria-label={`Use the new ${suggestion.label}`}
                checked={chosen.has(suggestion)}
                onChange={() => toggle(suggestion)}
                className="mt-0.5 size-5 shrink-0 cursor-pointer accent-blue"
              />
              <span className="min-w-0 grow">
                <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="font-semibold text-navy">{suggestion.label}</span>
                  {suggestion.before && (
                    <span className="rounded-full bg-canvas px-2 py-0.5 text-sm text-slate">
                      Replaces your text
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block wrap-anywhere whitespace-pre-line">{suggestion.text}</span>
                {suggestion.check.length > 0 && (
                  <span className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-orange">
                    <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
                    The AI added this. Use it only if it is true: {suggestion.check.join(", ")}
                  </span>
                )}
                {suggestion.before && (
                  <span className="mt-2 block border-t border-line pt-2 text-sm text-slate">
                    <span className="font-semibold">Now: </span>
                    <span className="wrap-anywhere whitespace-pre-line">{suggestion.before}</span>
                  </span>
                )}
              </span>
            </label>
          </li>
        ))}
      </ul>
      {leftOut.length > 0 && (
        <p className="mt-2.5 text-sm text-slate">
          Left out, because you did not mention it: {leftOut.join(", ")}.
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          className="px-4"
          disabled={chosen.size === 0}
          onClick={() => onUse(suggestions.filter((suggestion) => chosen.has(suggestion)))}
        >
          Use {chosen.size === 1 ? "this text" : `${chosen.size || "the ticked"} texts`}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={onDiscard}>
          Discard
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onAgain}>
          Write again
        </Button>
      </div>
    </fieldset>
  );
}

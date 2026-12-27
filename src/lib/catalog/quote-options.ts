import "server-only";
import type { QuoteOptionGroup } from "@/components/forms/quote-form";
import { getCatalog } from "@/lib/catalog";

/** What the form starts with when a link names a product, a service or a model. */
export interface QuoteChoice {
  item: string;
  message: string;
}

/** What a visitor can ask about, for the quote page and the quote window. */
export async function getQuoteOptions() {
  const { products, services, models } = await getCatalog();
  const groups: QuoteOptionGroup[] = [
    { label: "Products", options: products.map((entry) => entry.name) },
    { label: "Services", options: services.map((entry) => entry.name) },
    { label: "Other", options: ["Something else, or not sure"] },
  ].filter((group) => group.options.length > 0);
  /* Links name products and services by their web address, models by their id. A model is not in the list:
     its product is chosen and the message names the model. */
  const choices: Record<string, QuoteChoice> = {};
  for (const entry of [...products, ...services]) choices[entry.slug] = { item: entry.name, message: "" };
  for (const model of models) {
    const product = products.find((entry) => entry.id === model.productId);
    if (product) choices[model.id] = { item: product.name, message: `I am asking about ${model.name}.` };
  }
  return { groups, choices };
}

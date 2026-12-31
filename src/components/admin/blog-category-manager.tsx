"use client";

import { ArrowUpDown, Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { AdminHeading } from "@/components/admin/admin-heading";
import { CategoryForm } from "@/components/admin/category-form";
import { EmptyList } from "@/components/admin/lists/list-tools";
import { Notice, type NoticeContent } from "@/components/admin/notice";
import { OrderList } from "@/components/admin/order-list";
import { Panel } from "@/components/admin/panel";
import { Button } from "@/components/ui/button";
import { ADMIN_ROUTES } from "@/config/admin";
import { deleteBlogCategory, saveBlogCategory } from "@/lib/admin/blog-category-actions";
import type { BlogCategory } from "@/types/blog";

const BLOG = { save: saveBlogCategory, remove: deleteBlogCategory };

interface BlogCategoryManagerProps {
  /** Each with the number of its posts, and how many of these visitors can read now. */
  categories: (BlogCategory & { postCount: number; liveCount: number })[];
  /** The place of a new category: after all the others. */
  nextOrder: number;
}

type Open = { kind: "new" | "order" } | { kind: "edit"; id: string } | null;

function countText({ postCount, liveCount }: { postCount: number; liveCount: number }): string {
  if (postCount === 0) return "No articles yet. Visitors do not see an empty category.";
  const all = `${postCount} ${postCount === 1 ? "article" : "articles"}`;
  if (liveCount === postCount) return `${all}, live`;
  return liveCount === 0 ? `${all}, not live yet` : `${all}, ${liveCount} live`;
}

/** The groups of the blog: add, rename, order and delete. An article gets its group in its own form. */
export function BlogCategoryManager({ categories, nextOrder }: BlogCategoryManagerProps) {
  const [open, setOpen] = useState<Open>(null);
  const [notice, setNotice] = useState<NoticeContent | null>(null);

  function closeForm(done?: string) {
    setOpen(null);
    if (done) setNotice({ ok: true, text: done });
  }

  return (
    <>
      <AdminHeading
        title="Blog Categories"
        intro="Groups of articles. Visitors choose one above the list once the blog has ten articles."
        back={{ label: "All posts", href: ADMIN_ROUTES.blog }}
      >
        {open?.kind !== "order" && (
          <div className="flex flex-wrap gap-2.5 max-sm:w-full">
            {categories.length > 1 && (
              <Button
                type="button"
                variant="outline"
                disabled={open !== null}
                onClick={() => setOpen({ kind: "order" })}
                className="px-4 max-sm:grow"
              >
                <ArrowUpDown aria-hidden />
                Change order
              </Button>
            )}
            <Button
              type="button"
              disabled={open !== null}
              onClick={() => setOpen({ kind: "new" })}
              className="px-5 max-sm:grow"
            >
              <Plus aria-hidden />
              Add category
            </Button>
          </div>
        )}
      </AdminHeading>

      {open?.kind === "order" ? (
        <OrderList
          table="blog_categories"
          items={categories}
          hint="Visitors see the categories in this order."
          onClose={(result) => {
            setOpen(null);
            setNotice(result);
          }}
        />
      ) : (
        <div className="space-y-3 md:space-y-4">
          {open?.kind === "new" && (
            <Panel title="New category" hint="Choose it in an article after adding it.">
              <CategoryForm
                category={null}
                productCount={0}
                nextOrder={nextOrder}
                blog={BLOG}
                onClose={closeForm}
              />
            </Panel>
          )}
          {categories.length === 0 && open?.kind !== "new" && (
            <EmptyList>You have no categories yet. Press Add category to create the first one.</EmptyList>
          )}
          {categories.length > 0 && (
            <ul className="admin-card divide-y divide-line">
              {categories.map((category) => (
                <li key={category.id} className="px-4 py-3 md:px-5">
                  {open?.kind === "edit" && open.id === category.id ? (
                    <CategoryForm
                      category={category}
                      productCount={category.postCount}
                      nextOrder={nextOrder}
                      blog={BLOG}
                      onClose={closeForm}
                    />
                  ) : (
                    <div className="flex items-center gap-4">
                      <div className="min-w-0 grow">
                        <h2 className="text-lg leading-snug">{category.name}</h2>
                        <p className="mt-0.5 leading-snug text-slate">{countText(category)}</p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="px-3.5"
                        aria-label={`Edit ${category.name}`}
                        disabled={open !== null}
                        onClick={() => setOpen({ kind: "edit", id: category.id })}
                      >
                        <Pencil aria-hidden className="size-4!" />
                        Edit
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <Notice notice={notice} onClose={() => setNotice(null)} />
    </>
  );
}

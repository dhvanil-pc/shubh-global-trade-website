"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { deleteItem, setPublished } from "@/lib/admin/catalog-actions";

export interface TableItem {
  id: string;
  name: string;
  detail: string;
  image: string | null;
  isPublished: boolean;
  editHref: string;
  publicHref: string;
}

interface ItemTableProps {
  table: "products" | "services";
  noun: string;
  items: TableItem[];
}

export function ItemTable({ table, noun, items }: ItemTableProps) {
  const [problem, setProblem] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function togglePublished(item: TableItem) {
    setPendingId(item.id);
    setProblem(null);
    startTransition(async () => {
      const result = await setPublished(table, item.id, !item.isPublished).catch(() => null);
      if (!result?.ok) setProblem(result?.message ?? "The change was not saved. Try again.");
      setPendingId(null);
    });
  }

  if (items.length === 0) {
    return (
      <p className="rounded-card border border-line bg-white p-6">No {noun}s yet. Add the first one above.</p>
    );
  }

  return (
    <>
      {problem && (
        <Alert variant="destructive" className="mb-4">
          {problem}
        </Alert>
      )}
      <div className="overflow-hidden rounded-card border border-line bg-white">
        <Table>
          <TableHeader className="max-md:sr-only">
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id} className="max-md:block max-md:p-4">
                <TableCell className="max-md:block max-md:p-0">
                  <div className="flex items-center gap-4">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-control border border-line bg-white">
                      {item.image && (
                        <Image src={item.image} alt="" fill sizes="56px" className="object-contain" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <Link href={item.editHref} className="font-semibold text-blue hover:underline">
                        {item.name}
                      </Link>
                      <p className="line-clamp-1 text-sm text-slate">{item.detail}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="max-md:mt-3 max-md:inline-block max-md:p-0">
                  <Badge variant={item.isPublished ? "published" : "draft"}>
                    {item.isPublished ? "Published" : "Draft"}
                  </Badge>
                </TableCell>
                <TableCell className="max-md:block max-md:p-0 max-md:pt-2">
                  <div className="flex items-center gap-1 md:justify-end">
                    <Button asChild variant="ghost" size="sm">
                      <Link href={item.editHref} aria-label={`Edit ${item.name}`}>
                        Edit
                      </Link>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={pendingId === item.id}
                      aria-label={`${item.isPublished ? "Unpublish" : "Publish"} ${item.name}`}
                      onClick={() => togglePublished(item)}
                    >
                      {pendingId === item.id ? "Saving..." : item.isPublished ? "Unpublish" : "Publish"}
                    </Button>
                    {item.isPublished && (
                      <Button asChild variant="ghost" size="sm">
                        <a
                          href={item.publicHref}
                          target="_blank"
                          rel="noopener"
                          aria-label={`View ${item.name} on the website`}
                        >
                          View
                        </a>
                      </Button>
                    )}
                    <DeleteDialog name={item.name} onDelete={() => deleteItem(table, item.id)} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}

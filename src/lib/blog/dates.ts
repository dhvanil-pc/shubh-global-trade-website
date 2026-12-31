import type { BlogPost } from "@/types/blog";

/** "31 December 2026", in Indian time wherever the server runs. */
export const formatPostDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

/** When visitors last got something new: the day it went live, or a later change. */
export const changedAt = ({ publishAt, updatedAt }: Pick<BlogPost, "updatedAt"> & { publishAt: string }) =>
  updatedAt && new Date(updatedAt) > new Date(publishAt) ? updatedAt : publishAt;

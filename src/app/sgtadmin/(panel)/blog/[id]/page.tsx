import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { DeleteSection } from "@/components/admin/delete-section";
import { ItemGone } from "@/components/admin/item-gone";
import { PostForm } from "@/components/admin/post-form";
import { SendOn } from "@/components/admin/send-on";
import { postPath } from "@/config/routes";
import { deleteItem } from "@/lib/admin/item-actions";
import { listPostChoices } from "@/lib/admin/post-choices";
import { postDateText } from "@/lib/admin/post-words";
import { findPost } from "@/lib/admin/queries";
import { getSettings } from "@/lib/site";

export const metadata = { title: "Edit blog post" };

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [found, choices, { companyName }] = await Promise.all([
    findPost(id),
    listPostChoices(id),
    getSettings(),
  ]);
  if (!found) return <ItemGone />;
  const { post, state } = found;
  /* The short address works too, but it can be changed in this form. The ID stays the same after saving. */
  if (id !== post.id) return <SendOn href={`${ADMIN_ROUTES.blog}/${post.id}`} />;
  return (
    <>
      <AdminHeading
        title={post.name}
        intro={`${postDateText(state, post.publishAt)}.`}
        back={{ label: "All posts", href: ADMIN_ROUTES.blog }}
        publicHref={state === "live" ? postPath(post.slug) : undefined}
        previewHref={`${ADMIN_ROUTES.blogPreview}/${post.id}`}
      />
      <PostForm key={post.id} post={post} state={state} choices={choices} companyName={companyName} />
      <DeleteSection
        noun="blog post"
        name={post.name}
        hint="Deleting cannot be undone. To take it off the website for a while, choose Draft under Publishing Settings and save."
        onDelete={deleteItem.bind(null, "blog_posts", post.id)}
      />
    </>
  );
}

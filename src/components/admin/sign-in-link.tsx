import { ADMIN_ROUTES } from "@/config/admin";
import { LOGIN_ENDED } from "@/lib/admin/photo-rules";

/** Behind the message that the login has ended: the way to sign in again without losing the page. */
export function SignInLink({ message }: { message: string }) {
  if (message !== LOGIN_ENDED) return null;
  return (
    <>
      {" "}
      <a
        href={ADMIN_ROUTES.login}
        target="_blank"
        rel="noopener"
        className="font-semibold whitespace-nowrap underline underline-offset-4"
      >
        Open the login page
      </a>
    </>
  );
}

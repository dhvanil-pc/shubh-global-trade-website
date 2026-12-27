import { ADMIN_ROUTES } from "@/config/admin";
import { failure, type ActionResult } from "@/lib/admin/result";

/** Sends one photo from the browser and tells how much of it has arrived, from 0 to 1. */
export function sendPhoto(
  file: File,
  onProgress: (share: number) => void,
): Promise<ActionResult<{ src: string }>> {
  const body = new FormData();
  body.set("file", file);
  return new Promise((resolve) => {
    const request = new XMLHttpRequest();
    const lost = () => resolve(failure("The photo was not uploaded. Check your connection and try again."));
    request.upload.onprogress = ({ loaded, total }) => onProgress(total ? loaded / total : 0);
    request.onload = () => (request.response ? resolve(request.response) : lost());
    request.onerror = lost;
    request.ontimeout = lost;
    request.open("POST", ADMIN_ROUTES.uploads);
    request.responseType = "json";
    request.timeout = 120_000;
    request.send(body);
  });
}

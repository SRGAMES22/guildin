import { createFileRoute } from "@tanstack/react-router";
import { handleGuildRequest } from "@/lib/guild/api.server";

const handle = ({ request }: { request: Request }) => handleGuildRequest(request);

export const Route = createFileRoute("/api/$")({
  server: {
    handlers: {
      GET: handle,
      POST: handle,
      PATCH: handle,
    },
  },
});

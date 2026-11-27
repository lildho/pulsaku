"use client";

import { ErrorView } from "@/components/ui/ErrorView";

export default function CustomerError({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorView error={error} retry={retry} homeHref="/dashboard" />;
}

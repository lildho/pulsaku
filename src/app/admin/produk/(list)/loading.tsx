// Only on pages that never call notFound(): a loading boundary starts streaming,
// after which a 404 can no longer set the HTTP status.
export { AdminPageLoading as default } from "@/components/ui/Skeleton";

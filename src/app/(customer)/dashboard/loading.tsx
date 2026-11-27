// Only on pages that never call notFound(): a loading boundary starts streaming,
// after which a 404 can no longer set the HTTP status.
export { CustomerPageLoading as default } from "@/components/ui/Skeleton";

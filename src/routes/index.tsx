import { createFileRoute } from "@tanstack/react-router";
import { Showcase } from '@/components/Showcase';
import { pageHead } from '@/lib/metadata';

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head:()=>pageHead('Less guesswork. More good roads.','Meet TRAFFIX: GPS voice navigation, community road reports, and speed camera alerts. Open the free live map and plan your next drive.'),
  component:()=> <Showcase />,
});

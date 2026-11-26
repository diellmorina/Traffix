import { createFileRoute } from "@tanstack/react-router";
import { TrafficApp } from '@/components/TrafficApp';
import { pageHead } from '@/lib/metadata';

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head:()=>pageHead('Live map — Find your way','Explore nearby places, plan driving routes, and share community traffic updates with TRAFFIX.'),
  component:()=> <TrafficApp />,
});

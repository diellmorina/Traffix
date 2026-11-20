import { createFileRoute } from '@tanstack/react-router';
import { TrafficApp } from '@/components/TrafficApp';
import { pageHead } from '@/lib/metadata';
export const Route=createFileRoute('/saved')({head:()=>pageHead('Saved places','Keep favorite destinations, home, and work close with your TRAFFIX saved places.'),component:()=> <TrafficApp mode="saved"/>});
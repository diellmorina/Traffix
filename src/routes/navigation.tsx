import { createFileRoute } from '@tanstack/react-router';
import { TrafficApp } from '@/components/TrafficApp';
import { pageHead } from '@/lib/metadata';
export const Route=createFileRoute('/navigation')({head:()=>pageHead('Plan a drive','Get driving routes, distance estimates, and turn-by-turn directions with TRAFFIX.'),component:()=> <TrafficApp mode="navigation"/>});
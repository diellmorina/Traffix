import { createFileRoute } from '@tanstack/react-router';
import { TrafficApp } from '@/components/TrafficApp';
import { pageHead } from '@/lib/metadata';
export const Route=createFileRoute('/reports')({head:()=>pageHead('Community road reports','Share and confirm traffic, hazards, closures, and other road reports with the TRAFFIX community.'),component:()=> <TrafficApp mode="reports"/>});
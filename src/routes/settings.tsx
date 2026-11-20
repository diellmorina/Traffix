import { createFileRoute } from '@tanstack/react-router';
import { TrafficApp } from '@/components/TrafficApp';
import { pageHead } from '@/lib/metadata';
export const Route=createFileRoute('/settings')({head:()=>pageHead('Driving preferences','Choose distance units and community report expiration settings in TRAFFIX.'),component:()=> <TrafficApp mode="settings"/>});
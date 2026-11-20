import { createFileRoute } from '@tanstack/react-router';
import { TrafficApp } from '@/components/TrafficApp';
import { pageHead } from '@/lib/metadata';
export const Route=createFileRoute('/recent')({head:()=>pageHead('Recent searches','Pick up where you left off with your recent TRAFFIX destinations.'),component:()=> <TrafficApp mode="recent"/>});
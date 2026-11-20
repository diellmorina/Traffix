import { createFileRoute } from '@tanstack/react-router';
import { TrafficApp } from '@/components/TrafficApp';
import { pageHead } from '@/lib/metadata';
export const Route=createFileRoute('/profile')({head:()=>pageHead('My profile','Manage your TRAFFIX account, display name, password, and community report history.'),component:()=> <TrafficApp mode="profile"/>});
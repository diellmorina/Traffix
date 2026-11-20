import { createFileRoute } from '@tanstack/react-router';
import { AuthPage } from '@/components/AuthPage';
import { pageHead } from '@/lib/metadata';
export const Route=createFileRoute('/login')({head:()=>pageHead('Welcome back','Sign in to TRAFFIX to save places and share community traffic reports.'),component:()=> <AuthPage mode="login"/>});
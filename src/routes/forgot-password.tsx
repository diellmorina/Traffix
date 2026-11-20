import { createFileRoute } from '@tanstack/react-router';
import { AuthPage } from '@/components/AuthPage';
import { pageHead } from '@/lib/metadata';
export const Route=createFileRoute('/forgot-password')({head:()=>pageHead('Recover your account','Request a secure password reset link for your TRAFFIX account.'),component:()=> <AuthPage mode="forgot"/>});
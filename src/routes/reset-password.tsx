import { createFileRoute } from '@tanstack/react-router';
import { AuthPage } from '@/components/AuthPage';
import { pageHead } from '@/lib/metadata';
export const Route=createFileRoute('/reset-password')({head:()=>pageHead('Set a new password','Securely reset your password and get back to TRAFFIX.'),component:()=> <AuthPage mode="reset"/>});
import { createFileRoute } from '@tanstack/react-router';
import { AuthPage } from '@/components/AuthPage';
import { pageHead } from '@/lib/metadata';
export const Route=createFileRoute('/signup')({head:()=>pageHead('Join the community','Create your TRAFFIX account and make every drive your own.'),component:()=> <AuthPage mode="signup"/>});
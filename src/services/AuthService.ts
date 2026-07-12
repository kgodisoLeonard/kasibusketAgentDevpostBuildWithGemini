import { toast } from 'sonner';
import { supabase } from '../utils/supabase/client';
import { publicAnonKey, supabaseUrl } from '../utils/supabase/info';

export class AuthService {
  static async signInWithGoogle(): Promise<void> {
    if (!supabaseUrl || !publicAnonKey) {
      toast.error('Google sign-in is not configured yet. Use the demo credentials to continue.');
      return;
    }

    const redirectTo =
      typeof window !== 'undefined' ? window.location.origin : undefined;

    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: redirectTo ? { redirectTo } : undefined,
    });
  }

  static async signOut() {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.warn('Supabase sign-out failed', error);
    }
  }
}





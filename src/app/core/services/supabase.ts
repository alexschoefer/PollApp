import { Injectable } from '@angular/core';
import { createClient } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';

/**
 * SupabaseService is an Angular service that provides a Supabase client instance for interacting with the Supabase backend.
 */

@Injectable({
  providedIn: 'root',
})
export class SupabaseService {
  readonly client = createClient(
    environment.supabaseUrl,
    environment.supabasePublishableKey,
  );
}
import { Injectable, inject } from '@angular/core';
import { SupabaseService } from './supabase';
import {
    SurveyInsert,
    SurveyListItem,
} from '../interfaces/survey.interface';

/**
 * SurveyService provides methods to interact with the surveys stored in the database.
 * It uses the SupabaseService to perform operations such as inserting a new survey and retrieving a list of ending surveys.
 */

@Injectable({
    providedIn: 'root',
})

/**
 * The SurveyService class provides methods to interact with surveys in the database. 
 * It allows inserting new surveys and retrieving a list of surveys that are ending soon. 
 * The service uses the SupabaseService for database operations.
 */
export class SurveyService {
    private readonly supabase = inject(SupabaseService);

    insertSurvey(payload: SurveyInsert) {
        return this.supabase.client
            .from('surveys')
            .insert(payload)
            .select('id')
            .single();
    }

    /**
     * Retrieves a list of surveys that are ending soon. 
     * The surveys are filtered to include only those that are published and have an end date that is not null and is greater than or equal to today's date. 
     * The results are ordered by the end date in ascending order.
     * @param limit The maximum number of surveys to retrieve. Defaults to 3 if not specified.
     * @returns 
     */
    async getEndingSurveys(limit = 3): Promise<SurveyListItem[]> {
        const { data, error } = await this.supabase.client
            .from('surveys')
            .select('id, title, category, end_date')
            .eq('is_published', true)
            .not('end_date', 'is', null)
            .gte('end_date', this.getTodayDate())
            .order('end_date', { ascending: true })
            .limit(limit);

        if (error) {
            throw error;
        }

        return (data ?? []) as SurveyListItem[];
    }

    /** 
     * Loads all published surveys for the Active/Past collection.
     * */
    async getPublishedSurveys(): Promise<SurveyListItem[]> {
        const { data, error } = await this.supabase.client
            .from('surveys')
            .select('id, title, category, end_date')
            .eq('is_published', true)
            .order('end_date', { ascending: true, nullsFirst: false });

        if (error) {
            throw error;
        }

        return (data ?? []) as SurveyListItem[];
    }

    private getTodayDate(): string {
        const today = new Date();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');

        return `${today.getFullYear()}-${month}-${day}`;
    }
}

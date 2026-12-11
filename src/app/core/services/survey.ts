import { Injectable, inject, signal } from '@angular/core';
import { SupabaseService } from './supabase';
import {
    SurveyInsert,
    SurveyListItem,
} from '../interfaces/survey.interface';
import { RealtimeChannel } from '@supabase/supabase-js';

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
    /**
     * A signal that holds an array of SurveyListItem objects representing the list of surveys.
     */
    surveys = signal<SurveyListItem[]>([]);

    /**
     * A signal that holds a single SurveyListItem object or null, representing the details of a single survey.
     */
    singleSurvey = signal<SurveyListItem | null>(null);

    /**
     * A RealtimeChannel object or null, used for real-time updates related to surveys.
     */
    surveyChannel: RealtimeChannel | null = null;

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

    /**
     * Gets the current date in the format 'YYYY-MM-DD'.
     * @returns The current date in the format 'YYYY-MM-DD'.
     */
    private getTodayDate(): string {
        const today = new Date();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');

        return `${today.getFullYear()}-${month}-${day}`;
    }

    /**
     * Fetches detailed information for a single survey based on the provided survey ID.
     * The method queries the 'surveys' table in the database to retrieve the survey's ID, title, category, and end date.
     * If the survey is found, it updates the `singleSurvey` signal with the retrieved data and returns the survey information.
     * @param surveyId 
     * @returns 
     */
    async getSingleSurveyInformation(surveyId: string): Promise<SurveyListItem> {
        try {
            let surveyDetailInformation = await this.supabase.client
                .from('surveys')
                .select('*')
                .eq('id', surveyId)
                .single();
            if (surveyDetailInformation.error) {
                throw surveyDetailInformation.error;
            }
            this.singleSurvey.set(surveyDetailInformation.data as SurveyListItem);
            return surveyDetailInformation.data as SurveyListItem;
        } catch (error) {
            console.error('Error fetching survey information:', error);
            throw error;
        }
    }
}

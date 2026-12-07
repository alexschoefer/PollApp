import { Injectable, inject } from '@angular/core';
import { SupabaseService } from './supabase';

/**
 * SurveyInsert interface defines the structure of the payload used to insert a new survey into the database.
 * It includes properties for the survey's title, description, end date, publication status, category, and an array of questions.
 * Each question contains an ID, order index, text, a flag for allowing multiple answers, and an array of options.
 * Each option includes an ID, text, and order index.
 */

export interface SurveyInsert {
    title: string;
    description: string | null;
    end_date: string | null;
    is_published: boolean;
    category: string;
    questions: {
        id: string;
        order_index: number;
        text: string;
        allow_multiple: boolean;
        options: {
            id: string;
            text: string;
            order_index: string;
        }[];
    }[];
}

@Injectable({
    providedIn: 'root',
})
export class SurveyService {
    private readonly supabase = inject(SupabaseService);

    insertSurvey(payload: SurveyInsert) {
        return this.supabase.client
            .from('surveys')
            .insert(payload)
            .select('id')
            .single();
    }
}
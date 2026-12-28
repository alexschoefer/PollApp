import { Injectable, signal, inject } from "@angular/core";
import { Vote } from "../interfaces/vote.interface";
import { SupabaseService } from "./supabase";
import { RealtimeChannel } from "@supabase/supabase-js";

/**
 * VoteService is an Angular service that manages voting functionality for surveys. 
 * It allows users to submit votes and listens for real-time updates on votes using Supabase's real-time capabilities.
 */
@Injectable({
    providedIn: "root",
})

export class VoteService {
    /**
     * An array of votes that is reactive and can be observed for changes. It holds the current state of votes in the application.
     */
    votes = signal<Vote[]>([]);

    /**
     * The RealtimeChannel instance used for subscribing to real-time updates on votes. 
     * It is initialized as null and will be set when the service subscribes to the relevant channel.
     */
    voteChannel: RealtimeChannel | null = null;

    /**
     * The SupabaseService instance is injected into the VoteService to facilitate communication with the Supabase backend.
     */
    private readonly supabase = inject(SupabaseService);

    /**
     * Gets the published votes for a specific survey by its ID.
     * @param surveyId 
     * @returns 
     */
    getPublishedVotes(surveyId: string) {
        return this.supabase.client
            .from("responses")
            .select("*")
            .eq("survey_id", surveyId)
    }

    /**
     * Submits a vote to the backend by inserting it into the 'responses' table in the Supabase database.
     * @param vote 
     * @returns 
     */
    submitVote(vote: Vote) {
        return this.supabase.client
            .from('responses')
            .insert(vote)
    }

    /**
     * Loads the votes for a specific survey from the backend and updates the reactive votes signal.
     * @param surveyId 
     */
    async loadSurveyVotes(surveyId: number): Promise<void> {
        const { data, error } = await this.supabase.client
          .from('responses')
          .select('survey_id, answers')
          .eq('survey_id', surveyId);
      
        if (error) throw error;
      
        this.votes.set((data ?? []) as Vote[]);
      }
}
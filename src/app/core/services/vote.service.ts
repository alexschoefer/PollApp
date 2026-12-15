import { Injectable, signal } from "@angular/core";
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
}
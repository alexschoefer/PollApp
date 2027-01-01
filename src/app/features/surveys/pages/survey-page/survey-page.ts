import { Component, input, signal, inject } from '@angular/core';
import { SurveyDetail } from '../../components/survey-detail/survey-detail';
import { Dialog } from '../../../../shared/components/dialog/dialog';
import { SurveyCreatePage } from '../survey-create-page/survey-create-page';
import { Vote } from '../../../../core/interfaces/vote.interface';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { submit } from '@angular/forms/signals';
import { VoteService } from '../../../../core/services/vote.service';
import { SurveyService } from '../../../../core/services/survey';
import { SurveyVotes } from '../../components/survey-votes/survey-votes';


@Component({
  imports: [SurveyDetail, SurveyVotes, Dialog, SurveyCreatePage, RouterLink],
  selector: 'app-survey-page',
  styleUrl: './survey-page.scss',
  templateUrl: './survey-page.html',
})


export class SurveyPage {
  /**
   * The ActivatedRoute service is injected to access route parameters, such as the survey ID, which is needed for submitting votes.
   */
  private readonly route = inject(ActivatedRoute);

  /**
   * The SurveyService is injected to manage survey-related data and operations, such as retrieving survey details and handling survey state within the application.
   */
  private readonly surveyService = inject(SurveyService);

  /**
   * The VoteService is injected to handle the submission of votes and to manage the state of votes within the application.
   */
  private readonly voteService = inject(VoteService);

  /**
   * 
   */
  survey = this.surveyService.singleSurvey;

  /**
   * Votes are retrieved from the VoteService and stored in a reactive signal to allow for dynamic updates in the UI when votes change.
   */
  votes = this.voteService.votes;

  /**
   * A boolean flag that indicates whether the survey has already ended based on its end date. This is used to determine if voting is still allowed.
   */
  isSurveyPast: boolean = false;

  router = inject(Router);

  /**
   * A reactive signal that indicates whether the survey submission is currently in progress.
   */
  isSubmitting = signal(false);

  /**
   * A reactive signal that holds the current votes for the survey. 
   * It is initialized as an empty object and will be updated as users make selections.
   */
  currentVotes = signal<Record<string, string[]>>({});

  /**
   * A reactive signal that indicates whether the user has already voted in the survey.
   */
  hasUserAlreadyVote = signal(false);


  /**
   * Lifecycle hook that is called after the component has been initialized.
   * It retrieves the survey ID from the route parameters and loads the corresponding survey votes using the VoteService.
   * @returns A boolean indicating whether the survey submission is currently in progress.
   */
  async ngOnInit(): Promise<void> {
    const idParam = this.route.snapshot.paramMap.get('id');
    const surveyId = Number(idParam);

    if (!idParam || !Number.isInteger(surveyId)) return;

    try {
      const survey = await this.surveyService.getSingleSurveyInformation(idParam);
      this.checkIfSurveyAlreadyPast(survey.end_date);

      this.hasUserAlreadyVote.set(
        localStorage.getItem(`survey_${surveyId}_user_voted`) === 'true',
      );

      await this.voteService.loadSurveyVotes(surveyId);
    } catch (error) {
      console.error('Could not load survey:', error);
    }
  }

  /**
   * Helpfunction to update the current votes based on user selections.
   * @param selection An object containing the question ID and the selected option IDs.
   */
  updateCurrentVotes(selection: {
    question_id: string;
    option_ids: string[];
  }): void {
    this.currentVotes.update((current) => ({
      ...current,
      [selection.question_id]: selection.option_ids,
    }));
  }

  /**
   * Helpfunction - Logs the current vote payload to the console for debugging purposes. 
   * It constructs a Vote object based on the current votes and the survey ID from the route parameters.
   */
  logVotePayload(): void {
    const surveyId = Number(this.route.snapshot.paramMap.get('id'));

    const vote: Vote = {
      survey_id: surveyId,
      answers: Object.entries(this.currentVotes())
        .filter(([, optionIds]) => optionIds.length > 0)
        .map(([questionId, optionIds]) => ({
          question_id: questionId,
          option_ids: optionIds,
        })),
    };
  }

  /**
   * Complete the survey by submitting the current votes to the backend.
   * This method first checks if a submission is already in progress or if the user has already voted.
   * If not, it creates a vote payload and attempts to persist it using the VoteService.
   * @returns 
   */
  async completeSurvey(): Promise<void> {
    if (this.isSubmitting() || this.hasUserAlreadyVote()) return;

    const vote = this.createVotePayload();

    if (!vote) {
      console.error('Vote payload is incomplete');
      return;
    }

    this.isSubmitting.set(true);

    try {
      await this.persistVote(vote);

      this.saveCurrentUserToLocalStorage();
      this.hasUserAlreadyVote.set(true);
      this.currentVotes.set({});
      await this.voteService.loadSurveyVotes(vote.survey_id);
    } catch (error) {
      console.error('Could not save or reload votes:', error);
    } finally {
      this.isSubmitting.set(false);
    }
  }

  /**
   * Creates a Vote object based on the current votes and the survey ID from the route parameters.
   * @returns A Vote object constructed from the current votes and the survey ID, or null if the survey ID is invalid or no answers have been selected.
   */
  private createVotePayload(): Vote | null {
    const surveyIdParam = this.route.snapshot.paramMap.get('id');
    const surveyId = Number(surveyIdParam);

    if (!surveyIdParam || !Number.isInteger(surveyId)) {
      return null;
    }

    const answers = Object.entries(this.currentVotes())
      .filter(([, optionIds]) => optionIds.length > 0)
      .map(([questionId, optionIds]) => ({
        question_id: questionId,
        option_ids: optionIds,
      }));

    if (answers.length === 0) {
      return null;
    }

    return { survey_id: surveyId, answers };
  }

  /**
   * Persists the given Vote object to the backend using the VoteService.
   * @param vote 
   */
  private async persistVote(vote: Vote): Promise<void> {
    const { error } = await this.voteService.submitVote(vote);

    if (error) {
      throw error;
    }
  }

  /**
   * Check if there are any votes available in the VoteService.
   * @returns A boolean indicating whether there are any votes available in the VoteService.
   */
  checkIfVotesAvailable(): boolean {
    return this.voteService.votes().length > 0;
  }

  /**
   * Check if there are any local votes available in the currentVotes signal.
   * @returns A boolean indicating whether there are any local votes available in the currentVotes signal.
   */
  checkIfLocalVotesAvailable(): boolean {
    return Object.values(this.currentVotes()).some(
      (optionIds) => optionIds.length > 0,
    );
  }

  /**
   * Save the current user's voting status to local storage to prevent multiple votes for the same survey.
   * @returns 
   */
  saveCurrentUserToLocalStorage(): void {
    const surveyId = this.route.snapshot.paramMap.get('id');
    if (!surveyId) return;
    localStorage.setItem(`survey_${surveyId}_user_voted`, 'true');
  }

  /**
   * Check if the survey has already ended based on its end date.
   * @param endDate The end date of the survey in string format (YYYY-MM-DD) or null if not available.
   * @returns 
   */
  checkIfSurveyAlreadyPast(endDate: string | null): void {
    if (!endDate) {
      this.isSurveyPast = false;
      return;
    }

    const today = new Date().toLocaleDateString('en-CA');
    this.isSurveyPast = endDate < today;
  }
}

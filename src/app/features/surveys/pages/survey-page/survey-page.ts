import { Component, input, signal, inject } from '@angular/core';
import { SurveyDetail } from '../../components/survey-detail/survey-detail';
import { Dialog } from '../../../../shared/components/dialog/dialog';
import { SurveyCreatePage } from '../survey-create-page/survey-create-page';
import { Vote } from '../../../../core/interfaces/vote.interface';
import { SurveyQuestion } from '../../../../core/interfaces/question.interface';
import { SurveyAnswer } from '../../../../core/interfaces/answer.interface';
import { ActivatedRoute } from '@angular/router';
import { submit } from '@angular/forms/signals';
import { VoteService } from '../../../../core/services/vote.service';
import { SurveyService } from '../../../../core/services/survey';
import { SurveyVotes } from '../../components/survey-votes/survey-votes';


@Component({
  imports: [SurveyDetail, SurveyVotes, Dialog, SurveyCreatePage],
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

  survey = this.surveyService.singleSurvey;
  votes = this.voteService.votes;

  isSurveyPast: boolean = false;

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
   * 
   * @returns 
   */
  async completeSurvey(): Promise<void> {
    if (this.isSubmitting() || this.hasUserAlreadyVote() || this.isSurveyPast) return;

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

  saveCurrentUserToLocalStorage(): void {
    const surveyId = this.route.snapshot.paramMap.get('id');
    if (!surveyId) return;
    localStorage.setItem(`survey_${surveyId}_user_voted`, 'true');
  }

  checkIfSurveyAlreadyPast(endDate: string | null): void {
    if (!endDate) {
      this.isSurveyPast = false;
      return;
    }

    const today = new Date().toLocaleDateString('en-CA');
    this.isSurveyPast = endDate < today;
  }


}

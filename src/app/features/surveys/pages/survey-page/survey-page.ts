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

@Component({
  imports: [SurveyDetail, Dialog, SurveyCreatePage],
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
   * The VoteService is injected to handle the submission of votes and to manage the state of votes within the application.
   */
  private readonly voteService = inject(VoteService);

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

    console.log('Vorläufige Auswahl:', this.currentVotes());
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
   * Submits the current survey votes to the backend.
   * @returns A boolean indicating whether the survey submission is currently in progress.
   */
  async completeSurvey(): Promise<void> {
    if (this.isSubmitting()) return;

    const vote = this.createVotePayload();

    if (!vote) {
      console.error('Vote payload is incomplete');
      return;
    }

    this.isSubmitting.set(true);

    try {
      await this.persistVote(vote);
      console.log('Vote saved successfully');
    } catch (error) {
      console.error('Could not save vote:', error);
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

}

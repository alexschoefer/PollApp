import { Component, input } from '@angular/core';
import { Vote } from '../../../../core/interfaces/vote.interface';
import { SurveyQuestion } from '../../../../core/interfaces/question.interface';
import { SurveyAnswer } from '../../../../core/interfaces/answer.interface';
import { PercentagePipe } from '../../../../shared/pipes/percentage-pipes';


@Component({
  imports: [PercentagePipe],
  selector: 'app-survey-votes',
  styleUrl: './survey-votes.scss',
  templateUrl: './survey-votes.html',
})

/**
 * SurveyVotes component is responsible for displaying the votes for a specific survey question and answer option. 
 * It takes in the survey question, answer option, and the list of votes as inputs, and maintains the current votes state.
 */
export class SurveyVotes {

  /**
   * The selected answer option for which the votes are being displayed.
   */
  option = input.required<SurveyAnswer[]>();

  /**
   * The survey question associated with the votes being displayed.
   */
  question = input.required<SurveyQuestion>();

  /**
   * The list of votes associated with the selected answer option.
   */
  votes = input.required<Vote[]>();

  /**
   * The current votes state, which is an array of strings representing the current votes for the selected answer option.
   */
  currentVotes = input<string[]>([]);

  /**
   * Count the number of votes for a specific answer option.
   * @param optionId 
   * @returns 
   */
  countVotesForOption(optionId: string): number {
    const submittedCount = this.votes().filter((vote) =>
      vote.answers.some(
        (answer) =>
          answer.question_id === this.question().id &&
          answer.option_ids.includes(optionId),
      ),
    ).length;

    const previewCount = this.currentVotes().includes(optionId) ? 1 : 0;

    return submittedCount + previewCount;
  }

  /**
   * Count the total number of responses for the survey question.
   * @returns 
   */
  countResponsesForQuestion(): number {
    const submittedCount = this.votes().filter((vote) =>
      vote.answers.some(
        (answer) =>
          answer.question_id === this.question().id &&
          answer.option_ids.length > 0,
      ),
    ).length;
  
    const previewCount = this.currentVotes().length > 0 ? 1 : 0;
  
    return submittedCount + previewCount;
  }
  
  /**
   * Calculate the percentage of votes for a specific answer option.
   * @param optionId 
   * @returns 
   */
  getPercentageForOption(optionId: string): number {
    const total = this.countResponsesForQuestion();
  
    if (total === 0) return 0;
  
    return (this.countVotesForOption(optionId) / total) * 100;
  }
}



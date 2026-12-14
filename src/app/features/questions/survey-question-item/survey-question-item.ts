import { Component, inject, input, output } from '@angular/core';
import { RealtimeChannel } from '@supabase/supabase-js';
import { SurveyQuestion } from '../../../core/interfaces/question.interface';
import { SurveyAnswerItem } from '../../answers/survey-answer-item/survey-answer-item';


@Component({
  imports: [SurveyAnswerItem],
  selector: 'app-survey-question-item',
  styleUrl: './survey-question-item.scss',
  templateUrl: './survey-question-item.html',
})
export class SurveyQuestionItem {
  question = input.required<SurveyQuestion>();

  /**
   * Checks if the question allows multiple answers.
   * @returns boolean - Returns true if the question allows multiple answers, false otherwise.
   */
  checkIfMultipleAnswersAllowed(): boolean {
    return this.question().allow_multiple === true;
  }



}

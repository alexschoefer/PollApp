import { Component, inject, input, output, signal } from '@angular/core';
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

  selectionChanged = output<{
    question_id: string;
    option_ids: string[];
  }>();

  selectedOptionIds = signal<string[]>([]);

  isSurveyPast = input<boolean>(false);

  hasUserAlreadyVoted = input(false);


  /**
   * Checks if the question allows multiple answers.
   * @returns boolean - Returns true if the question allows multiple answers, false otherwise.
   */
  checkIfMultipleAnswersAllowed(): boolean {
    return this.question().allow_multiple === true;
  }

  /**
   * Toogle the selection of an option for the survey question. If the user has already voted, it does nothing.
   * @param optionId 
   * @returns 
   */
  toggleOption(optionId: string): void {
    if (this.hasUserAlreadyVoted()) return;
    const currentIds = this.selectedOptionIds();
    let nextIds: string[];

    if (this.question().allow_multiple) {
      nextIds = currentIds.includes(optionId)
        ? currentIds.filter((id) => id !== optionId)
        : [...currentIds, optionId];
    } else {
      nextIds = [optionId];
    }

    this.selectedOptionIds.set(nextIds);

    this.selectionChanged.emit({
      question_id: this.question().id,
      option_ids: nextIds,
    });
  }
}



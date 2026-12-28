import { Component, inject, input, output } from '@angular/core';
import { SurveyAnswer } from '../../../core/interfaces/answer.interface';

@Component({
  imports: [],
  selector: 'app-survey-answer-item',
  styleUrl: './survey-answer-item.scss',
  templateUrl: './survey-answer-item.html',
})
export class SurveyAnswerItem {
  option = input.required<SurveyAnswer>();
  isChecked = input<boolean>(false);
  optionSelected = output<string>();
  //questionId = input.required<string>();
  isDisabled = input(false);
}

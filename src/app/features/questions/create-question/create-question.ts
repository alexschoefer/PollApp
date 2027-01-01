import { Component, input, output } from '@angular/core';
import { DeleteButton } from '../../../shared/components/delete-button/delete-button';
import { ReactiveFormsModule, FormArray } from '@angular/forms';
import { CreateAnswers } from '../../answers/create-answers/create-answers';
import { FormGroup } from '@angular/forms';


@Component({
  imports: [DeleteButton, ReactiveFormsModule, CreateAnswers],
  selector: 'app-create-question',
  styleUrl: './create-question.scss',
  templateUrl: './create-question.html',
})
export class CreateQuestion {
  /**
   * Variable for showing the error message
   */
  isVisible: boolean = false;

  /**
   * The index of the question number in the form array. This is used to identify which question is being edited or deleted.
   */
  questionNumberIndex = input<number>();

  answers = input<FormArray>();
  addAnswer = output<number>();

  deleteAnswerOption = output<number>();

  question = input.required<FormGroup>();

}

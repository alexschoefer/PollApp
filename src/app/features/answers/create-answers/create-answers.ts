import { Component, input, output } from '@angular/core';
import { DeleteButton } from '../../../shared/components/delete-button/delete-button';
import { FormArray, ReactiveFormsModule, AbstractControl, FormControl } from '@angular/forms';

@Component({
  imports: [DeleteButton, ReactiveFormsModule],
  selector: 'app-create-answers',
  styleUrl: './create-answers.scss',
  templateUrl: './create-answers.html',
})


export class CreateAnswers {

  isVisible: boolean = false;
  questionNumberIndex = input<number>();
  answers = input<FormArray>();
  addAnswer = output<number>();

  deleteAnswerOption = output<number>();
  answersOptionErrors: boolean[] = [];

  /**
   * Converts an index (0,1,2...) into a letter (A,B,C...)
   * @param index 
   * @returns 
   */
  getAnswerOptionLetter(index: number): string {
    return String.fromCharCode(65 + index);
  }

  /**
   * Get the next answer option by emitting an event with the question number index. 
   * This is used to add a new answer option to the form array.
   */
  getNextAnswerOption() {
    this.addAnswer.emit(this.questionNumberIndex()!);
  }

  /**
   * 
   * @param index 
   */
  onDeleteAnswerOption(index: number) {
    this.deleteAnswerOption.emit(index);
    this.answersOptionErrors.splice(index, 1);
  }


}

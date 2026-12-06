import { Component, output } from '@angular/core';
import { CreateSurvey } from '../../components/create-survey/create-survey';
import { CreateQuestion } from '../../../questions/create-question/create-question';
import {
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
} from '@angular/forms';

@Component({
  imports: [CreateSurvey, CreateQuestion],
  selector: 'app-survey-create-page',
  styleUrl: './survey-create-page.scss',
  templateUrl: './survey-create-page.html',
})
export class SurveyCreatePage {

  /**
   * Indicates whether the overlay for publishing a survey is open or not.
   */
  isOverlayPublishOpen: boolean = false;

  /**
   * Event emitted when the overlay for creating a survey is closed.
   */
  close = output<void>();

  /**
   * Creates the main form for a survey
   * Validates some fields
   */
  surveyForm = new FormGroup({
    title: new FormControl('', {
      validators: [Validators.required],
    }),
    description: new FormControl(''),
    end_date: new FormControl(''),
    is_published: new FormControl(false),
    category: new FormControl('', {
      validators: [Validators.required],
    }),
    questions: new FormArray([]),
  });

  /**
   * Initializes the survey creation form by adding the first question.
   */
  ngOnInit(): void {
    this.addQuestion();
  }

  /**
   * Close the overlay for creating a survey
   */
  closeCreateSurveyOverlay() {
    this.close.emit();
  }

  /**
   * Get the array with the questions from surveyform
   */
  get questionsArray() {
    return this.surveyForm.get('questions') as FormArray;
  }

  addQuestion() {
    const question = new FormGroup({
      order_index: new FormControl(this.questionsArray.length + 1),
      text: new FormControl('', Validators.required),
      allow_multiple: new FormControl(false),
      options: new FormArray([]),
    });
    this.questionsArray.push(question);
    const questionIndex = this.questionsArray.length - 1;
    this.addAnswer(questionIndex);
    this.addAnswer(questionIndex);
  }

  getAnswersArray(questionIndex: number) {
    return this.questionsArray.at(questionIndex).get('options') as FormArray;
  }

  addAnswer(questionIndex: number) {
    const answerCharacter = ['A', 'B', 'C', 'D', 'E', 'F'];
    const answersArray = this.getAnswersArray(questionIndex);
    if (answersArray.length >= 6) return;
    const answer = new FormGroup({
      text: new FormControl('', Validators.required),
      order_index: new FormControl(answerCharacter[answersArray.length]),
    });
    answersArray.push(answer);
  }

  deleteAnswer(questionIndex: number, optionIndex: number) {
    const answerCharacter = ['A', 'B', 'C', 'D', 'E', 'F'];
    const answersArray = this.getAnswersArray(questionIndex);

    if (answersArray.length <= 2) {
      const option = answersArray.at(optionIndex);
      option.get('text')?.setValue('');
      return;
    }

    answersArray.removeAt(optionIndex);
    answersArray.controls.forEach((o, i) => {
      o.get('order_index')?.setValue(answerCharacter[i]);
    });
  }

  submitSurvey() {
    this.openPublishOverlay();
  }

  openPublishOverlay() {
    this.isOverlayPublishOpen = true;
  }

  closePublishOverlay() {
    this.isOverlayPublishOpen = false;
  }

  /**
   * Getter for the title control of the survey form.
   * Helps in accessing the title control directly for validation and other operations.
   */
  get titleControl(): FormControl<string | null> {
    return this.surveyForm.controls.title;
  }

  /**
   * Getter for the category control of the survey form.
   * Helps in accessing the category control directly for validation and other operations.
   */
  get categoryControl(): FormControl<string | null> {
    return this.surveyForm.controls.category;
  }

}

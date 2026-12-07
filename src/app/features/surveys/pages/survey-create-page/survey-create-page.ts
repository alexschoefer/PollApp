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
      validators: [
        Validators.required,
        Validators.minLength(4),
      ],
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
   * Gets the array with the questions from surveyform
   */
  get questionsArray() {
    return this.surveyForm.get('questions') as FormArray;
  }

  /**
   * Adds a new question to the survey form. 
   * Each question is initialized with a unique ID, an order index, an empty text field, a flag for allowing multiple answers, and an empty array for answer options. 
   * After adding the question, two default answer options are also added.
   */
  addQuestion() {
    const question = new FormGroup({
      id: new FormControl(crypto.randomUUID(), { nonNullable: true }),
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

  /**
   * Gets the array of answer options for a specific question in the survey form.
   * @param questionIndex 
   * @returns 
   */
  getAnswersArray(questionIndex: number) {
    return this.questionsArray.at(questionIndex).get('options') as FormArray;
  }

  /**
   * Adds a new answer option to a specific question in the survey form.
   * The answer option is initialized with a unique ID, an empty text field, and an order index represented by a letter (A, B, C, etc.).
   * The method ensures that no more than six answer options can be added to a question.
   * @param questionIndex 
   * @returns 
   */
  addAnswer(questionIndex: number) {
    const answerCharacter = ['A', 'B', 'C', 'D', 'E', 'F'];
    const answersArray = this.getAnswersArray(questionIndex);
    if (answersArray.length >= 6) return;
    const answer = new FormGroup({
      id: new FormControl(crypto.randomUUID(), { nonNullable: true }),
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
    if (this.surveyForm.invalid) {
      this.surveyForm.markAllAsTouched();
      return;
    }
  
    const surveyPayload = {
      ...this.surveyForm.getRawValue(),
      is_published: true,
    };
  
    console.log('Payload für Supabase:', surveyPayload);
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

  /**
   * Getter for the description control of the survey form.
   * Helps in accessing the description control directly for validation and other operations.
   */
  get descriptionControl(): FormControl<string | null> {
    return this.surveyForm.controls.description;
  }

  /**
   * Getter for the end date control of the survey form.
   * Helps in accessing the end date control directly for validation and other operations.
   */
  get endDateControl(): FormControl<string | null> {
    return this.surveyForm.controls.end_date;
  }

  /**
   * Gets the FormGroup for a specific question in the survey form based on the provided index.
   * @param questionIndex 
   * @returns 
   */
  getQuestionGroup(questionIndex: number): FormGroup {
    return this.questionsArray.at(questionIndex) as FormGroup;
  }

}

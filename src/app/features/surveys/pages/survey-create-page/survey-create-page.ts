import { Component, inject, output, signal } from '@angular/core';
import { CreateSurvey } from '../../components/create-survey/create-survey';
import { CreateQuestion } from '../../../questions/create-question/create-question';
import { SurveyService } from '../../../../core/services/survey';
import type { SurveyInsert } from '../../../../core/interfaces/survey.interface';
import {
  FormArray,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  imports: [CreateSurvey, CreateQuestion],
  selector: 'app-survey-create-page',
  styleUrl: './survey-create-page.scss',
  templateUrl: './survey-create-page.html',
})
export class SurveyCreatePage {

  /**
   * Injects the SurveyService to handle survey-related operations such as inserting a new survey into the database.
   */
  private readonly surveyService = inject(SurveyService);
  isSubmittingSurvey = signal(false);
  submitError = signal<string | null>(null);

  /**
   * Indicates whether the overlay for publishing a survey is open or not.
   */
  isOverlayPublishOpen = signal(false);

  router = inject(Router)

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
   * Completes after the database request has been handled.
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

  /**
   * Deletes an answer option from a specific question in the survey form.
   * If the question has only two answer options, the method clears the text of the option instead of removing it to ensure that each question has at least two options.
   * @param questionIndex 
   * @param optionIndex 
   * @returns 
   */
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

  /**
   * Submits the survey form after validating it. 
   * If the form is valid, it attempts to save the survey to the database and shows a confirmation overlay upon success. 
   * If an error occurs during submission, it handles the error and displays an appropriate message.
   * @returns false if the survey form is invalid, true otherwise
   */
  async submitSurvey(): Promise<void> {
    if (!this.validateSurveyForm()) return;

    this.isSubmittingSurvey.set(true);
    this.submitError.set(null);

    try {
      const surveyId = await this.saveSurvey();
      this.showPublishConfirmation(surveyId);
    } catch (error) {
      this.handlePublishError(error);
    } finally {
      this.isSubmittingSurvey.set(false);
    }
  }

  /**
   * Validates the survey form. 
   * If the form is invalid, it marks all controls as touched to trigger validation messages.
   * @returns true if the survey form is valid, false otherwise. If the form is invalid, it marks all controls as touched to trigger validation messages.
   */
  private validateSurveyForm(): boolean {
    if (this.surveyForm.valid) return true;

    this.surveyForm.markAllAsTouched();
    return false;
  }

  /**
   * Create the payload for inserting a new survey into the database.
   * This method extracts the values from the survey form, trims whitespace from the title and description, and constructs a SurveyInsert object that can be sent to the database.
   * @returns A SurveyInsert object containing the data from the survey form, formatted for insertion into the database.
   */
  private createSurveyPayload(): SurveyInsert {
    const formValue = this.surveyForm.getRawValue();

    return {
      title: (formValue.title ?? '').trim(),
      description: (formValue.description ?? '').trim() || null,
      end_date: formValue.end_date || null,
      is_published: true,
      category: formValue.category ?? '',
      questions: formValue.questions,
    };
  }

  /**
   * Save the survey to the database using the SurveyService.
   * This method calls the insertSurvey method of the SurveyService with the payload created from the survey form.
   * @returns The ID of the newly created survey after it has been successfully inserted into the database.
   */
  private async saveSurvey(): Promise<number> {
    const { data, error } = await this.surveyService.insertSurvey(
      this.createSurveyPayload(),
    );

    if (error) throw error;
    if (!data) throw new Error('Supabase returned no survey.');

    return data.id;
  }

  /**
   * Displays a confirmation overlay indicating that the survey has been successfully published.
   * @param surveyId 
   */
  private showPublishConfirmation(surveyId: number): void {
    this.openPublishOverlay();

    setTimeout(() => {
      this.closePublishOverlay();
      this.redirectToSurvey(surveyId);
    }, 3000);
  }

  /**
   * Handles errors that occur during the survey publishing process.
   * @param error 
   */
  private handlePublishError(error: unknown): void {
    console.error('Could not publish survey:', error);
    this.submitError.set('The survey could not be published. Please try again.');
  }

  /**
   * Opens the overlay for publishing a survey. 
   * This method sets the isOverlayPublishOpen signal to true, indicating that the overlay should be displayed.
   */
  openPublishOverlay() {
    this.isOverlayPublishOpen.set(true);
  }

  /**
   * Closes the overlay for publishing a survey.
   * This method sets the isOverlayPublishOpen signal to false, indicating that the overlay should be hidden.
   */
  closePublishOverlay() {
    this.isOverlayPublishOpen.set(false);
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

  /**
   * Clears the title field 
   */
  onClearSurveyTitle() {
    this.surveyForm.get('title')!.setValue('');
  }

  /**
   * Clears the enddate field
   */
  onClearSurveyEndDate() {
    this.surveyForm.get('end_date')!.setValue('');
  }

  /**
   * Clears the description field
   */
  onClearSurveyDescription() {
    this.surveyForm.get('description')!.setValue('');
  }

  /**
   * Navigate to the survey page after successful submission.
   * @param id 
   */
  redirectToSurvey(id: number) {
    this.router.navigate(['/survey', id]);
  }
}

import { Component, input, output } from '@angular/core';
import { DropDown } from '../../../../shared/components/drop-down/drop-down';
import { ReactiveFormsModule } from '@angular/forms';
import { SURVEY_CATEGORIES } from '../../../../shared/constants/survey-categories';
import { DeleteButton } from '../../../../shared/components/delete-button/delete-button';
import { FormControl } from '@angular/forms';

@Component({
  imports: [DropDown, ReactiveFormsModule, DeleteButton],
  selector: 'app-create-survey',
  styleUrl: './create-survey.scss',
  templateUrl: './create-survey.html',
})
export class CreateSurvey {
  today = new Date();
  categories = SURVEY_CATEGORIES;
  titleControl = input.required<FormControl<string | null>>();
  categoryControl = input.required<FormControl<string | null>>();
  descriptionControl = input.required<FormControl<string | null>>();
  endDateControl = input.required<FormControl<string | null>>();

  onClearSurveyTitle = output<void>();

  onClearSurveyEndDate = output<void>();

  onClearSurveyDescription = output<void>();

  /**
   * Marks the title control as untouched when it receives focus. 
   * This is useful for resetting validation states or error messages when the user starts editing the title field.
   */
  onTitleFocus(): void {
    this.titleControl().markAsUntouched();
  }
}

import { Component, input, output, inject } from '@angular/core';
import { SurveyService } from '../../../../core/services/survey';
import { ActivatedRoute } from '@angular/router';
import { DatePipe } from '@angular/common';
import { SurveyQuestionItem } from '../../../questions/survey-question-item/survey-question-item';
import { SurveyQuestion } from '../../../../core/interfaces/question.interface';

@Component({
  imports: [DatePipe, SurveyQuestionItem],
  selector: 'app-survey-detail',
  styleUrl: './survey-detail.scss',
  templateUrl: './survey-detail.html',
})
export class SurveyDetail {

  // Inject the SurveyService
  surveyService = inject(SurveyService);

  /**
   * An output event that emits when the selection of options for a survey question changes. 
   * It provides the question ID and the selected option IDs.
   */
  selectionChanged = output<{
    question_id: string;
    option_ids: string[];
  }>();

  // Inject the ActivatedRoute to access route parameters
  private route = inject(ActivatedRoute);

  isSurveyAlreadyPast = input<boolean>(false);

  hasUserAlreadyVoted = input(false);

  /**
   * A signal that holds a single SurveyListItem object or null, representing the details of a single survey.
   */
  surveyDetailInformation = this.surveyService.singleSurvey;

  /**
   * Formats a date string into a more readable format using the local date string representation.
   * @param dateString 
   * @returns 
   */
  formatDate(dateString: string | null): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString();
  }

  /**
   * Lifecycle hook that is called after the component has been initialized. 
   * It retrieves the survey ID from the route parameters and fetches the corresponding survey information using the SurveyService.
   */
  ngOnInit() {
    let currentSurveyId = this.route.snapshot.paramMap.get('id');
    if(currentSurveyId) {
      this.surveyService.getSingleSurveyInformation(currentSurveyId)
    }
  }
}

import { Component, input, output, inject } from '@angular/core';
import { SurveyService } from '../../../../core/services/survey';
import { ActivatedRoute } from '@angular/router';
import { DatePipe } from '@angular/common';

@Component({
  imports: [DatePipe],
  selector: 'app-survey-detail',
  styleUrl: './survey-detail.scss',
  templateUrl: './survey-detail.html',
})
export class SurveyDetail {

  // Inject the SurveyService
  surveyService = inject(SurveyService);

  // Inject the ActivatedRoute to access route parameters
  private route = inject(ActivatedRoute);

  isSurveyAlreadyPast = input<boolean>(false);

  /**
   * A signal that holds a single SurveyListItem object or null, representing the details of a single survey.
   */
  surveyDetailInformation = this.surveyService.singleSurvey;

  formatDate(dateString: string | null): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString();
  }

  ngOnInit() {
    let currentSurveyId = this.route.snapshot.paramMap.get('id');
    if(currentSurveyId) {
      this.surveyService.getSingleSurveyInformation(currentSurveyId)
    }
  }

}

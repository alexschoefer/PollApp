import { Component } from '@angular/core';
import { SurveyDetail } from '../../components/survey-detail/survey-detail';

@Component({
  imports: [SurveyDetail],
  selector: 'app-survey-page',
  styleUrl: './survey-page.scss',
  templateUrl: './survey-page.html',
})
export class SurveyPage {}

import { Component } from '@angular/core';
import { SurveyDetail } from '../../components/survey-detail/survey-detail';
import { Dialog } from '../../../../shared/components/dialog/dialog';
import { SurveyCreatePage } from '../survey-create-page/survey-create-page';

@Component({
  imports: [SurveyDetail, Dialog, SurveyCreatePage],
  selector: 'app-survey-page',
  styleUrl: './survey-page.scss',
  templateUrl: './survey-page.html',
})
export class SurveyPage {}

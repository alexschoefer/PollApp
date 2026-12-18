import { Component, input, signal, inject } from '@angular/core';
import { SurveyDetail } from '../../components/survey-detail/survey-detail';
import { Dialog } from '../../../../shared/components/dialog/dialog';
import { SurveyCreatePage } from '../survey-create-page/survey-create-page';
import { Vote } from '../../../../core/interfaces/vote.interface';
import { SurveyQuestion } from '../../../../core/interfaces/question.interface';
import { SurveyAnswer } from '../../../../core/interfaces/answer.interface';
import { ActivatedRoute } from '@angular/router';

@Component({
  imports: [SurveyDetail, Dialog, SurveyCreatePage],
  selector: 'app-survey-page',
  styleUrl: './survey-page.scss',
  templateUrl: './survey-page.html',
})


export class SurveyPage {
  private readonly route = inject(ActivatedRoute);

  currentVotes = signal<Record<string, string[]>>({});

  updateCurrentVotes(selection: {
    question_id: string;
    option_ids: string[];
  }): void {
    this.currentVotes.update((current) => ({
      ...current,
      [selection.question_id]: selection.option_ids,
    }));

    console.log('Vorläufige Auswahl:', this.currentVotes());
  }

  logVotePayload(): void {
    const surveyId = Number(this.route.snapshot.paramMap.get('id'));

    const vote: Vote = {
      survey_id: surveyId,
      answers: Object.entries(this.currentVotes())
        .filter(([, optionIds]) => optionIds.length > 0)
        .map(([questionId, optionIds]) => ({
          question_id: questionId,
          option_ids: optionIds,
        })),
    };

    console.log('Vote-Payload zum Abschicken:', vote);
  }
}

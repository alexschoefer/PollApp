import { Component, inject, signal } from '@angular/core';
import { SurveyService } from '../../../core/services/survey';
import type { SurveyListItem } from '../../../core/interfaces/survey.interface';

@Component({
  imports: [],
  selector: 'app-survey-list',
  styleUrl: './survey-list.scss',
  templateUrl: './survey-list.html',
})
export class SurveyList {
  private readonly surveyService = inject(SurveyService);

  surveys = signal<SurveyListItem[]>([]);

  async ngOnInit(): Promise<void> {
    try {
      const surveys = await this.surveyService.getEndingSurveys();
      this.surveys.set(surveys);
    } catch (error) {
      console.error('Could not load ending surveys:', error);
    }
  }

  /**
   * Calculates the remaining days until the survey's end date.
   * @param endDate 
   * @returns 
   */
  calculateRemainingDays(endDate: string | null): string {
    if (!endDate) return 'No end date';
  
    const [year, month, day] = endDate.split('-').map(Number);
    const endDateUtc = Date.UTC(year, month - 1, day);
  
    const today = new Date();
    const todayUtc = Date.UTC(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
    );
  
    const remainingDays = Math.ceil(
      (endDateUtc - todayUtc) / (1000 * 60 * 60 * 24),
    );
  
    if (remainingDays < 0) return 'Survey expired';
    if (remainingDays === 0) return 'Ends today';
    if (remainingDays === 1) return 'Ends in 1 day';
  
    return `Ends in ${remainingDays} days`;
  }
}
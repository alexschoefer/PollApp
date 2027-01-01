import { Component, inject, signal, input } from '@angular/core';
import { SurveyService } from '../../../core/services/survey';
import type { SurveyListItem } from '../../../core/interfaces/survey.interface';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-survey-list',
  styleUrl: './survey-list.scss',
  templateUrl: './survey-list.html',
})
export class SurveyList {
  private readonly surveyService = inject(SurveyService);

  surveys = signal<SurveyListItem[]>([]);
  selectedCategory = input<string | null>(null);

  filter = input<'ending-soon' | 'active' | 'past'>('ending-soon');

  /**
   * Lifecycle hook that is called after the component has been initialized.
   * It fetches the surveys based on the selected filter (ending soon or published) and updates the surveys signal.
   */
  async ngOnInit(): Promise<void> {
    try {
      const surveys = this.filter() === 'ending-soon'
        ? await this.surveyService.getEndingSurveys()
        : await this.surveyService.getPublishedSurveys();
      this.surveys.set(surveys);
    } catch (error) {
      console.error('Could not load surveys:', error);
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

  /**
   * Filter the surveys based on the selected status filter (ending soon, active, or past) and the selected category.
   * @returns An array of SurveyListItem objects that have been filtered based on the selected status filter (ending soon, active, or past) and the selected category.
   */
  filteredSurveys(): SurveyListItem[] {
    let surveylist = [...this.surveys()];
    surveylist = this.filterSurveys(surveylist);
    surveylist = this.filterByCategory(surveylist);
    return surveylist;
  }

  /** 
   * Applies the selected status filter (ending soon, active, or past). 
   * 
  */
  private filterSurveys(surveys: SurveyListItem[]): SurveyListItem[] {
    const today = this.getTodayDate();

    switch (this.filter()) {
      case 'ending-soon':
        return surveys.filter(
          (survey) => !!survey.end_date && survey.end_date >= today,
        );
      case 'active':
        return surveys.filter(
          (survey) => !survey.end_date || survey.end_date >= today,
        );
      case 'past':
        return surveys.filter(
          (survey) => !!survey.end_date && survey.end_date < today,
        );
    }

    return surveys;
  }

  /** 
   * Applies the selected category; null and "All surveys" mean no category filter. 
  */
  private filterByCategory(surveys: SurveyListItem[]): SurveyListItem[] {
    const category = this.selectedCategory();
    if (!category || category === 'All surveys') {
      return surveys;
    }

    return surveys.filter((survey) => survey.category === category);
  }

  /**
   * Get the current date in the format 'YYYY-MM-DD'.
   * @returns The current date in the format 'YYYY-MM-DD'.
   */
  private getTodayDate(): string {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${today.getFullYear()}-${month}-${day}`;
  }
}

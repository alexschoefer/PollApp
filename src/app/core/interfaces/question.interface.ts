//import { SurveyOption } from './survey-option.interface';

export interface SurveyQuestion {
  id: string;
  order_index: number;
  text: string;
  allow_multiple: boolean;
  //options: SurveyOption[];
}
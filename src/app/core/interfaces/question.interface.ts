import { SurveyAnswer } from '../interfaces/answer.interface'; 

export interface SurveyQuestion {
  id: string;
  order_index: number;
  text: string;
  allow_multiple: boolean;
  options: SurveyAnswer[];
}
import { SurveyAnswer } from '../interfaces/answer.interface'; 

/**
 * Interface representing a survey question.
 */
export interface SurveyQuestion {
  id: string;
  order_index: number;
  text: string;
  allow_multiple: boolean;
  options: SurveyAnswer[];
}
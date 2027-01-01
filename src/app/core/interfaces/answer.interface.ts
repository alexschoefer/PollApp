/**
 * Interface representing a survey answer.
 */
export interface SurveyAnswer {
    id: string;
    question_id: string;
    text: string;
    order_index: number;
}
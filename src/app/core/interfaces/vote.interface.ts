/**
 * Interface representing a vote in a survey.
 * A single vote consists of a survey ID and an array of answers, where each answer contains a question ID and an array of selected option IDs.
 * @property {number} survey_id - The ID of the survey being voted on. 
 * @property {Array<{ question_id: string; option_ids: string[] }>} answers - An array of answers, where each answer contains a question ID and an array of selected option IDs.
 */
export interface Vote {
  survey_id: number;
  answers: {
    question_id: string;
    option_ids: string[];
  }[];
}
import { Component, input } from '@angular/core';
import { Vote } from '../../../../core/interfaces/vote.interface';
import { SurveyQuestion } from '../../../../core/interfaces/question.interface';
import { SurveyAnswer } from '../../../../core/interfaces/answer.interface';
import { PercentagePipe } from '../../../../shared/pipes/percentage-pipes';
import { VoteService } from '../../../../core/services/vote.service';


@Component({
  imports: [],
  selector: 'app-survey-votes',
  styleUrl: './survey-votes.scss',
  templateUrl: './survey-votes.html',
})

/**
 * SurveyVotes component is responsible for displaying the votes for a specific survey question and answer option. 
 * It takes in the survey question, answer option, and the list of votes as inputs, and maintains the current votes state.
 */
export class SurveyVotes {

  /**
   * The selected answer option for which the votes are being displayed.
   */
  option = input.required<SurveyAnswer[]>();
  
  /**
   * The survey question associated with the votes being displayed.
   */
  question = input.required<SurveyQuestion>();

  /**
   * The list of votes associated with the selected answer option.
   */
  votes = input.required<Vote[]>();

  /**
   * The current votes state, which is an array of strings representing the current votes for the selected answer option.
   */
  currentVotes = input<string[]>([]);

  ngOninit() {
    
  }

}

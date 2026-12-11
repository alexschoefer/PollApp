import { Routes } from '@angular/router';
import { LandingPage } from './features/landing-page/landing-page';
import { SurveyPage } from './features/surveys/pages/survey-page/survey-page';


// Define the routes for the application
export const routes: Routes = [

    // Route for the landing page
    {
        path: '',
        component: LandingPage
    },
    {
        path: 'survey/:id',
        component: SurveyPage,
      },

];

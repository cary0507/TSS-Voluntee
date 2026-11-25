import { Routes } from '@angular/router';
export const routes: Routes = [
{path:'',pathMatch:'full',redirectTo:'home'},
{path:'home',loadComponent:()=>import('./homepage/homepage').then(m=>m.Homepage)},
{path:'login',loadComponent:()=>import('./login-screen/login-screen').then(m=>m.LoginScreen)},
{path:'signup',loadComponent:()=>import('./sign-up/sign-up').then(m=>m.SignUp)},
{path:'clubs',loadComponent:()=>import('./volunteer-opportunity/volunteer-opportunity').then(m=>m.VolunteerOpportunity)},
{path:'jobs',loadComponent:()=>import('./job-option/job-option').then(m=>m.JobOption)},
{path:'jobs/:id',loadComponent:()=>import('./job-info/job-info').then(m=>m.JobInfo)},
{path:'profile/developer',loadComponent:()=>import('./profile-dev-mode/profile-dev-mode').then(m=>m.ProfileDevMode)},
{path:'profile',loadComponent:()=>import('./profile/profile').then(m=>m.Profile)},
{path:'catalogue',loadComponent:()=>import('./catalogue/catalogue').then(m=>m.Catalogue)},
{path:'map',loadComponent:()=>import('./map-page/map-page').then(m=>m.MapPage)},
{path:'**',redirectTo:'home'}
];

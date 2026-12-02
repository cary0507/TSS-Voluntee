import { Injectable, signal } from '@angular/core';
export interface Job {
    id: string;
    title: string;
    organization: string;
    category: string;
    location: string;
    previewPosition: { lat: number; lng: number };
    hours: number;
    rating: number;
    description: string;
}
export const jobs: readonly Job[] = [
    { id: 'eco', title: 'Community garden helper', organization: 'Eco Club', category: 'Environment', location: 'School garden', previewPosition: { lat: 43.652, lng: -79.389 }, hours: 3, rating: 4.8, description: 'Prepare garden beds, plant seedlings, and look after shared green spaces with the Eco Club.' },
    { id: 'tutor', title: 'Peer study buddy', organization: 'Peer Tutoring', category: 'Education', location: 'School library', previewPosition: { lat: 43.656, lng: -79.385 }, hours: 2, rating: 4.7, description: 'Help fellow students practise math and chemistry in a supportive, supervised study group.' },
    { id: 'events', title: 'School event volunteer', organization: 'Student Activities', category: 'Community', location: 'School community space', previewPosition: { lat: 43.650, lng: -79.382 }, hours: 4, rating: 4.6, description: 'Welcome guests, help with setup, and support the team at a school community event.' },
    { id: 'tac', title: 'Sports scorekeeper', organization: 'TAC', category: 'Sports', location: 'School gym', previewPosition: { lat: 43.654, lng: -79.394 }, hours: 3, rating: 4.5, description: 'Help the school athletics team with scorekeeping and court setup.' },
    { id: 'hand', title: 'Seasonal event setup', organization: 'Hand in Hand', category: 'Community', location: 'School hall', previewPosition: { lat: 43.648, lng: -79.391 }, hours: 2, rating: 4.4, description: 'Work with a small team to prepare decorations and activity stations for a community event.' },
    { id: 'cleanup', title: 'Neighbourhood cleanup', organization: 'Eco Club', category: 'Environment', location: 'Community park', previewPosition: { lat: 43.657, lng: -79.391 }, hours: 2, rating: 4.9, description: 'Help collect litter and care for the park. Supplies and supervision would be confirmed by the organizer.' }
];
export const clubs = [
    { name: 'TAC', color: '#d78282', items: ['Lines', 'Scorekeeping'], term: 'TAC' },
    { name: 'Hand in Hand', color: '#a29bdf', items: ['Seasonal setup'], term: 'Hand in Hand' },
    { name: 'Eco Club', color: '#e5e68b', items: ['Tree planting', 'Garbage pickups'], term: 'Eco Club' },
    { name: 'Peer Tutoring', color: '#9ed9a2', items: ['Math tutor', 'Chemistry tutor'], term: 'Peer Tutoring' }
];
@Injectable({ providedIn: 'root' })
export class PreviewStore {
    readonly profile = signal({ name: 'Guest', bio: 'Tell your community a little about yourself.', link: '', avatar: '' });
    readonly feedback = signal<Record<string, {
        rating: number;
        comment: string;
    }>>({});
    readonly savedJobs = signal<string[]>([]);
    readonly hours = signal(0);
    updateProfile(name: string, bio: string, link: string): void { this.profile.update(p => ({ ...p, name: name.trim() || 'Guest', bio: bio.trim(), link })); }
    saveFeedback(id: string, rating: number, comment: string): void { this.feedback.update(all => ({ ...all, [id]: { rating, comment: comment.trim() } })); }
}

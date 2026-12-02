import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { PageNav } from '../shared/page-nav';
import { PreviewStore } from '../shared/preview-store';
@Component({ selector: 'app-sign-up', imports: [RouterLink, PageNav], templateUrl: './sign-up.html', changeDetection: ChangeDetectionStrategy.OnPush })
export class SignUp {
    private readonly router = inject(Router);
    private readonly store = inject(PreviewStore);
    readonly error = signal('');
    submit(username: string, password: string, confirm: string, name: string, email: string): void { if (password !== confirm) {
        this.error.set('Passwords must match.');
        return;
    } if (!name.trim() || !username.trim() || !email.trim()) {
        this.error.set('Complete all fields.');
        return;
    } this.store.updateProfile(name, 'Tell your community a little about yourself.', ''); void this.router.navigate(['/profile']); }
}

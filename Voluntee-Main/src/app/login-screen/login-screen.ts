import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { PageNav } from '../shared/page-nav';
import { PreviewStore } from '../shared/preview-store';
@Component({ selector: 'app-login-screen', imports: [RouterLink, PageNav], templateUrl: './login-screen.html', changeDetection: ChangeDetectionStrategy.OnPush })
export class LoginScreen {
    readonly store = inject(PreviewStore);
    private readonly router = inject(Router);
    readonly remember = signal(true);
    readonly message = signal('');
    enter(name: string): void { if (this.remember())
        this.store.updateProfile(name, this.store.profile().bio, ''); void this.router.navigate(['/home']); }
}

import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageNav } from '../shared/page-nav';
import { PreviewStore } from '../shared/preview-store';
@Component({ selector: 'app-profile-dev-mode', imports: [RouterLink, PageNav], templateUrl: './profile-dev-mode.html', changeDetection: ChangeDetectionStrategy.OnPush })
export class ProfileDevMode {
    readonly developer = true;
    readonly store = inject(PreviewStore);
    readonly editing = signal(false);
    readonly message = signal('');
    readonly medals = [{ name: 'Gold', hours: 100, color: '#edc33d' }, { name: 'Silver', hours: 50, color: '#bbb' }, { name: 'Bronze', hours: 25, color: '#c98232' }];
    save(name: string, bio: string, link: string): void { if (link && !/^https?:\/\//i.test(link)) {
        this.message.set('Use an http or https external link.');
        return;
    } this.store.updateProfile(name, bio, link); this.editing.set(false); this.message.set('Profile updated for this visit.'); }
    upload(event: Event): void { const file = (event.target as HTMLInputElement).files?.[0]; if (!file)
        return; if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 2 * 1024 * 1024) {
        this.message.set('Choose a PNG or JPEG image smaller than 2 MB.');
        return;
    } const reader = new FileReader(); reader.onload = () => { this.store.profile.update(p => ({ ...p, avatar: String(reader.result) })); this.message.set('Profile image updated for this visit.'); }; reader.readAsDataURL(file); }
}

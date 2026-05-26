import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { Role, User } from '../../models/user.model';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DatePipe],
  templateUrl: './admin-users.component.html',
  styleUrl: './admin-users.component.scss',
})
export class AdminUsersComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly users = inject(UserService);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly data = signal<User[]>([]);
  readonly errorMsg = signal<string | null>(null);
  readonly editingId = signal<string | null>(null);
  readonly roles: Role[] = ['General User', 'Admin'];

  readonly form = this.fb.nonNullable.group({
    userId: ['', [Validators.required, Validators.minLength(3)]],
    fullName: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    role: ['General User' as Role, [Validators.required]],
    department: [''],
    password: ['', [Validators.minLength(4)]],
  });

  ngOnInit(): void {
    this.fetch();
  }

  fetch(): void {
    this.loading.set(true);
    this.users.list().subscribe({
      next: (rows) => {
        this.data.set(rows);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message || 'Could not load users.');
        this.loading.set(false);
      },
    });
  }

  startNew(): void {
    this.editingId.set(null);
    this.form.reset({ role: 'General User', userId: '', fullName: '', email: '', department: '', password: '' });
    // Password is required when creating a new user.
    this.form.controls.password.setValidators([Validators.required, Validators.minLength(4)]);
    this.form.controls.password.updateValueAndValidity();
  }

  startEdit(u: User): void {
    this.editingId.set(u.id);
    this.form.reset({
      userId: u.userId,
      fullName: u.fullName,
      email: u.email,
      role: u.role,
      department: u.department || '',
      password: '',
    });
    // When editing, password is optional (only set if user types one).
    this.form.controls.password.setValidators([Validators.minLength(4)]);
    this.form.controls.password.updateValueAndValidity();
  }

  cancel(): void {
    this.editingId.set(null);
    this.form.reset({ role: 'General User' });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.errorMsg.set(null);

    const value = this.form.getRawValue();
    const id = this.editingId();

    const obs = id
      ? this.users.update(id, value.password ? value : { ...value, password: undefined })
      : this.users.create(value);

    obs.subscribe({
      next: () => {
        this.saving.set(false);
        this.cancel();
        this.fetch();
      },
      error: (err) => {
        this.saving.set(false);
        this.errorMsg.set(err?.error?.message || 'Could not save user.');
      },
    });
  }

  remove(u: User): void {
    if (!confirm(`Delete user "${u.userId}"? This cannot be undone.`)) return;
    this.users.remove(u.id).subscribe({
      next: () => this.fetch(),
      error: (err) => this.errorMsg.set(err?.error?.message || 'Could not delete user.'),
    });
  }
}
